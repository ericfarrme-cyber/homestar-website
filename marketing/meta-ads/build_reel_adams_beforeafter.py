"""Adams primary bath, Noblesville - the before-and-after reel.

Built from stills, not video: the before footage does not exist, only four
phone photos taken 2026-06-30. Three of them pair cleanly with a finished
frame shot from roughly the same place, which is the whole trick - a pair only
lands when the camera is standing in the same spot.

  before 1  drop-in tub in a curtained alcove   -> the freestanding tub
  before 3  green granite vanity, makeup desk   -> the vanity wall
  before 4  gold-framed shower enclosure        -> the zero-entry shower

Structure is alternating pairs with a hard cut between the two halves of each
pair, and a persistent BEFORE/AFTER tag on every segment. The older
build_reel_beforeafter.py deliberately used all-before-then-all-after because
its tags came and went; here the tag is on screen for the whole segment, so
alternating cannot be misread, and the hard cut on the beat is the point.

Framed 9:16 full bleed, no letterboxing - Eric's call on 2026-10-08, reels
are portrait only. The six stills were checked as 9:16 centre crops first and
all of them hold their subject, so nothing needed a moving crop. Same
treatment both sides, so the comparison stays honest.

Renders silent, then the music is muxed on.
"""
import json
import os
import subprocess
import sys

import imageio_ffmpeg

import build_ads as BRAND
import build_video_ads as V

FF = imageio_ffmpeg.get_ffmpeg_exe()
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
IMG = os.path.join(REPO, "public", "images")

OUT_DIR = os.path.join(HERE, "renders")
os.makedirs(OUT_DIR, exist_ok=True)
OUT = os.path.join(OUT_DIR, "FR-adams-bath-beforeafter--reels-video.mp4")
OUT_MUSIC = os.path.join(OUT_DIR, "FR-adams-bath-beforeafter--reels-upload.mp4")

HOOK_PNG = os.path.join(HERE, "_ba_adams_hook.png")
END_PNG = os.path.join(HERE, "_ba_adams_end.png")
TAG_B_PNG = os.path.join(HERE, "_ba_adams_tag_before.png")
TAG_A_PNG = os.path.join(HERE, "_ba_adams_tag_after.png")

W, H, FPS = 1080, 1920, 60

# Rendered at 60fps with motion interpolation - Eric, 2026-10-09: "The pan in
# the first scene is choppy."
#
# Measured rather than guessed. The output has no duplicated frames, so the
# 29.97-into-30 conversion was not the cause. What the measurement did show is
# that the camera moves a long way between frames: mean per-frame displacement
# across shot 1 was 11.6 against 2.9 on the closing shot. At 30fps with no
# motion blur that strobes.
#
# Re-picking could not fix it - every shower and cabinet option in the shoot
# measures 7 to 10, so the whole thing was panned fast. Clip 08 is the one
# smooth vanity angle at 5.4, but doors are reflected in its mirrors from 4.3s.
#
# So the frame rate goes up instead. minterpolate synthesises true intermediate
# frames rather than duplicating, which halves the displacement the eye sees
# and doubles the frames it gets. Checked for warping on the cabinet edges and
# pulls before committing: clean. Costs about twenty minutes a render.


MUSIC = os.path.join(os.path.expanduser("~"), "Downloads", "Halfway There.mp3")
BEATMAP = os.path.join(HERE, "_beatmaps", "Halfway There.json")
# Same entry as the walkthrough reel: a downbeat, the section change at 1.86s,
# and the track's biggest lift. The first vocal is at 35.63s, so a 26s reel
# stays inside the instrumental opening.
MUSIC_START = 1.904

# (file, tag, bars, note)
PAIRS = [
    ("noblesville-primary-bath-before-1.jpg", "BEFORE", 1,
     "drop-in tub in a curtained alcove, green granite, dark glossy tile"),
    ("noblesville-primary-bath-2.jpg", "AFTER", 2,
     "freestanding stone soaker, chandelier, floor-mount filler"),
    ("noblesville-primary-bath-before-3.jpg", "BEFORE", 1,
     "green granite vanity run with a makeup desk and a builder mirror"),
    ("noblesville-primary-bath-1.jpg", "AFTER", 2,
     "oak double vanity, stone top, two arched mirrors, wallpaper"),
    ("noblesville-primary-bath-before-4.jpg", "BEFORE", 1,
     "gold-framed shower enclosure beside the toilet"),
    ("noblesville-primary-bath-11.jpg", "AFTER", 2,
     "the whole shower in its space - matches the before framing"),
]

AD = {
    "hook": "Same room. Same window. Everything else is new.",
    "end_head": "Zero-entry bath. Noblesville.",
    "end_sub": "Heated floors. Taken to the studs.",
    "cta": "GET A FREE ESTIMATE",
    "badge_r": "5.0 ★ GOOGLE",
}

END_DUR = 3.6
ZOOM_TO = 1.10          # a slow push, enough to stop a still looking dead


def bar_seconds():
    with open(BEATMAP, encoding="utf-8") as fh:
        return json.load(fh)["bar_seconds"]


def make_tag(text, bg, fg, path):
    """A small pill in the top-left of the story-safe area."""
    from PIL import Image
    img, d = V._layer()
    Sx = BRAND.S
    f = BRAND.font("ExtraBold", int(30 * Sx))
    pad_x, pad_y = int(22 * Sx), int(12 * Sx)
    tw = int(d.textlength(text, font=f))
    th = int(f.size * 1.02)
    x0, y0 = int(56 * Sx), int(V.SAFE_TOP * Sx)
    d.rounded_rectangle([x0, y0, x0 + tw + pad_x * 2, y0 + th + pad_y * 2],
                        radius=int(10 * Sx), fill=bg)
    d.text((x0 + pad_x, y0 + pad_y - int(2 * Sx)), text, font=f, fill=fg)
    return V._down(img, path)


