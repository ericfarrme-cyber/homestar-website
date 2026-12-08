# Debruler Residence — five-room interior remodel

**Status:** carousel and reel built, neither posted. Posting is Eric's click.
**Partner:** Dovetail ("DG" throughout the scope) — design, and they furnished and
installed the wallpaper, carpet, stone tops, shower glass and vanity mirror.
Cabinetry throughout is 5 Star, but **5 Star is left out of all captions (Eric, 2026-12-06)**. Dovetail is tagged as @dovetailgroupindy.
**Source of facts:** `Downloads/DeBruler Scope of Work.pdf` and
`scope-debruler-five-room-interior.md`. Contract figures stay internal.
**Location:** Carmel (Eric, 2026-11-25).
**Shoot:** 215 files. Before photos 15 Sep 2026, during-construction 15 Sep –
2 Oct, finished 24 Nov 2026.

---

## A trap in the folder

Drive labels 44 of these files "Screenshot" and they are **not** screenshots —
they are the genuine before photos of the house plus the carpentry process
shots. Skipping them because of the label would have left the before/after post
with no real befores. Every one of the 215 was contact-sheeted in the delivery
crop before anything was chosen.

---

## Carousel — 9 cards, 1080x1350

`renders/carousel/debruler-five-room-01..09.jpg`, built by
`build_carousel_debruler.py`.

| # | Room | before -> after |
|---|---|---|
| 01 | Lounge bar | `IMG_0332` plain wall, bare cabinets -> `164006_924` stone, lit shelves |
| 02 | Lounge ceiling | `IMG_3552` raw framing -> `164050_914` stained coffered, T&G centre |
| 03 | Living room | `IMG_3545` old mantle, TV on a stand -> `165036_877` new mantle, lit built-ins |
| 04 | Coffee bar | `IMG_0300` arch stripped to drywall -> `164616_413` papered niche, sconces |
| 05 | Bedroom fireplace | `IMG_0297` framed pocket -> `164900_790` fireplace, herringbone, built-ins |
| 06 | Bath vanity | `IMG_0375` studs and plumbing -> `164838_774` travertine, framed mirror |
| 07 | Shower | `IMG_0180` Schluter board and bench -> `164712_471` flagstone, pebble floor |
| 08 | Basement theatre | `IMG_3562` wall marked for the TV -> `165004_429` beam-wrapped wall |
| 09 | Closer | full-bleed lounge, `164004_208` |

**Cut after checking it full size:** the basement brick bar (`IMG_3541`) looked
like an obvious before for the theatre wall on the contact sheet. It is a
different wall. Pairing them would have shown two rooms and called it one
transformation.

Grade is lift-only (`GAMMA_MIN = 1.0`). Five of the eight befores were already
at or above target and were left completely untouched; darkening a before to
flatter an after is a lie told with a slider.

---

## Reel — 1080x1920, 23.63s, 19 shots, with music

`renders/FU-debruler-five-room--reels-upload.mp4`, built by
`build_reel_debruler.py`. **Music is baked in** (Eric supplied the track
2026-11-25; stored at `assets/debruler-reel-audio.mp3`). Earlier builds rendered
silent for Eric to attach audio in Instagram; either way the post is
organic-only and cannot be boosted.

Cut to the SECOND reference Eric picked (`instagram.com/reel/Dej1G36xYQm`,
mattrichard.atx). The first reference was a different animal and the reel built
to it came back "too choppy", correctly:

| | first reference | this one |
|---|---|---|
| length | 12.68s | 29.84s |
| shots | 19 | 24 |
| shot length | 0.2-1.8s, bursty | 0.95-1.5s, steady |
| average | 0.67s | 1.23s |

Shipped at **19 shots / 23.63s**, five shots under the reference, because
Eric's rule is "I'd rather have a shorter video than a redundant video".
No cut under 0.95s.

**All video but one still.** The exception is shot 11, the vanity: see below.

Three more cuts beyond the two theatre shots: the two spare mirror clips and
the weakest of four consecutive shower looks (flat flagstone wall and the lip
of the bench - no depth, no subject; the pebble floor it carried is still in
the shot after it).

