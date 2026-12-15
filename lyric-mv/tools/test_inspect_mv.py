"""Integration tests built solely from temporary synthetic audio and frames."""

import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import numpy as np
import soundfile as sf

if __package__:
    from . import inspect_mv
else:
    import inspect_mv


ROOT = Path(__file__).resolve().parent.parent
FF = ROOT / "node_modules" / "ffmpeg-static" / ("ffmpeg.exe" if sys.platform=="win32" else "ffmpeg")
SR = 48000
FPS = 30


class ClipTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.wav = Path(temp.name) / "测试音频.wav"
        self.clip = self.wav.with_suffix(".mp4")
        self.samples = np.random.default_rng(2147).normal(0, 0.05, (SR * 6, 2))
        sf.write(str(self.wav), self.samples, SR)

    def render(self, colors, offset=0.5, audio=True, delay=0):
        pixels = np.broadcast_to(np.uint8(colors)[:, None, None, :], (len(colors), 36, 64, 3))
        args = [str(FF), "-nostdin", "-hide_banner", "-v", "error", "-y",
                "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "64x36", "-framerate", str(FPS), "-i", "pipe:0"]
        if audio:
            args += ["-ss", str(offset), "-i", str(self.wav), "-af",
                     f"adelay={delay}:all=1", "-c:a", "aac", "-b:a", "192k"]
        args += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-t", str(len(colors) / FPS), str(self.clip)]
        subprocess.run(args, input=pixels.tobytes(), check=True)
        return inspect_mv.inspect(FF, self.wav, self.clip, FPS, len(colors), offset)

    def test_healthy_clip_and_measured_lag(self):
        colors = [[i + 30, 120, 180] for i in range(99)]
        ok = self.render(colors)
        self.assertEqual(ok["errors"], [])
        self.assertEqual(ok["frames"], 99)
        self.assertEqual(ok["ptsCount"], 99)
        self.assertAlmostEqual(ok["videoDuration"], 3.3, places=4)
        self.assertLess(abs(ok["audio"]["lagMs"]), 1)
        late = self.render(colors, delay=100)
        self.assertAlmostEqual(late["audio"]["lagMs"], 100, delta=1)
        self.assertTrue(late["errors"])

    def test_subsecond_flicker_and_pops(self):
        for color, key in [([255] * 3, "general"), ([255, 0, 0], "red")]:
            with self.subTest(key=key):
                data = self.render([[0, 0, 0], color] * 6)
                self.assertGreater(data["flash"][key]["maxPerSecond"], 3)
                self.assertGreater(data["pops"]["count"], 0)
                self.assertTrue(data["errors"])

    def test_missing_audio_black_frozen_and_cli(self):
        data = self.render([[0, 0, 0]] * 70, audio=False)
        self.assertEqual(data["audio"]["samples"], 0)
        self.assertEqual(data["longestRuns"]["black"]["frames"], 70)
        self.assertEqual(data["longestRuns"]["still"]["frames"], 70)
        self.assertGreaterEqual(len(data["errors"]), 2)
        out = self.wav.with_suffix(".json")
        subprocess.run([sys.executable, "-B", str(Path(inspect_mv.__file__)), str(FF),
                        str(self.wav), str(self.clip), "60", "150", "0.5", str(out)], check=True)
        report = json.loads(out.read_text(encoding="utf-8"))
        self.assertEqual(report["frames"], 70)
        self.assertGreater(len(report["errors"]), len(data["errors"]))

    def test_output_geometry_is_measured_before_downscaling(self):
        self.render([[55+i,165,45] for i in range(35)])
        bad = inspect_mv.inspect(FF, self.wav, self.clip, FPS, 35, .5, size=(3840,2160))
        self.assertEqual(bad["stream"]["width"],64)
        self.assertEqual(bad["stream"]["height"],36)
        self.assertIn("尺寸","".join(bad['errors']))

    def test_stereo_local_dropout_even_with_other_channel(self):
        altered = self.wav.with_name("drop.wav")
        x = self.samples[:3*SR].copy()
        x[SR:SR*17//10,1]=0
        sf.write(str(altered), x, SR)
        subprocess.run([str(FF), "-v", "error", "-nostdin", "-f", "lavfi", "-i",
            "color=teal:s=64x36:r=30:d=3", "-i", str(altered), "-map", "0:v", "-map", "1:a",
            "-c:v", "libx264", "-c:a", "aac", "-t", "3", str(self.clip)], check=True)
        r = inspect_mv.inspect(FF, self.wav, self.clip, FPS, 90, 0)
        self.assertTrue(r['audio']['dropoutTimes'])
        self.assertTrue(any('丢声' in msg for msg in r['errors']))

    def test_short_silence_and_ambiguous_signals(self):
        sf.write(str(self.wav), np.zeros((SR, 2)), SR)
        data = self.render([[4, 8, 12]] * 4)
        self.assertIsNone(data["audio"]["lagMs"])
        self.assertTrue(data["audio"]["reason"])
        self.assertTrue(data["warnings"])
        self.assertEqual(data["errors"], [])
        sine = np.sin(2 * np.pi * 440 * np.arange(SR) / SR)[:, None]
        self.assertIsNone(inspect_mv._lag(sine, sine, SR))


if __name__ == "__main__":
    unittest.main()
