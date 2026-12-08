"""Adams primary bath - the "your bathroom is fine" cut.

Built to the format of a reference reel Eric sent (@alexisandraaustin, a
kitchen). That reel does one thing and does it quietly: a sceptic's line sits
over the old room, and then the line never speaks again - no tags, no flash, no
second caption, just a run of calm shots letting the room answer. It is the
opposite of the before/after cut, which alternates and shouts.

Three things follow from copying it.

**The hook is a photograph, deliberately.** Before-state footage does exist -
Walkthrough 9_17.mov - and that was a surprise, because the before/after
builder assumes it does not. But by 9/17 the room is already a jobsite:
sheeting over the vanity and tub, floor protection down. "Your bathroom is
fine" cannot play over a room that visibly is not. The June 30 photographs are
the only material showing it lived in, towels and bottles on the counter, so
the hook is before-3 and the reason is the read, not the lack of footage.

**The holds are short, and that rescues this shoot.** The reference runs about
152 BPM, so a bar is 1.579s and every shot holds roughly that. The Adams
footage was panned fast - at a 2.51s hold the calmest window in the room clip
measures 5.61 and the shower 5.21 - but the same clips at a ~1.6s hold measure
around 4.1 and 4.2. The format that looked like a style choice is the one that
fits the material.

**Nothing is muxed on.** The track is a commercial recording and the file we
have is a rip from another account's post; a paid ad carrying that gets
content-matched and muted. Instagram licenses the same track in-app, so this
renders silent and Eric attaches it at post time. The cuts are built on the
measured bar grid of that track, so they land where they should when he does.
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
OUT = os.path.join(OUT_DIR, "FT-adams-bath-doubt--reels-upload.mp4")
HOOK_PNG = os.path.join(HERE, "_doubt_hook.png")
END_PNG = os.path.join(HERE, "_doubt_end.png")

W, H, FPS = 1080, 1920, 60

# Measured from the reference audio, not assumed - see scratchpad/ref_audio.py.
# 152.0 BPM, bar 1.5790s, first downbeat 2.601s. Cut points are that track's
# own downbeats rounded to whole frames, so the grid cannot drift.
DOWNBEATS = [0.0, 2.601, 4.156, 5.712, 7.314, 8.870,
             10.426, 12.028, 13.607, 15.186, 16.742]
# Eight shots, not nine: the downbeat at 15.186 is deliberately not a cut, so
# the closing shot runs two bars. Eric's note on the first cut was that the tub
# carried several of the last clips, and he was right - the back half ran
# pull-back-to-tub, tub-with-chandelier, tub-settling. The fix needed a non-tub
# shot to break them up and there is not one: measured at this hold, every
# remaining candidate is busy - clip 04's shower end 6.17, its vanity run 9.71,
# clip 02's first window 12.41, clip 14's late vanity 8.50. Rather than fill
# the slot with a shot that is worse on both counts, the slot goes away. The
# tub now appears at shot 3 and shot 8, four apart, and the closer holds 3.14s
# on clip 12 from 7.14s, which measures 2.31 - still calm at double length,
# the only shot in the shoot that is.
SKIP = {9}
CUTS = [int(round(t * FPS)) for i, t in enumerate(DOWNBEATS) if i not in SKIP]
# Eric's call: two before shots of about 2.4s each, ~4.9s before the reveal,
# with every shot after it keeping its length and position. That is longer than
# the track's own lead-in - its first downbeat sits at 2.601s - so the reveal no
# longer coincides with a downbeat of the ripped excerpt. It does not need to:
# the audio start is adjustable in the Instagram editor, so nudging the track
# ~0.8s puts a downbeat on the reveal, and every cut after stays in step because
# the shot lengths are still bar lengths.
HOOK_PART = 2.45                      # seconds per before shot
END_FRAMES = 183                      # ~3.05s, takes the reel to the track's 19.8s

# Two before shots, not one. Eric: show the old room from a second angle in
# the same opening section. The reveal still lands on the first downbeat at
# 2.601s and every shot after it keeps its position - the 2.6s opening is just
# divided in half, 1.3s each. The line stays on screen across both, because it
# is one idea, not two.
#
# before-3 first: the vanity run with the makeup desk is the clearest "dated
# but working" read in the set, which is what the line has to push against.
# before-1 second: the tub alcove, wide, a genuinely different angle, and it
# plants the tub that pays off at shot 3 and again at the close.
HOOK_IMGS = ["noblesville-primary-bath-before-3.jpg",
             "noblesville-primary-bath-before-1.jpg"]

# Nine finished shots, one bar each, filled from pick156.py's measured calmest
# window per clip. Subject order is establishing -> detail -> detail -> the tub,
# and no subject repeats: Eric called out a double-take on an earlier reel.
# (clip, in-point, subject). In-points are the measured calmest 1.58s window
# in each clip - see scratchpad/pickfast.py.
#
# Five of the twelve clips end on the tub, so variety was the binding
# constraint here, not motion. These nine are nine different subjects, running
# establishing -> the walls -> the details -> the shower -> the tub. Only the
# last two share the tub, and they are a composition and a settle, not the same
# shot twice; Eric called out a genuine double-take on an earlier cut.
#
# The cabinet at 6.26 is the one busy shot kept on purpose. It is the only
# angle on the oak vanity in the whole shoot and that vanity is a signature
# piece of the room, so it is worth one busy bar. Clip 14, also busy at 5.38,
# was dropped instead - its subject is the shower, which clip 16 already has.
CLIPS = {
    "01": "20261008_124627_072", "02": "20261008_124635_708",
    "04": "20261008_124650_226", "05": "20261008_124720_701",
    "06": "20261008_124723_460", "09": "20261008_124728_656",
    "10": "20261008_124729_768", "11": "20261008_124731_109",
    "12": "20261008_124733_099", "13": "20261008_124734_656",
    "14": "20261008_124736_116", "16": "20261008_124803_050",
}
SHOTS = [
    ("05",  2.07, "the room on its long axis"),
    ("01", 15.88, "wallpaper, sconces, the arched mirrors"),
    ("11",  0.30, "tub, chandelier, window"),
    ("10",  0.00, "the oak cabinet, low along the doors"),
    ("09",  0.00, "macro along the stone counter"),
    ("02", 19.95, "fluted tile wainscot and the floor-mount filler"),
    ("16",  6.31, "the shower"),
    ("12",  7.14, "the tub, settling - two bars, the only shot calm at length"),
]

AD = {
    "hook": "\u201cYour bathroom is fine.\nYou don\u2019t need to remodel it.\u201d",
    "end_head": "Zero-entry bath. Noblesville.",
    "end_sub": "Heated floors. Taken to the studs.",
    "cta": "GET A FREE ESTIMATE",
    "badge_r": "5.0 \u2605 GOOGLE",
}


def win(f0, f1, fps=FPS):
    """Half-frame-aligned `enable=` window for frames [f0, f1) at `fps`.

    Two separate traps, both met on this project.

    Frame 250 at 60fps is 4.1666...s; written to three decimals that is 4.167,
    later than the frame it should include, so the frame falls outside its own
    window. Half-frame boundaries sit unambiguously between timestamps.

    And the rate has to be passed in rather than read off the module. When this
    took FPS directly, the 30fps preview converted its frame numbers with the
    60fps constant and the hook text ran 1.29s instead of 2.60s - measured, as
    a picture change at frame 39 where the words vanished. The final render
    happened to be correct, which is the worst kind of bug: invisible in the
    output you check last.
    """
    return "between(t,%.5f,%.5f)" % ((f0 - 0.5) / fps, (f1 - 0.5) / fps)


def hook_plate(path):
    """The doubter's line, centred, white on a soft scrim.

    Written here rather than taken from the shared hook plate because this
    format needs two centred lines in quotation marks sitting low in frame -
    the reference puts the words where the eye already is, not in a corner
    banner. Everything else about the reel is silent, so this is the only text.
    """
    img, d = V._layer()
    Sx = BRAND.S
    f = BRAND.font("ExtraBold", int(62 * Sx))
    lines = AD["hook"].split("\n")
    lh = int(f.size * 1.22)
    block = lh * len(lines)
    y0 = int((H * 0.60) * Sx)
    # a soft dark scrim so white type holds over a bright bathroom
    d.rectangle([0, y0 - int(40 * Sx), int(W * Sx), y0 + block + int(40 * Sx)],
                fill=(0, 0, 0, 92))
    for i, ln in enumerate(lines):
        tw = int(d.textlength(ln, font=f))
        d.text(((int(W * Sx) - tw) // 2, y0 + i * lh), ln,
               font=f, fill=BRAND.WHITE + (255,))
    return V._down(img, path)


def build(preview=False):
    fps = 30 if preview else FPS
    out = OUT.replace("--reels-upload", "--preview") if preview else OUT
    missing = [os.path.join(CAM, CLIPS[c] + ".mp4") for c, _, _ in SHOTS
               if not os.path.exists(os.path.join(CAM, CLIPS[c] + ".mp4"))]
    hook_srcs = [os.path.join(IMG, f) for f in HOOK_IMGS]
    missing += [f for f in hook_srcs if not os.path.exists(f)]
    if missing:
        sys.exit("missing:\n  " + "\n  ".join(missing))

    V.use_format("reels")
    hook_plate(HOOK_PNG)
    V.plate_endcard(AD, END_PNG)

    # Frame counts come straight off the reference track's downbeat grid, so
    # the cuts sit on the beat once the licensed audio is attached in-app.
    scale = fps / FPS
    cuts = [int(round(c * scale)) for c in CUTS]
    segs = [(cuts[i + 1] - cuts[i]) for i in range(len(cuts) - 1)]
    shot_frames = segs[1:]
    # The opening is set by HOOK_PART now, not by the first downbeat interval.
    hook_a = hook_b = int(round(HOOK_PART * fps))
    hook_frames = hook_a + hook_b
    end_frames = int(round(END_FRAMES * scale))

    hook_split = [hook_a, hook_b]

    cmd = [FF, "-y", "-hide_banner", "-loglevel", "error"]
    for src, nf in zip(hook_srcs, hook_split):
        cmd += ["-loop", "1", "-t", f"{nf / fps + 0.2:.3f}", "-i", src]
    for (c, ss, _), nf in zip(SHOTS, shot_frames):
        cmd += ["-ss", f"{ss:.2f}", "-t", f"{nf / fps + 0.3:.3f}",
                "-i", os.path.join(CAM, CLIPS[c] + ".mp4")]
    n = len(hook_srcs) + len(SHOTS)
    cmd += ["-loop", "1", "-t", f"{end_frames / fps + 0.2:.3f}", "-i", END_PNG]
    cmd += ["-loop", "1", "-t", f"{hook_frames / fps + 0.2:.3f}", "-i", HOOK_PNG]
    i_end, i_hook = n, n + 1

    CROP = (f"scale={W}:{H}:force_original_aspect_ratio=increase:"
            f"out_range=tv:flags=lanczos,crop={W}:{H}")
    parts = [f"[{j}:v]{CROP},fps={fps},trim=end_frame={nf},"
             f"setpts=PTS-STARTPTS,format=yuv420p,setsar=1[s{j}]"
             for j, nf in enumerate(hook_split)]
    for i, ((c, ss, _), nf) in enumerate(zip(SHOTS, shot_frames),
                                         start=len(hook_srcs)):
        # Crop before interpolating: minterpolate on a 4K frame costs several
        # times more for pixels the 9:16 crop throws away.
        interp = ("" if preview else
                  f"minterpolate=fps={fps}:mi_mode=mci:mc_mode=aobmc:"
                  f"me_mode=bidir:vsbmc=1,")
        parts.append(f"[{i}:v]{CROP},{interp}fps={fps},"
                     f"trim=end_frame={nf},setpts=PTS-STARTPTS,"
                     f"format=yuv420p,setsar=1[s{i}]")
    parts.append("".join(f"[s{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=0[body]")
    parts.append(f"[body][{i_hook}:v]overlay=0:0:"
                 f"enable='{win(0, hook_frames, fps)}'[withhook]")
    parts.append(f"[{i_end}:v]scale={W}:{H},fps={fps},trim=end_frame={end_frames},"
                 f"setpts=PTS-STARTPTS,format=yuv420p,setsar=1[ec]")
    parts.append("[withhook][ec]concat=n=2:v=1:a=0[v]")

    cmd += ["-filter_complex", ";".join(parts), "-map", "[v]",
            "-c:v", "libx264", "-preset", "veryfast" if preview else "slow",
            "-crf", "22" if preview else "18",
            "-color_range", "tv", "-colorspace", "bt709",
            "-color_primaries", "bt709", "-color_trc", "bt709",
            "-pix_fmt", "yuv420p", "-r", str(fps),
            "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
    total = (hook_frames + sum(shot_frames) + end_frames) / fps
    return out, total, shot_frames, hook_frames / fps


if __name__ == "__main__":
    pv = "--preview" in sys.argv
    out, total, sf, hook_s = build(preview=pv)
    print("wrote", os.path.basename(out), "(preview)" if pv else "(final)")
    print("  silent by design - attach the track in Instagram at post time")
    print("  duration : %.2fs   track is 19.79s" % total)
    print("  size     : %.1f MB" % (os.path.getsize(out) / 1e6))
    print("  hook     : %s" % AD["hook"].replace("\n", " "))
    t = hook_s
    for (c, ss, note), nf in zip(SHOTS, sf):
        print("  %5.2fs  clip %s @%5.2fs  %s" % (t, c, ss, note))
        t += nf / (30 if pv else FPS)
