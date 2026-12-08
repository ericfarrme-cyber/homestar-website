"""Video stories, 1080x1920, for the three-a-day story schedule.

Two motion formats, both rendered frame by frame in PIL and piped to ffmpeg:

    reveal   before photo, then a soft vertical wipe uncovers the after.
             One continuous slow push-in runs across both, using the same
             transform on both images, so the pair stays registered through
             the wipe.
    glide    one full-resolution photo with a slow cinematic push or drift,
             headline fading in.

Why PIL and not ffmpeg zoompan: zoompan rounds the crop to whole pixels every
frame, and on a slow push that reads as shimmer and judder. An affine
transform with bicubic resampling moves by fractions of a pixel, so the motion
is smooth.

Text uses the same system as the story cards (build_stories.py): navy scrim,
short green rule, Plus Jakarta ExtraBold, town underneath. Everything sits
inside the story safe area.

Music is Eric's own Mureka library (Pending/music, cleared for organic and
paid - see MUSIC.md). Each video takes the track's best window, fades in and
out, and is loudness-normalised.

    python build_story_videos.py            build everything
    python build_story_videos.py R1 G3      build only those
"""

import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

import build_ads as BRAND
import build_stories as ST
import imageio_ffmpeg
FF = imageio_ffmpeg.get_ffmpeg_exe()

HERE = os.path.dirname(os.path.abspath(__file__))
IMAGES = ST.IMAGES
SOURCES = ST.SOURCES
OUT = os.path.join(HERE, "renders", "story-videos")
MUSIC = os.path.join(HERE, "..", "..", "Pending", "music")   # repo root, gitignored

W, H, FPS = ST.W, ST.H, 30   # 1080x1920, or the STORY_SIZE override (see build_stories)

ST.CITY_BY_PREFIX.setdefault("adams-primary-bath", "Noblesville")


# --------------------------------------------------------------------------
# VOICE (reset 2026-12-05 on Eric's note that the tone was off).
#
# The site speaks in one register: "Major Projects. Master Craftsmanship."
# under a green tracked eyebrow, "FAMILY-OWNED - HAMILTON COUNTY, IN".
# Section titles follow it: "Real Projects. Real Homes. Real Results."
# Confident, calm, premium. Stories now speak the same way:
#
#   eyebrow   ROOM - TOWN, green tracked caps (where the work is)
#   headline  two short Title Case beats, the transformation or the craft.
#             No jokes, no wink, no "nobody believes us". Statements a
#             proud craftsman would make about his own work.
#   sign-off  HomeStar Services & Contracting, quiet, every time.
#
# Every headline is still either visible in its own frame or stated on the
# project page. Carmel "befores" are mid-build photos (studs, framing,
# waterproofing) - labelled DURING, not BEFORE, because calling a framed
# wall the "before" would misdescribe the house the owners had.

SIGNOFF = "HomeStar Services & Contracting"

