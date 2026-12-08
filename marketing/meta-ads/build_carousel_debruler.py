"""Debruler Residence — five-room interior remodel, before/after carousel.

Built on the same frame as build_geist_primary_bath.py: 1080x1350 split cards,
BEFORE over AFTER, the frosted-glass / HomeStar-green badge pair, and a grade
that only ever LIFTS. Darkening a bright before to flatter an after would be a
lie told with a slider, so GAMMA_MIN is pinned at 1.0.

Design partner on this job is Dovetail ("DG" throughout the scope). Cabinetry
is 5 Star. Those are the two credits the caption owes.

Pair selection is recorded in DEBRULER-CONTENT.md. One pair that looked obvious
on the contact sheet was cut after checking it full size: the basement brick bar
(IMG_3541) is NOT the theatre entertainment wall, so pairing them would have
shown two different walls and called it a transformation.

  python build_carousel_debruler.py preview   -> _debruler_preview/
  python build_carousel_debruler.py build     -> renders/carousel/
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()      # the befores are iPhone HEIC

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "source-photos", "debruler-five-room-interior")
CARDS = os.path.join(HERE, "renders", "carousel")
PREVIEW = os.path.join(HERE, "_debruler_preview")
FONTS = os.path.join(HERE, "fonts")

NAVY = (27, 42, 74)

TARGET_MID = 130.0
GAMMA_MIN, GAMMA_MAX = 1.0, 1.35

# file -> white-balance change in R-B (negative cools). Absent = untouched.
WB = {}

# A frame: (file, cx, cy, zoom). cx/cy are the crop centre as a fraction of the
# source; zoom 1.0 is the largest crop of the target aspect that fits.
# Afters re-picked for crispness (Eric, 2026-12-02: "use the most crisp images
# of each shot"). Every finished still is the Insta360's native 2304x3072, so
# there is no higher-res source; the gain is choosing the sharpest frame of each
# vantage. Scored at card scale (Laplacian variance over image variance), then
# matched to the before's vantage by eye:
#   lounge bar   164006_924 (26.7) -> 164003_024 (28.5), also square-on like the before
#   living room  kept 165036_877: 164631_216 scores sharper (22.1 v 19.0) but a
#                table lamp in the foreground covers the left bookcase
#   closer       164004_208 (33.2) -> 164534_024 (42.3), the sharpest frame in the shoot
# Sharpening in fit() raised for the phone feed; it applies to befores and
# afters alike.
PAIRS = [
    ("lounge-bar",     ("before/lounge-bar.heic",     .50, .52, 1.0), ("gallery/164003_024.jpg",  .50, .45, 1.0)),
    ("lounge-ceiling", ("before/lounge-ceiling.png",  .50, .45, 1.0), ("after/lounge-ceiling.jpg", .50, .45, 1.0)),
    ("living-room",    ("before/living-room.png",     .50, .50, 1.0), ("after/living-room.jpg",    .50, .50, 1.0)),
    ("coffee-bar",     ("before/coffee-bar.heic",     .50, .48, 1.0), ("after/coffee-bar.jpg",     .50, .48, 1.0)),
    ("bed-fireplace",  ("before/bed-fireplace.heic",  .50, .52, 1.0), ("after/bed-fireplace.jpg",  .50, .52, 1.0)),
    ("bath-vanity",    ("before/bath-vanity.heic",    .50, .50, 1.0), ("after/bath-vanity.jpg",    .50, .50, 1.0)),
    ("shower",         ("before/shower.heic",         .50, .52, 1.0), ("after/shower.jpg",         .50, .52, 1.0)),
    ("basement",       ("before/basement.png",        .50, .50, 1.0), ("after/basement.jpg",       .50, .50, 1.0)),
]

# Full-bleed after that closes the carousel.
SOLO = [
    ("gallery/164534_024.jpg", .50, .50, 1.0),
]

_cache = {}


def load(rel):
    """Original, transposed and graded once, as float RGB."""
    if rel in _cache:
        return _cache[rel]
    im = ImageOps.exif_transpose(Image.open(os.path.join(SRC, rel))).convert("RGB")
    a = np.asarray(im).astype(np.float32)

    small = np.asarray(im.resize((im.width // 8, im.height // 8))).astype(np.float32)
    lum = small @ np.array([.299, .587, .114], np.float32)
    med = float(np.median(lum))
    g = np.log(med / 255.0) / np.log(TARGET_MID / 255.0)
    g = float(np.clip(g, GAMMA_MIN, GAMMA_MAX))

    d = WB.get(rel, 0)
    if d:
        rb = small[..., 0].mean() + small[..., 2].mean()
        k = -d / rb
        a[..., 0] *= (1 - k)
        a[..., 2] *= (1 + k)
        a = np.clip(a, 0, 255)

    a = 255.0 * (a / 255.0) ** (1.0 / g)
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    _cache[rel] = (out, med, g)
    return _cache[rel]


def crop(rel, cx, cy, zoom, aspect):
    im = load(rel)[0]
    W, H = im.size
    if W / H > aspect:
        ch = H * zoom
        cw = ch * aspect
    else:
        cw = W * zoom
        ch = cw / aspect
    x0 = min(max(cx * W - cw / 2, 0), W - cw)
    y0 = min(max(cy * H - ch / 2, 0), H - ch)
    return im.crop((round(x0), round(y0), round(x0 + cw), round(y0 + ch)))


def fit(im, w, h):
    im = im.resize((w, h), Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=85, threshold=3))


GREEN_LIGHT = (124, 214, 74)
GREEN_DARK = (62, 150, 26)


def _star(cx, cy, r_out, r_in):
    pts = []
    for i in range(10):
        r = r_out if i % 2 == 0 else r_in
        a = -np.pi / 2 + i * np.pi / 5
        pts.append((cx + r * np.cos(a), cy + r * np.sin(a)))
    return pts


def badge(card, x, y, text, kind, size=29):
    """BEFORE is frosted glass over the photo; AFTER is HomeStar green."""
    S = 3
    f = ImageFont.truetype(os.path.join(FONTS, "PlusJakartaSans-ExtraBold.ttf"), size * S)
    track = .17 * size * S
    adv = [f.getlength(c) for c in text]
    tw = sum(adv) + track * (len(text) - 1)
    cap = f.getbbox("H")
    cap_h = cap[3] - cap[1]

    h = round(size * 2.05 * S)
    icon = round(size * .66 * S)
    padl, gap, padr = round(size * .78 * S), round(size * .52 * S), round(size * .95 * S)
    w = padl + icon + gap + round(tw) + padr
    bw, bh = -(-w // S), -(-h // S)
    w, h = bw * S, bh * S
    r = h // 2

    sh = Image.new("L", (bw + 60, bh + 60), 0)
    ImageDraw.Draw(sh).rounded_rectangle((30, 36, 30 + bw, 36 + bh), radius=bh // 2, fill=110)
    sh = sh.filter(ImageFilter.GaussianBlur(11))
    card.paste((0, 0, 0), (x - 30, y - 30), sh)

    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, w - 1, h - 1), radius=r, fill=255)

    if kind == "before":
        under = card.crop((x, y, x + bw, y + bh)).filter(ImageFilter.GaussianBlur(9))
        base = under.resize((w, h), Image.LANCZOS).convert("RGB")
        tint = Image.new("RGB", (w, h), NAVY)
        base = Image.blend(base, tint, .62)
        sheen = Image.linear_gradient("L").resize((w, h)).point(lambda v: int((255 - v) * .10))
        base.paste((255, 255, 255), (0, 0), sheen)
        rim, rim_a = (255, 255, 255), 105
    else:
        g = np.linspace(0, 1, h)[:, None, None]
        top, bot = np.array(GREEN_LIGHT, float), np.array(GREEN_DARK, float)
        arr = np.broadcast_to(top * (1 - g) + bot * g, (h, w, 3)).astype(np.uint8)
        base = Image.fromarray(arr.copy())
        hl = Image.new("L", (w, h), 0)
        ImageDraw.Draw(hl).rounded_rectangle((round(h * .18), round(h * .07), w - round(h * .18), round(h * .52)),
                                            radius=round(h * .22), fill=42)
        hl = hl.filter(ImageFilter.GaussianBlur(h * .06))
        base.paste((255, 255, 255), (0, 0), hl)
        rim, rim_a = (190, 245, 160), 150

    d = ImageDraw.Draw(base, "RGBA")
    lw = max(2, round(1.4 * S))
    d.rounded_rectangle((lw // 2, lw // 2, w - 1 - lw // 2, h - 1 - lw // 2), radius=r - lw // 2,
                        outline=rim + (rim_a,), width=lw)

    cx, cy = padl + icon / 2, h / 2
    if kind == "before":
        rr = icon * .40
        d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), outline=(255, 255, 255, 215), width=round(2.4 * S))
    else:
        d.polygon(_star(cx, cy + icon * .02, icon * .52, icon * .22), fill=(255, 255, 255, 255))

    tx = padl + icon + gap
    ty = (h - cap_h) / 2 - cap[1]
    for c, a in zip(text, adv):
        d.text((tx, ty + S), c, font=f, fill=(0, 0, 0, 45))
        d.text((tx, ty), c, font=f, fill=(255, 255, 255, 255))
        tx += a + track

    small = base.resize((bw, bh), Image.LANCZOS)
    card.paste(small, (x, y), mask.resize((bw, bh), Image.LANCZOS))


CW, CH, GAP = 1080, 1350, 10
HALF = (CH - GAP) // 2
INSET = 36


def split_card(before, after):
    card = Image.new("RGB", (CW, CH), (255, 255, 255))
    top = fit(crop(*before, aspect=CW / HALF), CW, HALF)
    bot = fit(crop(*after, aspect=CW / HALF), CW, HALF)
    card.paste(top, (0, 0))
    card.paste(bot, (0, CH - HALF))
    badge(card, INSET, INSET - 4, "BEFORE", "before")
    badge(card, INSET, CH - HALF + INSET - 4, "AFTER", "after")
    return card


def solo_card(frame):
    return fit(crop(*frame, aspect=CW / CH), CW, CH)


def build_cards(outdir, prefix):
    os.makedirs(outdir, exist_ok=True)
    paths = []
    n = 0
    for key, b, a in PAIRS:
        n += 1
        p = os.path.join(outdir, f"{prefix}-{n:02d}.jpg")
        split_card(b, a).save(p, quality=92, subsampling=0)
        paths.append((p, f"pair:{key}"))
    for fr in SOLO:
        n += 1
        p = os.path.join(outdir, f"{prefix}-{n:02d}.jpg")
        solo_card(fr).save(p, quality=92, subsampling=0)
        paths.append((p, f"solo:{fr[0]}"))
    return paths


def report():
    rels = sorted({f[0] for _, b, a in PAIRS for f in (b, a)} | {f[0] for f in SOLO})
    for r in rels:
        _, med, g = load(r)
        print(f"  {r:34} median {med:5.1f}  gamma {g:4.2f}  wb {WB.get(r, 0):+d}")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "preview"
    report()
    if mode == "preview":
        cards = build_cards(PREVIEW, "card")
        print(f"preview: {len(cards)} cards in {PREVIEW}")
    elif mode == "build":
        cards = build_cards(CARDS, "debruler-five-room")
        for p, what in cards:
            print(f"  {os.path.relpath(p, ROOT)}  {os.path.getsize(p) // 1024} KB  {what}")
    else:
        sys.exit(f"unknown mode {mode}")
