"""Inspect an exported CFR clip. Frames are clip-relative. songSec is an absolute song time.

Usage: python tools/inspect_mv.py ffmpeg source.wav clip.mp4 fps frames startSec report.json
General/red flash and transient criteria follow Nyankomint's MIT-licensed
world-execute-me-lyric-mv/tools/check_flash.py. This downsampled risk screen
requires separate safety assessment, artistic review and listening.
"""

import argparse
import json
import math
from pathlib import Path
import re
import subprocess
import tempfile

import numpy as np
import soundfile as sf
from scipy.signal import correlate
from motion import Motion


W, H = 64, 36
PIXELS = W * H
SRGB = np.arange(256, dtype=np.float32) / 255
LINEAR = np.where(SRGB <= 0.04045, SRGB / 12.92, ((SRGB + 0.055) / 1.055) ** 2.4)


class Flash:
    """Count alternating per-pixel transitions in a rolling second, including short clips."""
    def __init__(self, fps, threshold, dark_limit):
        self.threshold, self.dark_limit = threshold, dark_limit
        self.windows = np.zeros((math.ceil(fps), PIXELS), dtype=bool)
        self.direction = np.zeros(PIXELS, dtype=np.int8)
        self.total = np.zeros(PIXELS, dtype=np.int16)
        self.peak, self.first = 0, None

    def push(self, n, x):
        if not n:
            self.extreme = x.copy()
            return
        rise = (self.direction <= 0) & (x - self.extreme >= self.threshold) & (self.extreme < self.dark_limit)
        fall = (self.direction >= 0) & (self.extreme - x >= self.threshold) & (x < self.dark_limit)
        self.direction[rise], self.direction[fall] = 1, -1
        self.extreme = np.where(self.direction > 0, np.maximum(self.extreme, x),
                                np.where(self.direction < 0, np.minimum(self.extreme, x), self.extreme))
        oldest = self.windows[n % len(self.windows)]
        self.total -= oldest
        oldest[:] = rise | fall
        self.total += oldest
        # At least a quarter of all thumbnail pixels must reach this level.
        k = PIXELS // 4
        if np.count_nonzero(self.total > self.peak) >= k:
            self.peak = int(np.partition(self.total, -k)[-k])
            self.first = max(0, n - len(self.windows) + 1)

    def result(self):
        return {"maxPerSecond": self.peak / 2, "windowStartFrame": self.first}


def _decode(ffmpeg, clip, args, size, consume, timing=None):
    """Drain raw media in chunks, keeping diagnostics out of the raw byte stream."""
    cmd = [str(ffmpeg), "-hide_banner", "-nostats", "-nostdin", "-xerror",
           "-v", "info" if timing else "error", "-i", str(clip), *args, "pipe:1"]
    with tempfile.TemporaryFile() as log:
        with subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=log) as proc:
            try:
                while chunk := proc.stdout.read(size):
                    consume(chunk)
            except BaseException:
                proc.kill()
                raise
        if timing:
            log.seek(0)
            for line in log:
                timing(line)
        return proc.returncode == 0


