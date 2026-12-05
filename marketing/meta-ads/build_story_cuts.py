"""Fast, beat-cut video stories - the second attempt.

Eric's verdict on the slow pans (2026-12-05): "boring, and the music is
terrible". What breaks out in remodel content right now (vidIQ outlier search,
Aug-Dec 2026) is the opposite of a slow pan:

  - a hook in the first second, with tension
  - the reveal lands on a beat drop - a hard cut, not a wipe
  - fast cuts, real motion where we have it
  - music that starts instantly

Eric is choosing the music himself. So every cut here sits on a 120 BPM grid
(one beat = 0.5s, the tempo most upbeat pop/R&B sits near) and the masters are
SILENT. When he picks a track, `BEAT` and the shot lengths re-time to its
actual tempo and the bed is muxed on.

Two formats:

  punch    BEFORE with a hook line (4 beats) -> flash + punch-in cut to the
           AFTER on the drop (3 beats) -> four detail cuts, one per beat ->
           hero with the headline (5 beats). 8.0s.
  footage  real job video, one shot per beat, hook up front, the brand line
           ("Major Projects. Master Craftsmanship.") on the closing shots.

Voice is the site's: green eyebrow, two-beat Title Case headline, sign-off.

    python build_story_cuts.py            build everything
    python build_story_cuts.py K1 F1      build only those
"""

import os
import subprocess
import sys

import numpy as np
from PIL import Image

import build_story_videos as V

FF = V.FF
W, H, FPS = V.W, V.H, V.FPS
OUT = os.path.join(V.HERE, "renders", "story-cuts")
BEAT = 0.5          # 120 BPM

IMG = lambda n: os.path.join(V.IMAGES, n)


# --------------------------------------------------------------------------
# punch reveals. Hooks state a fact about the before; the closing headline
# names the transformation. Details are other photos of the same room, all
# portrait, so nothing is a sliver cut from a landscape frame.

