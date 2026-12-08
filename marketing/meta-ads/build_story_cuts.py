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
from PIL import Image, ImageDraw

import build_story_videos as V

FF = V.FF
W, H, FPS = V.W, V.H, V.FPS
OUT = os.environ.get("STORY_OUT") or os.path.join(V.HERE, "renders", "story-cuts")
# 120 BPM by default. A music pass sets STORY_BEAT = 60 / the track's real
# tempo, so every cut lands on that track's beat instead of stretching audio.
BEAT = float(os.environ.get("STORY_BEAT", "0.5"))

IMG = lambda n: os.path.join(V.IMAGES, n)


# --------------------------------------------------------------------------
# punch reveals. Hooks state a fact about the before; the closing headline
# names the transformation. Details are other photos of the same room, all
# portrait, so nothing is a sliver cut from a landscape frame.

PUNCH = [
    dict(key="K1", tease="couch-primary-bath-11.jpg",
         eyebrow="PRIMARY BATH \u00b7 NOBLESVILLE",
         before="couch-primary-bath-before-1.jpg", after="couch-primary-bath-after-1.jpg",
         hook="This Was the\nPrimary Bath.",
         details=["couch-primary-bath-4.jpg", "couch-primary-bath-9.jpg",
                  "couch-primary-bath-10.jpg", "couch-primary-bath-11.jpg"],
         hero="couch-primary-bath-1.jpg",
         head="Tub and Shower.\nOne Window, Shared."),
    dict(key="K2", tease="adams-primary-bath-12.jpg",
         eyebrow="PRIMARY BATH \u00b7 NOBLESVILLE",
         before="adams-primary-bath-before-1.jpg", after="adams-primary-bath-after-1.jpg",
         hook="A Jetted Tub\nin a Tiled Deck.",
         details=["adams-primary-bath-6.jpg", "adams-primary-bath-9.jpg", "adams-primary-bath-12.jpg"],
         hero="adams-primary-bath-2.jpg",
         head="Freestanding Tub.\nCurbless Shower."),
    # Eric 2026-12-06: a shower corner is never an opener. Opens on the lit
    # white oak vanity instead; ends on the tub, which the headline names.
    dict(key="K3", tease="white-oak-primary-bath-fishers-1.jpg",
         eyebrow="PRIMARY BATH \u00b7 FISHERS",
         before="white-oak-primary-bath-fishers-before-2.jpg",
         after="white-oak-primary-bath-fishers-2.jpg",
         hook="A Corner Whirlpool\nand Framed Glass.",
         details=["white-oak-primary-bath-fishers-3.jpg"],
         hero="white-oak-primary-bath-fishers-5.jpg",
         head="Freestanding Tub.\nFrameless Glass."),

    # ---- Noblesville travertine (couch) ----
    dict(key="K4", tease="couch-primary-bath-6.jpg",
         eyebrow="PRIMARY BATH · NOBLESVILLE",
         before="couch-primary-bath-before-2.jpg", after="couch-primary-bath-after-2.jpg",
         hook="One Builder Mirror.\nOne Bar of Bulbs.",
         details=["couch-primary-bath-12.jpg", "couch-primary-bath-6.jpg",
                  "couch-primary-bath-10.jpg", "couch-primary-bath-7.jpg"],
         hero="couch-primary-bath-13.jpg",
         head="A Vanity Wall\nWorth Waking Up To."),
    dict(key="K5", tease="couch-primary-bath-9.jpg",
         eyebrow="PRIMARY SHOWER · NOBLESVILLE",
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
    dict(key="K7", tease="adams-primary-bath-11.jpg",
         eyebrow="PRIMARY SHOWER · NOBLESVILLE",
         before="adams-primary-bath-before-3.jpg", after="adams-primary-bath-after-3.jpg",
         hook="A Curb, a Surround,\nBrass-Framed Glass.",
         details=["adams-primary-bath-8.jpg", "adams-primary-bath-10.jpg", "adams-primary-bath-11.jpg"],
         hero="adams-primary-bath-9.jpg",
         head="The Curb Is Gone.\nThe Floor Runs Flat."),

    # ---- Fishers white oak ----
    # K8 cut on review: the white oak job has five photos and two are the
    # same vanity - a second punch could only repeat K3.

    # ---- Geist glass half wall (gallery is landscape: close details only) ----
    dict(key="K9", tease="glass-half-wall-primary-bath-geist-7.jpg",
         eyebrow="PRIMARY BATH · GEIST",
         before="glass-half-wall-primary-bath-geist-before-1.jpg",
         after="glass-half-wall-primary-bath-geist-after-1.jpg",
         hook="From the Vanity, All\nYou Saw Was a Door.",
         details=["glass-half-wall-primary-bath-geist-5.jpg", "glass-half-wall-primary-bath-geist-7.jpg",
                  "glass-half-wall-primary-bath-geist-after-3.jpg", "glass-half-wall-primary-bath-geist-after-4.jpg"],
         hero="glass-half-wall-primary-bath-geist-after-2.jpg",
         head="One Wall Lowered.\nThe Room Opened Up."),
    dict(key="K10", tease="glass-half-wall-primary-bath-geist-after-4.jpg",
         eyebrow="PRIMARY BATH · GEIST",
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
    dict(key="K12", tease="primary-suite-remodel-carmel-7.jpg",
         eyebrow="PRIMARY SHOWER · CARMEL", during=True,
         before="primary-suite-remodel-carmel-before-2.jpg",
         after="primary-suite-remodel-carmel-after-2.jpg",
         hook="Under the Tile:\nWaterproofing First.",
         details=["primary-suite-remodel-carmel-4.jpg", "primary-suite-remodel-carmel-6.jpg", "primary-suite-remodel-carmel-5.jpg"],
         hero="primary-suite-remodel-carmel-2.jpg",
         head="What’s Behind the Tile\nMatters Most."),
    dict(key="K13", tease="primary-suite-remodel-carmel-9.jpg",
         eyebrow="PRIMARY SUITE · CARMEL", during=True,
         before="primary-suite-remodel-carmel-before-3.jpg",
         after="primary-suite-remodel-carmel-after-3.jpg",
         hook="An Empty Wall,\nFramed for a Fireplace.",
         details=["primary-suite-remodel-carmel-9.jpg", "primary-suite-remodel-carmel-10.jpg"],
         hero="primary-suite-remodel-carmel-7.jpg",
         head="Framed Out.\nFinished in Herringbone."),
    dict(key="K14", tease="primary-suite-remodel-carmel-10.jpg",
         eyebrow="PRIMARY BATH · CARMEL", during=True,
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
    dict(key="K16", tease="lounge-living-room-theatre-carmel-7.jpg",
         eyebrow="LIVING ROOM · CARMEL",
         before="lounge-living-room-theatre-carmel-before-3.jpg",
         after="lounge-living-room-theatre-carmel-after-3.jpg",
         hook="The Old Mantle.\nA TV on a Stand.",
         details=["lounge-living-room-theatre-carmel-7.jpg"],
         hero="lounge-living-room-theatre-carmel-6.jpg",
         head="A New Mantle.\nBookcases, Lit."),
    dict(key="K17", tease="lounge-living-room-theatre-carmel-8.jpg",
         eyebrow="LOUNGE BAR · CARMEL", during=True,
         before="lounge-living-room-theatre-carmel-before-1.jpg",
         after="lounge-living-room-theatre-carmel-after-1.jpg",
         hook="Cabinets Set.\nThe Wall Still Bare.",
         details=["lounge-living-room-theatre-carmel-4.jpg", "lounge-living-room-theatre-carmel-2.jpg", "lounge-living-room-theatre-carmel-8.jpg"],
         hero="lounge-living-room-theatre-carmel-3.jpg",
         head="Lit Shelves.\nA Bar Built to Gather."),
    # Downstairs (Eric 2026-12-06: if Debruler runs, show the basement). The
    # beam wrap framed around the entertainment wall mid-build, then the same
    # wall finished, then the whole room.
    dict(key="K18", tease="lounge-living-room-theatre-carmel-after-5.jpg",
         eyebrow="BASEMENT · CARMEL", during=True,
         before="lounge-living-room-theatre-carmel-before-5.jpg",
         after="lounge-living-room-theatre-carmel-10.jpg",
         hook="Downstairs, the TV Wall\nFramed in Wood.",
         details=[],
         hero="lounge-living-room-theatre-carmel-10.jpg",
         head="A Stained Beam Wrap\nAround the TV Wall."),
    # Carmel basement bath: site photos 2 and 4 are the 20-year-old befores
    # (oak vanity, shower curtain), so this is a reveal, not a gallery.
    dict(key="CB1", tease="carmel-basement-bath-1.jpg",
         eyebrow="BASEMENT BATH · CARMEL",
         before="carmel-basement-bath-4.jpg", after="carmel-basement-bath-3.jpg",
         hook="A 20-Year-Old\nBasement Bath.",
         details=["carmel-basement-bath-1.jpg", "carmel-basement-bath-5.jpg"],
         hero="carmel-basement-bath-6.jpg",
         head="Marble-Look Tile.\nBrushed Gold Glass."),
]

# --------------------------------------------------------------------------
# footage cuts: (clip, start, cx, rot) from the Carmel shoot, the shot list
# Eric already vetted for the reel (mirror repeats cut, coffee-nook tilt
# fixed). Each plays one beat; the last two play two beats each.

CARMEL = r"C:\Users\ericf\Downloads\Debruler Project\Debruler\Finished"
ADAMS = r"C:\Users\ericf\Downloads\Adams Completed"
FOOTAGE = [
    # WE1 "Who walks your estimate" (Eric 2026-12-07: redo the owners video
    # completely, not just the words). The Carmel walk-in from 29 Sep: the
    # truck, the front walk, the door, the house; it closes on the two of
    # them (site photo team-founders.jpg, turned into a slow push-in clip).
    # Who is walking is never named on screen.
    dict(key="WE1", src=r"C:\Users\ericf\Downloads\Carmel Whole Home Remodel", slug="who-walks-your-estimate",
         eyebrow="FREE IN-HOME ESTIMATES", hook="Who Walks\nYour Estimate?",
         shots=[("20260929_114817_920.mp4", 0.2, .34, 0, 5),    # the HomeStar truck, walking off it
                ("20260929_114821_670.mp4", 14.5, .5, 0, 4),    # up the front walk
                ("20260929_114821_670.mp4", 19.5, .5, 0, 4),    # at the door
                ("20260929_114821_670.mp4", 23.0, .5, 0, 4),    # in, the entry and stairs
                ("20260929_114821_670.mp4", 37.0, .5, 0, 3),    # the great room, arched windows
                ("20260929_114954_996.mp4", 6.0, .5, 0, 3),     # the primary bath
                (os.path.join(V.HERE, "assets", "owners", "founders.mp4"), 0.0, .5, 0, 6)],
         head="Your Estimate.\nWalked by the Owners."),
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
    # The owners, from the produced basement-bar video (Westfield luxury
    # basement, on the site). Silent cut of the picture only: the video's own
    # edit cuts at ~6, 8, 10, 15, 16, 19, 22, 24, 25, 28, 30s, and every
    # start below sits inside one shot of it so no cut crosses an edit.
    dict(key="O1", src=r"C:\Users\ericf\Downloads", slug="owners",
         eyebrow="FREE IN-HOME ESTIMATES",
         hook="Who Walks Through\nYour Estimate?",
         shots=[
             ("Homestar regular [Original].mp4", 0.80, .50, 0, 3),   # both, wide
             ("Homestar regular [Original].mp4", 25.60, .50, 0, 1),  # bar and stools
             ("Homestar regular [Original].mp4", 12.00, .50, 0, 1),  # shuffleboard, stair
             ("Homestar regular [Original].mp4", 28.40, .50, 0, 1),  # bar sink
             ("Homestar regular [Original].mp4", 30.40, .50, 0, 1),  # lit shelves
             ("Homestar regular [Original].mp4", 6.10, .50, 0, 4),   # both, closer
         ],
         head="The Owners.\nEvery Time."),

    # ---------------- week of Dec 7 (fresh footage, none of it used elsewhere) ----------------
    # Geist three-bath (Prodouz): the produced 1080x1920 video on the site.
    dict(key="F5", src=V.IMAGES, slug="geist-primary",
         eyebrow="PRIMARY BATH \u00b7 GEIST", hook="Navy Picket Tile.\nA Freestanding Tub.",
         shots=[("geist-three-bath-video.mp4", 6.2, .5, 0, 3),    # navy shower, brass trim
                ("geist-three-bath-video.mp4", 18.3, .5, 0, 1),   # pendant over the tile
                ("geist-three-bath-video.mp4", 31.2, .5, 0, 1),   # filler running into the tub
                ("geist-three-bath-video.mp4", 9.2, .5, 0, 1),    # lit mirror, brass faucet
                ("geist-three-bath-video.mp4", 40.2, .5, 0, 1),   # tub caddy
                ("geist-three-bath-video.mp4", 21.2, .5, 0, 4)],  # the tub against the tile
         head="Major Projects.\nMaster Craftsmanship."),
    dict(key="F8", src=V.IMAGES, slug="geist-three-baths",
         eyebrow="THREE BATHS \u00b7 GEIST", hook="Three Baths.\nOne House.",
         shots=[("geist-three-bath-video.mp4", 44.2, .5, 0, 3),   # black mirror, brass faucet
                ("geist-three-bath-video.mp4", 42.2, .5, 0, 1),   # navy vanity
                ("geist-three-bath-video.mp4", 47.2, .5, 0, 1),   # lit mirror vanity
                ("geist-three-bath-video.mp4", 15.2, .5, 0, 1),   # drawers
                ("geist-three-bath-video.mp4", 27.2, .5, 0, 1),   # cabinet, clock
                ("geist-three-bath-video.mp4", 34.2, .5, 0, 4)],  # vanity and tall cabinet
         head="Major Projects.\nMaster Craftsmanship."),
    # Westfield luxury basement: produced 1080x1920 video. Avoids the exact
    # bar-sink, shelves and shuffleboard frames the owners clip (O1) uses.
    dict(key="F6", src=V.IMAGES, slug="westfield-bar",
         eyebrow="BASEMENT \u00b7 WESTFIELD", hook="A Full Custom Bar,\nKegerator Included.",
         shots=[("westfield-basement-masterpiece-video.mov", 9.2, .5, 0, 3),   # bar, stools, globes
                ("westfield-basement-masterpiece-video.mov", 13.3, .5, 0, 1),  # growler shelf
                ("westfield-basement-masterpiece-video.mov", 16.3, .5, 0, 1),  # taps
                ("westfield-basement-masterpiece-video.mov", 4.3, .5, 0, 1),   # wood ceiling, pendants
                ("westfield-basement-masterpiece-video.mov", 27.3, .5, 0, 1),  # lounge, fireplace
                ("westfield-basement-masterpiece-video.mov", 31.3, .5, 0, 4)], # fireplace glow
         head="Major Projects.\nMaster Craftsmanship."),
    # The sauna is the Tuesday still (X1), so this cut leaves it out.
    dict(key="F7", src=V.IMAGES, slug="westfield-game-room",
         eyebrow="BASEMENT \u00b7 WESTFIELD", hook="Cards and Ping-Pong,\nDownstairs.",
         shots=[("westfield-basement-masterpiece-video.mov", 53.3, .5, 0, 3),  # card table, pendants
                ("westfield-basement-masterpiece-video.mov", 56.3, .5, 0, 1),  # ping pong
                ("westfield-basement-masterpiece-video.mov", 69.3, .5, 0, 1),  # basement bath
                ("westfield-basement-masterpiece-video.mov", 38.3, .5, 0, 1),  # stair runner
                ("westfield-basement-masterpiece-video.mov", 59.3, .5, 0, 4)], # lounge, wide
         head="Major Projects.\nMaster Craftsmanship."),
    # Couch, Noblesville: 27 finished clips from Drive (Nov 11). Two clips
    # catch a person in the mirror (194308, 194509) - not used.
    dict(key="FC1", src=r"C:\Users\ericf\Downloads\Couch Finished", slug="couch-vanity",
         eyebrow="PRIMARY BATH \u00b7 NOBLESVILLE", hook="A Dark Wall.\nTwo Lit Mirrors.",
         shots=[("20261111_194412_200.mp4", 13.0, .5, 0, 3),   # opener: the dark wall, lit sconces, mirror
                ("20261111_194259_148.mp4", 0.9, .45, 0, 1),
                ("20261111_194509_003.mp4", 9.3, .5, 0, 1),    # glass and window, mid-cut only
                ("20261111_194435_708.mp4", 4.5, .5, 0, 1),
                ("20261111_194628_065.mp4", 0.4, .5, 0, 1),
                ("20261111_194654_872.mp4", 0.5, .5, 0, 4)],
         head="Major Projects.\nMaster Craftsmanship."),
    dict(key="FC2", src=r"C:\Users\ericf\Downloads\Couch Finished", slug="couch-shower-tub",
         eyebrow="PRIMARY BATH \u00b7 NOBLESVILLE", hook="A Rain Head.\nA Hex Mosaic Pan.",
         shots=[("20261111_194553_872.mp4", 0.3, .5, 0, 3),    # opener: the whole shower, straight on (never a corner)
                ("20261111_194233_923.mp4", 12.4, .5, 0, 1),
                ("20261111_194334_834.mp4", 2.2, .5, 0, 1),
                ("20261111_194317_187.mp4", 6.3, .5, 0, 1),
                ("20261111_194622_967.mp4", 3.0, .5, 0, 1),
                ("20261111_194638_284.mp4", 1.4, .5, 0, 4)],   # 4.0s clip: start early enough for 4 beats
         head="Major Projects.\nMaster Craftsmanship."),
    # Bosse, Carmel green tile ("full gut renovation" on the page).
    dict(key="FB1", src=r"C:\Users\ericf\Downloads\Bosse Finished", slug="bosse-green-tile",
         eyebrow="PRIMARY BATH \u00b7 CARMEL", hook="Bold Green Tile.\nA Full Gut.",
         # Eric 2026-12-06: never show their vanity (not the focus), and slow
         # the shots down so the room reads. Five long shots; 2836 after 12.6
         # is a whip-pan blur and 16.3 on has a person in the mirror.
         shots=[("IMG_2836.MOV", 0.3, .5, 0, 7),   # opener: the tub against green tile, pans to the window
                ("IMG_2842.MOV", 0.5, .5, 0, 5),   # the caddy and wall-mount filler
                ("IMG_2836.MOV", 9.4, .5, 0, 3),   # the walk-in: niche wall (the tilt to the floor blurs after ~11.0)
                ("IMG_2842.MOV", 5.0, .5, 0, 6),   # the tiled ledge
                ("IMG_2842.MOV", 9.6, .5, 0, 6)],  # close: the tub wide, window light
         head="Major Projects.\nMaster Craftsmanship."),
    # Marando, Fishers full-gut walk-in. Avoids ~15s of IMG_2902 (a hand).
    dict(key="FM1", src=r"C:\Users\ericf\Downloads\Marando Finished", slug="marando-walk-in",
         eyebrow="PRIMARY BATH \u00b7 FISHERS", hook="A Full Gut,\nBuilt Around a Walk-In.",
         # Eric 2026-12-06: the first cut (one-beat flashes, a door lever in
         # frame, four seconds of empty shower ceiling at the end) "needs
         # redone". Now five long shots that let the room play out, the way
         # you'd walk it: vanity to shower, the entrance, inside, the bench,
         # back to the vanity. Avoid 2900 after 7.0 (glass edge in the lens)
         # and 2902 13.8-16.8 (a hand).
         shots=[("IMG_2900.MOV", 0.3, .5, 0, 6),    # vanity, turns to the shower
                ("IMG_2900.MOV", 5.3, .5, 0, 3),    # the walk-in entrance, pebble floor
                ("IMG_2902.MOV", 1.0, .5, 0, 8),    # inside: brass fixtures to the mosaic niche
                ("IMG_2902.MOV", 7.6, .5, 0, 4),    # the rain head and the bench
                ("IMG_2902.MOV", 18.4, .5, 0, 5)],  # close: the vanity, octagon mirrors
         head="Major Projects.\nMaster Craftsmanship."),
    # Sloan, Fishers white oak. 720p source; avoids ~9s of 143919 (a hand).
    dict(key="FS1", src=r"C:\Users\ericf\Downloads\Sloan Finished", slug="sloan-white-oak",
         eyebrow="PRIMARY BATH \u00b7 FISHERS", hook="White Oak.\nChampagne Bronze.",
         shots=[("VID_20260902_143917.mp4", 2.0, .5, 0, 3),
                ("VID_20260902_143917.mp4", 7.0, .5, 0, 1),
                ("VID_20260902_143919.mp4", 14.7, .5, 0, 1),
                ("VID_20260902_143917.mp4", 21.5, .5, 0, 1),
                ("VID_20260902_143917.mp4", 11.8, .5, 0, 4)],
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


# Projects Eric has ruled out of all marketing. Any card that touches one of
# these files refuses to render.
BANNED = ("fishers-bath-",            # "Fishers Bathroom Renovation": dated (Eric, 2026-12-06)
          "fishers-childrens-bath-")   # "Teenage Child Bathroom Remodel in Fishers" (Eric, 2026-12-06)


def check_banned(card):
    names = [v for k, v in card.items() if isinstance(v, str)]
    names += [n for k, v in card.items() if isinstance(v, list) for n in v if isinstance(n, str)]
    for n in names:
        if os.path.basename(n).startswith(BANNED):
            raise SystemExit("%s uses %s, a project Eric ruled out of marketing" % (card["key"], n))


def punch(card):
    check_banned(card)
    """Eric 2026-12-06: the first image must be "absolutely attention grabbing".
    A before is plain by design, so the reveal now opens on a one-beat flash of
    the finished room (the TEASE: by default the first detail, which then
    leaves the detail run so nothing repeats), then the before with the hook.
    The drop still lands on beat 4. `tease=None` on a card opts out."""
    b = V.load_cover(IMG(card["before"]), 1.18)
    a = V.load_cover(IMG(card["after"]), 1.18)
    names = list(card["details"])
    tease_name = card.get("tease", names[0] if names else None)
    if tease_name in names:
        names.remove(tease_name)
    tease = V.load_cover(IMG(tease_name), 1.14) if tease_name else None
    det = [V.load_cover(IMG(n), 1.14) for n in names]
    hero = V.load_cover(IMG(card["hero"]), 1.12)
    t_tease = BEAT if tease is not None else 0.0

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
        if t < t_tease:
            # cold open: the finished room, punching in, no words
            z = 1.12 - 0.12 * ease_out(t / (0.8 * t_tease))
            f = V.frame_at(tease, z, 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
        elif t < t_drop:
            # before: slow creep in, hook on screen from its first frame
            tb = t - t_tease
            z = 1.0 + 0.05 * (tb / (t_drop - t_tease))
            f = V.frame_at(b, z, 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
            f.alpha_composite(chip_b)
            f.alpha_composite(hook)
            if t_tease:
                flash(f, 0.55 * (1.0 - tb / 0.10))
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
    check_banned(card)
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


# --------------------------------------------------------------------------
# build-along: a job still in progress. Progress photos only, no AFTER exists
# yet, so the chip says IN PROGRESS throughout and nothing claims a finish.
# Hook on the first photo (4 beats), one photo per beat with a punch, last
# photo held under the headline (5 beats).

# Blotsky kitchen, Fishers (PMHub bjk59irr7, Oct 12 - Dec 8 2026). These six
# photos sit in Drive's WHITTINGTON folder but are NOT Whittington: they run
# IMG_9114-9119, straight on from IMG_9111 in the Blotsky folder, shot
# 2026-10-21 on the same phone. Eric caught the mislabel on 2026-12-06 after
# this card had gone out as "Whittington". Match job photos by file sequence
# and date against PMHub, never by the folder they happen to be filed in.
# Held, not scheduled: the job finishes Dec 8, so these become the DURING
# half of a reveal once the finished photos come in.
BLOT = os.path.join(V.HERE, "assets", "blotsky")
BUILD = [
    dict(key="B1", src=BLOT, slug="blotsky-kitchen-fishers",
         eyebrow="KITCHEN · FISHERS",
         first="IMG_9115.jpg",
         hook="A Kitchen Remodel,\nStep by Step.",
         steps=["IMG_9118.jpg", "IMG_9119.jpg", "IMG_9116.jpg"],
         last="IMG_9117.jpg",
         head="Black Cabinets Set.\nThe Island Goes In."),

    # Gallery cuts: older finished jobs with no before photos. Same rhythm,
    # no chip. Words only state what the frame shows or the project page says.
    dict(key="S1", src=V.IMAGES, slug="fishers-wetroom", chip=None,
         eyebrow="WET ROOM · FISHERS",
         # Opens on the vanity, the most striking frame of the job (Eric
         # 2026-12-06: the first image has to grab). The project page says
         # the owners kept their vanity and spent on the shower.
         first="fishers-wetroom-3.jpg",
         hook="The Vanity Stayed.\nThe Tub Did Not.",
         steps=["fishers-wetroom-4.jpg", "fishers-wetroom-6.jpg", "fishers-wetroom-7.jpg"],
         last="fishers-wetroom-2.jpg",
         head="Stacked Tile,\nCeiling Included."),
    dict(key="S2", src=V.IMAGES, slug="westfield-basement", chip=None,
         eyebrow="BASEMENT · WESTFIELD",
         first="westfield-basement-wet-bar-13.jpg",
         hook="This Is\na Basement.",
         steps=["westfield-basement-wet-bar-5.jpg", "westfield-basement-wet-bar-4.jpg",
                "westfield-basement-wet-bar-6.jpg", "westfield-basement-wet-bar-11.jpg"],
         last="westfield-basement-wet-bar-10.jpg",
         head="1,754 Square Feet,\nFinished."),
    dict(key="S3", src=V.IMAGES, slug="geist-upper-level", chip=None,
         eyebrow="UPPER LEVEL · GEIST",
         first="geist-upper-level-3.jpg",
         hook="One Upper Level.\nEvery Room Redone.",
         steps=["geist-upper-level-5.jpg", "geist-upper-level-6.jpg", "geist-upper-level-8.jpg"],
         last="geist-upper-level-12.jpg",
         head="Built-Ins, Panels,\nA Wood Tray Ceiling."),

    # ---------------- week of Dec 21 ----------------
    # Process stories: open on the FINISHED room (no chip, the first frame has
    # to grab), the work under DURING, end finished. Facts from the project
    # pages: Couch "Drain and supply lines were relocated for the new drop-in
    # tub position ... All plumbing by our licensed plumbers"; Adams "all over
    # the complete Schluter system".
    # ---------------- week of Dec 7, "more creative" (Eric 2026-12-06) ----------------
    # Herrman kids' bath, Geist (Drive: Job Content Shared/Herrman Children).
    # NOT the banned fishers-childrens-bath (that one is light oak + arched
    # mirrors; this is espresso + octagon mirrors, finished 2026-11-14).
    # 3691 left out: the kids' toys are in the tub.
    dict(key="HK1", src=os.path.join(V.HERE, "assets", "herrman-kids"), slug="herrman-kids-demo-to-done",
         kind="process", chip=None, step_beats=2,
         step_chips=["BEFORE", "DEMO", "ROUGH-IN", "TILE"],
         eyebrow="KIDS' BATH · GEIST",
         first="4245_542.jpg",
         hook="A Kids' Bath,\nDown to the Studs.",
         steps=["3687.jpg", "3620.jpg", "3684.jpg", "7515.jpg"],
         # Eric 2026-12-07: end on the finished shower, not a second vanity
         # shot. 4233_774 is the same wall the TILE step shows going up.
         last="4233_774.jpg",
         head="Stacked Tile.\nA Tiled-In Niche."),
    # Herrman primary, Geist = the site's glass-half-wall bath (Drive: Herrman
    # Master root + Hi Res Before). 3803 left out: a foot in the frame.
    dict(key="HM1", src=os.path.join(V.HERE, "assets", "herrman-master"), slug="herrman-primary-demo-to-done",
         kind="process", chip=None, step_beats=2,
         step_chips=["BEFORE", "DEMO", "FRAMING", "WATERPROOFING", "TILE"],
         eyebrow="PRIMARY BATH · GEIST",
         first=os.path.join(V.IMAGES, "glass-half-wall-primary-bath-geist-after-2.jpg"),
         hook="Studs to Finished.\nOne Primary Bath.",
         steps=["hm_before.jpg", "hm3791.jpg", "hm3792.jpg", "hm3800.jpg", "hm3847.jpg"],
         last=os.path.join(V.IMAGES, "glass-half-wall-primary-bath-geist-after-1.jpg"),
         head="A Half Wall.\nGlass on Top."),
    # Waterproofing, across jobs (Drive: Job Pictures/Schluter). No finished
    # room at the end, so nothing implies these photos are one bathroom.
    dict(key="SCH1", src=os.path.join(V.HERE, "assets", "schluter"), slug="waterproofing-first",
         kind="process", chip=None, step_beats=2,
         step_chips=["WATERPROOFING", "WATERPROOFING", "WATERPROOFING", "THEN TILE"],
         last_chip="THEN TILE",
         eyebrow="OUR PROCESS · WATERPROOFING",
         first="s129.jpg",
         hook="Before Any Tile,\nThis Goes On.",
         steps=["s4736.jpg", "s629.jpg", "s5458.jpg", "s3819.jpg"],
         last="s210.jpg",
         head="The Part You Never See.\nDone Right First."),
    # Geist three-bath (Prodouz) befores from Drive, paired with the site's
    # finished photos: tub wall, vanity wall, kids' vanity.
    dict(key="GB1", src=os.path.join(V.HERE, "assets", "geist-three-before"), slug="geist-three-bath-before-after",
         kind="reveal", chip=None, step_beats=2,
         step_chips=["BEFORE", "AFTER", "BEFORE", "AFTER", "BEFORE", "AFTER"],
         eyebrow="THREE BATHS · GEIST",
         first=os.path.join(V.IMAGES, "geist-three-bath-1.jpg"),
         hook="Three Baths.\nHere's What They Were.",
         # landscape site photos crop to 9:16 around the centre: -7 lost the
         # tub entirely (window only), so the tub wall answers with -2
         steps=["g002.jpg", os.path.join(V.IMAGES, "geist-three-bath-2.jpg"),
                "g008.jpg", os.path.join(V.IMAGES, "geist-three-bath-3.jpg"),
                "g013.jpg", os.path.join(V.IMAGES, "geist-three-bath-9.jpg")],
         last=os.path.join(V.IMAGES, "geist-three-bath-10.jpg"),
         head="Three Baths.\nOne House."),
    dict(key="C1", src=os.path.join(V.HERE, "assets", "couch-process"), slug="couch-plumbing",
         kind="process", chip=None, step_chip="DURING",
         eyebrow="PRIMARY BATH · NOBLESVILLE",
         first=os.path.join(V.IMAGES, "couch-primary-bath-5.jpg"),
         hook="This Tub Moved.\nSo Did the Plumbing.",
         steps=["IMG_3714.jpg", "IMG_3709.jpg", "IMG_3710.jpg", "IMG_3712.jpg"],
         last=os.path.join(V.IMAGES, "couch-primary-bath-13.jpg"),
         head="Drain and Supply, Moved.\nBy Our Licensed Plumbers."),
    dict(key="A1", src=os.path.join(V.HERE, "assets", "adams-process"), slug="adams-layers",
         kind="process", chip=None, step_chip="DURING",
         eyebrow="CURBLESS SHOWER · NOBLESVILLE",
         first=os.path.join(V.IMAGES, "adams-primary-bath-4.jpg"),
         hook="Every Layer Under\nThis Room.",
         steps=["IMG_3390.jpg", "IMG_3430.jpg", "IMG_3442.jpg", "IMG_3417.jpg"],
         last=os.path.join(V.IMAGES, "adams-primary-bath-9.jpg"),
         head="Waterproofed First.\nThen It Was Tile."),
    # Gallery cuts, older finished jobs. Copy from each project page.
    dict(key="S4", src=V.IMAGES, slug="zionsville-main-level", chip=None,
         eyebrow="MAIN LEVEL · ZIONSVILLE",
         first="zionsville-kitchen-main-level-6.jpeg",
         hook="The Same Family.\nThe Floor Above.",
         steps=["zionsville-kitchen-main-level-3.jpeg", "zionsville-kitchen-main-level-2.jpeg",
                "zionsville-kitchen-main-level-4.jpeg"],
         last="zionsville-kitchen-main-level-7.jpeg",
         head="Kitchen, Study, Dining.\nOne Connected Floor."),
    dict(key="S5", src=V.IMAGES, slug="zionsville-jack-and-jill", chip=None,
         eyebrow="JACK AND JILL BATH · ZIONSVILLE",
         first="zionsville-jack-and-jill-1.jpg",
         hook="One Shared Bath.\nTwo Vanities.",
         steps=["zionsville-jack-and-jill-6.jpg", "zionsville-jack-and-jill-4.jpg",
                "zionsville-jack-and-jill-7.jpg"],
         last="zionsville-jack-and-jill-3.jpg",
         head="An Arched Alcove.\nMarble Underfoot."),
    dict(key="S7", src=V.IMAGES, slug="carmel-double-shower", chip=None,
         eyebrow="DOUBLE SHOWER · CARMEL",
         first="carmel-double-shower-2.jpg",
         hook="A Mirror That\nLights the Room.",
         steps=["carmel-double-shower-6.jpg", "carmel-double-shower-5.jpg", "carmel-double-shower-3.jpg"],
         last="carmel-double-shower-1.jpg",
         head="Two Showerheads.\nOne Hex Floor."),
    # S8 (fishers-bath, the arched black cabinet) was cut 2026-12-06: Eric
    # says that project is dated and must never be advertised. See BANNED.
    # Marando, Fishers: words from the project page (fishers-full-gut-walk-in).
    dict(key="S9", src=V.IMAGES, slug="fishers-full-gut", chip=None,
         eyebrow="PRIMARY BATH · FISHERS",
         first="fishers-full-gut-walk-in-2.jpg",
         hook="Taken Back to the Studs.\nRebuilt Around a Shower.",
         steps=["fishers-full-gut-walk-in-6.jpg", "fishers-full-gut-walk-in-4.jpg",
                "fishers-full-gut-walk-in-5.jpg"],
         last="fishers-full-gut-walk-in-1.jpg",
         head="Octagon Mirrors.\nChampagne Bronze."),
    # ---- week of Dec 7: gallery cuts (copy from each project page) ----
    dict(key="S10", src=V.IMAGES, slug="fishers-marble", chip=None,
         eyebrow="MARBLE BATH · FISHERS",
         first="marble-master-bathroom-fishers-4.jpg",   # opener: the flower-pattern niche (photo 1 is half door)
         hook="Builder-Basic,\nTurned Carrara Marble.",
         steps=["marble-master-bathroom-fishers-2.jpg", "marble-master-bathroom-fishers-3.jpg"],
         last="marble-master-bathroom-fishers-1.jpg",
         head="A Flower-Pattern Niche.\nFrameless Glass."),
    dict(key="L1", src=V.IMAGES, slug="laundry-rooms", chip=None, kind="gallery",
         first_chip="FISHERS", step_chips=["NOBLESVILLE", "FISHERS", "NOBLESVILLE"], last_chip="NOBLESVILLE",
         eyebrow="LAUNDRY ROOMS",
         first="geist-laundry-1.jpg",
         hook="Two Laundry Rooms.\nTwo Towns.",
         steps=["noblesville-laundry-2.jpg", "geist-laundry-2.jpg", "noblesville-laundry-1.jpg"],
         last="noblesville-laundry-3.jpg",
         head="Storage Built In.\nCounters Put to Work."),
    # Year-end thank-you reel: one room per town, the town on the chip.
    dict(key="Y1", src=V.IMAGES, slug="six-towns", chip=None, kind="gallery",
         first_chip="CARMEL", step_chips=["FISHERS", "NOBLESVILLE", "GEIST", "ZIONSVILLE"], last_chip="WESTFIELD",
         eyebrow="HOMESTAR SERVICES & CONTRACTING",
         first="bathroom-green-tile-1.jpg",
         hook="Six Towns.\nOne Crew.",
         steps=["white-oak-primary-bath-fishers-1.jpg", "couch-primary-bath-2.jpg",
                "glass-half-wall-primary-bath-geist-after-2.jpg", "zionsville-basement-2.jpg"],
         last="westfield-basement-wet-bar-10.jpg",
         head="Thank You for\nLetting Us In."),
]


# --------------------------------------------------------------------------
# Holiday card: the team photo framed over a blurred copy of itself, a slow
# push, the greeting in the site voice. The photo is landscape, so it is
# shown whole rather than cropped to 9:16 (cropping cut people out).

HOLIDAY = [
    # Three photos, cut on the beat: one picture held for the whole video is
    # what Eric said must never happen (2026-12-06).
    dict(key="H1", photos=["team-group.jpg", "team-founders.jpg", "robb-eric-1.JPG"], slug="merry-christmas",
         eyebrow="MERRY CHRISTMAS", head="From Our Crew\nto Your Home.", beats=12),
]


def holiday(card):
    check_banned(card)
    from PIL import ImageFilter, ImageDraw
    photos = card.get("photos") or [card["photo"]]
    dur = card.get("beats", 12) * BEAT
    seg = dur / len(photos)
    prepared = []
    for name in photos:
        src = Image.open(IMG(name)).convert("RGB")
        bg = V.load_cover(IMG(name), 1.10).filter(ImageFilter.GaussianBlur(28))
        bg = Image.blend(bg, Image.new("RGB", bg.size, (10, 18, 34)), 0.45)
        fw = W - 2 * 60
        fh = int(src.height * fw / src.width)
        if fh > int(H * 0.52):
            fh = int(H * 0.52)
            fw = int(src.width * fh / src.height)
        fg = src.resize((fw, fh), Image.LANCZOS)
        mask = Image.new("L", (fw, fh), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, fw - 1, fh - 1], radius=28, fill=255)
        prepared.append((bg, fg, mask, fw, fh))
    head = V.text_layer(card["head"], card["eyebrow"])
    whisper = V.top_whisper()
    out = os.path.join(OUT, "%s-holiday-%s.mp4" % (card["key"], card["slug"]))
    proc = encoder(out, dur)
    for i in range(int(round(dur * FPS))):
        t = i / float(FPS)
        n = min(len(prepared) - 1, int(t / seg))
        tl = t - n * seg
        bg, fg, mask, fw, fh = prepared[n]
        f = V.frame_at(bg, 1.0 + 0.04 * tl / seg, 0.5, 0.5).convert("RGBA")
        sc = 1.06 - 0.06 * ease_out(tl / 0.4) + 0.03 * (tl / seg)
        w2, h2 = int(fw * sc), int(fh * sc)
        f.paste(fg.resize((w2, h2), Image.BICUBIC), ((W - w2) // 2, int(H * 0.36 - h2 / 2)), mask.resize((w2, h2), Image.BICUBIC))
        f.alpha_composite(whisper)
        if n:
            flash(f, 0.5 * (1.0 - tl / 0.12))
        k = V.ease(min(1.0, t / 0.45))
        wl = V.with_alpha(V.shift(head, (1 - k) * 40), k)
        if wl:
            f.alpha_composite(wl)
        proc.stdin.write(f.convert("RGB").tobytes())
    proc.stdin.close()
    proc.wait()
    return out


def build(card):
    """Hook photo (4 beats), one photo per beat, last photo under the headline.

    Chips can differ by phase: `chip` is the default for every frame;
    `first_chip`, `step_chip` (all steps), `step_chips` (one per step) and
    `last_chip` override it. A process story opens on the FINISHED room with
    no chip, shows the work with DURING, and ends finished again. A file name
    may be an absolute path, so a card can mix process photos from assets/
    with finished photos from the site."""
    check_banned(card)
    P = lambda n: n if os.path.isabs(n) else os.path.join(card["src"], n)
    first = V.load_cover(P(card["first"]), 1.16)
    steps = [V.load_cover(P(n), 1.14) for n in card["steps"]]
    last = V.load_cover(P(card["last"]), 1.12)

    # step_beats: beats per step photo. 1 is the punchy default; demo-to-done
    # stories use 2 so each phase (and its chip) can actually be read.
    SB = card.get("step_beats", 1)
    t_steps = 4 * BEAT
    t_last = t_steps + len(steps) * SB * BEAT
    dur = t_last + 5 * BEAT

    whisper = V.top_whisper()
    label = card.get("chip", "IN PROGRESS")
    mk = lambda l: V.chip(l) if l else None
    chip = mk(label)
    chip_first = mk(card.get("first_chip", label))
    chip_last = mk(card.get("last_chip", label))
    chip_steps = [mk(l) for l in card["step_chips"]] if "step_chips" in card else \
        [mk(card.get("step_chip", label))] * len(steps)
    hook = hook_layer(card["hook"], card["eyebrow"])
    head = V.text_layer(card["head"], card.get("end_eyebrow", card["eyebrow"]))
    bug = None
    if card.get("brand"):
        head = brand_end(card["head"], card.get("end_eyebrow", card["eyebrow"]))
        bug = brand_bug()

    kind = card.get("kind") or ("build" if chip else "gallery")
    out = os.path.join(OUT, "%s-%s-%s.mp4" % (card["key"], kind, card["slug"]))
    proc = encoder(out, dur)
    for i in range(int(round(dur * FPS))):
        t = i / float(FPS)
        if t < t_steps:
            f = V.frame_at(first, 1.0 + 0.05 * (t / t_steps), 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
            if chip_first:
                f.alpha_composite(chip_first)
            f.alpha_composite(hook)
            if bug:
                f.alpha_composite(bug)
        elif t < t_last:
            n = int((t - t_steps) / (SB * BEAT))
            tl = (t - t_steps) - n * SB * BEAT
            f = V.frame_at(steps[n], 1.10 - 0.10 * ease_out(tl / 0.28) + 0.02 * (tl / (SB * BEAT)), 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
            if chip_steps[n]:
                f.alpha_composite(chip_steps[n])
            if bug:
                f.alpha_composite(bug)
            flash(f, (1.0 if n == 0 else 0.35) * (1.0 - tl / (0.18 if n == 0 else 0.08)))
        else:
            tl = t - t_last
            z = 1.08 - 0.08 * ease_out(tl / 0.45) + 0.03 * (tl / (dur - t_last))
            f = V.frame_at(last, z, 0.5, 0.5).convert("RGBA")
            f.alpha_composite(whisper)
            if chip_last:
                f.alpha_composite(chip_last)
            k = V.ease(tl / 0.35)
            wl = V.with_alpha(V.shift(head, (1 - k) * 40), k)
            if wl:
                f.alpha_composite(wl)
        proc.stdin.write(f.convert("RGB").tobytes())
    proc.stdin.close()
    proc.wait()
    return out


# --------------------------------------------------------------------------
# team: "the people in your home". Eric 2026-12-07 rejected the walkthrough
# and the arrival cuts for this slot: "do a focus on our team ... make it
# awesome". Opens on a slow pan across the whole team (the group photo is
# landscape, so it is panned, not centre-cropped - a centre crop shows three
# people), then one beat-punched headshot per person with a name card, and
# closes on the group again. Names, roles and facts are the site's TEAM
# entries (src/App.jsx) only.
TEAM = [
    dict(key="TM1", slug="meet-the-team",
         group=os.path.join(V.IMAGES, "team-group.jpg"),
         hook="The People\nin Your Home.", eyebrow="MEET THE HOMESTAR TEAM",
         people=[("team-eric-farr.jpg", "Eric Farr", "CO-FOUNDER",
                  "Runs estimating, project and\nbusiness planning."),   # Eric 2026-12-07
                 ("team-robb-rice.jpg", "Robb Rice", "CO-FOUNDER",
                  "Real estate expert. Client success champion.\nThe operations support behind every job."),   # Eric 2026-12-07, his words
                 ("team-kristina-w.jpg", "Kristina W.", "DIRECTOR OF OPERATIONS",
                  "Owned and ran her own remodeling company.\nFrom tile to whole-home renovations."),   # Eric 2026-12-07: make it more significant (site bio)
                 ("team-summer-s.jpg", "Summer S.", "PROJECT COORDINATOR",
                  "Nearly 10 years in design.\nClient communication and materials."),   # Eric 2026-12-07
                 ("team-miguel-v.jpg", "Miguel V.", "CARPENTER", "Nine years of custom carpentry."),
                 # Eric 2026-12-07: "I have Ben and Audi too". Not in the site's
                 # TEAM list, so no role or fact is claimed until Eric gives one.
                 # Ben's role and both lines from the bios Eric sent 2026-12-07.
                 # Audiel's bio names no role, so none is claimed.
                 ("team-ben-w.jpg", "Ben W.", "PROJECT MANAGER", "Keeps every job organized and on schedule."),
                 ("team-audiel-m.jpg", "Audiel M.", "THE HOMESTAR CREW", "Takes pride in every project.")],
         head="One Team.\nStart to Finish."),
]


def name_card(name, role, fact):
    layer = Image.new("RGBA", (V.W, V.H), (0, 0, 0, 0))
    F = lambda n, px: V.ST.ImageFont.truetype(os.path.join(V.ST.FONTS, n), px)
    scrim_h = int(V.H * 0.46)
    layer.alpha_composite(V.ST.vgradient(V.W, scrim_h, V.BRAND.NAVY_DARK, 0, 235, ease=0.9), (0, V.H - scrim_h))
    d = ImageDraw.Draw(layer)
    base = V.H - V.ST.SAFE_BOTTOM
    f_role, f_name, f_fact = F("PlusJakartaSans-ExtraBold.ttf", 30), F("PlusJakartaSans-ExtraBold.ttf", 104), F("PlusJakartaSans-SemiBold.ttf", 44)
    extra = 58 * (len(fact.split("\n")) - 1) if fact else 0     # a two-line fact lifts the name
    fy, ny, ry = base - 52 - extra, base - 52 - extra - 128, base - 52 - extra - 128 - 56
    d.rectangle([V.ST.LEFT, ry + 15, V.ST.LEFT + 40, ry + 18], fill=V.BRAND.GREEN_LT + (255,))
    V.tracked(d, (V.ST.LEFT + 56, ry), role, f_role, V.BRAND.GREEN_LT + (255,), 4.5)
    V.display_line(d, (V.ST.LEFT + 3, ny + 4), name, f_name, (0, 0, 0, 90))
    V.display_line(d, (V.ST.LEFT, ny), name, f_name, V.BRAND.WHITE + (255,))
    if fact:
        lines = fact.split("\n")
        px = 44
        while px > 32 and max(d.textlength(l, font=f_fact) for l in lines) > V.W - 2 * V.ST.LEFT:
            px -= 2
            f_fact = F("PlusJakartaSans-SemiBold.ttf", px)
        for j, l in enumerate(lines):
            d.text((V.ST.LEFT, fy + 58 * j), l, font=f_fact, fill=V.BRAND.WHITE + (225,))
    return layer


def team(card):
    W_, H_ = V.W, V.H
    # Eric 2026-12-07: the pan across the group "is choppy" (it swept ~1,600
    # px in 3 s). Now the whole landscape photo sits fitted to the width over a
    # blurred, darkened fill of itself, with a slow push - everyone on screen,
    # and per-frame motion of a pixel or two, so it stays smooth.
    from PIL import ImageFilter, ImageEnhance
    g = Image.open(card["group"]).convert("RGB")
    bg = V.load_cover(card["group"], 1.0).filter(ImageFilter.GaussianBlur(38))
    bg = ImageEnhance.Brightness(bg).enhance(0.55)
    big = g.resize((int(W_ * 1.25), int(W_ * 1.25 * g.height / g.width)), Image.LANCZOS)
    CY = 0.40

    def pan(_unused, zoom=1.0):
        f = bg.copy()
        w = W_ * zoom
        s_ = w / big.width
        fg = big.transform((int(round(w)), int(round(big.height * s_))), Image.AFFINE,
                           (1 / s_, 0, 0, 0, 1 / s_, 0), resample=Image.BICUBIC)
        f.paste(fg, (int(round((W_ - fg.width) / 2)), int(round(H_ * CY - fg.height / 2))))
        return f

    ppl = [(V.load_cover(os.path.join(V.IMAGES, f), 1.14), name_card(n, r, fct)) for f, n, r, fct in card["people"]]
    PB = card.get("pb", 4)                   # beats per person
    t_people = 6 * BEAT
    t_end = t_people + len(ppl) * PB * BEAT
    dur = t_end + 6 * BEAT
    whisper = V.top_whisper()
    hook = hook_layer(card["hook"], card["eyebrow"])
    head = V.text_layer(card["head"], card.get("end_eyebrow", "HOMESTAR · HAMILTON COUNTY, IN"))
    out = os.path.join(OUT, "%s-team-%s.mp4" % (card["key"], card["slug"]))
    proc = encoder(out, dur)
    for i in range(int(round(dur * FPS))):
        t = i / float(FPS)
        if t < t_people:
            k = t / t_people
            f = pan(None, 0.98 + 0.10 * k).convert("RGBA")
            f.alpha_composite(whisper)
            f.alpha_composite(hook)
        elif t < t_end:
            n = int((t - t_people) / (PB * BEAT))
            tl = (t - t_people) - n * PB * BEAT
            im, nc = ppl[n]
            z = 1.12 - 0.12 * ease_out(tl / 0.30) + 0.03 * (tl / (PB * BEAT))
            f = V.frame_at(im, z, 0.5, 0.42).convert("RGBA")
            f.alpha_composite(whisper)
            k = V.ease(max(0.0, tl - 0.12) / 0.35)
            wl = V.with_alpha(V.shift(nc, (1 - k) * 46), k)
            if wl:
                f.alpha_composite(wl)
            flash(f, (0.8 if n == 0 else 0.45) * (1.0 - tl / 0.12))
        else:
            tl = t - t_end
            k = tl / (dur - t_end)
            f = pan(None, 1.10 - 0.10 * V.ease_io(k)).convert("RGBA")
            f.alpha_composite(whisper)
            kk = V.ease(tl / 0.35)
            wl = V.with_alpha(V.shift(head, (1 - kk) * 40), kk)
            if wl:
                f.alpha_composite(wl)
            flash(f, 0.6 * (1.0 - tl / 0.15))
        proc.stdin.write(f.convert("RGB").tobytes())
    proc.stdin.close()
    proc.wait()
    return out




# --------------------------------------------------------------------------
# Brand layers for paid ads (Eric 2026-12-07: "I need better branding. They
# dont use our logo at all"). The lockup is the site's own: the star mascot
# beside HOMESTAR / SERVICES & CONTRACTING. The mascot is the site's 160 px
# PNG upscaled with Higgsfield (assets/brand/mascot-2k.png).
def _logo():
    p = os.path.join(V.HERE, "assets", "brand", "mascot-2k.png")
    if not os.path.exists(p):
        p = os.path.join(V.IMAGES, "logo-mascot.png")
    return Image.open(p).convert("RGBA")


def _wordmark(width):
    """Eric's real wordmark (white HOMESTAR on its navy shape, green SERVICES &
    CONTRACTING bar), lifted at full resolution from his 2025 flyer with the
    light-blue background removed: assets/brand/homestar-wordmark.png.
    Eric 2026-12-07: "just our name HomeStar logo, not the star"; a typeset
    imitation "isn't right"."""
    wm = Image.open(os.path.join(V.HERE, "assets", "brand", "homestar-wordmark.png")).convert("RGBA")
    return wm.resize((width, int(wm.height * width / wm.width)), Image.LANCZOS)


def brand_bug():
    """The wordmark, small, top right, on every frame before the end card."""
    layer = Image.new("RGBA", (V.W, V.H), (0, 0, 0, 0))
    wm = _wordmark(330)
    x = V.W - V.ST.LEFT + 30 - wm.width
    layer.alpha_composite(wm, (x, V.ST.SAFE_TOP + 6))
    return layer


def brand_end(head, eyebrow):
    """The ad's last card: dark scrim, the full lockup large, the offer, the
    phone number and the site."""
    F = lambda n, px: V.ST.ImageFont.truetype(os.path.join(V.ST.FONTS, n), px)
    layer = Image.new("RGBA", (V.W, V.H), (0, 0, 0, 0))
    layer.alpha_composite(V.ST.vgradient(V.W, V.H, V.BRAND.NAVY_DARK, 120, 245, ease=0.7), (0, 0))
    d = ImageDraw.Draw(layer)
    lk = _wordmark(780 if V.H > 1600 else 700)
    f_eye, f_head = F("PlusJakartaSans-ExtraBold.ttf", 28), F("PlusJakartaSans-ExtraBold.ttf", 64)
    f_ph, f_url = F("PlusJakartaSans-ExtraBold.ttf", 58), F("PlusJakartaSans-SemiBold.ttf", 32)
    lines = [l for l in head.split("\n") if l.strip()]
    block = lk.height + 70 + 44 + len(lines) * 80 + 60 + 70 + 46
    y = int(V.H * 0.52 - block / 2)
    layer.alpha_composite(lk, ((V.W - lk.width) // 2, y))
    y += lk.height + 70
    ew = sum(d.textlength(c, font=f_eye) + 4.5 for c in eyebrow)
    V.tracked(d, ((V.W - ew) / 2, y), eyebrow, f_eye, V.BRAND.GREEN_LT + (255,), 4.5)
    y += 44
    for l in lines:
        d.text(((V.W - d.textlength(l, font=f_head)) / 2, y), l, font=f_head, fill=(255, 255, 255, 255))
        y += 80
    y += 60
    ph = "(317) 279-4798"
    d.text(((V.W - d.textlength(ph, font=f_ph)) / 2, y), ph, font=f_ph, fill=V.BRAND.GREEN_LT + (255,))
    y += 84
    u = "thehomestarservice.com"
    d.text(((V.W - d.textlength(u, font=f_url)) / 2, y), u, font=f_url, fill=(255, 255, 255, 215))
    return layer

# --------------------------------------------------------------------------
# Paid ads (Eric 2026-12-07: "make some incredible ads ... drive traffic and
# leads"). Real work only - no generated rooms. Each is its story with an ad
# ending; render 9:16 as is and 4:5 with STORY_SIZE=1080x1350.
CTA_HEAD = "Free In-Home Estimates." + "\n" + "Walked by the Owners."
_tm = dict(TEAM[0]); _tm.update(key="AD1", slug="ad-the-people-in-your-home", pb=3,
                                head=CTA_HEAD, end_eyebrow="HOMESTAR · HAMILTON COUNTY, IN")
TEAM.append(_tm)
_gb = dict(next(c for c in BUILD if c["key"] == "GB1"))
_gb.update(key="AD2", slug="ad-three-baths-before-after", head=CTA_HEAD, brand=True, end_eyebrow="HAMILTON COUNTY, INDIANA")
BUILD.append(_gb)
_sc = dict(next(c for c in BUILD if c["key"] == "SCH1"))
_sc.update(key="AD3", slug="ad-the-part-you-never-see", brand=True,
           # ends on a finished shower from a job whose waterproofing is in the
           # steps (Herrman primary); the warranty line is the site's own claim
           last=os.path.join(V.IMAGES, "glass-half-wall-primary-bath-geist-after-1.jpg"), last_chip=None,
           head="Waterproofed First." + "\n" + "A 25-Year Warranty.", end_eyebrow="HAMILTON COUNTY, INDIANA",
           eyebrow="WATERPROOFING · HAMILTON COUNTY, IN")   # Eric 2026-12-07: both ads show the location
BUILD.append(_sc)

def main():
    wanted = [a.upper() for a in sys.argv[1:]]
    os.makedirs(OUT, exist_ok=True)
    for c in PUNCH:
        if not wanted or c["key"] in wanted:
            print("  %-3s %s" % (c["key"], os.path.basename(punch(c))))
    for c in BUILD:
        if not wanted or c["key"] in wanted:
            print("  %-3s %s" % (c["key"], os.path.basename(build(c))))
    for c in HOLIDAY:
        if not wanted or c["key"] in wanted:
            print("  %-3s %s" % (c["key"], os.path.basename(holiday(c))))
    for c in FOOTAGE:
        if not wanted or c["key"] in wanted:
            print("  %-3s %s" % (c["key"], os.path.basename(footage(c))))
    for c in TEAM:
        if not wanted or c["key"] in wanted:
            print("  %-3s %s" % (c["key"], os.path.basename(team(c))))


if __name__ == "__main__":
    main()
