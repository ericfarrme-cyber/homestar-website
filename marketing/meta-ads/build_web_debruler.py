"""Debruler Residence (Carmel) - the website images for two project pages.

The job is split into two portfolio entries that link to each other as the same
home (the Zionsville pattern):

  primary-suite-remodel-carmel        bath + bedroom      (Bathroom)
  lounge-living-room-theatre-carmel   lounge, living room, coffee bar, theatre

Not five pages: the coffee bar and the basement are each a few photos and a
few lines of scope, and the site has already redirected thin pages. Not one
page: the bath is the strongest standalone story in the house and bathrooms are
more than half of HomeStar's work.

Every still in the shoot (45) was contact-sheeted before choosing, and each
pick was checked for level against vertical guides - tilt3.py cannot judge an
angled shot, since perspective reads as tilt. Left out on purpose:
  164707 / 164708 / 164710  mid-build: a slide bar lying in the shower pan
  164839 / 164044 / 164004_208 / 164534_024  repeat vantages of chosen frames
  164857  the pebble floor alone - Dovetail installed it, so it does not lead
  165005 / 165018 / 165026 / 165027  the theatre with cats and toys on the rug
  164005  cabinet-door close-up - the cabinetry is 5 Star's, not ours

Gallery images are 3:4 portrait at 1200x1600, as shot (the Couch page set the
precedent). The before/after section renders a 3:4 box with object-fit cover,
so pairs are pre-cropped here rather than left to the browser.

Grade and crop come from build_carousel_debruler (lift-only, GAMMA_MIN 1.0:
nothing is darkened, a before least of all).

  python build_web_debruler.py preview   -> _debruler_web_preview/
  python build_web_debruler.py build     -> public/images/
"""
import os
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_carousel_debruler as bc  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FINISHED = r"C:\Users\ericf\Downloads\Debruler Project\Debruler\Finished"
GALLERY_SRC = os.path.join(bc.SRC, "gallery")
WEB = os.path.join(ROOT, "public", "images")
PREVIEW = os.path.join(HERE, "_debruler_web_preview")

SUITE = "primary-suite-remodel-carmel"
MAIN = "lounge-living-room-theatre-carmel"

# Gallery order is display order; the first is the lead (portfolio card, schema).
GALLERY = {
    SUITE: [
        "164838_774",   # vanity wall: travertine ledgestone, framed mirror, LED
        "164855_529",   # shower through the glass: flagstone walls, niches, handheld
        "164712_471",   # floating bench, lit beneath
        "164717_099",   # the two niches framed into the shower wall
        "164856_562",   # ledgestone behind the basin
        "164711_302",   # flagstone-pattern porcelain, close
        "164858_543",   # bedroom: headboard wall, medallion, chandelier, pendants
        "164900_790",   # new fireplace pocket, herringbone surround, built-ins
        "164901_878",   # herringbone surround, close
        "164902_918",   # headboard wall panel molding and pendant
    ],
    MAIN: [
        "164003_024",   # lounge, wide
        "164050_914",   # wood-wrapped coffered ceiling, T&G centre
        # 164006_924 (bar wall from the chair) cut: same vantage as the lead.
        # It still appears as the "after" of the bar pair.
        "164043_691",   # bar sink and backsplash, closer
        "164004_611",   # X panel molding
        "164631_216",   # living room, two-story, from the front
        "164632_335",   # mantle, picture light, sconces
        "164632_872",   # lit bookcase shelves
        "164616_413",   # coffee bar arch
        "165004_429",   # theatre, wide
        "164924_475",   # entertainment wall beam wrap
    ],
}

# The three .png befores are phone screenshots: a 1284x1712 photo between black
# bars (rows 532-2243 of 2778). Centred at .4995 with zoom .98 the crop stays
# inside the photo; the carousel's cy .45 on the ceiling shot pulled in the bar.
#
# (key, before frame, after frame). A frame is (file, cx, cy, zoom), relative
# to bc.SRC. Several "befores" are mid-build frames - the house had no true
# before from the same vantage - and the labels on the page say so.
PAIRS = {
    SUITE: [
        ("bath-vanity",   ("before/bath-vanity.heic",   .50, .50, 1.0), ("after/bath-vanity.jpg",   .50, .50, 1.0)),
        ("shower",        ("before/shower.heic",        .50, .52, 1.0), ("after/shower.jpg",        .50, .52, 1.0)),
        ("bed-fireplace", ("before/bed-fireplace.heic", .50, .52, 1.0), ("after/bed-fireplace.jpg", .50, .52, 1.0)),
    ],
    MAIN: [
        ("lounge-bar",     ("before/lounge-bar.heic",    .50, .52, 1.0), ("after/lounge-bar.jpg",     .50, .52, 1.0)),
        ("lounge-ceiling", ("before/lounge-ceiling.png", .50, .4995, .98), ("after/lounge-ceiling.jpg", .50, .45, 1.0)),
        ("living-room",    ("before/living-room.png", .50, .4995, .98), ("after/living-room.jpg",    .50, .50, 1.0)),
        ("coffee-bar",     ("before/coffee-bar.heic",    .50, .48, 1.0), ("after/coffee-bar.jpg",     .50, .48, 1.0)),
        ("basement",       ("before/basement.png", .50, .4995, .98), ("after/basement.jpg",       .50, .50, 1.0)),
    ],
}


def stage_gallery():
    """Copy the chosen originals next to the carousel sources (git-ignored)."""
    os.makedirs(GALLERY_SRC, exist_ok=True)
    for ids in GALLERY.values():
        for s in ids:
            dst = os.path.join(GALLERY_SRC, s + ".jpg")
            if not os.path.exists(dst):
                shutil.copy2(os.path.join(FINISHED, f"20261124_{s}.jpg"), dst)


def build(outdir):
    os.makedirs(outdir, exist_ok=True)
    out = []
    for slug, ids in GALLERY.items():
        for i, s in enumerate(ids, 1):
            p = os.path.join(outdir, f"{slug}-{i}.jpg")
            bc.fit(bc.crop(f"gallery/{s}.jpg", .5, .5, 1.0, 3 / 4), 1200, 1600).save(
                p, quality=84, optimize=True, progressive=True)
            out.append(p)
    for slug, pairs in PAIRS.items():
        for i, (key, b, a) in enumerate(pairs, 1):
            for tag, fr in (("before", b), ("after", a)):
                p = os.path.join(outdir, f"{slug}-{tag}-{i}.jpg")
                bc.fit(bc.crop(*fr, aspect=3 / 4), 1200, 1600).save(
                    p, quality=84, optimize=True, progressive=True)
                out.append(p)
    return out


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "preview"
    stage_gallery()
    target = PREVIEW if mode == "preview" else WEB if mode == "build" else sys.exit(f"unknown mode {mode}")
    files = build(target)
    total = 0
    for p in files:
        total += os.path.getsize(p)
        print(f"  {os.path.relpath(p, ROOT)}  {os.path.getsize(p)//1024} KB")
    print(f"{len(files)} images, {total//1024} KB")