PUNCH = [
    dict(key="K1", eyebrow="PRIMARY BATH \u00b7 NOBLESVILLE",
         before="couch-primary-bath-before-1.jpg", after="couch-primary-bath-after-1.jpg",
         hook="This Was the\nPrimary Bath.",
         details=["couch-primary-bath-4.jpg", "couch-primary-bath-9.jpg",
                  "couch-primary-bath-10.jpg", "couch-primary-bath-11.jpg"],
         hero="couch-primary-bath-1.jpg",
         head="Tub and Shower.\nOne Window, Shared."),
    dict(key="K2", eyebrow="PRIMARY BATH \u00b7 NOBLESVILLE",
         before="adams-primary-bath-before-1.jpg", after="adams-primary-bath-after-1.jpg",
         hook="A Jetted Tub\nin a Tiled Deck.",
         details=["adams-primary-bath-6.jpg", "adams-primary-bath-9.jpg", "adams-primary-bath-12.jpg"],
         hero="adams-primary-bath-2.jpg",
         head="Freestanding Tub.\nCurbless Shower."),
    dict(key="K3", eyebrow="PRIMARY BATH \u00b7 FISHERS",
         before="white-oak-primary-bath-fishers-before-2.jpg",
         after="white-oak-primary-bath-fishers-2.jpg",
         hook="A Corner Whirlpool\nand Framed Glass.",
         details=["white-oak-primary-bath-fishers-3.jpg", "white-oak-primary-bath-fishers-5.jpg"],
         hero="white-oak-primary-bath-fishers-1.jpg",
         head="White Oak.\nA Room Started Over."),

    # ---- Noblesville travertine (couch) ----
    dict(key="K4", eyebrow="PRIMARY BATH · NOBLESVILLE",
         before="couch-primary-bath-before-2.jpg", after="couch-primary-bath-after-2.jpg",
         hook="One Builder Mirror.\nOne Bar of Bulbs.",
         details=["couch-primary-bath-12.jpg", "couch-primary-bath-6.jpg",
                  "couch-primary-bath-10.jpg", "couch-primary-bath-7.jpg"],
         hero="couch-primary-bath-13.jpg",
         head="A Vanity Wall\nWorth Waking Up To."),
    dict(key="K5", eyebrow="PRIMARY SHOWER · NOBLESVILLE",
         before="couch-primary-bath-before-3.jpg", after="couch-primary-bath-after-3.jpg",
         hook="A One-Piece Surround\nBehind Sliding Glass.",
         details=["couch-primary-bath-4.jpg", "couch-primary-bath-7.jpg"],
         hero="couch-primary-bath-2.jpg",
         head="Frameless Glass.\nTile Floor to Ceiling."),

    # ---- Noblesville curbless (adams) ----
    dict(key="K6", eyebrow="PRIMARY BATH · NOBLESVILLE",
         before="adams-primary-bath-before-2.jpg", after="adams-primary-bath-after-2.jpg",
         hook="Maple Cabinets.\nGreen Granite.",
         details=["adams-primary-bath-12.jpg", "adams-primary-bath-14.jpg"],
         hero="adams-primary-bath-13.jpg",
         head="Arched Mirrors.\nOak Below."),
    dict(key="K7", eyebrow="PRIMARY SHOWER · NOBLESVILLE",
         before="adams-primary-bath-before-3.jpg", after="adams-primary-bath-after-3.jpg",
         hook="A Curb, a Surround,\nBrass-Framed Glass.",
         details=["adams-primary-bath-8.jpg", "adams-primary-bath-10.jpg", "adams-primary-bath-11.jpg"],
         hero="adams-primary-bath-9.jpg",
         head="The Curb Is Gone.\nThe Floor Runs Flat."),

    # ---- Fishers white oak ----
    # K8 cut on review: the white oak job has five photos and two are the
    # same vanity - a second punch could only repeat K3.

    # ---- Geist glass half wall (gallery is landscape: close details only) ----
    dict(key="K9", eyebrow="PRIMARY BATH · GEIST",
         before="glass-half-wall-primary-bath-geist-before-1.jpg",
         after="glass-half-wall-primary-bath-geist-after-1.jpg",
         hook="From the Vanity, All\nYou Saw Was a Door.",
         details=["glass-half-wall-primary-bath-geist-5.jpg", "glass-half-wall-primary-bath-geist-7.jpg",
                  "glass-half-wall-primary-bath-geist-after-3.jpg", "glass-half-wall-primary-bath-geist-after-4.jpg"],
         hero="glass-half-wall-primary-bath-geist-after-2.jpg",
         head="One Wall Lowered.\nThe Room Opened Up."),
    dict(key="K10", eyebrow="PRIMARY BATH · GEIST",
         before="glass-half-wall-primary-bath-geist-before-3.jpg",
         after="glass-half-wall-primary-bath-geist-after-3.jpg",
         hook="A Jetted Tub\nin Almond Tile.",
         details=["glass-half-wall-primary-bath-geist-7.jpg", "glass-half-wall-primary-bath-geist-5.jpg",
                  "glass-half-wall-primary-bath-geist-after-2.jpg", "glass-half-wall-primary-bath-geist-after-4.jpg"],
         hero="glass-half-wall-primary-bath-geist-after-1.jpg",
         head="Same Window.\nA Soaking Tub Beneath It."),
    dict(key="K11", eyebrow="PRIMARY BATH · GEIST",
         before="glass-half-wall-primary-bath-geist-before-4.jpg",
         after="glass-half-wall-primary-bath-geist-after-4.jpg",
         hook="One Wall-to-Wall\nMirror.",
         details=["glass-half-wall-primary-bath-geist-5.jpg", "glass-half-wall-primary-bath-geist-after-3.jpg", "glass-half-wall-primary-bath-geist-7.jpg"],
         hero="glass-half-wall-primary-bath-geist-4.jpg",
         head="Two Framed Mirrors.\nOne Stone Top."),

    # ---- Carmel primary suite (befores are mid-build: DURING) ----
    dict(key="K12", eyebrow="PRIMARY SHOWER · CARMEL", during=True,
         before="primary-suite-remodel-carmel-before-2.jpg",
         after="primary-suite-remodel-carmel-after-2.jpg",
         hook="Under the Tile:\nWaterproofing First.",
         details=["primary-suite-remodel-carmel-4.jpg", "primary-suite-remodel-carmel-6.jpg", "primary-suite-remodel-carmel-5.jpg"],
         hero="primary-suite-remodel-carmel-2.jpg",
         head="What’s Behind the Tile\nMatters Most."),
    dict(key="K13", eyebrow="PRIMARY SUITE · CARMEL", during=True,
         before="primary-suite-remodel-carmel-before-3.jpg",
         after="primary-suite-remodel-carmel-after-3.jpg",
         hook="An Empty Wall,\nFramed for a Fireplace.",
         details=["primary-suite-remodel-carmel-9.jpg", "primary-suite-remodel-carmel-10.jpg"],
         hero="primary-suite-remodel-carmel-7.jpg",
         head="Framed Out.\nFinished in Herringbone."),
    dict(key="K14", eyebrow="PRIMARY BATH · CARMEL", during=True,
         before="primary-suite-remodel-carmel-before-1.jpg",
         after="primary-suite-remodel-carmel-after-1.jpg",
         hook="Tile Off.\nThe Wall Open.",
         details=["primary-suite-remodel-carmel-6.jpg", "primary-suite-remodel-carmel-4.jpg", "primary-suite-remodel-carmel-3.jpg"],
         hero="primary-suite-remodel-carmel-5.jpg",
         head="Split-Face Travertine,\nWall to Wall."),

    # ---- Carmel lounge and living room ----
    dict(key="K15", eyebrow="LOUNGE · CARMEL",
         before="lounge-living-room-theatre-carmel-before-2.jpg",
         after="lounge-living-room-theatre-carmel-after-2.jpg",
         hook="A Coffered Ceiling,\nPainted White.",
         details=["lounge-living-room-theatre-carmel-3.jpg", "lounge-living-room-theatre-carmel-4.jpg"],
         hero="lounge-living-room-theatre-carmel-1.jpg",
         head="Every Beam Wrapped\nin Stained Wood."),
    dict(key="K16", eyebrow="LIVING ROOM · CARMEL",
         before="lounge-living-room-theatre-carmel-before-3.jpg",
         after="lounge-living-room-theatre-carmel-after-3.jpg",
         hook="The Old Mantle.\nA TV on a Stand.",
         details=["lounge-living-room-theatre-carmel-7.jpg"],
         hero="lounge-living-room-theatre-carmel-6.jpg",
         head="A New Mantle.\nBookcases, Lit."),
    dict(key="K17", eyebrow="LOUNGE BAR · CARMEL", during=True,
         before="lounge-living-room-theatre-carmel-before-1.jpg",
         after="lounge-living-room-theatre-carmel-after-1.jpg",
         hook="Cabinets Set.\nThe Wall Still Bare.",
         details=["lounge-living-room-theatre-carmel-4.jpg", "lounge-living-room-theatre-carmel-2.jpg", "lounge-living-room-theatre-carmel-8.jpg"],
         hero="lounge-living-room-theatre-carmel-3.jpg",
         head="Lit Shelves.\nA Bar Built to Gather."),
]

