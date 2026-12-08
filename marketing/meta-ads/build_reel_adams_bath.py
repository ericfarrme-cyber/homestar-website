"""Adams primary bath, Noblesville - the finished-room reel.

Cut from 16 clips reviewed frame by frame; the full review is in
ADAMS-BATH-SHOTLIST.md. Two things that review found and this cut avoids:

  - Clip 14 catches the shooter reflected in the mirror at about 9.4s, so the
    walk-in starts at 12.6s, past him.
  - Clip 03 pans off the vanity onto doors and light switches halfway through,
    so it is not used at all.

The narrative is a loop: the hook says the best part is the part you cannot
see, and the last shot pays it off with the heated floor. Heated floors and the
zero-entry shower are the two strongest facts in the job precisely because
neither photographs - they only exist as text.
"""
import json, os, re, subprocess, sys
import imageio_ffmpeg
from PIL import Image

import build_ads as BRAND
import build_video_ads as V
import stabilize_shot as STAB

FF = imageio_ffmpeg.get_ffmpeg_exe()
DL = r"C:\Users\ericf\Downloads\Adams Completed"
V01 = os.path.join(DL, "20261008_124627_072.mp4")  # 18.0s - wallpaper/sconce, pans left
V04 = os.path.join(DL, "20261008_124650_226.mp4")  # 24.7s - the tub, from the vanity end
V05 = os.path.join(DL, "20261008_124720_701.mp4")  # 13.0s - the whole vanity wall
V10 = os.path.join(DL, "20261008_124729_768.mp4")  # 8.2s  - the oak cabinet, low
V12 = os.path.join(DL, "20261008_124733_099.mp4")  # 10.3s - fluted tile, raking light
V16 = os.path.join(DL, "20261008_124803_050.mp4")  # 14.0s - the shower, pulled back

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, "renders")
os.makedirs(OUT_DIR, exist_ok=True)
OUT = os.path.join(OUT_DIR, "FQ-adams-primary-bath--reels-video.mp4")
OUT_MUSIC = os.path.join(OUT_DIR, "FQ-adams-primary-bath--reels-upload.mp4")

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

XFADE = 0.6

MUSIC = os.path.join(os.path.expanduser("~"), "Downloads", "Halfway There.mp3")
MUSIC_LUFS = -20
FADE_IN, FADE_OUT = 1.2, 2.2

# ── beat lock ────────────────────────────────────────────────────────────────
# `beat_map.py` measured Coming Up at 129.2 BPM, one bar = 1.858s, and wrote
# every downbeat to _beatmaps/. Cuts are taken from that grid rather than from
# round numbers, so every change of shot lands on a downbeat by construction.
#
# The music starts at the track's first clean downbeat (1.927s) so that video
# time 0 IS a downbeat - otherwise the whole grid sits at an offset and nothing
# lines up.
BEATMAP = os.path.join(HERE, "_beatmaps", "Halfway There.json")
MUSIC_START = 1.904

# Bars per shot. 2 is the base hold; the kitchen gets 3 because it is the room
# the reel is really about, and a longer hold still lands on the grid.
# Million Bucks is 92.3 BPM, so a bar is 2.60s - nearly a full second longer
# than the tracks this reel was cut to before. Seven shots at two bars each
# would run 36s, so the opening is deliberately quick (one bar each) and the
# reel settles into two-bar holds once it is inside the house.
#
# The music starts at 42.563s, a downbeat, which puts the chorus - "do I see a
# better version looking back at me" - across the top of the reel and the
# track's section change at about 5s in.
#
# The kitchen only gets one bar. Its sole Robb-free window is 132.0s to the end
# of a 137.75s clip, and two bars plus the crossfade needs 5.80s of a 5.75s
# window. check_source_bounds refuses anything longer rather than letting
# ffmpeg return a short segment and silently drop later shots.
SHOT_BARS = [1, 1, 2, 1, 1, 2]

