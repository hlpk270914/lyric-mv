"""Synthetic fixtures only. Run using: python -B tools/test_analyze.py"""

import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

import numpy as np
import soundfile as sf

if __package__:
    from . import analyze
else:
    import analyze


SR = 48000


def clicks(duration, times):
    track = np.zeros(round(SR * duration))
    x = np.arange(round(0.05 * SR)) / SR
    pulse = 0.6 * np.sin(2 * np.pi * 440 * x) * np.exp(-120 * x)
    for t in times:
        first = round(t * SR)
        region = track[first:first + len(pulse)]
        region += pulse[:len(region)]
    return track


class AudioTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.wav = Path(temp.name) / "合成 节拍.wav"

    def measure(self, samples, sr=SR):
        sf.write(str(self.wav), samples, sr, subtype="PCM_16")
        data = analyze.analyze(self.wav)
        self.assertEqual(data["duration"], len(samples) / sr)
        self.assertEqual(data["frames"], (len(samples) * 60 + sr - 1) // sr)
        self.assertEqual(data["sampleRate"], sr)
        self.assertEqual(data["fps"], 60)
        for k in ("rms", "low", "mid", "high"):
            self.assertEqual(len(data[k]), data["frames"])
            self.assertTrue(all(0 <= x <= 1 for x in data[k]))
        for hit in data["onsets"]:
            self.assertTrue(0 <= hit["s"] <= 1 and 0 <= hit["t"] < data["duration"])
        self.assertEqual(data["beats"], sorted(set(data["beats"])))
        self.assertLessEqual(set(data["beats"]), {hit["t"] for hit in data["onsets"]})
        json.dumps(data, allow_nan=False)
        return data

    def test_opposed_stereo_variable_pulse(self):
        expected = np.r_[np.arange(0, 7, 0.5), np.arange(7, 14, 0.4)]
        track = clicks(14, expected)
        data = self.measure(np.column_stack([track, -track]))
        self.assertGreater(max(data["rms"]), 0.9)
        np.testing.assert_allclose(data["beats"], expected, atol=1 / 60)
        self.assertEqual([s["bpm"] for s in data["beatInfo"]["segments"]], [120, 150])
        self.assertTrue(data["warnings"])

    def test_acceleration(self):
        expected = np.cumsum(np.linspace(0.7, 0.33, 22))
        data = self.measure(clicks(12, expected))
        np.testing.assert_allclose(data["beats"], expected, atol=1 / 60)

    def test_unmetered_attacks_are_not_a_grid(self):
        # Fixed simulation seed, with independently jittered intervals.
        times = np.cumsum(np.random.default_rng(92).uniform(0.1, 0.6, 200))
        data = self.measure(clicks(60, times))
        self.assertGreater(len(data["onsets"]), 100)
        self.assertEqual(data["beats"], [])
        self.assertIsNone(data["bpm"])

    def test_breaks_do_not_receive_synthetic_beats(self):
        expected = np.r_[np.arange(0.25, 3, 0.5), np.arange(7, 10, 0.5)]
        data = self.measure(clicks(10, expected))
        np.testing.assert_allclose(data["beats"], expected, atol=1 / 60)
        self.assertEqual(data["bpm"], 120)

    def test_silent_and_subframe_input(self):
        for n in [1, 799, 800, 801, 256 * 400, 256 * 400 + 1]:
            with self.subTest(n=n):
                data = self.measure(np.zeros(n))
                self.assertIsNone(data["bpm"])
                self.assertEqual(data["beats"], [])
                self.assertEqual(data["onsets"], [])
                self.assertTrue(data["warnings"])
                self.assertEqual(sum(data["rms"]), 0)
        self.assertEqual(self.measure(np.array([0.5]))["beats"], [])

    def test_steady_tone_noise_and_sparse_transients(self):
        rng = np.random.default_rng(806)
        for x in [np.sin(2 * np.pi * 440 * np.arange(5 * SR) / SR) * 0.2,
                  rng.normal(0, 0.016, 15 * SR),
                  clicks(6, [0.12, 1.95, 2.65, 5.7])]:
            data = self.measure(x)
            self.assertEqual(data["beats"], [])
            self.assertIsNone(data["bpm"])

    def test_frequency_bands_and_secondary_rate(self):
        sr = 44100
        x = np.arange(sr) / sr
        samples = np.concatenate([0.25 * np.sin(2 * np.pi * freq * x) for freq in [90, 600, 6000]])
        data = self.measure(samples, sr)
        for i, name in enumerate(("low", "mid", "high")):
            self.assertGreater(data[name][i * 60 + 30], 0.95)
            self.assertLess(data[name][(i + 1) % 3 * 60 + 30], 0.1)

    def test_cli_preserves_source_and_publishes_json(self):
        sf.write(str(self.wav), clicks(4, np.arange(0.1, 4, 0.5)), SR)
        original = self.wav.read_bytes()
        out = self.wav.parent / "数据" / "analysis.json"
        command = [sys.executable, "-B", str(Path(analyze.__file__)), str(self.wav)]
        subprocess.run(command + [str(out)], check=True, capture_output=True)
        self.assertEqual(json.loads(out.read_text(encoding="utf-8"))["bpm"], 120)
        bad = subprocess.run(command + [str(self.wav)], capture_output=True)
        self.assertNotEqual(bad.returncode, 0)
        self.assertEqual(self.wav.read_bytes(), original)


if __name__ == "__main__":
    unittest.main()