# --------------------------------------------------------------------------
# footage cuts: (clip, start, cx, rot) from the Carmel shoot, the shot list
# Eric already vetted for the reel (mirror repeats cut, coffee-nook tilt
# fixed). Each plays one beat; the last two play two beats each.

CARMEL = r"C:\Users\ericf\Downloads\Debruler Project\Debruler\Finished"
ADAMS = r"C:\Users\ericf\Downloads\Adams Completed"
FOOTAGE = [
    dict(key="F1", src=CARMEL, slug="carmel",
         eyebrow="FIVE ROOMS \u00b7 CARMEL",
         hook="Two Floors.\nFive Rooms.",
         shots=[
             ("20261124_164051_792.mp4", 6.40, .62, 0),    # lounge, stone wall
             ("20261124_164535_700.mp4", 13.90, .40, 0),   # lounge, X wainscot
             ("20261124_164443_343.mp4", 38.90, .62, -2),  # lounge ceiling
             ("20261124_164051_792.mp4", 46.40, .28, 0),   # copper sink
             ("20261124_164618_483.mp4", 0.15, .50, 0),    # coffee arch
             ("20261124_164634_059.mp4", 0.15, .50, -2),   # lit shelves
             ("20261124_164640_109.mp4", 1.40, .50, -2),   # living fireplace
             ("20261124_164824_038.mp4", 5.15, .50, 6),    # shower, rain head
             ("20261124_164846_500.mp4", 2.65, .50, 6),    # shower corner + bench
             ("20261124_164904_107.mp4", 0.15, .50, 0),    # bed + arches
             ("20261124_164913_401.mp4", 0.15, .50, 0),    # bedroom fireplace
             ("20261124_164951_927.mp4", 0.15, .50, 2),    # theatre wide
             ("20261124_164645_864.mp4", 2.65, .50, 0),    # living, wide (2 beats)
             ("20261124_164443_343.mp4", 1.40, .50, 0),    # lounge hero (2 beats)
         ],
         head="Major Projects.\nMaster Craftsmanship."),
    # Noblesville curbless (Adams): the reel's vetted shot list. 4K landscape
    # clips, centre-cropped. Fifth field is beats on screen.
    dict(key="F2", src=ADAMS, slug="noblesville",
         eyebrow="PRIMARY BATH \u00b7 NOBLESVILLE",
         hook="Taken to the Studs.\nBuilt Back Curbless.",
         shots=[
             ("20261008_124720_701.mp4", 2.07, .50, 0, 2),   # the room, long axis
             ("20261008_124627_072.mp4", 15.88, .50, 0, 1),  # wallpaper, arched mirrors
             ("20261008_124731_109.mp4", 0.30, .50, 0, 1),   # tub, chandelier, window
             ("20261008_124729_768.mp4", 0.00, .50, 0, 1),   # oak cabinet
             ("20261008_124728_656.mp4", 0.00, .50, 0, 1),   # stone counter macro
             ("20261008_124635_708.mp4", 19.95, .50, 0, 1),  # fluted wainscot, filler
             ("20261008_124803_050.mp4", 6.31, .50, 0, 2),   # the shower
             ("20261008_124733_099.mp4", 7.14, .50, 0, 3),   # the tub, settling
         ],
         head="Major Projects.\nMaster Craftsmanship."),
]


