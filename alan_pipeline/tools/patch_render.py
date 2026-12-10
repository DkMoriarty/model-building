"""Re-render only a time window of an episode and patch it into the finished video.

    python tools/patch_render.py --episode first_star --from 60.0 --to 68.5

Use it when a change is local in time: one beat, one label, one move. It runs
the strict probe (so late beats still fail), renders only frames in the
window, overlays them onto output_renders/<video>.mp4 frame-exactly, and
remuxes the current master.wav. A change that touches the whole film (the
figure rig, the camera, the timeline length) still needs a full render: the
tool refuses if the episode's frame count no longer matches the video.

Then run the frame audit as usual.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 60


def frames_of(video: str) -> int:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v:0",
         "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", video],
        capture_output=True, text=True, check=True).stdout.strip()
    return int(out)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--episode", required=True)
    ap.add_argument("--from", dest="t0", type=float, required=True, help="seconds")
    ap.add_argument("--to", dest="t1", type=float, required=True, help="seconds")
    ap.add_argument("--video", help="video name (default: the episode name)")
    a = ap.parse_args()

    name = a.video or a.episode
    video = os.path.join(ROOT, "output_renders", f"{name}.mp4")
    audio = os.path.join(ROOT, "audio", a.episode, "master.wav")
    frames_dir = os.path.join(ROOT, "output_renders", a.episode)
    if not os.path.exists(video):
        sys.exit(f"no {video}: do one full render first")

    cues = json.load(open(os.path.join(ROOT, "audio", a.episode, "cues.json")))
    duration = cues.get("duration") or cues.get("meta", {}).get("duration")
    have = frames_of(video)
    if duration is not None and abs(have - round(duration * FPS)) > 2:
        sys.exit(f"the video has {have} frames but the timeline is {duration:.2f} s: timing changed, render it in full")

    f0 = max(0, math.floor(a.t0 * FPS))
    f1 = min(have - 1, math.ceil(a.t1 * FPS))
    shutil.rmtree(frames_dir, ignore_errors=True)
    subprocess.run(["node", "scripts/render.mjs", f"--project={a.episode}", "--strict",
                    f"--frames={f0}-{f1}", "--keep-frames"], cwd=ROOT, check=True)

    tmp = video.replace(".mp4", ".patch.mp4")
    pattern = os.path.join(frames_dir, "%06d.png")
    flt = (f"[1:v]setpts=PTS-STARTPTS+{f0}/{FPS}/TB[p];"
           f"[0:v][p]overlay=eof_action=pass:enable='between(n,{f0},{f1})'[v]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video,
                    "-framerate", str(FPS), "-start_number", str(f0), "-i", pattern,
                    "-i", audio, "-filter_complex", flt, "-map", "[v]", "-map", "2:a",
                    "-c:v", "libx264", "-crf", "14", "-preset", "medium", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", tmp], check=True)
    os.replace(tmp, video)
    shutil.rmtree(frames_dir, ignore_errors=True)
    print(f"patched frames {f0}-{f1} ({a.t0:.2f}-{a.t1:.2f} s) into {video}")


if __name__ == "__main__":
    main()
