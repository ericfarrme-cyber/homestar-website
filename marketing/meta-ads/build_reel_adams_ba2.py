"""Adams primary bath, Noblesville - the before/after reel, second cut.

Three things were wrong with the first cut, and Eric named all three.

**The shake.** The reel is built from stills on the before side, so there was no
camera to shake - the judder was mine. A `zoompan` push was applied to every
segment to stop the stills looking dead, and zoompan crops in whole pixels, so
at 60fps a 10% push over two seconds steps rather than glides. Measured on the
output, 58.6% of frames reversed direction frame to frame; a genuinely smooth
push stays near zero. The fix is not a better push. Stills are now held dead
still, and the movement in the reel comes from footage that really moves.

**Stills where video existed.** The first cut matched stills to stills "so the
comparison stays honest". That was the wrong reading of honest. What has to
match in a before/after is the framing - same spot, same angle - not the medium.
The before genuinely has no footage: four phone photos from 2026-06-30 are all
that exist of the old room. But the after has sixteen 4K clips, and using
frozen frames from them threw away the one thing that makes the new room feel
alive. Before is a still because it must be; after is video because it can be.
The mismatch now works for the cut: the old room sits there, the new one moves.

**Too plain.** The first cut gave three reveals in 26 seconds behind a soft
track. This one runs short, snaps every cut on a downbeat, holds the before just
long enough to read, and lets the after breathe. Tags are full-width bands
rather than small corner pills, and each flip carries a two-frame white flash so
the change lands as an event.

Clip windows are chosen by measured motion in the 9:16 output crop, not by eye -
see motion.py. The crop discards a third of the picture each side, so a shot
that looks calm in the 16:9 source can still be busy in the frame that ships.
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
CAM = os.path.expanduser(r"~/Downloads/Adams Completed")

OUT_DIR = os.path.join(HERE, "renders")
OUT = os.path.join(OUT_DIR, "FS-adams-bath-ba2--reels-video.mp4")
OUT_MUSIC = os.path.join(OUT_DIR, "FS-adams-bath-ba2--reels-upload.mp4")

HOOK_PNG = os.path.join(HERE, "_ba2_hook.png")
END_PNG = os.path.join(HERE, "_ba2_end.png")
TAG_B_PNG = os.path.join(HERE, "_ba2_tag_before.png")
TAG_A_PNG = os.path.join(HERE, "_ba2_tag_after.png")

W, H, FPS = 1080, 1920, 60
# No flash on the flip. A two-frame white frame is indistinguishable from a
# dropped frame, and that is exactly how it read. The cut lands on a beat
# with the before held long enough to register - that is the punctuation.

# Filled from drive.py and motion.py - see PICKS below.
MUSIC_NAME = "Come Be With Me"
MUSIC = os.path.join(os.path.expanduser("~"), "Downloads", MUSIC_NAME + ".mp3")
BEATMAP = os.path.join(HERE, "_beatmaps", MUSIC_NAME + ".json")
MUSIC_START = 11.889      # a measured downbeat

# Come Be With Me, not Halfway There. Measured rather than chosen by ear: on the
# same four features delicacy.py used to find the SOFTEST track for the
# walkthrough reel, re-weighted for drive, Come Be With Me ranks first of 26
# (26.8% percussive, sharpest beat in the library) and Halfway There ranks 22nd.
# The old track was picked to stay out of the way. This one is supposed to carry
# the cut. 143.6 BPM, bar 1.6718s, beat 0.41795s.
BEAT = 1.6718 / 4

# Clip numbers are ADAMS-BATH-SHOTLIST.md's, in-points are its measured
# door-free windows. No clip holds more than about six clean seconds, so every
# hold here stays well inside one.
CAMCLIP = {
    "04": "20261008_124650_226", "05": "20261008_124720_701",
    "10": "20261008_124729_768", "11": "20261008_124731_109",
    "12": "20261008_124733_099", "13": "20261008_124734_656",
    "16": "20261008_124803_050",
}

# (kind, source, in-point, beats, note)
# Four beats of before, four of after - one bar each, two bars a pair.
#
# The before was two beats in the first cut and Eric read the result as
# glitchy: 0.83s is not long enough to take in a room you have never seen, so
# the flip landed before the eye had anything to compare against. It is now
# 1.67s, double.
#
# The after came down from six beats to four for a measured reason. This shoot
# was panned fast - at a 2.51s hold the calmest window in the room clip scores
# 5.61 and the shower 5.21, both busy. The same clips at a 1.67s hold score
# 4.09 and 4.24, because a shorter hold can sit inside a calmer stretch instead
# of riding through the whole sweep. Holding the before longer and the after
# shorter therefore fixes both complaints with the same change.
#
# In-points are the measured calmest window at this hold length, not the
# shotlist's door-free midpoints.
#
# There is no closing shot. The one that was here, clip 13, measures 6.13 - the
# busiest footage in the set, and it was the last thing on screen. The only
# genuinely calm subject in the whole shoot is the tub, which is already the
# second reveal, so every candidate closer was either busy or a repeat of a
# shot Eric has objected to repeating before. Ending on the shower reveal into
# the endcard removes the worst shot rather than dressing it up.
PAIRS = [
    ("B", "noblesville-primary-bath-before-3.jpg", 0.0, 4,
     "green granite vanity run with a makeup desk and a builder mirror"),
    ("A", "05", 1.8, 4,
     "the room on its long axis - vanity wall, mirrors, tub, window"),
    ("B", "noblesville-primary-bath-before-1.jpg", 0.0, 4,
     "drop-in tub in a curtained alcove, dark glossy tile"),
    ("A", "12", 8.5, 4,
     "the freestanding soaker under the chandelier - calmest shot in the shoot"),
    ("B", "noblesville-primary-bath-before-4.jpg", 0.0, 4,
     "gold-framed shower enclosure beside the toilet"),
    ("A", "16", 6.5, 4,
     "the shower - the one angle where the zero-entry threshold reads"),
]

AD = {
    "hook": "Same room. Same window.",
    "end_head": "Zero-entry bath. Noblesville.",
    "end_sub": "Heated floors. Taken to the studs.",
    "cta": "GET A FREE ESTIMATE",
    "badge_r": "5.0 \u2605 GOOGLE",
}
END_DUR = 2.8


def bar_seconds():
    with open(BEATMAP, encoding="utf-8") as fh:
        return json.load(fh)["bar_seconds"]


def make_tag(text, bg, fg, path):
    """A full-width band across the top of the story-safe area.

    v1 used a small rounded pill in the corner, which read as a watermark. At
    phone size the word has to be the second thing the eye finds, after the
    room.
    """
    img, d = V._layer()
    Sx = BRAND.S
    f = BRAND.font("ExtraBold", int(58 * Sx))
    y0 = int(V.SAFE_TOP * Sx)
    bh = int(f.size * 1.9)
    d.rectangle([0, y0, int(W * Sx), y0 + bh], fill=bg)
    tw = int(d.textlength(text, font=f))
    d.text(((int(W * Sx) - tw) // 2, y0 + (bh - int(f.size * 1.15)) // 2),
           text, font=f, fill=fg)
    return V._down(img, path)


def win(f0, f1):
    """An `enable=` window covering frames [f0, f1), aligned to half-frames.

    Formatting a frame boundary as plain seconds is not safe. Frame 250 at
    60fps sits at 4.1666...s; written to three decimals that becomes 4.167,
    which is LATER than the frame it is meant to include, so the frame falls
    outside its own window. Measured on the previous render that cost the
    white flash its first frame and left three frames with no tag at all,
    while the pair starting at frame 450 - exactly 7.500s - came out correct,
    which is what made the fault look intermittent. Putting the boundary half
    a frame early puts it unambiguously between two frame timestamps.
    """
    return "between(t,%.5f,%.5f)" % ((f0 - 0.5) / FPS, (f1 - 0.5) / FPS)


def segments():
    """Resolve PAIRS to (kind, path, in-point, frames, duration, start).

    The timeline is counted in FRAMES, not seconds, and every duration here is
    a whole number of them. v2's first render computed durations as raw beat
    multiples - 2 beats is 0.8359s, which is 50.15 frames at 60fps - and ffmpeg
    rounded each segment up while the overlay `enable=` times kept using the
    un-rounded seconds. The error compounded down the timeline: measured on
    that render, the AFTER band appeared 2 frames before the picture cut and
    the white flash fired 4 frames early, inside the tail of the before still
    instead of on the cut. Quantising once, here, keeps the picture and every
    overlay on the same clock.
    """
    segs, f = [], 0
    for kind, src, ss, beats, note in PAIRS:
        frames = int(round(BEAT * beats * FPS))
        path = (os.path.join(IMG, src) if kind == "B"
                else os.path.join(CAM, CAMCLIP[src] + ".mp4"))
        segs.append((kind, path, ss, frames, frames / FPS, f, note))
        f += frames
    return segs, f / FPS


def build():
    missing = [p for _, p, _, _, _, _, _ in segments()[0] if not os.path.exists(p)]
    if missing:
        sys.exit("missing: " + "\n  ".join(missing))

    V.use_format("reels")
    V.plate_hook(AD, HOOK_PNG)
    V.plate_endcard(AD, END_PNG)
    make_tag("BEFORE", (176, 48, 48, 240), BRAND.WHITE + (255,), TAG_B_PNG)
    make_tag("AFTER", BRAND.GREEN + (240,), BRAND.WHITE + (255,), TAG_A_PNG)

    segs, body = segments()
    n = len(segs)

    cmd = [FF, "-y", "-hide_banner", "-loglevel", "error"]
    for kind, path, ss, frames, dur, _, _ in segs:
        if kind == "B":
            # A still, held. No zoompan: that filter crops in whole pixels and
            # is exactly what made v1 judder.
            cmd += ["-loop", "1", "-t", f"{dur:.3f}", "-i", path]
        else:
            cmd += ["-ss", f"{ss:.2f}", "-t", f"{dur + 0.1:.3f}", "-i", path]
    cmd += ["-loop", "1", "-t", f"{END_DUR:.2f}", "-i", END_PNG]
    cmd += ["-loop", "1", "-t", f"{body:.3f}", "-i", HOOK_PNG]
    cmd += ["-i", TAG_B_PNG, "-i", TAG_A_PNG]
    i_end, i_hook, i_tagb, i_taga = n, n + 1, n + 2, n + 3

    CROP = (f"scale={W}:{H}:force_original_aspect_ratio=increase:"
            f"out_range=tv:flags=lanczos,crop={W}:{H}")
    parts = []
    for i, (kind, _, _, frames, dur, _, _) in enumerate(segs):
        if kind == "B":
            parts.append(f"[{i}:v]{CROP},fps={FPS},"
                         f"trim=end_frame={frames},setpts=PTS-STARTPTS,"
                         f"format=yuv420p,setsar=1[s{i}]")
        else:
            # Crop to the output frame BEFORE interpolating - minterpolate on a
            # 4K frame costs several times more for pixels that get thrown away.
            # The 29.97 source duplicates frames into 60 without this, which is
            # what made the walkthrough reel strobe.
            parts.append(
                f"[{i}:v]{CROP},minterpolate=fps={FPS}:mi_mode=mci:"
                f"mc_mode=aobmc:me_mode=bidir:vsbmc=1,"
                f"trim=end_frame={frames},setpts=PTS-STARTPTS,"
                f"format=yuv420p,setsar=1[s{i}]")

    parts.append("".join(f"[s{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[body]")

    n_b = sum(1 for k, *_ in segs if k == "B")
    n_a = n - n_b
    parts.append(f"[{i_tagb}:v]split={n_b}" + "".join(f"[tb{k}]" for k in range(n_b)))
    parts.append(f"[{i_taga}:v]split={n_a}" + "".join(f"[ta{k}]" for k in range(n_a)))

    chain, kb, ka = "body", 0, 0
    for i, (kind, _, _, frames, dur, start, _) in enumerate(segs):
        if kind == "B":
            src, kb = f"tb{kb}", kb + 1
        else:
            src, ka = f"ta{ka}", ka + 1
        nxt = f"t{i}"
        parts.append(f"[{chain}][{src}]overlay=0:0:"
                     f"enable='{win(start, start + frames)}'[{nxt}]")
        chain = nxt

    hook_out = segs[1][5] + segs[1][3] - 6        # across the first pair
    parts.append(f"[{chain}][{i_hook}:v]overlay=0:0:"
                 f"enable='lt(t,{(hook_out - 0.5) / FPS:.5f})'[withhook]")
    parts.append(f"[{i_end}:v]scale={W}:{H},fps={FPS},format=yuv420p,setsar=1[ec]")
    parts.append("[withhook][ec]concat=n=2:v=1:a=0[v]")

    cmd += ["-filter_complex", ";".join(parts), "-map", "[v]",
            "-c:v", "libx264", "-preset", "slow", "-crf", "18",
            "-color_range", "tv", "-colorspace", "bt709",
            "-color_primaries", "bt709", "-color_trc", "bt709",
            "-pix_fmt", "yuv420p", "-r", str(FPS), "-movflags", "+faststart", OUT]
    subprocess.run(cmd, check=True)
    return body + END_DUR, segs


def mux(total):
    subprocess.run(
        [FF, "-y", "-hide_banner", "-loglevel", "error",
         "-i", OUT, "-ss", f"{MUSIC_START:.3f}", "-i", MUSIC,
         "-filter_complex",
         f"[1:a]atrim=0:{total:.3f},afade=t=out:st={total - 1.0:.3f}:d=1.0,"
         f"volume=0.95[a]",
         "-map", "0:v", "-map", "[a]", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-shortest",
         "-movflags", "+faststart", OUT_MUSIC], check=True)


if __name__ == "__main__":
    total, segs = build()
    mux(total)
    print("wrote", os.path.basename(OUT_MUSIC))
    print("  track      : %s from %.3fs" % (MUSIC_NAME, MUSIC_START))
    print("  duration   : %.2fs  (v1 was 26.10s)" % total)
    print("  size       : %.1f MB" % (os.path.getsize(OUT_MUSIC) / 1e6))
    for i, (kind, p, ss, frames, dur, start, note) in enumerate(segs, 1):
        print("  %d. %-6s %5.2fs @%5.2fs  %-28s %s"
              % (i, "BEFORE" if kind == "B" else "AFTER", dur, start / FPS,
                 os.path.basename(p), note))