The music fades against the REAL length of the joined video, not the sum of
the nominal shot lengths. Every shot lands a frame or two short, so that sum
runs ~0.4s long, and the first build with audio ended at a third of full
volume - the track was still playing when the file stopped.

### The vanity mirror, and the one still

Three separate video shots covered the vanity mirror (`164652` sideways,
`164840`, `164833`) and all three framed the same mirror over the same granite.
Eric called the repeat. All three are cut; in their place is one still,
`164838_774.jpg`, on a slow pan from crop centre 0.47 to 0.55. The still is
level, evenly lit, and shows the **whole** double vanity, which none of the
three clips did. The pan is a moving 9:16 crop window, so nothing is resampled
per frame and there is no zoompan shimmer.

One trap in it: a JPEG decodes full-range (`yuvj420p`) while every clip is
tv-range bt709. The first build with the still came out **12.66s instead of
25.20s** — concat was fine, the overlay pass stopped at the range change. The
still now converts range where it is made, and the build checks the length of
the FINISHED file, not only of each segment.

### The angled coffee nook

Shot 6 carried `rot=-8`. Measured at source the clip is **0.0 degrees across
its whole length**: the -8 was never a correction, it was the only thing
tilting the shot, and it is what Eric saw. Every `rot` is now checked against
the source first and the output after.

### Measuring tilt took three attempts

1. **Rotate and score** ranked 0 degrees best on almost every clip. Rotation
   blurs by interpolation and blur lowers gradient energy, so it was ranking
   sharpness, not level.
2. **Gradient orientation**, no rotation, read a consistent **1.28x high**.
   Rotating without expanding leaves black corner triangles whose hypotenuse
   sits at exactly the rotation angle, and those edges drag the estimate past
   the truth.
3. **`tilt3.py`** resamples every candidate angle identically and crops the
   corners out. Against known rotations it recovers to within ~0.3 degrees on
   both the 3:4 stills and the square video. `scan_windows.py` then measured
   every 1.25s window in all 41 clips: 275 windows, 222 steady and near level.

The estimator is reliable on rooms with counters, shelves and rails. It is
**not** reliable on flagstone shower tile, which has no dominant direction:
those shots read -42 one frame and +30 the next. Judge those by eye.

### Three clips are stored sideways

`164652`, `164658`, `164703` are genuinely a quarter turn off. Nothing
automated could catch it: they are square 1440x1440, so there is no aspect
mismatch, they carry no rotation metadata, and a tilt estimate folded modulo 90
reads a quarter turn as exactly zero. Eric caught it by eye. The builder
transposes rather than rotates, so no interpolation and no lost frame. Finding
it also exposed a mislabel: the old shot 11, filed as "living room, mantle
detail", was `164658` - a sideways BATHROOM mirror clip sitting in the middle
of the living-room block.

### Duplicates, measured

`dedupe2.py` compares every shot against every other on the per-shot segment
files. Two earlier attempts were wrong: comparing whole frames of the finished
reel put the identical caption and scrim into every signature and scored the
overlay (a ceiling medallion matched a theatre wall at 0.995), and sampling by
nominal shot boundaries let samples straddle cuts. The segment files predate
the overlay and have unambiguous bounds.

It found three of the four basement shots scoring 0.72-0.85 against each other
- the same feature wall three times. Two were cut.

### Faults the output-crop audits caught

- An earlier build ran **11.57s instead of 12.68s**: a hero hold came back
  0.67s because `-ss 4.1 -t 1.8` runs past the end of a 4.8s clip and ffmpeg
  returns a short segment at exit 0. `cut()` now measures every segment and
  fails loudly.
- **Duplicate vantages**, repeatedly: the longhorn wall twice, the arch twice,
  the TV wall three times, and two consecutive frames of flat shower tile with
  no depth.
- **A claim of mine that was wrong:** an earlier note here said the lounge
  stills were level. They are not - measured in the 9:16 crop, three of the
  five sat 8, 13 and 38 degrees off. They had been judged on a 12-across
  contact sheet, where tilt is invisible.

