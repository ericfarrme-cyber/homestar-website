# Story queue: automated through Metricool

**Superseded 2026-12-05 by the winter plan: https://claude.ai/artifact/QEs2XAjo2ESscsg3ibCa3n** (13-week calendar, formats, shoot list). Approved video formats are built by `build_story_cuts.py` (punch reveals K1-K17, footage cuts F1-F2; silent, 120 BPM grid, music muxed once Eric picks tracks). The slow-pan glides and wipe reveals in `build_story_videos.py` were rejected; its stills (P1-P16) are kept.

**Set up 2026-12-05.** Stories go out through Metricool. Claude reaches it by connector and schedules every story to **Instagram (`thehomestarservice`) and the Facebook Page (HomeStar Services and Contracting)** in one post. Both accounts were connected on 2026-12-05.

## Cadence: three a day (Eric, 2026-12-05)

| Time (ET) | Slot | Format |
|---|---|---|
| 8:00am | Morning | **Reveal video.** The before (or the during, on build photos) is wiped away to show the after. 8s, with music. |
| 12:30pm | Midday | **Photo still.** One strong photo, mostly from older projects, so no day is three views of one house. |
| 7:00pm | Evening | **Glide video.** A slow camera move across a full-resolution photo, 7s, with music. Spare reveals fill this slot too. |

**Rule: no house twice in one day.** The Carmel primary suite and the Carmel lounge are the same home and count as one house.

## Voice

The site's own register: "Major Projects. Master Craftsmanship."
- **Eyebrow:** green tracked caps, "ROOM · TOWN".
- **Headline:** two short Title Case beats.
- **Sign-off:** "HomeStar Services & Contracting".

No jokes. Every claim is either visible in the frame or stated on the project page. The older S1–S48 cards in `build_stories.py` are in the earlier quippy voice and are **retired from scheduling** until they're rewritten.

## How it runs

1. **Build.** `build_story_videos.py` renders everything to `renders/story-videos/`:
   - reveals R1–R21
   - glides G1–G8
   - stills P1–P16

   Motion is rendered frame by frame with sub-pixel transforms, because ffmpeg zoompan judders on slow moves. Music is Eric's Mureka library (`Pending/music`), which is cleared for organic and paid use.
2. **Host.** Files are copied to `public/social/stories/` and served from `https://www.thehomestarservice.com/social/stories/`. Metricool copies each one to its own storage when the post is created.
   - Hosting debt: about 4MB per video in git. Move hosting to the mini PC or Drive once that's set up.
3. **Schedule.** Claude calls `createScheduledPost` with:
   - providers instagram and facebook
   - `instagramData.type` and `facebookData.type` set to `"STORY"`
   - no text
   - timezone `America/Indianapolis`
4. **Approval.** Metricool's free plan has no review queue (the API returns 403). Everything is created as `draft:true`, and drafts never publish. When Eric okays a batch, Claude flips them to `draft:false`.

## Queue: Tue 8 Dec – Mon 21 Dec

| Day | 8:00am reveal | 12:30pm still | 7:00pm glide or reveal |
|---|---|---|---|
| Tue 8 | R1 Geist: One Wall Lowered | P1 Fishers: Every Detail, Decided | G1 Carmel lounge |
| Wed 9 | R2 Noblesville tub bay | P2 Carmel green tile | G3 Carmel bedroom |
| Thu 10 | R3 Carmel lounge ceiling | P3 Fishers oval mirrors | R16 Noblesville curbless |
| Fri 11 | R4 Noblesville freestanding tub | P4 Zionsville quartzite | G4 Carmel bookcases |
| Sat 12 | R5 Fishers corner whirlpool | P5 Geist blue tile | G5 Carmel flagstone |
| Sun 13 | R6 Geist mirrors | P6 Noblesville lit wall | G6 Carmel theatre |
| Mon 14 | R7 Carmel mantle | P7 Zionsville marble star | G2 Geist shower and tub |
| Tue 15 | R8 Noblesville frameless glass | P8 Geist library ladder | G8 Carmel mantle |
| Wed 16 | R9 Carmel waterproofing (DURING) | P9 Fishers tiled ceiling | R18 Fishers tub deck |
| Thu 17 | R10 Noblesville vanity | P10 Zionsville arched alcove | R15 Carmel fireplace (DURING) |
| Fri 18 | R11 Geist soaking tub | P11 Westfield fluted oak | R19 Carmel bar |
| Sat 19 | R12 Fishers white oak vanity | P12 Zionsville built-ins | R20 Carmel travertine |
| Sun 20 | R13 Carmel coffee arch | P13 Fishers pebble shower | G7 Geist vanity |
| Mon 21 | R14 Noblesville wallpaper | P16 Carmel double shower | R17 Geist shower |

**Spares:** R21 Carmel theatre, P14 Carmel X molding, P15 Noblesville hex pan.

The Carmel befores are mid-build photos, labelled DURING rather than BEFORE. Several Carmel frames have the homeowners' Christmas decorations in them, so all of them run before Christmas.

## Next batch (from Dec 22)

**New material is the bottleneck.** Three a day uses about 21 assets a week, and the four newest projects are already stretched across this fortnight.

What's next:
- Rewrite the strongest S1–S37 cards into the new voice, as stills and glides.
- Build reveals from the older before/after reels' source pairs (Geist three-bath, Zionsville jack and jill, Westfield).
- Every new job shot with before photos from the same spot adds about five reveals.