# Shots whose vertical drift gets cancelled before anything else runs.
#
# Only the opening pan. Eric: "Seems to go up and down just a bit" - measured,
# the camera sinks and recovers in a 1.4px arc across the shot. Shot 2 is the
# other pure horizontal pan and is already steady (0.06px jitter), and shots
# 3-6 tilt on purpose, so cancelling "drift" there would fight the shot.
STABILIZE = {0}

# (source, start, note) - the hold is no longer chosen here, the music sets it.
# Re-cut 2026-10-08 on Eric's note: "I really would like more wide-pan angles,
# some of these close ups dont do the room justice."
#
# The counter macro (clip 09) and the tight fluted-tile and shower-tile frames
# are gone. Every shot is now a wide or a sweep: clip 05 turned out to be the
# best of the lot - a single pan carrying the whole vanity, both arched
# mirrors, all four sconces, the chandelier and the tub - and clip 04 has two
# more wide runs in it. Both were filed as "detail" in the first review, which
# was wrong.
#
# The fluted tile and the faucet macro move to the carousel and the story
# cards, where a tight frame is the point.
#
# Second note the same day: "I want us to capture the vanity too", then "I
# had a capture of just the vanity cabinet". Clip 08 does both jobs in one
# move - it opens on the vanity wide and travels down onto the cabinet doors,
# drawers and strap pulls between about 6.5s and 9s - so it replaces the
# clip 11 dolly rather than adding a sixth shot and three more seconds.

# Reels are portrait full bleed, 9:16, no letterboxing - Eric's call on
# 2026-10-08. A 9:16 centre crop also drops the doors that sit at the edges
# of the wider frame, so the format constraint removed a problem.

# Re-cut 2026-10-08 after Eric: "It would be nice to see the vanity wall from
# different angles? You have 2 from the same angle. Same situation with the
# shower." He was right, and the cause was that earlier passes reviewed clips
# as they were needed rather than reviewing the shoot as a set. All sixteen
# were then sampled as 9:16 centre crops in one pass (scratchpad/all16.py),
# which is the only way repeated vantages show up.
#
# Clip 14 was the clip being wasted. It holds two angles nothing else in the
# shoot has: at 2.6s the shower seen from the entry, with the glass, the bench,
# the mosaic floor and the flat threshold all in one frame, and at 14s the
# vanity wall head on and wider than clip 05 - both mirrors, all four sconces
# and both basins square to camera.
#
# So the six shots are now six vantages: two of the vanity from different
# places, two of the shower from different places, the cabinet and the tub.
#
# Door-free windows in the 9:16 crop:
#   clip 04   2.7-5.5, 9.1-11.3, 17.9-24.5
#   clip 05   1.5-6.5 (the mirror reflection clears by 3.0)
#   clip 10   all 8.2s                      clip 11   0.3-5.5, 8.0-11.4
#   clip 14   0.3-6.3, 8.7-12.5, 14.0-20.4  clip 16   all 14.0s

SHOTS = [
    (V05,  3.50, "THE VANITY WALL - sconces, arched mirror, chandelier, the full run"),
    (V01,  8.00, "the wallpaper and the sconces, panning left"),
    (V12,  0.30, "the fluted tile wainscot"),
    (V10,  1.50, "the oak cabinet - low, travelling along the doors and pulls"),
    (V16, 10.40, "the shower - window, bench, mosaic floor, the flat threshold"),
    (V04, 18.10, "the tub under the chandelier, window behind"),
]


def source_duration(path, _cache={}):
    if path not in _cache:
        err = subprocess.run([FF, "-hide_banner", "-i", path],
                             capture_output=True, text=True).stderr
        m = re.search(r"Duration: (\d+):(\d+):([\d.]+)", err)
        _cache[path] = (int(m.group(1)) * 3600 + int(m.group(2)) * 60
                        + float(m.group(3))) if m else None
    return _cache[path]


