"""FF - Carmel whole home, the before reel.

Cut from the walkthrough footage Eric shot on 29 Sep 2026, the day before the
job starts. There is no after yet, and that is the point: this is the
anticipation piece, and the end card asks people to come back for part two.

Why these shots, in this order:

  The footage is already a sequence. Eric filmed the truck pulling up, the walk
  down the drive, the front door, and then room after room without stopping, so
  the reel barely has to construct anything - it follows him in.

  The primary bath lands last and gets the longest hold. Carpet running up to a
  corner jetted tub is the most arresting thing in the house, and the bathroom
  reels have already trained this audience to care about exactly that.

Music is "Coming Up", started at 0. That track opens about 17 dB under its own
body and lifts hard at 2.0s - the sharpest entrance of the four Eric added -
so the front door opens on the lift rather than somewhere in the middle of it.

    python build_reel_carmel_before.py
"""
"""
Re-cut 2026-09-29 after Eric watched the first pass: "I dont like Robb in the
kitchen video. Also it feels rushed."

  Robb walks into the kitchen shot at about 114s and is out again by 130s, so
  the kitchen now starts at 109.4s and ends before he arrives.

  On the pacing: holds went from ~2.4s to ~3.8s and the dissolves from 0.4s to
  0.6s. Fewer, slower changes - the footage is a walk through a quiet empty
  house and it should feel like one.
"""
import json, os, re, subprocess, sys
import imageio_ffmpeg
from PIL import Image

import build_ads as BRAND
import build_video_ads as V

FF = imageio_ffmpeg.get_ffmpeg_exe()
DL = r"C:\Users\ericf\Downloads\Carmel Whole Home Remodel"
V1 = os.path.join(DL, "20260929_114817_920.mp4")   # truck arriving, 9.1s
V2 = os.path.join(DL, "20260929_114821_670.mp4")   # the long walk-in, 137.8s
V4 = os.path.join(DL, "20260929_114939_017.mp4")   # back hall and laundry, 43.3s
V5 = os.path.join(DL, "20260929_114954_996.mp4")   # primary bath, 55.2s

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, "renders")
os.makedirs(OUT_DIR, exist_ok=True)
OUT = os.path.join(OUT_DIR, "FF-carmel-whole-home-before--reels-video.mp4")
OUT_MUSIC = os.path.join(OUT_DIR, "FF-carmel-whole-home-before--reels-upload.mp4")

W, H, FPS = 1080, 1920, 30
XFADE = 0.6

MUSIC = os.path.join(os.path.expanduser("~"), "Downloads", "Million Bucks.mp3")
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
BEATMAP = os.path.join(HERE, "_beatmaps", "Million Bucks.json")
MUSIC_START = 42.562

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
SHOT_BARS = [1, 1, 2, 2, 1, 2, 2]

# (source, start, note) - the hold is no longer chosen here, the music sets it.
SHOTS = [
    (V1,   1.00, "truck at the kerb, walking up"),
    (V2,  19.80, "front door, the hello mat, stepping in"),
    (V2,  30.40, "entry, oak stair, carpet runner"),
    (V2, 132.00, "kitchen, under-cabinet lights on - the hero shot"),
    # The walk-in is 23-27s: through the doorway, the room opening up, window
    # and washer coming into view. Past 28s the camera has settled on the
    # counter and it is just a close-up of cabinet doors.
    (V4,  23.00, "walking into the laundry - blue walls, white laminate"),
    (V5,   2.60, "primary bath wide - carpet to the tub deck"),
    (V5,  27.20, "the fibreglass shower - brass handheld, framed glass"),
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
    for i, (src, ss, _note) in enumerate(SHOTS):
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
    for i, (src, ss, note) in enumerate(SHOTS):
        segs.append((src, ss, round(holds[i] + XFADE, 3), note,
                     round(cuts[i], 3), round(holds[i], 3)))
    for i, spill in borrowed:
        print("  note: shot %d trimmed %.2fs to fit its clip; given to shot %d"
              % (i + 1, spill, i + 2))
    return segs, cuts, m


SEG_FULL, CUTS, BEATMAP_DATA = beat_locked_segments()
SEGMENTS = [(s, ss, dur, note) for s, ss, dur, note, _, _ in SEG_FULL]


def check_source_bounds():
    """Refuse to ask a clip for more footage than it has.

    ffmpeg does not complain when `-ss X -t Y` runs off the end - it hands back
    whatever is left. The xfade chain then has less material than its absolute
    offsets assume, and later shots silently disappear. That is exactly how the
    laundry and the bathroom fell out of a build that reported success.
    """
    import re as _re
    bad = []
    for src, ss, dur, note in SEGMENTS:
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
    "hook":     "The last day this house looks like this.",
    "beat":     "Good bones. Every finish original.",
    "end_head": "Whole home. Carmel.",
    "end_sub":  "Every surface. Follow to see what it becomes.",
    "cta":      "GET A FREE ESTIMATE",
    "badge_r":  "5.0 \u2605 GOOGLE",
    "partner_label": "EXCITED TO PARTNER WITH",
    "partner_name":  "Pink Elephant Home on design",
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
    (2, "Wallpaper out. Popcorn ceilings gone."),
    (3, "Full kitchen. Reconfigured."),
    (4, "4,000 square feet. Every room."),
    (5, "Master bath. Full gut."),
    (6, "Good bones. Every finish original."),
]