REVEALS = [
    dict(key="R1", pair="glass-half-wall-primary-bath-geist-%s-1.jpg",
         eyebrow="PRIMARY BATH · GEIST",
         head="One Wall Lowered.\nThe Room Opened Up."),
    dict(key="R2", pair="couch-primary-bath-%s-1.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE",
         head="Tub and Shower.\nOne Window, Shared."),
    dict(key="R3", pair="lounge-living-room-theatre-carmel-%s-2.jpg",
         eyebrow="LOUNGE · CARMEL",
         head="Every Beam Wrapped\nin Stained Wood."),
    dict(key="R4", pair="adams-primary-bath-%s-1.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE",
         head="A Freestanding Tub\nWhere the Jets Were."),
    dict(key="R5", pair="white-oak-primary-bath-fishers-%s-2.jpg",
         eyebrow="PRIMARY BATH · FISHERS",
         head="The Corner Whirlpool,\nRebuilt as a Retreat."),
    dict(key="R6", pair="glass-half-wall-primary-bath-geist-%s-4.jpg",
         eyebrow="PRIMARY BATH · GEIST",
         head="Two Framed Mirrors.\nOne Stone Top."),
    dict(key="R7", pair="lounge-living-room-theatre-carmel-%s-3.jpg",
         eyebrow="LIVING ROOM · CARMEL",
         head="A New Mantle.\nBookcases, Lit."),
    dict(key="R8", pair="couch-primary-bath-%s-3.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE",
         head="Frameless Glass.\nTile Floor to Ceiling."),
    dict(key="R9", pair="primary-suite-remodel-carmel-%s-2.jpg", during=True,
         eyebrow="PRIMARY SHOWER · CARMEL",
         head="What’s Behind the Tile\nMatters Most."),
    dict(key="R10", pair="adams-primary-bath-%s-2.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE",
         head="The Vanity Wall,\nBuilt New."),
    dict(key="R11", pair="glass-half-wall-primary-bath-geist-%s-3.jpg",
         eyebrow="PRIMARY BATH · GEIST",
         head="Same Window.\nA Soaking Tub Beneath It."),
    dict(key="R12", pair="white-oak-primary-bath-fishers-%s-1.jpg",
         eyebrow="PRIMARY BATH · FISHERS",
         head="A White Oak Vanity\nTakes the Wall."),
    dict(key="R13", pair="lounge-living-room-theatre-carmel-%s-4.jpg", during=True,
         eyebrow="COFFEE BAR · CARMEL",
         head="Framed by Hand.\nFinished as an Arch."),
    dict(key="R14", pair="couch-primary-bath-%s-2.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE",
         head="A Vanity Wall\nWorth Waking Up To."),
    dict(key="R15", pair="primary-suite-remodel-carmel-%s-3.jpg", during=True,
         eyebrow="PRIMARY SUITE · CARMEL",
         head="Framed Out.\nFinished in Herringbone."),
    dict(key="R16", pair="adams-primary-bath-%s-3.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE",
         head="The Curb Is Gone.\nThe Floor Runs Flat."),
    dict(key="R17", pair="glass-half-wall-primary-bath-geist-%s-2.jpg",
         eyebrow="PRIMARY BATH · GEIST",
         head="From Behind a Door\nto the Center of the Room."),
    dict(key="R18", pair="white-oak-primary-bath-fishers-%s-5.jpg",
         eyebrow="PRIMARY BATH · FISHERS",
         head="The Tub Deck Came Out.\nThe Floor Came Back."),
    dict(key="R19", pair="lounge-living-room-theatre-carmel-%s-1.jpg", during=True,
         eyebrow="LOUNGE BAR · CARMEL",
         head="Lit Shelves.\nA Bar Built to Gather."),
    dict(key="R20", pair="primary-suite-remodel-carmel-%s-1.jpg", during=True,
         eyebrow="PRIMARY BATH · CARMEL",
         head="Split-Face Travertine,\nWall to Wall."),
    dict(key="R21", pair="lounge-living-room-theatre-carmel-%s-5.jpg", during=True,
         eyebrow="BASEMENT THEATRE · CARMEL",
         head="The Theatre Wall,\nWrapped in Wood."),
]