# --------------------------------------------------------------------------

def ease_out(t):
    t = min(1.0, max(0.0, t))
    return 1 - (1 - t) ** 3


def encoder(out, dur):
    cmd = [FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
           "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
           "-movflags", "+faststart", "-t", "%.3f" % dur, out]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE)


def hook_layer(text, eyebrow):
    return V.text_layer(text, eyebrow, signoff=False)


def flash(frame, a):
    if a <= 0:
        return frame
    white = Image.new("RGBA", (W, H), (255, 255, 255, int(255 * min(1.0, a))))
    frame.alpha_composite(white)
    return frame


def punch(card):
    b = V.load_cover(IMG(card["before"]), 1.18)
    a = V.load_cover(IMG(card["after"]), 1.18)
    det = [V.load_cover(IMG(n), 1.14) for n in card["details"]]
    hero = V.load_cover(IMG(card["hero"]), 1.12)

    t_drop = 4 * BEAT                 # 2.0s
    t_det = t_drop + 3 * BEAT         # 3.5s
    t_hero = t_det + len(det) * BEAT  # one beat per detail - never pad with a repeat
    dur = t_hero + 5 * BEAT           # 8.0s

    whisper = V.top_whisper()
    hook = hook_layer(card["hook"], card["eyebrow"])
    head = V.text_layer(card["head"], card["eyebrow"])
    chip_b = V.chip("DURING" if card.get("during") else "BEFORE")
    chip_a = V.chip("AFTER")

    out = os.path.join(OUT, "%s-punch-%s.mp4" % (card["key"], os.path.splitext(card["after"])[0]))
    proc = encoder(out, dur)
    for i in range(int(round(dur * FPS))):
        t = i / float(FPS)
        if t < t_drop:
            # before: slow creep in, hook on screen from frame one
            z = 1.0 + 0.05 * (t / t_drop)
            f = V.frame_at(b, z, 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
            f.alpha_composite(chip_b)
            f.alpha_composite(hook)
        elif t < t_det:
            # the drop: flash, then the after punches in
            k = (t - t_drop) / 0.40
            z = 1.16 - 0.16 * ease_out(k) + 0.02 * ((t - t_drop) / (t_det - t_drop))
            f = V.frame_at(a, z, 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
            f.alpha_composite(chip_a)
            flash(f, 1.0 - (t - t_drop) / 0.18)
        elif t < t_hero:
            # four details, one per beat, each punching in
            n = int((t - t_det) / BEAT)
            tl = (t - t_det) - n * BEAT
            z = 1.10 - 0.10 * ease_out(tl / 0.28)
            f = V.frame_at(det[n], z, 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
            flash(f, 0.35 * (1.0 - tl / 0.08))
        else:
            tl = t - t_hero
            z = 1.08 - 0.08 * ease_out(tl / 0.45) + 0.03 * (tl / (dur - t_hero))
            f = V.frame_at(hero, z, 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
            k = V.ease(tl / 0.35)
            wl = V.with_alpha(V.shift(head, (1 - k) * 40), k)
            if wl:
                f.alpha_composite(wl)
        proc.stdin.write(f.convert("RGB").tobytes())
    proc.stdin.close()
    proc.wait()
    return out


def footage(card):
    import build_reel_debruler as BD
    BD.SRC = card["src"]
    tmp = os.path.join(OUT, "_tmp_" + card["key"])
    os.makedirs(tmp, exist_ok=True)
    parts = []
    shots = card["shots"]
    total = 0
    for j, sh in enumerate(shots):
        clip, start, cx, rot = sh[:4]
        beats = sh[4] if len(sh) > 4 else (2 if j >= len(shots) - 2 else 1)
        total += beats
        p = os.path.join(tmp, "s%02d.mp4" % j)
        BD.cut(clip, start, beats * BEAT, cx, rot, p)
        parts.append(p)
    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as fh:
        for p in parts:
            fh.write("file '%s'\n" % p.replace("\\", "/"))
    joined = os.path.join(tmp, "joined.mp4")
    subprocess.run([FF, "-y", "-loglevel", "error", "-f", "concat", "-safe", "0",
                    "-i", lst, "-c", "copy", joined], check=True)
    dur = BEAT * total

    hook_png = os.path.join(tmp, "hook.png")
    end_png = os.path.join(tmp, "end.png")
    lay = V.top_whisper()
    lay.alpha_composite(hook_layer(card["hook"], card["eyebrow"]))
    lay.save(hook_png)
    lay = V.top_whisper()
    lay.alpha_composite(V.text_layer(card["head"], "HOMESTAR \u00b7 HAMILTON COUNTY, IN"))
    lay.save(end_png)

    t_end = dur - 4 * BEAT
    out = os.path.join(OUT, "%s-footage-%s.mp4" % (card["key"], card["slug"]))
    fc = ("[1:v]format=rgba[h];[2:v]format=rgba,fade=t=in:st=%.2f:d=0.25:alpha=1[e];"
          "[0:v][h]overlay=0:0:enable='lt(t,%.2f)'[v1];"
          "[v1][e]overlay=0:0:enable='gte(t,%.2f)',format=yuv420p[v]"
          % (t_end, 3 * BEAT, t_end))
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", joined,
                    "-loop", "1", "-t", "%.2f" % dur, "-i", hook_png,
                    "-loop", "1", "-t", "%.2f" % dur, "-i", end_png,
                    "-filter_complex", fc, "-map", "[v]", "-an",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "18",
                    "-movflags", "+faststart", "-t", "%.2f" % dur, out], check=True)
    return out


def main():
    wanted = [a.upper() for a in sys.argv[1:]]
    os.makedirs(OUT, exist_ok=True)
    for c in PUNCH:
        if not wanted or c["key"] in wanted:
            print("  %-3s %s" % (c["key"], os.path.basename(punch(c))))
    for c in FOOTAGE:
        if not wanted or c["key"] in wanted:
            print("  %-3s %s" % (c["key"], os.path.basename(footage(c))))


if __name__ == "__main__":
    main()
