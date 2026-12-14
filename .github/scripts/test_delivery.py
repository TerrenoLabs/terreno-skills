"""Exercise the shipped selection audit through its documented stdin interface."""
import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[2]
ROW = dict(revision="abc", environment="web", full=["a", "b"], selected=["a"], failed=["a"])


class SelectionAudit(unittest.TestCase):
    def test_distributions(self):
        source = ROOT / "skills/affected-tests/scripts/audit.py"
        for path in [*ROOT.glob("plugins/*/skills/affected-tests/scripts/audit.py"),
                     ROOT / "skills/delivery/references/affected-tests/scripts/audit.py"]:
            self.assertEqual(source.read_bytes(), path.read_bytes())
        for rows, status in [
            ([ROW], 0),
            ([ROW, dict(ROW, environment="mobile", failed=["b"])], 1),
            ([dict(ROW, failed=[])], 2),
            ([dict(ROW, failed=["absent"])], 2),
            ([dict(ROW, selected=["a", "a"])], 2),
            ([ROW, ROW], 2),
            ([], 2),
        ]:
            with self.subTest(rows=rows):
                result = subprocess.run([sys.executable, str(source)], input=json.dumps(rows),
                                        text=True, capture_output=True)
                self.assertEqual(result.returncode, status, result.stderr)
                if status == 1:
                    self.assertEqual(json.loads(result.stdout)["misses"],
                                     [dict(revision="abc", environment="mobile", test="b")])


if __name__ == "__main__":
    unittest.main()