# Glides want the biggest source we have: the drift crops into the frame, so
# a 1200px site copy would be upscaled. `hi` is a full-resolution original
# under source-photos/; `src` is the site copy and the fallback.
GLIDES = [
    dict(key="G1", src="lounge-living-room-theatre-carmel-1.jpg",
         hi="debruler-five-room-interior/gallery/164003_024.jpg",
         eyebrow="LOUNGE · CARMEL",
         head="Stone, Leather\nand Stained Wood.", move="push"),
    dict(key="G2", src="glass-half-wall-primary-bath-geist-1.jpg",
         hi="geist-primary-bath/after/054338_486.jpg",
         eyebrow="PRIMARY BATH · GEIST",
         head="Shower, Tub and Window.\nOne Room Now.", move="drift_r"),
    dict(key="G3", src="primary-suite-remodel-carmel-7.jpg",
         hi="debruler-five-room-interior/gallery/164858_543.jpg",
         eyebrow="PRIMARY SUITE · CARMEL",
         head="A Bedroom Built\nAround One Wall.", move="pull"),
    dict(key="G4", src="lounge-living-room-theatre-carmel-5.jpg",
         hi="debruler-five-room-interior/gallery/164631_216.jpg",
         eyebrow="LIVING ROOM · CARMEL",
         head="Two Stories\nof Bookcase, Lit.", move="rise"),
    dict(key="G5", src="primary-suite-remodel-carmel-2.jpg",
         hi="debruler-five-room-interior/gallery/164855_529.jpg",
         eyebrow="PRIMARY SHOWER · CARMEL",
         head="Porcelain Laid\nLike Flagstone.", move="push"),
    dict(key="G6", src="lounge-living-room-theatre-carmel-9.jpg",
         hi="debruler-five-room-interior/gallery/165004_429.jpg",
         eyebrow="BASEMENT THEATRE · CARMEL",
         head="Movie Night,\nOne Floor Down.", move="drift_l"),
    dict(key="G7", src="glass-half-wall-primary-bath-geist-6.jpg",
         hi="geist-primary-bath/after/054357_265.jpg",
         eyebrow="PRIMARY BATH · GEIST",
         head="Stained Oak.\nVeined Stone.", move="pull"),
    dict(key="G8", src="lounge-living-room-theatre-carmel-6.jpg",
         hi="debruler-five-room-interior/gallery/164632_335.jpg",
         eyebrow="LIVING ROOM · CARMEL",
         head="A New Mantle,\nTrue to the Original.", move="rise"),
]


