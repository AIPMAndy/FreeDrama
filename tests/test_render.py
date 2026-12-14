import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import render


class RendererTest(unittest.TestCase):
    def test_roughcut(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "assets"
            root.mkdir()
            for name, color, rate in [("a.mp4", "blue", 24), ("b.mp4", "red", 25)]:
                subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi",
                                "-i", f"color=c={color}:s=160x120:r={rate}:d=1",
                                "-c:v", "libx264", "-pix_fmt", "yuv420p", str(root / name)], check=True)
            data = {"schema": "freedrama-timeline/1", "ratio": "9:16", "shots": [
                {"startMs": 0, "endMs": 1500, "durationMs": 1500, "video": "a.mp4"},
                {"startMs": 1500, "endMs": 3000, "durationMs": 1500, "video": "b.mp4"}]}
            output = Path(tmp) / "rough.mp4"
            render.render(data, root, output)
            meta = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams",
                                                       "-show_format", "-of", "json", str(output)]))
            video = next(s for s in meta["streams"] if s["codec_type"] == "video")
            self.assertEqual((video["width"], video["height"], video["codec_name"]), (720, 1280, "h264"))
            self.assertTrue(any(s["codec_name"] == "aac" for s in meta["streams"]))
            self.assertAlmostEqual(float(meta["format"]["duration"]), 3, delta=.15)
            with self.assertRaises(ValueError):
                render.render(data, root, output)
            data["shots"][0]["video"] = "../rough.mp4"
            with self.assertRaises(ValueError):
                render.validate(data, root)
            data["shots"][0]["video"] = "a.mp4"
            data["shots"][1]["startMs"] = 1
            with self.assertRaises(ValueError):
                render.validate(data, root)


if __name__ == "__main__":
    unittest.main()