def beat_locked_segments():
    """Turn the bar counts into cut times taken from the measured downbeats.

    xfade means the visible cut sits at the cumulative boundary, and the
    builder's arithmetic is  cumulative = sum(durations) - n*XFADE.  So each
    duration is its musical hold plus one XFADE, which puts every boundary
    exactly on a downbeat.

    MUSIC_START has to be a downbeat the beat map actually measured, not a
    rounded copy of one: the filter below is `>=`, so a start 1ms later than the
    real downbeat drops it and hands every shot an extra bar.

    Where a shot cannot physically hold for its bars - the kitchen has 5.75s of
    Robb-free footage and two bars plus a crossfade needs 5.80s - it is trimmed
    to what exists and the missing fraction is given to the next shot, so only
    that one cut drifts early and every later cut stays on the music.
    """
    m = json.load(open(BEATMAP, encoding="utf-8"))
    downs = [d for d in m["downbeats"] if d >= MUSIC_START - 1e-6]
    if len(downs) < sum(SHOT_BARS) + 1:
        sys.exit("beat map does not reach far enough for %d bars" % sum(SHOT_BARS))

    idx, holds = 0, []
    at = downs[0]
    for bars in SHOT_BARS:
        idx += bars
        holds.append(downs[idx] - at)
        at = downs[idx]

    borrowed = []
    for i, (src, ss, _note, *_rest) in enumerate(SHOTS):
        total = source_duration(src)
        if total is None:
            continue
        room = total - ss - 0.05 - XFADE      # what the clip can actually hold
        if holds[i] > room:
            spill = holds[i] - room
            if i + 1 >= len(holds):
                sys.exit("last shot is %.2fs short of its bars" % spill)
            holds[i] = room
            holds[i + 1] += spill
            borrowed.append((i, spill))

    cuts, t = [0.0], 0.0
    for h in holds:
        t += h
        cuts.append(round(t, 3))

    segs = []
    for i, (src, ss, note, *rest) in enumerate(SHOTS):
        segs.append((src, ss, round(holds[i] + XFADE, 3), note,
                     round(cuts[i], 3), round(holds[i], 3),
                     rest[0] if rest else "fill"))
    for i, spill in borrowed:
        print("  note: shot %d trimmed %.2fs to fit its clip; given to shot %d"
              % (i + 1, spill, i + 2))
    return segs, cuts, m


# Alternate track, built beside the posted master rather than over it:
#
#     ADAMS_TRACK=come-be-with-me python build_reel_adams_bath.py
#
# beat_map reads "Come Be With Me" at 143.6 BPM, double the tempo it is felt
# at, so one "bar" below is half a felt bar - 1.67s. Cuts on those still land
# on beat one or beat three of the real bar.
#
# MUSIC_START 11.889 is a measured downbeat chosen for two coincidences: the
# line "let me take that weight away" (25.74s in the track) lands half a
# second into the tub shot, and the track's section change at 15.23s lands
# exactly on the cut into the fluted tile. The first vocal, "you been running
# all day", arrives under a second in, over the vanity wall.
#
# The vanity wall gets one bar, not two. First build gave it two, and the
# pan in clip 05 travels right: by the end of a 3.4s hold it is on the tub,
# so the reel showed the tub twice - the exact thing Eric called out on an
# earlier cut. Every other vanity angle long enough for two bars runs into a
# door or the tub too, so the hold shrinks instead. Dropping that bar moves
# MUSIC_START a bar later (10.217 -> 11.889) to keep the lyric on the tub cut,
# and the section change now lands on the cut into the fluted tile again.
#
# Clip 16 starts at 9.9 so two bars fit inside its 14s.
if os.environ.get("ADAMS_TRACK") == "come-be-with-me":
    MUSIC = os.path.join(os.path.expanduser("~"), "Downloads", "Come Be With Me.mp3")
    BEATMAP = os.path.join(HERE, "_beatmaps", "Come Be With Me.json")
    MUSIC_START = 11.889
    SHOT_BARS = [1, 1, 2, 2, 2, 3]
    SHOTS = [
        (V05,  3.20, SHOTS[0][2]),
        (V01,  8.00, SHOTS[1][2]),
        (V12,  0.30, SHOTS[2][2]),
        (V10,  1.50, SHOTS[3][2]),
        (V16,  9.90, SHOTS[4][2]),
        (V04, 18.10, SHOTS[5][2]),
    ]
    OUT = os.path.join(OUT_DIR, "FQ-adams-primary-bath--come-be-with-me-video.mp4")
    OUT_MUSIC = os.path.join(OUT_DIR, "FQ-adams-primary-bath--come-be-with-me.mp4")


