"""Put a licensed track on the Adams bath reel for the paid version.

The organic post uses Instagram's in-app library, which Meta licenses for
posting and not for advertising. So the ad needs its own music - and the ad
cannot simply be a different cut, because the cuts are the thing Eric
approved. The video is left byte-for-byte alone; only audio is added.

The problem that makes this interesting: the reel is cut to the reference
track's grid, 1.5722s per bar (849 frames over 9 bars, measured off the
delivered file - the closing tub shot spans two bars, not one). The licensed
track's bar is 1.6718s. Laying it on raw leaves every cut progressively
later than its beat; by the last cut the drift is most of a second.

Rather than re-cut the picture to the new bar - which would stretch each hold
7% and push the shots back toward where this footage stops being steady - the
music is sped up 6.3% to meet the picture. `atempo` is pitch-preserving, and
6.3% on an instrumental bed is not audible as wrong. That lands every cut
within 28ms of a downbeat, against 130ms on the posted organic version.

In-point 36.656s is a downbeat chosen so the reveal at 4.90s falls on one,
and it sits inside the track's one long instrumental gap: the vocal lines run
12.56-21.10s, 25.74-34.58s, then nothing until 66.22s. 23.50s of source at
this tempo ends at 60.16s, comfortably clear of the next lyric.
"""
import json
import os
import subprocess

import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
HERE = os.path.dirname(os.path.abspath(__file__))
DL = os.path.join(os.path.expanduser("~"), "Downloads")

SRC = os.path.join(HERE, "renders", "FT-adams-bath-doubt--reels-upload.mp4")
OUT = os.path.join(HERE, "renders", "FT-adams-bath-doubt--ad-licensed.mp4")

TRACK = os.path.join(DL, "Come Be With Me.mp3")
BEATMAP = os.path.join(HERE, "_beatmaps", "Come Be With Me.json")

IN_POINT = 36.656          # a downbeat; see the docstring
DUR = 22.100               # the picture's own length
REVEAL = 4.90
BODY_FRAMES, BARS, FPS = 1143 - 294, 9, 60
FADE_OUT = 1.4


def atempo():
    bar = json.load(open(BEATMAP, encoding="utf-8"))["bar_seconds"]
    return bar / (BODY_FRAMES / BARS / FPS)


def build():
    a = atempo()
    # Trim before the stretch, and take the extra the speed-up will consume.
    src = DUR * a + 0.5
    af = ("atempo=%.6f,atrim=0:%.3f,asetpts=PTS-STARTPTS,"
          "afade=t=in:st=0:d=0.25,afade=t=out:st=%.3f:d=%.2f,volume=0.92"
          % (a, DUR, DUR - FADE_OUT, FADE_OUT))
    subprocess.run(
        [FF, "-y", "-hide_banner", "-loglevel", "error",
         "-i", SRC, "-ss", "%.3f" % IN_POINT, "-t", "%.3f" % src, "-i", TRACK,
         "-filter_complex", "[1:a]" + af + "[a]",
         "-map", "0:v", "-map", "[a]", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-shortest",
         "-movflags", "+faststart", OUT], check=True)
    return a


if __name__ == "__main__":
    a = build()
    print("wrote", os.path.basename(OUT))
    print("  atempo     : %.5f  (%.1f%% faster)" % (a, (a - 1) * 100))
    print("  in-point   : %.3fs of %s" % (IN_POINT, os.path.basename(TRACK)))
    print("  size       : %.1f MB" % (os.path.getsize(OUT) / 1e6))