# Photo stills in the same voice, for the midday slot. Mostly the older
# projects, so the day's three stories are never three views of one house.
STILLS = [
    dict(key="P1", src="fishers-full-gut-walk-in-4.jpg",
         eyebrow="WALK-IN SHOWER · FISHERS", head="Every Detail,\nDecided."),
    dict(key="P2", src="bathroom-green-tile-5.jpg",
         eyebrow="GREEN TILE BATH · CARMEL", head="Two Patterns.\nOne Calm Room."),
    dict(key="P3", src="fishers-spa-retreat-2.jpg",
         eyebrow="SPA BATH · FISHERS", head="Two Oval Mirrors.\nA Wall Left Quiet."),
    dict(key="P4", src="zionsville-basement-4.jpg", bias_x=0.34,
         eyebrow="BASEMENT BAR · ZIONSVILLE", head="Quartzite, Carried\nUp the Wall."),
    dict(key="P5", src="geist-three-bath-2.jpg",
         eyebrow="BATHROOM · GEIST", head="The Tile That\nMade the Room."),
    dict(key="P6", src="noblesville-floor-to-ceiling-tile-1.jpg",
         eyebrow="PRIMARY SHOWER · NOBLESVILLE", head="Light, Built\nInto the Wall."),
    dict(key="P7", src="zionsville-jack-and-jill-2.jpg", bias=0.42,
         eyebrow="JACK AND JILL BATH · ZIONSVILLE", head="A Marble Star,\nRepeated by Hand."),
    dict(key="P8", src="geist-upper-level-3.jpg",
         eyebrow="UPPER LEVEL · GEIST", head="Shelves to the Ceiling.\nA Ladder to Reach Them."),
    dict(key="P9", src="fishers-wetroom-7.jpg",
         eyebrow="WET ROOM · FISHERS", head="Tile Overhead.\nRain From Above."),
    dict(key="P10", src="zionsville-jack-and-jill-5.jpg",
         eyebrow="JACK AND JILL BATH · ZIONSVILLE", head="An Arched Alcove,\nTiled Through."),
    dict(key="P11", src="westfield-basement-wet-bar-13.jpg",
         eyebrow="BASEMENT BATH · WESTFIELD", head="Fluted Oak. Brass.\nArched Mirrors."),
    dict(key="P12", src="zionsville-kitchen-main-level-6.jpeg", bias=0.02, zoom=1.30,
         eyebrow="MAIN LEVEL · ZIONSVILLE", head="Built-Ins,\nFloor to Ceiling."),
    dict(key="P13", src="fishers-double-shower-5.jpg",
         eyebrow="DOUBLE SHOWER · FISHERS", head="Pebble Underfoot.\nGlass All Around."),
    dict(key="P14", src="lounge-living-room-theatre-carmel-4.jpg",
         hi="debruler-five-room-interior/gallery/164004_611.jpg",
         eyebrow="LOUNGE · CARMEL", head="X Molding\non All Four Walls."),
    dict(key="P15", src="couch-primary-bath-7.jpg",
         eyebrow="PRIMARY SHOWER · NOBLESVILLE", head="One Tile, Three Ways.\nHex in the Pan."),
    dict(key="P16", src="carmel-double-shower-2.jpg",
         eyebrow="DOUBLE SHOWER BATH · CARMEL", head="Dark Cabinetry\nUnder Backlit Glass."),
    # week of Dec 21: older jobs, words from what the frame shows or the page says
    dict(key="P22", src="modern-farmhouse-1.jpg",
         eyebrow="FARMHOUSE BATH · FISHERS", head="Patterned Tile.\nA Wood-Tone Vanity."),
    dict(key="P23", src="fishers-double-shower-3.jpg",
         eyebrow="PRIMARY BATH · FISHERS", head="Black-Framed Mirrors.\nWarm Wood Below."),
    dict(key="P24", src="marble-master-bathroom-fishers-2.jpg",
         eyebrow="MARBLE BATH · FISHERS", head="Carrara Marble,\nUnder a Rain Head."),
    dict(key="P25", src="carmel-basement-bath-6.jpg",
         eyebrow="BASEMENT BATH · CARMEL", head="A Full Bath,\nDownstairs."),
    dict(key="P26", src="noblesville-floor-to-ceiling-tile-3.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE", head="Freestanding Tub,\nTile Floor to Ceiling."),
    dict(key="P27", src="noblesville-floor-to-ceiling-tile-4.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE", head="One Long Vanity.\nOne Lit Mirror."),
    dict(key="P28", src="geist-upper-level-10.jpg",
         eyebrow="PRIMARY SUITE · GEIST", head="Stained Wood Overhead.\nSoft Light Around It."),
    # week of Dec 7: frames from the finished footage (assets/frames) and site photos
    dict(key="X1", src=os.path.join(HERE, "assets", "frames", "XWM.jpg"),
         eyebrow="BASEMENT · WESTFIELD", head="A Sauna,\nRight Downstairs."),
    dict(key="X2", src=os.path.join(HERE, "assets", "frames", "XBO.jpg"),
         eyebrow="PRIMARY BATH · CARMEL", head="A Freestanding Tub\nAgainst Green Tile."),
    dict(key="X3", src=os.path.join(HERE, "assets", "frames", "XG3.jpg"),
         eyebrow="PRIMARY BATH · GEIST", head="Brass Against\nNavy Tile."),
    dict(key="X4", src=os.path.join(HERE, "assets", "frames", "XCO.jpg"),
         eyebrow="PRIMARY BATH · NOBLESVILLE", head="Black Stainless Faucets.\nA Dark Feature Wall."),   # Eric 2026-12-06: not bronze
    dict(key="P29", src="noblesville-floor-to-ceiling-tile-2.jpg", bias=0.0,
         eyebrow="PRIMARY BATH · NOBLESVILLE", head="A Gold Chandelier\nOver the Tub."),
    dict(key="P33", src="white-oak-primary-bath-fishers-6.jpg",
         eyebrow="PRIMARY BATH · FISHERS", head="Two Sinks.\nOne White Oak Vanity."),
    dict(key="P34", src="geist-upper-level-9.jpg",
         eyebrow="UPPER LEVEL · GEIST", head="Panel Molding\nUp the Stairs."),
    dict(key="P31", src="fishers-full-gut-walk-in-3.jpg",
         eyebrow="WALK-IN SHOWER · FISHERS", head="A Half Wall\nKeeps the Glass Short."),
]