def _video(ff, clip, fps, expected, report, story):
    motion = Motion(story, report['startSec'], fps)
    scale = 3
    errors, warnings = report["errors"], report["warnings"]
    general, red = Flash(fps, 0.10, 0.80), Flash(fps, 20 / 320, math.inf)
    runs = {k: [0, 0, None] for k in ("black", "dark", "still")}
    pops = {"count": 0, "firstFrames": []}
    previous = before = None
    previous_delta = 0

    def frame(raw):
        nonlocal previous, before, previous_delta
        if len(raw) != PIXELS * 3 * scale**2:
            errors.append("解码产生不完整的视频帧。")
            return
        n = report["frames"]
        values = np.frombuffer(raw, dtype=np.uint8).reshape(H*scale, W*scale, 3)
        motion.push(n, values)
        values = values.reshape(H, scale, W, scale, 3).mean((1,3)).round().astype('uint8').reshape(PIXELS, 3)
        rgb = SRGB[values]
        r, g, b = rgb.T
        lin = LINEAR[values]
        general.push(n, lin[:, 0] * 0.2126 + lin[:, 1] * 0.7152 + lin[:, 2] * 0.0722)
        red.push(n, np.where(r >= 0.8 * (r + g + b), r - g - b, 0))
        delta = float(np.mean(np.abs(rgb - previous))) if n else 0
        if n >= 2 and min(delta, previous_delta) > 0.05:
            if np.mean(np.abs(rgb - before)) < 0.35 * min(delta, previous_delta):
                pops["count"] += 1
                if len(pops["firstFrames"]) < 20:
                    pops["firstFrames"].append(n - 1)
        for name, match in [("black", values.max() <= 5), ("dark", values.mean() < 10),
                            ("still", delta < 0.35 / 255)]:
            state = runs[name]
            state[0] = state[0] + 1 if match else (1 if name == "still" else 0)
            if state[0] > state[1]:
                state[1:] = state[0], n + 1 - state[0]
        before, previous, previous_delta = previous, rgb, delta
        report["frames"] = n + 1

    # Use integer presentation timestamps. Counting decoded frames alone misses VFR gaps.
    unit = actual_fps = end = None
    count, worst, stream = 0, 0, {}
    formats, tags = set(), set()

    def timestamp(line):
        nonlocal unit, actual_fps, count, worst, end
        if not line.startswith(b"[Parsed_showinfo_"):
            if m := re.search(rb"^\s*Stream #0:\d+[^:]*: (Audio|Video): ([\w]+)", line):
                stream.setdefault(m[1].decode().lower(), m[2].decode())
            return
        if m := re.search(rb"\bfmt:(\w+).*?\bsar:(\d+)/(\d+)\s+s:(\d+)x(\d+)", line):
            formats.add((m[1].decode(), *map(int, m.groups()[1:])))
        if m := re.search(rb"color_range:(\S+) color_space:(\S+) color_primaries:(\S+) color_trc:(\S+)", line):
            tags.add(tuple(s.decode() for s in m.groups()))
        if m := re.search(rb"config in time_base: (\d+)/(\d+), frame_rate: (\d+)/(\d+)", line):
            a, b, c, d = map(int, m.groups())
            unit = a / b if b else None
            actual_fps = c / d if d and c else None
        elif unit and (m := re.search(rb"\bpts:\s*(-?\d+).*?\bduration:\s*(\d+)", line)):
            t = int(m[1]) * unit
            worst = max(worst, abs(t - count / fps))
            end = t + (int(m[2]) * unit or 1 / (actual_fps or fps))
            count += 1

    vf = f"showinfo=checksum=0,scale={W*scale}:{H*scale}:flags=area,format=rgb24"
    ok = _decode(ff, clip, ["-map", "0:v:0", "-vf", vf, "-fps_mode", "passthrough",
                            "-f", "rawvideo"], PIXELS * 3 * scale**2, frame, timestamp)
    if len(formats) == 1:
        pix, a, b, width, height = next(iter(formats))
        stream.update(width=width, height=height, pixelFormat=pix, sampleAspect=[a, b])
    if len(tags) == 1:
        stream.update(zip(('range', 'matrix', 'primaries', 'transfer'), next(iter(tags))))
    report["stream"] = stream
    if size := report.get('outputSize'):
        if len(formats) != 1 or [stream['width'], stream['height']] != size:
            errors.append("解码视频尺寸与计划不符，或中途切换尺寸。")
        if stream.get('sampleAspect') != [1, 1] or size[0]*9 != size[1]*16:
            errors.append("交付画幅需要 16:9、方形像素。")
        if stream.get('pixelFormat')!='yuv420p' or stream.get('video')!='h264' or stream.get('audio')!='aac':
            errors.append("交付编码与 4:2:0 H.264 / AAC 预设不符。")
        if tags != {('tv', 'bt709', 'bt709', 'bt709')}:
            warnings.append("色彩元数据与 Rec.709 有限范围预设不符，请复核色阶。")
        if count != report["frames"] or not actual_fps:
            errors.append("交付视频没有完整帧率与时间戳证据。")
    report["motion"] = motion.result()
    for alert in report["motion"]["alerts"]:
        warnings.append(f'{alert["shot"]} @ {alert["songSec"]:.3f}s · {alert["reason"]}')
    n = report["frames"]
    report.update(videoDuration=end, actualFps=actual_fps, ptsCount=count,
                  maxPtsErrorMs=round(1000 * worst, 3) if count else None,
                  longestRuns={k: {"frames": v[1], "startFrame": v[2]} for k, v in runs.items()},
                  pops=pops, flash={"general": general.result(), "red": red.result()})
    if not ok or not n:
        errors.append("视频流缺失或无法完整解码。")
    if n != expected:
        errors.append(f"视频实际帧数 {n}，计划帧数 {expected}。")
    if not n:
        return
    if count != n:
        warnings.append("未取得全部显示时间戳，无法完整核对帧间隔。")
    if worst > max(0.001, 0.1 / fps) or (end is not None and abs(end - expected / fps) > 0.5 / fps):
        errors.append("视频显示时间或时长与计划不符。")
    if actual_fps and abs(actual_fps - fps) > 0.01:
        errors.append(f"视频实际帧率 {actual_fps:g}，计划帧率 {fps:g}。")
    if runs["black"][1] == n:
        errors.append("片段全程近黑。")
    elif runs["black"][1] >= fps / 2:
        warnings.append("连续近黑画面达到半秒，请复查是否为有意留黑。")
    elif runs["dark"][1] >= fps or runs["dark"][1] == n:
        warnings.append("画面持续偏暗，请检查暗部可读性。")
    if runs["still"][1] >= 2 * fps:
        warnings.append("存在至少两秒近似静帧，请排查画面停滞。")
    if pops["count"]:
        warnings.append(f"发现 {pops['count']} 个疑似单帧突变，需逐帧复核。")
    for name, metric in (("亮度", general), ("红色", red)):
        if metric.peak > 6:
            when = report['startSec'] + metric.first / fps
            related = [s['id'] for s in story.get('shots', []) if s['at'] < when + 1 and s.get('end', math.inf) > when]
            errors.append(f"检测到大面积高频{name}闪烁风险，窗口起于帧 {metric.first}，歌曲 {when:.3f}s {' / '.join(related)}，请调整镜头并重新检测。")