SEG_FULL, CUTS, BEATMAP_DATA = beat_locked_segments()
SEGMENTS = [(s, ss, dur, note, mode)
            for s, ss, dur, note, _, _, mode in SEG_FULL]


def check_source_bounds():
    """Refuse to ask a clip for more footage than it has.

    ffmpeg does not complain when `-ss X -t Y` runs off the end - it hands back
    whatever is left. The xfade chain then has less material than its absolute
    offsets assume, and later shots silently disappear. That is exactly how the
    laundry and the bathroom fell out of a build that reported success.
    """
    import re as _re
    bad = []
    for src, ss, dur, note, *_ in SEGMENTS:
        err = subprocess.run([FF, "-hide_banner", "-i", src],
                             capture_output=True, text=True).stderr
        m = _re.search(r"Duration: (\d+):(\d+):([\d.]+)", err)
        if not m:
            continue
        total = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
        if ss + dur > total - 0.05:
            bad.append("  %s wants %.2f-%.2fs but the clip is %.2fs  (%s)"
                       % (os.path.basename(src), ss, ss + dur, total, note))
    if bad:
        sys.exit("segments run past the end of their source:\n" + "\n".join(bad))


check_source_bounds()

AD = {
    "hook":     "The best part of this bathroom is the part you can't see.",
    "end_head": "Zero-entry bath. Noblesville.",
    "end_sub":  "Heated floors. Taken to the studs.",
    "cta":      "GET A FREE ESTIMATE",
    "badge_r":  "5.0 \u2605 GOOGLE",
}

# ── the scope, on screen ─────────────────────────────────────────────────────
# vidIQ's outlier search found the biggest performer in this category by a wide
# margin - 2.6M views at 326x the creator's own median, from a 3,900-follower
# account - was a POV walkthrough of a house in progress with hard facts on
# screen rather than in the caption. Eric will not publish the client's price,
# so these are scope facts instead: scale, what is being done, and the two
# things every owner of a 1990s house recognises on sight.
#
# Each rides a shot by index, so they move with the beat grid automatically.
# One line per shot, matched to what is actually on screen - the wallpaper line
# rides the stair wall that still has the damask on it. The separate "beat"
# plate is gone: it used to sit on the kitchen, which is where a spec line now
# lives, and two lower-thirds fading over each other is unreadable.
SPECS = [
    (2, "Fluted tile. Nobody expects this wall."),
    (3, "Double vanity. Stone top, oak cabinetry."),
    (4, "Zero entry. No curb to step over."),
    (5, "And the floor is heated."),
]

# Hook and beat are anchored to the grid too: the hook clears on the cut into
# the entry, and the line rides the whole three-bar kitchen hold.
HOOK_OUT = CUTS[2] - 0.10
BEAT_IN = CUTS[3] + 0.45
BEAT_OUT = CUTS[4] - 0.75
HOOK_FADE_IN, HOOK_FADE_OUT = 0.80, 0.75
BEAT_FADE_IN, BEAT_FADE_OUT = 0.75, 0.85
END_DUR = 3.6

LOGO_PNG = os.path.join(HERE, "_carmel_chrome.png")
HOOK_PNG = os.path.join(HERE, "_adams_hook.png")
BEAT_PNG = os.path.join(HERE, "_carmel_beat.png")
END_PNG = os.path.join(HERE, "_adams_end.png")


def make_logo_plate():
    # use_format binds W/H/SAFE_TOP inside build_video_ads; the plate builders
    # read those globals, and they are None until this is called.
    V.use_format("reels")
    assert (V.W, V.H) == (W, H), f"format mismatch: {(V.W, V.H)} vs {(W, H)}"
    V.plate_chrome(AD, LOGO_PNG)
    return LOGO_PNG