## Caption — copy everything below the line

**Corrected 2026-12-01 against the PMHub job record (opd2cnspu).** The first
version said "twenty-four" lit shelves (the scope revised 24 down, then gives
both 16 and 12), listed the pebble shower floor and niche mosaic among the tile
we set (Dovetail's trades installed it), and called the bar wall stone (we set a
6x24 porcelain backsplash in a brick lay). If the old caption is posted
anywhere, replace it with this one.

Five rooms in one house, and not one of them was a teardown.

The lounge got its coffered ceiling wrapped in stained wood with tongue-and-groove across the whole ceiling, X panel molding on all four walls, new plumbing for the bar sink, and LED tape under every bar shelf.

In the living room the old mantle came off and a new one went up to match the original profile, with a picture light above it, sconces either side, and lighting in the bookcase shelves flanking the fireplace. It is a two-story room, so most of that was done off a lift.

The kitchen kept its cabinets. What changed is the coffee bar: a new arch framed into the wall and trimmed out.

The primary bath was taken back to the framing. The shower walls are porcelain laid in a flagstone pattern, the floor is 12x24 porcelain, and split-face travertine runs the vanity wall. There is a floating bench with light under it, and next door the bedroom got a new fireplace with a herringbone mosaic surround.

Downstairs, a beam wrap around the entertainment wall, two new half walls, every theatre can trim changed to black, and the ceiling smoothed before paint.

Under the tile, the shower is waterproofed with Schluter, membrane and pan, with the manufacturer warranty behind it. Our own 1-year workmanship warranty covers the job.

Designed with @dovetailgroupindy.

Carmel. Free in-home estimates: (317) 279-4798

---

## Website

Two pages, from commit 788a783: `/projects/primary-suite-remodel-carmel`
and `/projects/lounge-living-room-theatre-carmel`. Images by
`build_web_debruler.py`.

---

## Where every claim comes from

| claim | source |
|---|---|
| Five rooms | Scope sections I-V: Lounge/Entry, Living Room, Kitchen, Primary Suite, Basement |
| Wood-wrap on coffered ceiling, T&G centre panel | Scope I; visible raw in `IMG_3552`, finished in `164050_914` |
| X panel molding, all four walls | Scope I "panel molding with 'X' design on all 4 walls"; laid out in pencil in `IMG_8473`, installed in `IMG_0349` |
| LED tape under all four bar shelves | Scope I |
| New mantle matching the existing profile | Scope II "stain-grade mantle matching existing profile" |
| Picture light + flanking sconces | Scope II |
| No shelf count is published | PMHub scope says 16, "revised from 24 per Dovetail 05.27.26", and its summary says 12 |
| Two-story room, lift used | Scope II "Lift/scaffolding rental for two-story ceiling" |
| Kitchen cabinets unchanged | Scope III "Existing kitchen otherwise stays in place" |
| New coffee-bar arch, papered, 2 lit floating shelves | Scope III |
| Bath taken to studs | Scope IV "Full bath gut"; `IMG_0375` shows the vanity wall open to framing |
| Three tile types set by us | PMHub scope: flagstone-pattern porcelain shower walls (~95 SF), 12x24 porcelain floor, travertine ledgestone vanity wall (~30 SF). The pebble floor and niche mosaic were Dovetail-installed |
| Floating bench, lit beneath | Scope IV "floating shower bench"; "LED tape ... under floating shower bench" |
| Framed custom mirror | Scope IV "stain-grade frame for DG-provided custom mirror" |
| Herringbone mosaic fireplace surround | Scope IV; being set in `IMG_3585`-`IMG_3593` |
| Beam wrap, two half walls, 11 can trims to black, ceiling smooth-prep | Scope V |
| Schluter membrane and pan, manufacturer warranty | Scope IV "full Schluter membrane and pan with warranty"; board legible in `IMG_0180` and `IMG_3564` |

**Not claimed, deliberately:** any price or contract figure, any brand or
product name other than Schluter, exact dimensions, the job's dates or duration,
and anything furnished or installed by Dovetail or 5 Star rather than by us.