def _lag(clip, reference, sr):
    """Positive lag means the encoded audio is late. Reject weak or competing peaks."""
    n = len(clip)
    if n < sr // 5:
        return None
    x, y = (v - v.mean(axis=0) for v in (clip, reference))
    max_lag = min(sr // 4, n // 4)
    pos = np.arange(-max_lag, max_lag + 1)
    cross = sum(correlate(a, b, method="fft")[pos + n - 1] for a, b in zip(x.T, y.T))
    # Normalise over the overlap only; a repeating sine should not appear well aligned.
    def energy(z, shift):
        cs = np.r_[0., np.cumsum((z * z).sum(axis=1), dtype=float)]
        return cs[np.minimum(n, n + shift)] - cs[np.maximum(0, shift)]
    denominator = np.sqrt(energy(x, pos) * energy(y, -pos))
    score = cross / np.maximum(denominator, n * 1e-9)
    i = int(score.argmax())
    alternative = score[np.abs(pos - pos[i]) > sr * 0.002].max()
    if score[i] < 0.55 or alternative > 0.95 * score[i] or abs(pos[i]) == max_lag:
        return None
    return float(pos[i] * 1000 / sr), float(score[i])


def _audio(ff, src, clip, start, duration, fps, report):
    errors, warnings = report["errors"], report["warnings"]
    sr, channels = src.samplerate, src.channels
    total, peak, ref_peak = 0, 0, 0
    best = [None] * 3
    missing, mismatches, channel_peaks, windows = [], [], np.zeros(channels), []

    def chunk(raw):
        nonlocal total, peak, ref_peak
        x = np.frombuffer(raw, dtype="<f4").reshape(-1, channels)
        peak = max(peak, float(np.abs(x).max()))
        channel_peaks[:] = np.maximum(channel_peaks, np.max(np.abs(x), axis=0))
        clip_time = total / sr
        first = total + round(start * sr)
        third = min(2, int(3 * total / sr / duration))
        total += len(x)
        if first >= src.frames or first + len(x) <= 0:
            return
        src.seek(max(0, first))
        x = x[max(0, -first):]
        y = src.read(len(x), dtype="float32", always_2d=True)
        if len(y):
            ref_peak = max(ref_peak, float(np.abs(y).max()))
            # Use every block including the tail, not just the best match in a third.
            for i in range(0, len(y), sr//8):
                a = x[i:min(i+sr//8,len(y))]
                b = y[i:i+len(a)]
                if len(a)<sr//32:
                    continue
                src_rms = np.sqrt(np.mean(b*b, axis=0))
                out_rms = np.sqrt(np.mean(a*a, axis=0))
                if np.any((src_rms>.002)&(out_rms<.03*src_rms)):
                    missing.append(round(clip_time+i/sr,4))
            match = _lag(x[:len(y)], y, sr)
            if match:
                windows.append({"clipSec":round(clip_time,4),"lagMs":round(match[0],3),"correlation":round(match[1],5)})
            elif len(y)>=sr//2 and np.std(y)>.004:
                similarity = float(np.sum(x[:len(y)]*y)/max(1e-10,np.linalg.norm(x[:len(y)])*np.linalg.norm(y)))
                if similarity < .6:
                    mismatches.append(round(clip_time,4))
            if match and (best[third] is None or match[1] > best[third][1]):
                best[third] = (*match, clip_time + max(0, -first) / sr)

    ok = _decode(ff, clip, ["-map", "0:a:0", "-af", f"aresample={sr}:first_pts=0",
                            "-ac", str(channels), "-f", "f32le"], 3 * sr * channels * 4, chunk)
    lags = [round(v[0], 3) for v in best if v]
    audio = report["audio"] = {
        "samples": total, "duration": total / sr, "peak": peak, "sampleRate": sr,
        "channelPeaks":channel_peaks.tolist(), "dropoutTimes":missing[:40], "mismatchTimes":mismatches[:40],
        "measuredWindows":windows,
        "lagMs": round(float(np.median(lags)), 3) if lags else None, "reason": None,
        "windows": [{"clipSec": round(v[2], 4), "lagMs": round(v[0], 3),
                     "correlation": round(v[1], 4)} for v in best if v],
    }
    if not ok or not total:
        audio["reason"] = "音轨缺失或无法完整解码。"
        errors.append(audio["reason"])
        return
    if missing:
        errors.append(f"音轨局部疑似丢声，首次 {missing[0]}s，请检查左右声道和尾音。")
    if mismatches:
        errors.append(f"输出与混音不匹配，首次 {mismatches[0]}s，请检查音轨与时间范围。")
    if any(abs(w["lagMs"])>max(40,1500/fps) for w in windows):
        errors.append("某一音频窗口的同步偏差超限。")
    if peak>1.0001:
        warnings.append("AAC 解码峰值超过满幅，请降低混音电平或检查削波。")
    if abs(total / sr - duration) > max(0.045, 1.5 / fps):
        errors.append("音轨解码时长与计划不符。")
    if start >= src.frames / sr or start + duration <= 0:
        audio["reason"] = "计划时段与源音频无交集。"
        errors.append(audio["reason"])
        return
    if peak < 1e-5 and ref_peak > 1e-4:
        errors.append("源音频有声，但成片音轨近乎静音。")
    if not lags:
        audio["reason"] = ("对应源片段近乎静音。" if ref_peak < 1e-5 else
                           "片段过短、相关性不足或存在多个相近峰值。")
        warnings.append("无法可靠估计音轨偏移。" + audio["reason"])
    elif max(map(abs, lags)) > max(40, 1500 / fps):
        errors.append("源音频与成片音轨存在明显时间偏移。")
    elif max(map(abs, lags)) > 1000 / fps:
        warnings.append("音轨偏移估计超过一帧，请听检。")


def inspect(ff, source, clip, fps, frames, start, story=None, size=None):
    if not (0 < fps <= 240 and frames > 0 and math.isfinite(start)):
        raise ValueError("Invalid timing parameters.")
    report = {"errors": [], "warnings": [], "frames": 0, "expectedFrames": frames,
              "fps": fps, "expectedDuration": frames / fps, "startSec": start,
              "limits": "64×36 缩略帧启发式筛查，不能代替闪光安全评估、审片或听检。音轨偏移正值表示成片较晚。"}
    if size:
        report["outputSize"] = list(size)
    _video(ff, clip, fps, frames, report, story or {})
    with sf.SoundFile(str(source)) as src:
        _audio(ff, src, clip, start, frames / fps, fps, report)
    return report


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    for key in ("ffmpeg", "source", "clip"):
        cli.add_argument(key, type=Path)
    cli.add_argument("fps", type=float)
    cli.add_argument("frames", type=int)
    cli.add_argument("startSec", type=float)
    cli.add_argument("report", type=Path)
    cli.add_argument("--story", type=Path)
    cli.add_argument("--size", type=int, nargs=2)
    args = cli.parse_args()
    if args.report.resolve() in {p.resolve() for p in (args.ffmpeg, args.source, args.clip)}:
        cli.error("The report cannot replace an input file.")
    result = inspect(args.ffmpeg, args.source, args.clip, args.fps, args.frames, args.startSec, json.loads(args.story.read_text(encoding="utf-8-sig")) if args.story else None, args.size)
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(result, ensure_ascii=False, allow_nan=False, indent=2), encoding="utf-8")
