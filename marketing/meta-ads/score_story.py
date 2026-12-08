"""Put a licensed track under a story cut, on the beat.

    python score_story.py KEY TRACK.mp3 TEMPO START_SEC [OUT_DIR]

Re-renders the story KEY (build_story_cuts.py) with BEAT = 60 / TEMPO, so
every cut sits on the track's own beat grid with no time-stretching, then lays
the track in from START_SEC. START_SEC must be a downbeat; for a reveal card
pick it 4 beats before one of the track's drops, so the AFTER lands on the drop.
Fades: 0.08s in, 0.6s out against the finished video's real length, and
loudness normalized to -14 LUFS (Instagram's playback level).
"""
import os, subprocess, sys

import imageio_ffmpeg

HERE = os.path.dirname(os.path.abspath(__file__))
FF = imageio_ffmpeg.get_ffmpeg_exe()


def duration(path):
    r = subprocess.run([FF, "-i", path], capture_output=True, text=True, errors="replace")
    line = [l for l in r.stderr.splitlines() if "Duration" in l][0]
    h, m, s = line.split(",")[0].split()[-1].split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def main():
    key, track, tempo, start = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    out_dir = sys.argv[5] if len(sys.argv) > 5 else os.path.join(HERE, "renders", "story-scored")
    tmp = os.path.join(out_dir, "_silent_" + os.path.splitext(os.path.basename(track))[0])
    os.makedirs(tmp, exist_ok=True)
    env = dict(os.environ, STORY_BEAT="%.6f" % (60.0 / tempo), STORY_OUT=tmp)
    subprocess.run([sys.executable, os.path.join(HERE, "build_story_cuts.py"), key], env=env, check=True,
                   capture_output=True)
    silent = [f for f in os.listdir(tmp) if f.startswith(key + "-") and f.endswith(".mp4")]
    silent = os.path.join(tmp, sorted(silent, key=lambda f: os.path.getmtime(os.path.join(tmp, f)))[-1])
    dur = duration(silent)
    name = os.path.splitext(os.path.basename(track))[0]
    out = os.path.join(out_dir, "%s--%s.mp4" % (key, name))
    af = ("atrim=start=%.3f:duration=%.3f,asetpts=PTS-STARTPTS,afade=t=in:d=0.08,"
          "afade=t=out:st=%.3f:d=0.6,loudnorm=I=-14:TP=-1.5:LRA=11" % (start, dur, max(0, dur - 0.6)))
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", silent, "-i", track, "-filter_complex",
                    "[1:a]" + af + "[a]", "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac",
                    "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", out], check=True)
    print(out, "%.2fs" % duration(out))


if __name__ == "__main__":
    main()