# Hook and beat are anchored to the grid too: the hook clears on the cut into
# the entry, and the line rides the whole three-bar kitchen hold.
HOOK_OUT = CUTS[2] - 0.10
BEAT_IN = CUTS[3] + 0.45
BEAT_OUT = CUTS[4] - 0.75
HOOK_FADE_IN, HOOK_FADE_OUT = 0.80, 0.75
BEAT_FADE_IN, BEAT_FADE_OUT = 0.75, 0.85
END_DUR = 4.2

LOGO_PNG = os.path.join(HERE, "_carmel_chrome.png")
HOOK_PNG = os.path.join(HERE, "_carmel_hook.png")
BEAT_PNG = os.path.join(HERE, "_carmel_beat.png")
END_PNG = os.path.join(HERE, "_carmel_end.png")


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
        png = os.path.join(HERE, "_carmel_spec%d.png" % n)
        make_text_plate(text, png)
        # Land just after the cut and clear before the next one, so the plate
        # never straddles a dissolve.
        t_in = CUTS[shot] + 0.35
        t_out = CUTS[shot + 1] - 0.70
        out.append((png, t_in, t_out))
    return out


# ── End card ─────────────────────────────────────────────────────────────────
PARTNER_BADGE = os.path.join(HERE, "assets", "pink-elephant-home-badge.png")


def plate_endcard_partner(ad, path):
    """The shared end card plus the design partner's mark.

    Written here rather than in build_video_ads because every other ad's end
    card should stay as it is. The badge is a white disc, so it sits on the
    navy without a container; it keeps its own black rim as the edge.
    """
    from PIL import ImageDraw
    S = V.S
    W, H = V.W * S, V.H * S
    img = Image.new("RGBA", (W, H), BRAND.NAVY + (255,))
    d = ImageDraw.Draw(img)
    pad = int(76 * S)
    inner = W - pad * 2

    f, lines, tr = BRAND.fit_lines(d, ad["end_head"], "ExtraBold", inner,
                                   max_px=int(86 * S), min_px=int(46 * S),
                                   max_lines=4)
    lh = int(f.size * 1.05)
    f_s = BRAND.font("Medium", int(33 * S))
    sub = BRAND.wrap(d, ad["end_sub"], f_s, inner)
    sub_lh = int(f_s.size * 1.36)

    badge_px = int(190 * S)
    f_pl = BRAND.font("ExtraBold", int(21 * S))
    f_pn = BRAND.font("Medium", int(34 * S))
    partner_h = badge_px

    block = (lh * len(lines) + int(24 * S) + sub_lh * len(sub)
             + int(54 * S) + partner_h)
    y = (H - block) // 2 - int(60 * S)

    d.rectangle([pad, y - int(46 * S), pad + int(84 * S), y - int(38 * S)],
                fill=BRAND.GREEN + (255,))
    for ln in lines:
        BRAND.draw_tracked(d, (pad, y), ln, f, BRAND.WHITE, tr)
        y += lh
    y += int(20 * S)
    for ln in sub:
        d.text((pad, y), ln, font=f_s, fill=BRAND.GREEN_LT)
        y += sub_lh

    y += int(54 * S)
    badge = Image.open(PARTNER_BADGE).convert("RGBA").resize(
        (badge_px, badge_px), Image.LANCZOS)
    img.alpha_composite(badge, (pad, y))
    # Centre the two-line lockup against the badge rather than hanging it from
    # the top, or the taller badge leaves the words floating.
    tx = pad + badge_px + int(30 * S)
    gap = int(14 * S)
    th = f_pl.size + gap + int(f_pn.size * 1.2)
    ty = y + (badge_px - th) // 2
    BRAND.draw_tracked(d, (tx, ty), ad["partner_label"], f_pl,
                       BRAND.GREEN_LT, 2.2 * S)
    d.text((tx, ty + f_pl.size + gap), ad["partner_name"], font=f_pn,
           fill=BRAND.WHITE)
    y += partner_h

    f_c = BRAND.font("ExtraBold", int(27 * S))
    BRAND.pill(d, pad, y + int(58 * S), ad["cta"], f_c, BRAND.GREEN + (255,),
               BRAND.WHITE, tracking=1.0 * S, pad_x=int(32 * S),
               pad_y=int(18 * S))

    BRAND.wordmark(d, pad, (V.H - V.SAFE_BOTTOM - 120) * S, S, on_dark=True)
    return V._down(img, path)


def build():
    make_logo_plate()
    V.plate_hook(AD, HOOK_PNG)
    plate_endcard_partner(AD, END_PNG)
    specs = spec_plates()

    cmd = [FF, "-y", "-hide_banner", "-loglevel", "error"]
    for src, ss, dur, _ in SEGMENTS:
        cmd += ["-ss", f"{ss:.2f}", "-t", f"{dur:.2f}", "-i", src]

    parts = []
    for i, (_, _, dur, _) in enumerate(SEGMENTS):
        parts.append(
            f"[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase:"
            f"out_range=tv:flags=lanczos,crop={W}:{H},"
            f"fps={FPS},format=yuv420p,setsar=1[s{i}]")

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
for i, (src, ss, dur_, note, cut, hold) in enumerate(SEG_FULL, 1):
    bars = SHOT_BARS[i - 1]
    print(f"  {i}. {os.path.basename(src)[-10:-4]}  src {ss:6.1f}s  "
          f"cut@{cut:6.3f}s  hold {hold:.3f}s ({bars} bars)  {note}")
add_music(secs)
print(f"wrote {os.path.basename(OUT_MUSIC)} with {os.path.splitext(os.path.basename(MUSIC))[0]} @ {MUSIC_START:.1f}s")