def make_text_plate(text, out_png):
    """The lower-third lockup used for the beat line, for any text."""
    img, d = V._layer()
    Sx = BRAND.S
    pad = int(56 * Sx)
    inner = V.W * Sx - pad * 2
    f, lines, tr = BRAND.fit_lines(d, text, "ExtraBold", inner,
                                   max_px=int(58 * Sx), min_px=int(36 * Sx), max_lines=2)
    lh = int(f.size * 1.06)
    y = (V.H - V.SAFE_BOTTOM) * Sx - int(40 * Sx) - lh * len(lines)
    scrim_top = max(y - int(130 * Sx), 0)
    grad = BRAND.vgradient(V.W, (V.H * Sx - scrim_top) // Sx, BRAND.NAVY_DARK, 0, 244, ease=1.15)
    img.alpha_composite(grad.resize((V.W * Sx, V.H * Sx - scrim_top), Image.BILINEAR), (0, scrim_top))
    d.rectangle([pad, y - int(30 * Sx), pad + int(74 * Sx), y - int(23 * Sx)],
                fill=BRAND.GREEN + (255,))
    for ln in lines:
        V._shadowed(d, (pad, y), ln, f, tr, Sx)
        y += lh
    return V._down(img, out_png)


def spec_plates():
    """One lower-third per scope fact, timed to the shot it rides."""
    out = []
    for n, (shot, text) in enumerate(SPECS):
        png = os.path.join(HERE, "_adams_spec%d.png" % n)
        make_text_plate(text, png)
        # Land just after the cut and clear before the next one, so the plate
        # never straddles a dissolve.
        t_in = CUTS[shot] + 0.35
        t_out = CUTS[shot + 1] - 0.70
        out.append((png, t_in, t_out))
    return out



def build():
    make_logo_plate()
    V.plate_hook(AD, HOOK_PNG)
    V.plate_endcard(AD, END_PNG)
    specs = spec_plates()

    cmd = [FF, "-y", "-hide_banner", "-loglevel", "error"]
    for i, (src, ss, dur, *_) in enumerate(SEGMENTS):
        if i in STABILIZE:
            # Returns a cached 1080x1920 segment with the drift removed, so
            # the shot is fed in whole rather than seeked into.
            cmd += ["-i", STAB.stabilize(src, ss, dur)]
        else:
            cmd += ["-ss", f"{ss:.2f}", "-t", f"{dur:.2f}", "-i", src]

    parts = []
    for i, _seg in enumerate(SEGMENTS):
        parts.append(
            f"[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase:"
            f"out_range=tv:flags=lanczos,crop={W}:{H},"
            f"minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:"
            f"me_mode=bidir:vsbmc=1,"
            f"format=yuv420p,setsar=1[s{i}]")

    prev, acc = "s0", SEGMENTS[0][2]
    for i in range(1, len(SEGMENTS)):
        off = acc - XFADE
        tag = f"x{i}"
        parts.append(
            f"[{prev}][s{i}]xfade=transition=fade:duration={XFADE}:offset={off:.3f}[{tag}]")
        acc = acc + SEGMENTS[i][2] - XFADE
        prev = tag

    body = acc
    n = len(SEGMENTS)
    cmd += ["-loop", "1", "-t", f"{body:.2f}", "-i", LOGO_PNG]
    cmd += ["-loop", "1", "-t", f"{body:.2f}", "-i", HOOK_PNG]
    for png, _, _ in specs:
        cmd += ["-loop", "1", "-t", f"{body:.2f}", "-i", png]
    cmd += ["-loop", "1", "-t", f"{END_DUR:.2f}", "-i", END_PNG]

    parts.append(f"[{n}:v]format=rgba,fade=t=in:st=0.25:d=0.7:alpha=1[lg]")
    parts.append(
        f"[{n+1}:v]format=rgba,"
        f"fade=t=in:st=0.30:d={HOOK_FADE_IN}:alpha=1,"
        f"fade=t=out:st={HOOK_OUT:.2f}:d={HOOK_FADE_OUT}:alpha=1[hk]")
    for k, (_, t_in, t_out) in enumerate(specs):
        parts.append(
            f"[{n+2+k}:v]format=rgba,"
            f"fade=t=in:st={t_in:.2f}:d=0.45:alpha=1,"
            f"fade=t=out:st={t_out:.2f}:d=0.45:alpha=1[sp{k}]")

    parts.append(f"[{prev}][lg]overlay=0:0[v1]")
    parts.append(f"[v1][hk]overlay=0:0[v2]")
    last = "v2"
    for k in range(len(specs)):
        parts.append(f"[{last}][sp{k}]overlay=0:0[v{3+k}]")
        last = f"v{3+k}"
    end_idx = n + 2 + len(specs)
    parts.append(f"[{end_idx}:v]scale={W}:{H},fps={FPS},format=yuv420p,setsar=1[ec]")
    parts.append(
        f"[{last}][ec]xfade=transition=fade:duration=0.5:offset={body - 0.5:.3f}[vout]")

    cmd += ["-filter_complex", ";".join(parts), "-map", "[vout]",
            "-c:v", "libx264", "-preset", "slow", "-crf", "19",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", OUT]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr[-3000:])
        sys.exit(1)
    return body + END_DUR - 0.5


def add_music(video_len):
    shape = (f"afade=t=in:st=0:d={FADE_IN},"
             f"afade=t=out:st={max(0.0, video_len - FADE_OUT):.2f}:d={FADE_OUT}")
    norm = f"loudnorm=I={MUSIC_LUFS}:TP=-1.5:LRA=11"
    probe = subprocess.run(
        [FF, "-hide_banner", "-ss", f"{MUSIC_START}", "-t", f"{video_len:.2f}", "-i", MUSIC,
         "-af", f"{shape},{norm}:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True)
    blocks = re.findall(r"\{[\s\S]*?\}", probe.stderr)
    if blocks:
        d = json.loads(blocks[-1])
        norm += (f":measured_I={d['input_i']}:measured_TP={d['input_tp']}"
                 f":measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}"
                 f":offset={d['target_offset']}:linear=true")
    af = f"{shape},{norm},aresample=48000"
    r = subprocess.run(
        [FF, "-y", "-hide_banner", "-loglevel", "error",
         "-i", OUT, "-ss", f"{MUSIC_START}", "-t", f"{video_len:.2f}", "-i", MUSIC,
         "-filter_complex", f"[1:a]{af}[a]", "-map", "0:v", "-map", "[a]",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
         "-shortest", "-movflags", "+faststart", OUT_MUSIC],
        capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stderr[-2500:])
        sys.exit(1)


expected = build()
info = subprocess.run([FF, "-hide_banner", "-i", OUT], capture_output=True, text=True).stderr
dur = re.search(r"Duration: (\d+):(\d+):([\d.]+)", info)
dims = re.search(r"Video: .*?, (\d+)x(\d+)", info)
secs = int(dur.group(2)) * 60 + float(dur.group(3)) if dur else 0
print(f"wrote {os.path.basename(OUT)}")
print(f"  dimensions : {dims.group(1)}x{dims.group(2)}" if dims else "  dimensions : ?")
print(f"  duration   : {secs:.2f}s  (expected {expected:.2f}s)")
print(f"  size       : {os.path.getsize(OUT)/1048576:.1f} MB")
print(f"  beat lock  : {BEATMAP_DATA['bpm']} BPM, bar {BEATMAP_DATA['bar_seconds']}s, "
      f"music from {MUSIC_START}s")
for i, (src, ss, dur_, note, cut, hold, _m) in enumerate(SEG_FULL, 1):
    bars = SHOT_BARS[i - 1]
    print(f"  {i}. {os.path.basename(src)[-10:-4]}  src {ss:6.1f}s  "
          f"cut@{cut:6.3f}s  hold {hold:.3f}s ({bars} bars)  {note}")
add_music(secs)
print(f"wrote {os.path.basename(OUT_MUSIC)} with {os.path.splitext(os.path.basename(MUSIC))[0]} @ {MUSIC_START:.1f}s")
