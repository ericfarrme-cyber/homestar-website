"""Debruler Residence — five-room reel, cut to the mds_homes reference.

The reference (instagram.com/reel/DesRhPLBwVL, 12.68s, 1080x1920) was measured
frame by frame off the video element, not eyeballed. Its edit is 19 shots and
the rhythm is the whole trick: bursts of three or four cuts at 0.3-0.4s against
a held shot of 1.0-1.8s, four times over. The two longest holds (1.8s) are the
hero shots, and the second one is deliberately dark before the reel snaps back
bright. SHOTS below reproduces those durations exactly.

Source is 1440x1440 square (36 clips) and 2560x1440 (5), so 9:16 throws away
44% of the width. `cx` is the horizontal crop centre as a fraction, 0.5 being
dead centre; it is set per shot after looking at the OUTPUT crop, because the
only framing that matters is the one that ships.

AUDIO IS BAKED IN (assets/debruler-reel-audio.mp3, supplied by Eric
2026-11-25). This replaces the earlier silent render, where the track was
attached inside Instagram at post time. Either way the post is organic-only
and cannot be boosted.

  python build_reel_debruler.py            -> renders/FU-debruler-five-room--reels-upload.mp4
"""
import math
import os
import subprocess
import sys

import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FF = imageio_ffmpeg.get_ffmpeg_exe()
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = r"C:\Users\ericf\Downloads\Debruler Project\Debruler\Finished"
OUT = os.path.join(HERE, "renders")
WORK = os.path.join(HERE, "_debruler_reel")
FONTS = os.path.join(HERE, "fonts")
AUDIO = os.path.join(HERE, "assets", "debruler-reel-audio.mp3")

W, H, FPS = 1080, 1920, 30

LINE = "Five rooms later, nobody wants to leave."

# The lounge was shot handheld and swings: sampled across all five lounge clips,
# nearly every frame sits 20-45 degrees off level, which reads as amateur at any
# length. The lounge STILLS are level and are the best frames in the shoot, so
# those five shots are stills on a slow push instead. At 0.3-1.0s nobody can
# tell, and a tilted horizon would have been the first thing anyone noticed.
#
# (source, start, length, cx) — lengths are the reference's, shot for shot.
# A .jpg source is a still with a Ken Burns push; start is ignored for stills.
SHOTS = [
    # 19 shots. Lengths come from the mattrichard.atx reference measured cut by
    # cut; nothing under 0.95s, because the first reference's 0.3-0.4s bursts
    # are what made v3 choppy.
    #
    # ALL VIDEO except one still. The short lounge clips do swing, but the three
    # long ones (164051 at 81s, 164443 at 56s, 164535 at 40s) are steady slow
    # pans and measure dead level, so the lounge comes from those.
    #
    # `rot` degrees are applied before the 9:16 crop. Correcting tilt costs
    # frame: at 10 degrees the usable column shrinks enough to take the upscale
    # from 1.33x to 1.44x. Source is 26 Mbps so it holds.
    #
    # A .jpg entry is a STILL on a slow pan: `start` is the pan's opening crop
    # centre and `cx` its closing one, so 0.47 -> 0.55 drifts right across the
    # frame. Used once, for the vanity (see shot 11).
    #
    # (clip, start, length, cx, rot)
    ("20261124_164051_792.mp4",  6.40, 1.55, .62,  0),   # 1  lounge, stone wall
    ("20261124_164535_700.mp4", 13.90, 1.40, .40,  0),   # 2  lounge, X wainscot + wine
    ("20261124_164443_343.mp4",  1.40, 1.30, .50,  0),   # 3  lounge, longhorn + counter
    ("20261124_164051_792.mp4", 46.40, 1.40, .28,  0),   # 4  lounge, copper sink
    # +2.0 to +2.5 at source across the whole window, so this one IS a tilt.
    ("20261124_164443_343.mp4", 38.90, 1.30, .62, -2),   # 5  lounge, ceiling + chandelier
    # rot was -8 here and that WAS the angled coffee nook Eric spotted. The
    # clip measures 0.0 at source across its whole length; the -8 was never a
    # correction, it was the only thing tilting the shot. Any rot below is now
    # checked against the source first, and against the output after.
    ("20261124_164618_483.mp4",  0.15, 0.95, .50,  0),   # 6  coffee bar arch
    ("20261124_164623_805.mp4",  0.15, 1.40, .50,  0),   # 7  coffee bar, close
    ("20261124_164634_059.mp4",  0.15, 1.20, .50, -2),   # 8  living, lit shelves
    ("20261124_164640_109.mp4",  1.40, 1.00, .50, -2),   # 9  living, fireplace
    ("20261124_164645_864.mp4",  2.65, 1.10, .50,  0),   # 10 living, wide
    # THE one look at the vanity mirror. Three video shots used to cover it
    # (the sideways 164652, then 164840 and 164833) and all three framed the
    # same mirror over the same granite; Eric called the repeat. The still is
    # level, lit, and shows the whole double vanity, which none of the three
    # did, and the pan gives it the movement the cut needs.
    ("20261124_164838_774.jpg",  0.47, 1.60, .55,  0),   # 11 vanity, framed mirror (still, pans right)
    ("20261124_164824_038.mp4",  5.15, 1.10, .50,  6),   # 12 shower, rain head + glass
    ("20261124_164846_500.mp4",  2.65, 1.10, .50,  6),   # 13 shower, corner + bench
    # Cut: the shower had four consecutive looks and this was the weakest -
    # flat flagstone wall and the lip of the bench, no depth, no subject. The
    # same fault an earlier build was pulled up for. The pebble floor it was
    # carrying is still in shot 14 below.
    #   ("20261124_164722_336.mp4",  0.15, 1.20, .50,  0),  shower, bench + pebble floor
    ("20261124_164851_300.mp4",  0.15, 1.20, .50,  5),   # 14 bath, detail
    ("20261124_164904_107.mp4",  0.15, 1.30, .50,  0),   # 15 bed + headboard arches
    ("20261124_164913_401.mp4",  0.15, 1.20, .50,  0),   # 16 bedroom fireplace
    ("20261124_164918_500.mp4",  0.15, 1.40, .50,  0),   # 17 ceiling medallion
    # Two theatre shots cut (Eric, 2026-11-25: shorter beats redundant).
    # dedupe2.py measured every shot against every other on the segment files:
    # three of the four scored 0.72-0.85 against each other - the same wall
    # three times. The basement has one feature wall; four looks is three too
    # many.
    ("20261124_165012_229.mp4",  0.15, 1.30, .50,  0),   # 18 theatre, wall
    ("20261124_164951_927.mp4",  0.15, 1.20, .50,  2),   # 19 theatre, wide with seating
]


