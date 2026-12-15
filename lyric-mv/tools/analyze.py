"""Analyse a decoded WAV on the song clock: python tools/analyze.py input.wav output.json.

Frame i is centred at i/60 s. Stereo power is combined after FFT so that opposite
channel polarities cannot cancel. Beat *candidates* are a subset of detected attacks;
quiet sections never receive an extrapolated grid. Rates in this file are estimates.
"""

import argparse
from dataclasses import dataclass
import json
import math
import os
from pathlib import Path
import tempfile

import numpy as np
import soundfile as sf
from scipy import fft, ndimage, signal


FPS = 60
BANDS = {"low": (20, 150), "mid": (150, 2500), "high": (2500, 16000)}
WINDOW = 2048
BLOCK = 256
MIN_RUN = 5
MIN_PERIOD, MAX_PERIOD = 0.27, 1.25


def _measure(src):
    """Read a fixed-size batch of overlapping windows and keep only scalar envelopes."""
    sr = src.samplerate
    if sr % FPS or sr < 32000 or src.channels not in (1, 2):
        raise ValueError("Decode to mono or stereo 48 kHz WAV first.")
    if src.frames <= 0:
        raise ValueError("Audio has no samples.")
    # Use two substeps for attacks at 48 kHz. 44.1 kHz supports a sample-exact 60 Hz step.
    steps = 2 if sr % (FPS * 2) == 0 else 1
    hz = FPS * steps
    hop = sr // hz
    n = (src.frames + hop - 1) // hop
    envelopes = np.empty((4, (n + steps - 1) // steps), dtype=np.float32)
    flux = np.empty(n, dtype=np.float32)
    win = np.hanning(WINDOW).astype(np.float32)
    power_factor = 2 / (WINDOW * np.sum(win * win))
    freqs = fft.rfftfreq(WINDOW, 1 / sr)
    spans = [slice(*np.searchsorted(freqs, bounds)) for bounds in BANDS.values()]
    # Aggregate bins before measuring spectral flux to reduce false attacks from vibrato.
    edges = np.unique(np.searchsorted(freqs, np.geomspace(20, 16000, 49)))
    previous = np.zeros(len(edges) - 1, dtype=np.float32)
    for i in range(0, n, BLOCK):
        size = min(n - i, BLOCK)
        first = i * hop - WINDOW // 2
        last = first + (size - 1) * hop + WINDOW
        src.seek(max(0, first))
        count = min(src.frames, last) - max(first, 0)
        buf = src.read(count, dtype="float32", always_2d=True)
        if len(buf) != count or not np.isfinite(buf).all():
            raise ValueError("Invalid or truncated audio.")
        buf = np.pad(buf, ((max(0, -first), max(0, last - src.frames)), (0, 0)))
        frames = np.lib.stride_tricks.sliding_window_view(buf, WINDOW, axis=0)[::hop]
        # Power in each band is averaged over channels, not summed.
        p = np.mean(np.abs(fft.rfft(frames * win)) ** 2, axis=1) * power_factor
        view = envelopes[:, i // steps : (i + size + steps - 1) // steps]
        view[0] = np.sqrt(np.mean(frames[::steps] ** 2, axis=(1, 2)))
        for k, span in enumerate(spans, start=1):
            view[k] = np.sqrt(p[::steps, span].sum(axis=1))
        grouped = np.add.reduceat(p[:, :edges[-1]], edges[:-1], axis=1)
        levels = np.log1p(150 * np.sqrt(grouped))
        rise = np.diff(levels, axis=0, prepend=previous[None, :]).clip(min=0)
        flux[i:i + size] = np.sqrt(np.sum(rise * rise, axis=1))
        previous = levels[-1]
    return envelopes, flux, hz


def _onsets(flux, hz):
    """Pick local spectral rises. The bounded window keeps memory linear in duration."""
    width = 2 * round(0.2 * hz) + 1
    base = ndimage.median_filter(flux, size=width, mode="constant")
    mad = ndimage.median_filter(np.abs(flux - base), size=width, mode="constant")
    floor = max(0.02, 0.035 * np.percentile(flux, 99.5))
    # Padding permits real attacks at the first and last analysis frames.
    peaks, _ = signal.find_peaks(np.pad(flux, 1), distance=round(0.075 * hz))
    peaks -= 1
    peaks = peaks[flux[peaks] > base[peaks] + np.maximum(4 * mad[peaks], floor)]
    if peaks.size == 0:
        return []
    strengths = flux[peaks] - base[peaks]
    scale = np.percentile(strengths, 98)
    return [{"t": round(int(i) / hz, 6), "s": round(min(float(v / scale), 1.0), 4)}
            for i, v in zip(peaks, strengths)]


@dataclass(slots=True)
class _Run:
    a: int
    b: int
    period: float
    score: float
    length: int
    prev: "_Run | None"


def _pulses(onsets):
    """Follow local runs of attacks with similar adjacent spacing.

    No inferred hits between observations. A section can restart at a different
    rate, and intervals can change gradually within a run. Counting meter or
    distinguishing half/double time reliably still requires listening.
    """
    times = [p["t"] for p in onsets]
    weights = [p["s"] for p in onsets]
    ending = [[] for _ in times]
    candidates = []
    for j, t in enumerate(times):
        for i in range(j - 1, -1, -1):
            dt = t - times[i]
            if dt > MAX_PERIOD:
                break
            if dt < MIN_PERIOD:
                continue
            # Weak preference resolves equal subdivisions; there is no target bar length.
            score = (weights[i] + weights[j]) * 0.5 / (1 + 0.16 * abs(math.log2(dt / 0.5)))
            prev, best = None, 0.0
            tolerance = min(0.05, max(0.025, 0.07 * dt))
            for prior in ending[i]:
                error = abs(dt - prior.period) / tolerance
                if error <= 1:
                    value = prior.score - error * score * 0.55
                    if value > best:
                        prev, best = prior, value
            item = _Run(i, j, dt, score + best, prev.length + 1 if prev else 2, prev)
            ending[j].append(item)
            if item.length >= MIN_RUN:
                candidates.append(item)

    # Resolve overlapping alternative pulse trains; allow one shared boundary attack.
    taken = np.zeros(len(times), dtype=bool)
    runs = []
    for item in sorted(candidates, key=lambda x: -x.score):
        if taken[item.b - 1]:
            continue
        indices = [item.b]
        while item and not taken[item.a:item.b].any():
            indices.append(item.a)
            item = item.prev
        # With many unrelated transients, short regularly spaced subsets are
        # common by chance. Require extra support when skipping many attacks.
        skipped = indices[0] - indices[-1] + 1 - len(indices)
        required = MIN_RUN + min(5, math.ceil(1.5 * skipped / len(indices)))
        if len(indices) >= required:
            taken[indices[-1]:indices[0]] = True
            runs.append([times[i] for i in reversed(indices)])
    runs.sort()
    return runs


def analyze(path):
    with sf.SoundFile(str(path)) as src:
        levels, flux, hz = _measure(src)
        duration, sr, channels = src.frames / src.samplerate, src.samplerate, src.channels
    onsets = _onsets(flux, hz)
    runs = _pulses(onsets)
    beats = sorted({t for run in runs for t in run})
    warnings = []
    bpm = None
    if levels[0].max() == 0:
        warnings.append("输入为静音，未检测到能量或节拍。")
    elif not runs:
        warnings.append("连续规律起音不足，未推断节拍。可依据起音、歌词或手动时间点编排。")
    else:
        # Exclude gaps between runs when summarising local tempi.
        periods = np.concatenate([np.diff(run) for run in runs])
        bpm = round(60 / float(np.median(periods)), 2)
        lo, hi = np.percentile(periods, [10, 90])
        if hi > lo * 1.15:
            warnings.append("起音间隔有明显变化。请按局部节拍核对，避免使用全曲固定速度。")
    data = {
        "duration": duration, "sampleRate": sr, "channels": channels, "fps": FPS,
        "frames": levels.shape[1], "bandsHz": BANDS, "onsets": onsets,
        "beats": beats, "bpm": bpm, "warnings": warnings,
        "beatInfo": {
            "method": "local-onset-runs", "minRun": MIN_RUN, "periodSeconds": [MIN_PERIOD, MAX_PERIOD],
            "limitation": "节拍是规律起音的估计，可能漏拍或出现半速、倍速，未推断拍号与强拍。BPM 取段内拍距中位数的倒数乘以 60。",
            "segments": [{"start": r[0], "end": r[-1], "count": len(r),
                          "bpm": round(60 / float(np.median(np.diff(r))), 2)} for r in runs],
        },
        "normalization": {"percentile": 99.5, "scales": {}, "onsetPercentile": 98},
    }
    # Use a relative floor to avoid boosting a missing band's quantization noise.
    ref = max(1e-5, float(levels[0].max()) * 0.01)
    for name, values in zip(("rms", *BANDS), levels):
        scale = max(ref, float(np.percentile(values, 99.5)))
        data["normalization"]["scales"][name] = scale
        data[name] = np.round(np.clip(values.astype(float) / scale, 0, 1), 4).tolist()
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wav", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    if args.wav.resolve() == args.output.resolve():
        parser.error("The input and output paths must differ.")
    data = analyze(args.wav)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    out = tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=args.output.parent,
                                      suffix=".tmp", delete=False)
    tmp = Path(out.name)
    try:
        with out:
            json.dump(data, out, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
        os.replace(tmp, args.output)
    finally:
        tmp.unlink(missing_ok=True)
    print(f"[audio] {data['duration']:.3f}s, {data['frames']} frames, "
          f"{len(data['onsets'])} attacks, {len(data['beats'])} beat candidates, bpm={data['bpm']}")


if __name__ == "__main__":
    main()
