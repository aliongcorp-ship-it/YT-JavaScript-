"""Regression checks for the procedural sound palette and stereo mixing."""
import importlib.util
from pathlib import Path
import unittest
from unittest.mock import patch
import numpy as np

spec = importlib.util.spec_from_file_location('assemble', Path(__file__).resolve().parents[1] / 'pipeline' / 'assemble.py')
a = importlib.util.module_from_spec(spec)
spec.loader.exec_module(a)

class EffectsTest(unittest.TestCase):
    def test_palette_is_finite_bounded_and_varied(self):
        for kind in ('tick', 'pop', 'keypop', 'ding', 'thud', 'error', 'chime', 'whoosh', 'click'):
            with self.subTest(kind=kind):
                rng = np.random.default_rng(7)
                first, second = a.sfx(kind, 0, rng), a.sfx(kind, 0, rng)
                self.assertTrue(np.isfinite(first).all())
                self.assertGreater(np.max(np.abs(first)), .005)
                self.assertLess(np.max(np.abs(first)), .6)
                self.assertFalse(np.array_equal(first, second))
                np.testing.assert_array_equal(first, a.sfx(kind, 0, np.random.default_rng(7)))

    def test_mixer_reproducible_and_stereo(self):
        duration = 2.0
        t = np.arange(int(duration * a.SR)) / a.SR
        voice = .1 * np.sin(2 * np.pi * 190 * t)
        events = [{"type": "click", "t": .2}, {"type": "error", "t": .8}]
        vo = {"topic": "test", "chapters": [{"start": 0}]}
        with patch.object(a, "decode", return_value=voice), patch.object(a, "make_music", return_value=np.zeros((len(t), 2))):
            mix, report = a.build_audio(vo, events, duration)
            again, _ = a.build_audio(vo, events, duration)
        self.assertEqual(mix.shape, (len(t), 2))
        self.assertTrue(np.isfinite(mix).all())
        self.assertFalse(np.array_equal(mix[:, 0], mix[:, 1]))
        np.testing.assert_array_equal(mix, again)
        self.assertEqual(report["sfx_events"], 2)

    def test_unknown_kind_rejected(self):
        with self.assertRaises(ValueError):
            a.sfx('missing', 0, np.random.default_rng(1))

if __name__ == '__main__':
    unittest.main()