def text_overlay(path):
    """One centred line, upper-middle, clear of Instagram's UI.

    Set over two lines: at 1080 wide a single line of this length comes out
    small enough to vanish, and v1 did exactly that over the pale shower tile.
    A soft scrim sits behind it so the words hold on both the near-white
    bathroom and the near-black theatre without looking like a label.
    """
    words = LINE.split()
    half = len(words) // 2 + 1
    lines = [" ".join(words[:half]), " ".join(words[half:])]

    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    f = ImageFont.truetype(os.path.join(FONTS, "PlusJakartaSans-SemiBold.ttf"), 74)
    track = 0.6
    lh = 92
    y0 = H * 0.38

    widths = []
    for ln in lines:
        adv = [f.getlength(c) for c in ln]
        widths.append(sum(adv) + track * (len(ln) - 1))

    # scrim: a wide, soft, dark band behind the block
    scrim = Image.new("L", (W, H), 0)
    sd = ImageDraw.Draw(scrim)
    pad_x, pad_y = 120, 60
    sd.rounded_rectangle((W / 2 - max(widths) / 2 - pad_x, y0 - pad_y,
                          W / 2 + max(widths) / 2 + pad_x, y0 + lh * len(lines) + pad_y),
                         radius=140, fill=96)
    scrim = scrim.filter(ImageFilter.GaussianBlur(70))
    img.paste((0, 0, 0), (0, 0), scrim)

    d = ImageDraw.Draw(img)
    for i, ln in enumerate(lines):
        adv = [f.getlength(c) for c in ln]
        x = (W - widths[i]) / 2
        y = y0 + i * lh
        for dx, dy, a in ((0, 4, 120), (0, 2, 80)):
            tx = x
            for c, aw in zip(ln, adv):
                d.text((tx + dx, y + dy), c, font=f, fill=(0, 0, 0, a))
                tx += aw + track
        tx = x
        for c, aw in zip(ln, adv):
            d.text((tx, y), c, font=f, fill=(255, 255, 255, 248))
            tx += aw + track
    img.save(path)


CROP916 = ("crop=w='min(iw,ih*9/16)':h=ih:"
           "x='clip(iw*{cx}-min(iw,ih*9/16)/2,0,iw-min(iw,ih*9/16))':y=0")


