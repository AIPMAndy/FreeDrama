#!/usr/bin/env python3
"""FreeDrama local rough-cut renderer. Python 3.9+, FFmpeg and FFprobe."""
import argparse
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path, PureWindowsPath

SIZES = {"9:16": (720, 1280), "16:9": (1280, 720), "1:1": (720, 720)}
VIDEO = {".mp4", ".mov", ".mkv", ".webm", ".m4v"}
AUDIO = {".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg", ".opus"}


def asset(root, value, suffixes):
    if not isinstance(value, str) or not value.strip() or "\x00" in value:
        raise ValueError("Missing or invalid media path")
    path = Path(value)
    if path.is_absolute() or PureWindowsPath(value).drive or ":" in value:
        raise ValueError("Media paths must be relative to --assets")
    resolved = (root / path).resolve(strict=True)
    try:
        resolved.relative_to(root)
    except ValueError:
        raise ValueError("Media path escapes --assets") from None
    if not resolved.is_file() or resolved.suffix.lower() not in suffixes:
        raise ValueError(f"Unsupported media file: {value}")
    return resolved


def validate(data, root):
    if not isinstance(data, dict) or data.get("schema") != "freedrama-timeline/1":
        raise ValueError("Expected FreeDrama timeline JSON (freedrama-timeline/1)")
    ratio, shots = data.get("ratio"), data.get("shots")
    if ratio not in SIZES or not isinstance(shots, list) or not 1 <= len(shots) <= 500:
        raise ValueError("Invalid ratio or shot count")
    out, cursor = [], 0
    for i, shot in enumerate(shots, 1):
        if not isinstance(shot, dict):
            raise ValueError(f"Shot {i}: invalid object")
        ms = shot.get("durationMs")
        if type(ms) is not int or not 1000 <= ms <= 120000:
            raise ValueError(f"Shot {i}: duration must be 1–120 seconds")
        if shot.get("startMs") != cursor or shot.get("endMs") != cursor + ms:
            raise ValueError(f"Shot {i}: discontinuous timeline")
        cursor += ms
        if cursor > 3600000:
            raise ValueError("Rough cut is limited to one hour")
        video = asset(root, shot.get("video"), VIDEO)
        audio = asset(root, shot["audio"], AUDIO) if shot.get("audio") else None
        out.append((ms / 1000, video, audio))
    return SIZES[ratio], out


def run(args):
    subprocess.run([str(x) for x in args], check=True, stdin=subprocess.DEVNULL)


def has_stream(path, kind):
    result = subprocess.run(["ffprobe", "-v", "error", "-protocol_whitelist", "file,pipe",
                             "-select_streams", kind + ":0", "-show_entries", "stream=index",
                             "-of", "csv=p=0", str(path)], check=True,
                            stdout=subprocess.PIPE, text=True, stdin=subprocess.DEVNULL)
    return bool(result.stdout.strip())


def render(data, root, output):
    root = Path(root).resolve(strict=True)
    output = Path(output).absolute()
    if output.suffix.lower() != ".mp4" or output.exists() or output.is_symlink():
        raise ValueError("Choose a new .mp4 output path; existing files are never overwritten")
    if not root.is_dir() or not output.parent.is_dir():
        raise ValueError("Asset and output directories must exist")
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        raise ValueError("Install FFmpeg and FFprobe first")
    (width, height), shots = validate(data, root)
    # Validate all streams before encoding any shot.
    sources = []
    for duration, video, audio in shots:
        if not has_stream(video, "v"):
            raise ValueError(f"No video stream: {video.name}")
        if audio and not has_stream(audio, "a"):
            raise ValueError(f"No audio stream: {audio.name}")
        sources.append((duration, video, audio, has_stream(video, "a")))
    with tempfile.TemporaryDirectory(prefix="freedrama-", dir=output.parent) as tmp:
        tmp = Path(tmp)
        names = []
        for i, (duration, video, audio, embedded) in enumerate(sources, 1):
            name = f"shot-{i:04d}.mp4"
            names.append(name)
            args = ["ffmpeg", "-nostdin", "-v", "error", "-y", "-filter_complex_threads", "1",
                    "-protocol_whitelist", "file,pipe", "-i", video]
            if audio:
                args += ["-protocol_whitelist", "file,pipe", "-i", audio]
                stream = "1:a:0"
            elif embedded:
                stream = "0:a:0"
            else:
                args += ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
                stream = "1:a:0"
            vf = (f"[0:v:0]scale={width}:{height}:force_original_aspect_ratio=decrease:"
                  f"force_divisible_by=2,pad={width}:{height}:(ow-iw)/2:(oh-ih)/2,setsar=1,"
                  f"fps=30,tpad=stop_mode=clone:stop_duration={duration},trim=duration={duration},"
                  "setpts=PTS-STARTPTS[v]")
            af = (f"[{stream}]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
                  f"apad,atrim=duration={duration},asetpts=PTS-STARTPTS[a]")
            run(args + ["-filter_complex", vf + ";" + af, "-map", "[v]", "-map", "[a]",
                        "-c:v", "libx264", "-preset", "fast", "-crf", "20", "-pix_fmt", "yuv420p",
                        "-threads", "2", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2",
                        "-t", str(duration), tmp / name])
            print(f"Rendered shot {i}/{len(sources)}", flush=True)
        listing = tmp / "concat.txt"
        listing.write_text("".join(f"file '{name}'\n" for name in names), encoding="utf-8")
        result = tmp / "rough-cut.mp4"
        run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "1",
             "-i", listing, "-c", "copy", "-movflags", "+faststart", result])
        # Same-filesystem hard link publishes atomically and cannot overwrite another file.
        os.link(result, output)
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("timeline", type=Path)
    parser.add_argument("--assets", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    try:
        if args.timeline.stat().st_size > 10 * 1024 * 1024:
            raise ValueError("Timeline JSON exceeds 10 MB")
        data = json.loads(args.timeline.read_text(encoding="utf-8-sig"))
        print(render(data, args.assets, args.output))
    except (ValueError, OSError, subprocess.CalledProcessError) as exc:
        parser.exit(1, f"FreeDrama: {exc}\n")


if __name__ == "__main__":
    main()