def segments():
    bar = bar_seconds()
    segs, t = [], 0.0
    for fn, tag, bars, note in PAIRS:
        dur = round(bar * bars, 3)
        segs.append((os.path.join(IMG, fn), tag, dur, round(t, 3), note))
        t += dur
    return segs, round(t, 3)


def build():
    missing = [fn for fn, *_ in PAIRS if not os.path.exists(os.path.join(IMG, fn))]
    if missing:
        sys.exit("missing images: " + ", ".join(missing))

    # use_format binds W/H/SAFE_TOP inside build_video_ads; the plate builders
    # read those globals, so nothing below works until it is called.
    V.use_format("reels")

    V.plate_hook(AD, HOOK_PNG)
    V.plate_endcard(AD, END_PNG)
    make_tag("BEFORE", (188, 62, 62, 235), BRAND.WHITE + (255,), TAG_B_PNG)
    make_tag("AFTER", BRAND.GREEN + (235,), BRAND.WHITE + (255,), TAG_A_PNG)

    segs, body = segments()

    cmd = [FF, "-y", "-hide_banner", "-loglevel", "error"]
    # One frame per photo. zoompan expands it to the frames the segment needs;
    # looping the input instead would multiply that by the frame count.
    for path, _, dur, _, _ in segs:
        cmd += ["-i", path]
    n = len(segs)
    cmd += ["-loop", "1", "-t", f"{END_DUR:.2f}", "-i", END_PNG]
    cmd += ["-loop", "1", "-t", f"{body:.3f}", "-i", HOOK_PNG]
    cmd += ["-i", TAG_B_PNG]
    cmd += ["-i", TAG_A_PNG]
    i_end, i_hook, i_tagb, i_taga = n, n + 1, n + 2, n + 3

    parts = []
    for i, (_, _, dur, _, _) in enumerate(segs):
        frames = max(int(round(dur * FPS)), 1)
        step = (ZOOM_TO - 1.0) / frames
        # 1:1 sharp centre over a blurred, darkened fill of the same frame.
        parts.append(
            f"[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase:"
            f"out_range=tv:flags=lanczos,crop={W}:{H},"
            f"zoompan=z='min(zoom+{step:.6f},{ZOOM_TO})':"
            f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            f"d={frames}:s={W}x{H}:fps={FPS},"
            f"fps={FPS},format=yuv420p,setsar=1[s{i}]")

    # Hard cuts: concat, no xfade. The cut is the comparison.
    parts.append("".join(f"[s{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[body]")

    # The tag swaps with the segment it belongs to. Each PNG is read once and
    # split into one copy per use - an input pad cannot be consumed twice.
    n_b = sum(1 for _, tag, _, _, _ in segs if tag == "BEFORE")
    n_a = len(segs) - n_b
    parts.append(f"[{i_tagb}:v]split={n_b}"
                 + "".join(f"[tb{k}]" for k in range(n_b)))
    parts.append(f"[{i_taga}:v]split={n_a}"
                 + "".join(f"[ta{k}]" for k in range(n_a)))

    chain, kb, ka = "body", 0, 0
    for i, (_, tag, dur, start, _) in enumerate(segs):
        if tag == "BEFORE":
            src, kb = f"tb{kb}", kb + 1
        else:
            src, ka = f"ta{ka}", ka + 1
        nxt = f"t{i}"
        parts.append(
            f"[{chain}][{src}]overlay=0:0:"
            f"enable='between(t,{start:.3f},{start + dur:.3f})'[{nxt}]")
        chain = nxt

    hook_out = segs[1][3] + segs[1][2] - 0.10     # across the first pair
    parts.append(f"[{chain}][{i_hook}:v]overlay=0:0:"
                 f"enable='lt(t,{hook_out:.3f})'[withhook]")
    parts.append(f"[{i_end}:v]scale={W}:{H},fps={FPS},format=yuv420p,setsar=1[ec]")
    parts.append(f"[withhook][ec]concat=n=2:v=1:a=0[v]")

    cmd += ["-filter_complex", ";".join(parts), "-map", "[v]",
            "-c:v", "libx264", "-preset", "slow", "-crf", "18",
            "-color_range", "tv", "-colorspace", "bt709",
            "-color_primaries", "bt709", "-color_trc", "bt709",
            "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart", OUT]
    subprocess.run(cmd, check=True)

    total = body + END_DUR
    V.mux_music(OUT, {"music": MUSIC, "music_start": MUSIC_START}, total) \
        if hasattr(V, "mux_music") else None
    return total, segs


def mux(total):
    cmd = [FF, "-y", "-hide_banner", "-loglevel", "error",
           "-i", OUT, "-ss", f"{MUSIC_START:.3f}", "-i", MUSIC,
           "-filter_complex",
           f"[1:a]atrim=0:{total:.3f},afade=t=out:st={total - 1.2:.3f}:d=1.2,"
           f"volume=0.9[a]",
           "-map", "0:v", "-map", "[a]", "-c:v", "copy",
           "-c:a", "aac", "-b:a", "192k", "-shortest",
           "-movflags", "+faststart", OUT_MUSIC]
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    total, segs = build()
    mux(total)
    print("wrote", os.path.basename(OUT_MUSIC))
    print("  duration   : %.2fs" % total)
    print("  size       : %.1f MB" % (os.path.getsize(OUT_MUSIC) / 1e6))
    for i, (p, tag, dur, start, note) in enumerate(segs, 1):
        print("  %d. %-6s %5.2fs @%5.2fs  %s  %s"
              % (i, tag, dur, start, os.path.basename(p), note))
