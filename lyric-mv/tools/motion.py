"""Temporal diagnostics on decoded pictures. These are triage hints, never visual signoff."""
import math
import numpy as np
from scipy.fft import rfft2, irfft2


def shift(a, b):
    # Phase correlation measures the dominant image translation where it has a distinct peak.
    if min(a.shape) < 8 or min(a.std(), b.std()) < 4:
        return None
    edge = np.outer(np.hanning(a.shape[0]), np.hanning(a.shape[1])).astype("float32")
    cross = rfft2((b - b.mean()) * edge) * np.conj(rfft2((a - a.mean()) * edge))
    corr = irfft2(cross / np.maximum(np.abs(cross), 1e-4), s=a.shape)
    y, x = np.unravel_index(np.argmax(corr), a.shape)
    if corr[y, x] < .19:
        return None
    h, w = a.shape
    return int(x if x <= w//2 else x-w), int(y if y <= h//2 else y-h)


def longest(values):
    length = best = 0
    first = None
    for index, flag in enumerate(values):
        length = length+1 if flag else 0
        if length > best:
            first, best = index+1-length, length
    return first, best


class Motion:
    def __init__(self, story, start, fps):
        self.fps, self.start = fps, start
        self.shots = story.get('shots', [])
        self.index = -1
        self.rows = []
        self.examples = []
        self.alerts = []
        self.prior = self.old = self.vector = None

    def push(self, n, rgb):
        t = self.start + n/self.fps
        while self.index+1 < len(self.shots) and self.shots[self.index+1]["at"] <= t+1e-8:
            self.index += 1
        s = self.shots[self.index] if self.index >= 0 else {"id": "clip", "at": self.start}
        if not self.rows or self.row["id"] != s["id"]:
            self.prior = self.old = self.vector = None
            self.row = {"id": s["id"], "first": n, "frames": 0, "cast": s.get("cast"),
                        "source": s.get("script") or s.get("style"), "layers": [l["id"] for l in s.get("layers", [])],
                        "region": s.get("motionRegion", [0, 0, 1, 1]), "pops": [], "reversals": [],
                        "deltas": [], "jumps": [], "performance": s.get("performance")}
            self.rows.append(self.row)
        row = self.row
        row["frames"] += 1
        x, y, w, h = row["region"]
        H, W, _ = rgb.shape
        region = rgb[int(y*H):math.ceil((y+h)*H), int(x*W):math.ceil((x+w)*W)].astype(np.float32)
        now = region[:,:,0]*.213+region[:,:,1]*.715+region[:,:,2]*.072
        if row["frames"] == 1 or abs(t-s.get('hit', s['at'])) < .5/self.fps:
            row['sample'] = rgb[::4, ::4].astype(np.float32)
        if self.prior is not None:
            diff = float(np.abs(now-self.prior).mean())
            if self.old is not None:
                floor = min(row["deltas"][-1], diff)
                if floor > 4.0 and np.abs(now-self.old).mean() < .32*floor:
                    row["pops"].append(n-1)
            row["deltas"].append(diff)
            v = shift(self.prior, now) if diff > 1.5 else None
            if v and self.vector:
                if (v[0]*self.vector[0]+v[1]*self.vector[1] < -3 and
                        abs(v[0]+self.vector[0])+abs(v[1]+self.vector[1]) <= 1):
                    row["reversals"].append(n-1)
            if v and math.hypot(*v) > min(now.shape)*.13:
                row["jumps"].append(n)
            self.vector = v
        self.old, self.prior = self.prior, now

    def result(self):
        for r in self.rows:
            d = np.array(r.pop("deltas"), dtype=float)
            sample = r.pop("sample")
            match = next((k for k, im in self.examples if np.abs(im-sample).mean() < 2.2), None)
            self.examples.append((r["id"], sample))
            f0 = r['first']
            def flag(code, n, reason):
                self.alerts.append(dict(code=code, shot=r["id"], frame=int(n),
                    songSec=round(self.start+n/self.fps, 5), source=r["source"], layers=r['layers'], reason=reason))
            if match:
                flag("repeat", f0, "抽检构图与 "+match+" 高度接近，核对重复的叙事理由")
            if len(d):
                a, count = longest(d < .4)
                r.update(meanDelta=round(float(d.mean()), 4), p95Delta=round(float(np.percentile(d, 95)), 4),
                         longestQuietFrames=count+1 if count else 1,
                         quietAt=None if a is None else f0+a,
                         changeFrames=int((d >= .5).sum()))
                if count >= self.fps*(.6 if r["performance"] == "acting" else 1.5):
                    flag("hold", f0+a, "指定检查区域长时间近静止，核对原画曝光、动作停顿或素材尾帧")
                if r["performance"] == "acting" and len(d) >= self.fps and r['changeFrames'] < 2:
                    flag("actor", f0, "表演区几乎没有可见变化，需核对动作与角色图层")
                if len(d) >= 12:
                    peak = int(np.argmax(d))
                    if d[peak] > max(28, np.median(d)*12):
                        flag('break', f0+peak+1, "镜内有显著突变，核对切点、粒子、遮挡和曝光")
                active = np.where(d >= 1.5)[0]
                if len(active) >= 8 and .18 < len(active)/len(d) < .78 and np.mean(d < .36) > .28:
                    flag('cadence', f0+int(active[0])+1, '变化帧与停顿帧交错，核对序列帧率或有意的逐格动画')
            for k, reason in [('pops','单帧突变后立刻复原'),('reversals','图像运动在相邻两帧急速反向'),('jumps','检查区域的主位移很大')]:
                if r[k]:
                    flag(k, r[k][0], reason+"，检查该帧与相邻帧")
            for k in ('pops','reversals','jumps'):
                r[k+'Count'] = len(r[k])
                r[k] = r[k][:32]
        return {"shots": self.rows, "alerts": self.alerts,
                "coordinates": "region 为归一化左、上、宽、高，默认全幅。帧号从片段零起算，songSec 是原曲绝对秒数。",
                "rules": {"quietDelta": 0.4, "actingHoldSeconds": 0.6, "defaultHoldSeconds": 1.5,
                          "changeDelta": 0.5, "repeatMeanDistance": 2.2, "phasePeakMin": 0.19,
                          "jumpShortSideFraction": 0.13, "maxRetainedIndices": 32},
                "method": "192×108 解码图，按指定区域统计亮度差与相位相关主位移。剪辑边界重新计数。变化仅代表像素变化，不能证明人物自然或准确命中音乐。"}
