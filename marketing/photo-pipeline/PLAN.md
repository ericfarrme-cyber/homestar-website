# Job photos feed marketing automatically

Eric's plan, written 2026-12-08, plus the house rules from earlier marketing work that the pipeline has to respect. The build lives in PMHub (`C:\Users\ericf\my-app`). This file is the brief for the session that builds it.

## Goal

Job photos flow into marketing with no hand-picking and no downloading to sort. Posting stays one tap by Eric. Nothing goes public without that tap.

## Already decided

- **Consent:** every client contract already grants marketing use. Add no consent steps.
- **Read photos in place.** PMHub's Supabase `attachments` bucket and Google Drive are both readable without downloading.

## Sources

| Source | What it holds | Stage |
|---|---|---|
| PMHub `job.client_attachments` (Photos tab) | 266 photos, nearly all crew progress; 125 captioned | Progress |
| PMHub `job.attachments` (Files) | 308 images | Mixed |
| PMHub estimate walkthrough photos | Since about Oct 2026 | Before |
| Quote page "Photos to Show" | 22 photos (14 HomeStar, 8 HCC), loaded from the site in May | Finished |
| Drive › Job Content Shared › `<job>` › `Finished`, `Hi Res Before` | Finished shoots and hi-res befores per job | Finished, Before |
| Drive › Job Pictures | Estimate befores; finished sets for Beck, Hostetler, Bosse, Marando, Sloan, Briggs, Williamson, Marketing 1/8/26, Schluter | Before, Finished |
| Website `public/images` | Curated finished photos already published, mapped to jobs | Finished |
| Eric's computer: `C:\Users\ericf\Downloads` | See "Eric's computer" below | Finished, Before, Progress |
| This repo: `marketing/meta-ads/assets/` | Frames already pulled for stories: herrman-master, herrman-kids, couch-process, adams-process, schluter, geist-three-before, westfield-before, blotsky | Mixed, job-identified |

### Eric's computer (`C:\Users\ericf\Downloads`, counted 2026-12-08)

**Finished stills:**

| Folder | Images |
|---|---|
| `Adams Completed` | 28 |
| `Carmel Whole Home Remodel` | 23 |
| `Hackman` | 63 |
| `Briggs` | 8 |
| `Debruler Project` | 165 |
| `Houzz upload - 4 projects` | 40 |
| `Reimmuth Pictures` | 15 |
| `HomeStar` | 222 |

**Finished walkthrough videos** (no stills; finished frames get pulled from video, as done for FB1 and FM1):

| Folder | Contents |
|---|---|
| `Couch Finished` | 27 clips |
| `Marando Finished` | IMG_2900–2902 |
| `Sloan Finished` | 2 clips |
| `Bosse Finished` | IMG_2836, IMG_2842 |

**Mixed folders:**

- **`drive-download-*` (21 folders, 469 images):** befores, process and finished shoots pulled from Drive.
  - `drive-download-20261027T174730Z-1-001` is the Adams waterproofing set.
- **Dozens of `*_photos` folders** (Bath_photos, Kitchen_photos, Basement_photos and so on): estimate walkthrough befores.

**Loose `* After.*` files** (Breanne, Kyle Tile, Lere Basement, Rose, Temple Kitchen, Hailey Neal, Duplex, McCabe Deck and others):
- Not yet tied to a PMHub job.
- Some may be other businesses' or pre-HomeStar work.
- Decks and painting aren't HomeStar marketing, so confirm each before using it.

Drive folder IDs and the folder-to-job map: memory `drive-job-folders-map`.

## The plan (Eric's)

1. **Read every photo once.** Classify each as before, in progress or finished. Record the room (bath, kitchen, basement, exterior), quality, and whether it's usable for marketing. Roughly $5–10 for the backlog, then pennies a day.
2. **Capture finished photos at every job end.** At Punch List the crew check-out asks for a shot list: the room from the doorway, the vanity, the shower and one close-up. If still missing at Complete, it becomes a task for Summer.
3. **Pair before and after.** Match the walkthrough photo to the finished photo of the same room. Pairs are suggestions until matching passes a test.
4. **Marketing photos screen.** Show the best photos per job, captioned from the job. The best finished shots also feed the quote page's Photos to Show.
5. **One-tap posting.** Optional DRAFTS go to Metricool, Houzz or Google Business Profile. Nothing publishes without Eric's tap.

## Additions from earlier marketing work

### Classification

- **Tag process photos; don't reject them.**
  - Stories are leaning toward before/after and process (Eric, 2026-12-06).
  - The waterproofing stage is the best-performing content and is visible only for about 3 days per job. Only Adams and Couch have it captured (memory `photograph-between-board-and-tile`).
  - So "in progress" plus good quality is a usable class of its own.
- **Tag people; don't reject them.** Crew-at-work shots fed the waterproofing ad and the team story. Do reject client faces, house numbers and anything that identifies the address.
- **Judge quality in the delivery crop:** 4:5 feed and 9:16 stories. A photo can be sharp but crop badly. Two landscape shots failed this way in the Dec 7 stories.

### Captions and identity

- **Captions come from PMHub's as-built data,** meaning the vendor_docs order acknowledgement. Never caption from what the photo looks like.
  - The Couch faucets read as bronze on camera but are black stainless.
  - Captions from selection sheets and bids were wrong twice.
  - No prices in any caption.
- **The folder doesn't prove the job.**
  - Match by EXIF date against PMHub job dates, then by file-number sequence.
  - Blotsky's kitchen once sat in Whittington's folder. Drive "Herman" was PMHub "Herrman".

### Hard exclusions

These are written into the filter, not left to judgement:

- `fishers-bath-*` and `fishers-childrens-bath-*` (the arched black cabinet).
- The Bosse vanity.
- Renderings older than Dubich.

## The test: 60 photos before building anything

- **The spread:** kitchens, baths, basements and HCC, in good and bad light, including Eric's finished files and the Drive `Finished` sets.
- **Known traps to include:**
  - The plastic-wrapped tub, the studded island and the bare-concrete closet.
  - Blotsky photos from the Whittington folder.
  - Couch faucets.
  - A Fishers-bath photo, which must be rejected.
- **The answer key:** written by Claude, checked once by Eric on a single contact sheet.
- **Scoring:** stage, room and usable are scored separately, not one blended number.
- **The bar:**
  - No mid-construction photo is ever called "finished".
  - At least 9 in 10 correct on each label.
- **On a miss:** group the misses by kind before building anything.

### Pairing test

Needs jobs with both a before and a finished photo of the same room.

- **Drive:** the `Hi Res Before` and `Finished` subfolders already hold pairs. Prodouz has the real befores used for AD2.
- **PMHub:** walkthrough photos only start around Oct 2026, so PMHub pairs exist only for recent jobs.

## Open

- The loose "After" files in Downloads: which are HomeStar jobs.
- Eric asked not to download things to sort them. Downloads already holds these files, and Drive and Supabase get read in place.
