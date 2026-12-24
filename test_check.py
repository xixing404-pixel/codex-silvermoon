import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from check import ROOT, luminance


class ThemeChecks(unittest.TestCase):
    def cli(self, *paths):
        return subprocess.run([sys.executable, str(ROOT / "check.py"), *paths],
                              capture_output=True, text=True)

    def test_defaults(self):
        result = self.cli()
        self.assertEqual(result.returncode, 0)
        self.assertEqual(result.stdout.count(" to 1"), 10)
        self.assertEqual(luminance("#000000"), 0)
        self.assertEqual(luminance("#ffffff"), 1)

    def test_files(self):
        raw = (ROOT / "dark.txt").read_text(encoding="utf8")
        obj = json.loads(raw.split(":", 1)[1])
        with tempfile.TemporaryDirectory() as folder:
            p = Path(folder) / "theme.json"
            p.write_text(json.dumps(obj), encoding="utf-8-sig")
            self.assertEqual(self.cli(p).returncode, 0)
            for bad in ["null", "{", raw.replace("v1:", "v2:"), raw.replace("dark", "auto"),
                        raw.replace("#E6EBFF", "#15182B"), raw.replace("#15182B", "blue")]:
                with self.subTest(bad=bad[:30]):
                    p.write_text(bad, encoding="utf8")
                    result = self.cli(p, ROOT / "light.txt")
                    self.assertEqual(result.returncode, 1)
                    self.assertIn("FAIL theme.json", result.stdout)
                    self.assertIn("light.txt", result.stdout)
                    self.assertNotIn("Traceback", result.stderr)


if __name__ == "__main__":
    unittest.main()