def duration(path):
    r = subprocess.run([FF, "-i", path], capture_output=True, text=True, errors="replace")
    for line in r.stderr.splitlines():
        if "Duration:" in line:
            t = line.split("Duration:")[1].split(",")[0].strip()
            try:
                h, m, s = t.split(":")
                return int(h) * 3600 + int(m) * 60 + float(s)
            except ValueError:
                return 0.0
    return 0.0


def still(src, cx0, cx1, length, out):
    """A still on a slow horizontal pan, so it cuts with the video around it.

    The crop window is the full-height 9:16 column and only its x moves, so
    there is no per-frame resize and so no zoompan shimmer. `eval=frame` is
    what makes x a function of t; without it ffmpeg evaluates the expression
    once and the shot sits dead still.
    """
    n = f"min(iw,ih*9/16)"
    x0 = f"(iw*{cx0}-{n}/2)"
    x1 = f"(iw*{cx1}-{n}/2)"
    vf = (f"crop=w='{n}':h=ih:"
          f"x='clip({x0}+({x1}-{x0})*t/{length:.3f},0,iw-{n})':y=0,"
          f"scale={W}:{H}:flags=lanczos:in_range=full:out_range=tv,"
          f"format=yuv420p,setsar=1,fps={FPS}")
    r = subprocess.run([FF, "-y", "-loop", "1", "-i", src, "-t", f"{length:.2f}",
                        "-vf", vf, "-an", "-c:v", "libx264", "-preset", "medium",
                        "-crf", "17", "-pix_fmt", "yuv420p",
                        "-color_range", "tv", "-colorspace", "bt709",
                        "-color_primaries", "bt709", "-color_trc", "bt709", out],
                       capture_output=True, text=True, errors="replace")
    if r.returncode != 0 or not os.path.exists(out):
        sys.exit(f"still failed for {src}: {r.stderr[-900:]}")
    got = duration(out)
    if abs(got - length) > 0.04:
        sys.exit(f"still {src} is {got:.2f}s, asked for {length:.2f}s")


def cut(clip, start, length, cx, rot, out):
    """One shot: de-rotate if needed, crop 9:16, scale to 1080x1920, no audio.

    `rotate` is applied before the crop so the empty corners it creates fall
    outside the column we keep. `ow` is the widest 9:16 column that still fits
    inside the rotated frame; below it the crop would pull in black corner.
    """
    src = os.path.join(SRC, clip)
    a = abs(math.radians(rot))
    if abs(rot) == 90:
        # A quarter turn is a transpose, not a rotation: no interpolation, no
        # lost frame. Needed because three bath clips are STORED SIDEWAYS.
        # Nothing could detect that automatically - they are square 1440x1440,
        # so there is no aspect mismatch, they carry no rotation metadata, and
        # a tilt estimate folded modulo 90 reads a quarter turn as zero tilt.
        # Eric caught it by eye. transpose=2 is 90 counter-clockwise.
        pre = "transpose=2," if rot == 90 else "transpose=1,"
        vf = pre + CROP916.format(cx=cx) + f",scale={W}:{H}:flags=lanczos,setsar=1,fps={FPS}"
        cmd = [FF, "-y", "-ss", f"{start:.2f}", "-i", src, "-t", f"{length:.2f}", "-vf", vf]
        r2 = subprocess.run(cmd + ["-an", "-c:v", "libx264", "-preset", "medium",
                                   "-crf", "17", "-pix_fmt", "yuv420p", out],
                            capture_output=True, text=True, errors="replace")
        if r2.returncode != 0 or not os.path.exists(out):
            sys.exit(f"cut failed for {clip}: {r2.stderr[-900:]}")
        got = duration(out)
        if abs(got - length) > 0.04:
            sys.exit(f"shot from {clip} is {got:.2f}s, asked {length:.2f}s")
        return
    if rot:
        # widest w with w*cos+h*sin <= W and w*sin+h*cos <= H, h = w*16/9
        r = 16.0 / 9.0
        pre = (f"rotate={math.radians(rot)}:ow=rotw({math.radians(rot)}):"
               f"oh=roth({math.radians(rot)}):c=black,")
        # keep the largest centred 9:16 box that is clear of the corners
        shrink = 1.0 / (math.cos(a) + r * math.sin(a))
        crop = (f"crop=w='min(iw,ih*9/16)*{shrink:.5f}':"
                f"h='min(iw,ih*9/16)*{shrink:.5f}*16/9':"
                f"x='(iw-min(iw,ih*9/16)*{shrink:.5f})/2':"
                f"y='(ih-min(iw,ih*9/16)*{shrink:.5f}*16/9)/2'")
        vf = pre + crop + f",scale={W}:{H}:flags=lanczos,setsar=1,fps={FPS}"
    else:
        vf = (CROP916.format(cx=cx) +
              f",scale={W}:{H}:flags=lanczos,setsar=1,fps={FPS}")
    cmd = [FF, "-y", "-ss", f"{start:.2f}", "-i", src, "-t", f"{length:.2f}", "-vf", vf]
    r2 = subprocess.run(cmd + ["-an", "-c:v", "libx264", "-preset", "medium",
                               "-crf", "17", "-pix_fmt", "yuv420p", out],
                        capture_output=True, text=True, errors="replace")
    if r2.returncode != 0 or not os.path.exists(out):
        sys.exit(f"cut failed for {clip}:\n{r2.stderr[-900:]}")

    # ffmpeg does NOT complain when -ss/-t runs past the end of a clip: it hands
    # back a short segment and exits 0. An earlier build lost 1.13s off a hero
    # hold that way and the only symptom was a reel that ended early.
    got = duration(out)
    if abs(got - length) > 0.04:
        sys.exit(f"shot from {clip} is {got:.2f}s, asked for {length:.2f}s "
                 f"(source is {duration(src):.2f}s, so start {start:.2f} + {length:.2f} "
                 f"runs off the end) - move the start back or pick another clip")