# Music rotation: track, start second (from MUSIC.md best-window table).
TRACKS = [
    ("Glass Veranda.mp3", 73.2), ("Key Handover.mp3", 117.2),
    ("Open House.mp3", 50.5), ("American Reveal.mp3", 113.0),
    ("Brisa de Nylon.mp3", 48.8), ("Opalite.mp3", 217.8),
    ("Foundations.mp3", 51.8), ("Before _ After.mp3", 92.5),
]


# --------------------------------------------------------------------------
# helpers

def ease(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def ease_io(t):
    """Gentler than smoothstep at the ends - for camera moves."""
    t = min(1.0, max(0.0, t))
    return 0.5 - 0.5 * np.cos(np.pi * t)


def load_cover(path, margin=1.18):
    """Scale the photo so a 9:16 window fits with `margin` to spare for the
    move, keeping the centre. Returns an RGB image larger than the frame."""
    im = Image.open(path).convert("RGB")
    target = W / float(H)
    if im.width / float(im.height) > target:          # wider than 9:16
        ch = im.height
        cw = ch * target
    else:
        cw = im.width
        ch = cw / target
    left = (im.width - cw) / 2.0
    top = (im.height - ch) / 2.0
    im = im.crop((int(left), int(top), int(left + cw), int(top + ch)))
    return im.resize((int(W * margin), int(H * margin)), Image.LANCZOS)


def frame_at(im, zoom, cx, cy):
    """Sub-pixel crop: a W x H window, `zoom` x tighter than the full image,
    centred at (cx, cy) in 0..1 of the image."""
    vw = im.width / zoom
    vh = vw * H / float(W)
    x0 = cx * im.width - vw / 2.0
    y0 = cy * im.height - vh / 2.0
    x0 = min(max(0.0, x0), im.width - vw)
    y0 = min(max(0.0, y0), im.height - vh)
    sx = vw / W
    return im.transform((W, H), Image.AFFINE, (sx, 0, x0, 0, sx, y0),
                        resample=Image.BICUBIC)


def tracked(d, xy, text, f, fill, tracking):
    x, y = xy
    for c in text:
        d.text((x, y), c, font=f, fill=fill)
        x += d.textlength(c, font=f) + tracking
    return x


# Pillow here has no raqm, so no kerning: "Lowered." came out as "Lowered ."
# Set display type glyph by glyph instead - a touch of negative tracking, as
# the site's display face uses, and punctuation pulled in to its letter.
TIGHT = {".": -0.13, ",": -0.13, "'": -0.06, "’": -0.06, ":": -0.08}


def display_line(d, xy, text, f, fill, tracking=-0.012):
    x, y = xy
    size = f.size
    for i, c in enumerate(text):
        if c in TIGHT:
            x += TIGHT[c] * size
        d.text((x, y), c, font=f, fill=fill)
        x += d.textlength(c, font=f) + tracking * size
    return x


def text_layer(head, eyebrow, signoff=True):
    """Scrim, green eyebrow, headline, sign-off - the site hero's system."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    F = lambda n, px: ST.ImageFont.truetype(os.path.join(ST.FONTS, n), px)
    f_eye = F("PlusJakartaSans-ExtraBold.ttf", 28)
    f_head = F("PlusJakartaSans-ExtraBold.ttf", 74)
    f_sign = F("PlusJakartaSans-SemiBold.ttf", 27)
    lines = [l for l in head.split("\n") if l.strip()]
    line_h = 90
    baseline = H - ST.SAFE_BOTTOM
    sign_y = baseline - 30
    head_top = sign_y - 40 - line_h * len(lines)
    eye_y = head_top - 58
    # The scrim has to be properly dark by the eyebrow, not just under the
    # headline: green caps over pale tile vanished on the first pass.
    scrim_h = int(H * 0.66)
    layer.alpha_composite(ST.vgradient(W, scrim_h, BRAND.NAVY_DARK, 0, 242, ease=0.9),
                          (0, H - scrim_h))
    d = ImageDraw.Draw(layer)
    # eyebrow: short green rule then green tracked caps, as on the site hero
    d.rectangle([ST.LEFT, eye_y + 14, ST.LEFT + 40, eye_y + 17], fill=BRAND.GREEN_LT + (255,))
    tracked(d, (ST.LEFT + 57, eye_y + 2), eyebrow, f_eye, (0, 0, 0, 150), 4.5)
    tracked(d, (ST.LEFT + 56, eye_y), eyebrow, f_eye, BRAND.GREEN_LT + (255,), 4.5)
    y = head_top
    for line in lines:
        display_line(d, (ST.LEFT + 2, y + 3), line, f_head, (0, 0, 0, 80))
        display_line(d, (ST.LEFT, y), line, f_head, BRAND.WHITE + (255,))
        y += line_h
    if signoff:
        d.text((ST.LEFT, sign_y), SIGNOFF, font=f_sign, fill=BRAND.WHITE + (190,))
    return layer


def top_whisper():
    g = ST.vgradient(W, int(H * 0.17), BRAND.NAVY_DARK, 150, 0)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    layer.alpha_composite(g, (0, 0))
    return layer


def chip(label):
    """Small tracked label in a rounded navy pill, top-left in the safe area."""
    f = ST.ImageFont.truetype(os.path.join(ST.FONTS, "PlusJakartaSans-Bold.ttf"), 30)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    tracking = 6
    widths = [d.textlength(c, font=f) for c in label]
    tw = sum(widths) + tracking * (len(label) - 1)
    x, y = ST.LEFT, ST.SAFE_TOP + 20
    pad_x, pad_y = 26, 16
    d.rounded_rectangle([x, y, x + tw + pad_x * 2, y + 30 + pad_y * 2 + 6],
                        radius=34, fill=BRAND.NAVY_DARK + (205,))
    cx = x + pad_x
    for c, w in zip(label, widths):
        d.text((cx, y + pad_y), c, font=f, fill=BRAND.WHITE + (255,))
        cx += w + tracking
    dot_r = 7
    return layer


def with_alpha(layer, a):
    if a >= 0.999:
        return layer
    if a <= 0.001:
        return None
    r, g, b, al = layer.split()
    al = al.point(lambda v: int(v * a))
    return Image.merge("RGBA", (r, g, b, al))


def shift(layer, dy):
    if not dy:
        return layer
    out = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    out.alpha_composite(layer, (0, int(round(dy))))
    return out


# --------------------------------------------------------------------------
# encoding

def music_for(i, dur):
    name, start = TRACKS[i % len(TRACKS)]
    path = os.path.join(MUSIC, name)
    if not os.path.exists(path):
        raise SystemExit("music missing: %s - a story video without its bed "
                         "is not finished" % path)
    return (path, start)


def encoder(out, dur, music):
    path, start = music
    cmd = [FF, "-y", "-loglevel", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H),
           "-r", str(FPS), "-i", "-"]
    if path:
        cmd += ["-ss", "%.2f" % start, "-t", "%.2f" % dur, "-i", path,
                "-filter_complex",
                "[1:a]afade=t=in:st=0:d=0.4,afade=t=out:st=%.2f:d=1.0,"
                "loudnorm=I=-16:TP=-1.5:LRA=11[a]" % (dur - 1.0),
                "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k"]
    cmd += ["-c:v", "libx264", "-preset", "slow", "-crf", "19",
            "-pix_fmt", "yuv420p", "-color_primaries", "bt709",
            "-color_trc", "bt709", "-colorspace", "bt709",
            "-movflags", "+faststart", "-t", "%.2f" % dur, out]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE)


def add_music(video, music, dur):
    """Mux the bed onto a finished silent render, copying the picture."""
    path, start = music
    tmp = video + ".tmp.mp4"
    subprocess.run([FF, "-y", "-loglevel", "error", "-i", video,
                    "-ss", "%.2f" % start, "-t", "%.2f" % dur, "-i", path,
                    "-filter_complex",
                    "[1:a]afade=t=in:st=0:d=0.4,afade=t=out:st=%.2f:d=1.0,"
                    "loudnorm=I=-16:TP=-1.5:LRA=11[a]" % (dur - 1.0),
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                    "-t", "%.2f" % dur, tmp], check=True)
    os.replace(tmp, video)


def write(proc, frame):
    proc.stdin.write(frame.convert("RGB").tobytes())


# --------------------------------------------------------------------------
# formats

def reveal(card, idx):
    before = os.path.join(IMAGES, card["pair"] % "before")
    after_name = card["pair"] % "after"
    after = os.path.join(IMAGES, after_name)
    if not os.path.exists(after):
        # white-oak names its afters without the -after- infix
        after_name = card["pair"].replace("-%s-", "-")
        after = os.path.join(IMAGES, after_name)
    for p in (before, after):
        if not os.path.exists(p):
            print("  MISSING %s" % p)
            return None
    b = load_cover(before, 1.14)
    a = load_cover(after, 1.14)

    dur = 8.0
    n = int(dur * FPS)
    t_wipe0, t_wipe1 = 2.4, 4.0
    t_text = 4.3
    soft = 90.0

    words = text_layer(card["head"], card["eyebrow"])
    whisper = top_whisper()
    chip_b = chip("DURING" if card.get("during") else "BEFORE")
    chip_a = chip("AFTER")
    xs = np.arange(W, dtype=np.float32)[None, :, None]

    out = os.path.join(OUT, "%s-%s.mp4" % (card["key"], os.path.splitext(after_name)[0]))
    proc = encoder(out, dur, music_for(idx, dur))
    for i in range(n):
        t = i / float(FPS)
        z = 1.0 + 0.12 * ease_io(t / dur)
        fb = np.asarray(frame_at(b, z, 0.5, 0.5), dtype=np.float32)
        fa = np.asarray(frame_at(a, z, 0.5, 0.5), dtype=np.float32)
        p = ease((t - t_wipe0) / (t_wipe1 - t_wipe0))
        edge = -soft + p * (W + 2 * soft)
        m = np.clip((edge - xs) / soft + 0.5, 0.0, 1.0)
        img = fa * m + fb * (1.0 - m)
        # a thin bright seam rides the wipe while it is moving
        if 0.0 < p < 1.0:
            seam = np.exp(-((xs - edge) / 5.0) ** 2) * 70.0
            img = np.clip(img + seam, 0, 255)
        frame = Image.fromarray(img.astype(np.uint8)).convert("RGBA")
        frame.alpha_composite(whisper)
        # chips: BEFORE holds, crossfades to AFTER with the wipe
        ca = with_alpha(chip_b, 1.0 - ease((t - t_wipe0) / 0.6))
        if ca:
            frame.alpha_composite(ca)
        cb = with_alpha(chip_a, ease((t - t_wipe1 + 0.3) / 0.5) * (1.0 - ease((t - t_text) / 0.5)))
        if cb:
            frame.alpha_composite(cb)
        k = ease((t - t_text) / 0.7)
        wl = with_alpha(shift(words, (1 - k) * 28), k)
        if wl:
            frame.alpha_composite(wl)
        # fade in from navy over the first few frames
        if t < 0.35:
            fade = Image.new("RGBA", (W, H), BRAND.NAVY_DARK + (int(255 * (1 - ease(t / 0.35))),))
            frame.alpha_composite(fade)
        write(proc, frame)
    proc.stdin.close()
    proc.wait()
    return out


MOVES = {
    #            zoom from, to     cx from, to    cy from, to
    "push":    ((1.00, 1.10), (0.50, 0.50), (0.50, 0.47)),
    "pull":    ((1.11, 1.00), (0.50, 0.50), (0.47, 0.50)),
    "drift_r": ((1.07, 1.07), (0.40, 0.60), (0.50, 0.50)),
    "drift_l": ((1.07, 1.07), (0.60, 0.40), (0.50, 0.50)),
    "rise":    ((1.07, 1.09), (0.50, 0.50), (0.60, 0.40)),
}


def glide(card, idx):
    src = os.path.join(SOURCES, card["hi"]) if card.get("hi") else None
    if not src or not os.path.exists(src):
        src = os.path.join(IMAGES, card["src"])
    if not os.path.exists(src):
        print("  MISSING %s" % src)
        return None
    im = load_cover(src, 1.16)
    (z0, z1), (x0, x1), (y0, y1) = MOVES[card.get("move", "push")]

    dur = 7.0
    n = int(dur * FPS)
    words = text_layer(card["head"], card["eyebrow"])
    whisper = top_whisper()
    out = os.path.join(OUT, "%s-%s.mp4" % (card["key"], os.path.splitext(card["src"])[0]))
    proc = encoder(out, dur, music_for(idx + 3, dur))
    for i in range(n):
        t = i / float(FPS)
        e = ease_io(t / dur)
        frame = frame_at(im, z0 + (z1 - z0) * e, x0 + (x1 - x0) * e,
                         y0 + (y1 - y0) * e).convert("RGBA")
        frame.alpha_composite(whisper)
        k = ease((t - 1.0) / 0.8)
        wl = with_alpha(shift(words, (1 - k) * 28), k)
        if wl:
            frame.alpha_composite(wl)
        if t < 0.35:
            fade = Image.new("RGBA", (W, H), BRAND.NAVY_DARK + (int(255 * (1 - ease(t / 0.35))),))
            frame.alpha_composite(fade)
        write(proc, frame)
    proc.stdin.close()
    proc.wait()
    return out


def still(card):
    """A photo story in the same type system, saved as a 1080x1920 JPEG."""
    src = os.path.join(SOURCES, card["hi"]) if card.get("hi") else None
    if not src or not os.path.exists(src):
        src = os.path.join(IMAGES, card["src"])
    if not os.path.exists(src):
        print("  MISSING %s" % src)
        return None
    big = ST.cover(src, card.get("bias", 0.35), card.get("zoom", 1.0),
                   card.get("bias_x", 0.5))            # 2x supersampled
    frame = big.resize((W, H), Image.LANCZOS).convert("RGBA")
    frame.alpha_composite(top_whisper())
    frame.alpha_composite(text_layer(card["head"], card["eyebrow"]))
    out = os.path.join(OUT, "%s-%s.jpg" % (card["key"], os.path.splitext(os.path.basename(card["src"]))[0]))
    frame.convert("RGB").save(out, quality=93)
    return out


def main():
    wanted = [a.upper() for a in sys.argv[1:]]
    os.makedirs(OUT, exist_ok=True)
    built = []
    for i, c in enumerate(REVEALS):
        if not wanted or c["key"] in wanted:
            p = reveal(c, i)
            if p:
                built.append(p)
                print("  %-4s %s" % (c["key"], os.path.basename(p)))
    for i, c in enumerate(GLIDES):
        if not wanted or c["key"] in wanted:
            p = glide(c, i)
            if p:
                built.append(p)
                print("  %-4s %s" % (c["key"], os.path.basename(p)))
    for c in STILLS:
        if not wanted or c["key"] in wanted:
            p = still(c)
            if p:
                built.append(p)
                print("  %-4s %s" % (c["key"], os.path.basename(p)))
    print("\n%d story file(s) in %s" % (len(built), OUT))


if __name__ == "__main__":
    main()