def main():
    os.makedirs(WORK, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)

    parts = []
    total = 0.0
    for i, (clip, st, ln, cx, rot) in enumerate(SHOTS, 1):
        p = os.path.join(WORK, f"s{i:02d}.mp4")
        if clip.lower().endswith(".jpg"):
            still(os.path.join(SRC, clip), st, cx, ln, p)
        else:
            cut(clip, st, ln, cx, rot, p)
        parts.append(p)
        total += ln
        print(f"  {i:2} {clip[-10:]}  {st:6.2f}+{ln:4.2f}  rot {rot:+3d}")

    lst = os.path.join(WORK, "concat.txt")
    with open(lst, "w") as fh:
        for p in parts:
            fh.write(f"file '{p.replace(chr(92), '/')}'\n")

    joined = os.path.join(WORK, "joined.mp4")
    subprocess.run([FF, "-y", "-f", "concat", "-safe", "0", "-i", lst,
                    "-c", "copy", joined], capture_output=True)

    ov = os.path.join(WORK, "text.png")
    text_overlay(ov)

    final = os.path.join(OUT, "FU-debruler-five-room--reels-upload.mp4")
    # Music is baked in (Eric, 2026-11-25). The track runs 29.7s and is at full
    # level from the first bar, so it starts at 0 and is cut to the reel with a
    # short fade at each end; without the tail fade it stops mid-phrase.
    # Fade against the REAL length of the joined video, not the sum of the
    # nominal shot lengths. Each shot lands a frame or two short, so the sum
    # runs ~0.4s long, and a fade placed on it ends at a third of full volume:
    # the track is still audible when the file stops.
    vid = duration(joined)
    fade_in, fade_out = 0.20, 1.20
    af = (f"atrim=0:{vid:.3f},asetpts=N/SR/TB,"
          f"afade=t=in:st=0:d={fade_in},"
          f"afade=t=out:st={vid - fade_out:.3f}:d={fade_out}")
    r = subprocess.run([FF, "-y", "-i", joined, "-i", ov, "-i", AUDIO,
                        "-filter_complex",
                        f"[0:v][1:v]overlay=0:0:format=auto[v];[2:a]{af}[a]",
                        "-map", "[v]", "-map", "[a]",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "19",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                        "-ar", "44100", "-shortest",
                        "-movflags", "+faststart", final],
                       capture_output=True, text=True, errors="replace")
    if r.returncode != 0:
        sys.exit("overlay failed: " + r.stderr[-800:])

    # Prove the track landed. A silent render looks identical from here, and a
    # silent file is exactly the mistake worth catching before it is posted.
    probe = subprocess.run([FF, "-i", final], capture_output=True, text=True,
                           errors="replace").stderr
    if "Audio:" not in probe:
        sys.exit("the render came out silent - the audio map did not take")
    # And check the LENGTH of the finished file, not just the segments. Every
    # per-shot guard passed on the build that came out 12.66s instead of 25.20:
    # the loss happened in the overlay pass, downstream of all of them.
    got = duration(final)
    if abs(got - vid) > 0.15:
        sys.exit(f"the finished reel is {got:.2f}s, not {vid:.2f}s - "
                 f"something downstream of the cuts dropped footage")

    print("")
    print(f"{len(SHOTS)} shots, {got:.2f}s")
    print(f"{os.path.relpath(final, ROOT)}  {os.path.getsize(final)//1024} KB  (with music)")


if __name__ == "__main__":
    main()
