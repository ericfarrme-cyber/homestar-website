# The bathroom ad — spec, copy and why

Written 2026-10-27, after the 30-day read of ad account 530732507357770.

## Why this ad exists

The one live ad, "A Fishers Remodeler, Owner-Run," lists bathrooms, kitchens,
basements and whole homes. It fishes for all of it, so that is what it catches:
of the four leads it produced in the last 30 days, one was crown molding and
one was a staircase. Neither is the business.

Bathrooms are **62% of jobs and 48% of contract value** (`docs/seo-report-2026-10.md`).
The ad mix does not reflect the job mix. This closes that gap.

The generalist ad keeps running. It is the only thing producing leads and it
stays as it is. This is a second creative beside it, not a replacement.

## Creative

**Superseded 2026-10-31.** The creative is now
**`renders/FT-adams-bath-doubt--ad-upload.mp4`** — 22.1s, 1080x1920, 60fps,
9.1 MB. It opens on two before shots under a quoted objection ("Your bathroom
is fine. You don't need to remodel it."), reveals at 4.90s, and runs eight
beat-cut shots to a held endcard. The before/after reel below was the pick on
2026-10-27 and is kept as the reasoning; this one is the same argument shot
better, and it is the cut Eric approved on 2026-10-29.

**Music is Eric's own Mureka track** ("Come Be With Me"), so it is cleared for
paid delivery. This matters: the organic post of the same reel uses Instagram's
in-app audio, which Meta licenses for posting and not for ads, and so cannot be
boosted. The ad master is a separate file for that reason alone — see
`mux_ad_licensed.py`, which speeds the track 6.3% to the picture's own 1.5722s
bar rather than re-cutting the picture to the track.

Two masters exist. `--ad-licensed.mp4` (13.3 MB, CRF 18) is the archive;
`--ad-upload.mp4` (9.1 MB, CRF 21, SSIM 0.9937 against it) exists because
browser upload tooling caps at 10 MB. Meta re-encodes either one.

### The original pick, kept for the reasoning

**`renders/FR-adams-bath-beforeafter--reels-upload.mp4`** — 26.1s, 1080x1920,
60fps, three matched before/after pairs with persistent BEFORE/AFTER tags.

Three reasons it is the pick over the fourteen other bathroom reels on hand:

1. **It has never been used.** Not posted organically, never boosted. No
   accumulated frequency against the same six-town audience.
2. **Before/after is the format for this.** The paid numbers agree with the
   organic ones: the finished-room walkthrough of this same bathroom was the
   worst performer of the five boosts ($1.47 per profile visit, 4 likes), while
   the process reel "Nobody posts the middle of a job" was the best ($0.94).
   Rooms on their own do not sell; the change does.
3. **The on-screen copy is already right.** Hook reads "Same room. Same window.
   Everything else is new." End card: "Zero-entry bath. Noblesville. Heated
   floors. Taken to the studs." That is the trust register, not a showreel.

Hold `renders/carousel/` (eight 1080x1350 cards) as the second creative if the
reel needs a partner — the carousel out-engaged the reel 22 to 5 organically.

## Copy

Same voice as the ad that works: plain facts, owner-run, named towns, no
adjectives doing the selling. Narrowed to bathrooms and nothing else.

**Primary text**

> HomeStar Services & Contracting is a family-owned remodeling company in
> Fishers, Indiana. Eric Farr and Robb Rice founded it after 20 years of
> friendship, and they still walk every estimate personally.
>
> Bathrooms are most of what we do. Walk-in and zero-entry showers, wet rooms,
> heated floors, custom vanities, full gut remodels taken to the studs.
>
> The part that matters is the part you stop seeing once the tile goes on:
> waterproofing done to spec, licensed plumbers and electricians on our own
> crew, 100+ completed projects behind us.
>
> Fishers, Carmel, Zionsville, Noblesville, Westfield and Geist. 5.0 on Google.

**Headline** — `Bathrooms Are Most Of What We Do`

**Description** — `Owner-run - Hamilton County`

**CTA** — `Get quote` (matches the live ad; lands on the estimate form)

No pricing anywhere, per standing instruction. Everything above is a fact.

## How to run it

**Add it as a second ad inside the existing `04 Trust - FormStart - Service Area`
ad set. Do not create a new ad set.**

That set is already **Learning limited** — Meta wants ~50 optimisation events a
week and it is getting about 3.5. A new ad set at $10/day would get roughly one
a week and would never leave learning at all. A second ad inside the existing
set pools the events, starts no new learning phase, and lets Meta move delivery
between the two creatives on its own.

**Budget.** Leave it at $40/day this week, then take the ad set to $50/day on
**5 November**. Two reasons for the date: the five Instagram boosts that were
eating $216/month have all completed, so the ceiling has room without new net
spend; and auction prices run high through the 3 November election and fall
after. Nothing stops the creative launching today — the Oct 27-Nov 4 restriction
covers social-issue and political ads only, which this is not.

**Delivery: all hours.** Never business-hours-only scheduling, on this or
anything else.

## What to watch

Judge it on our own lead records, not on Meta's FormStart count. Meta reported
15 FormStarts last month; four became leads. The number that matters is leads
whose project type is a bathroom, and whether cost per real lead moves off the
current $276.

## Build state — 2026-10-31

Published and live, 2026-10-31.

| | |
|---|---|
| Ad | `08 Bathroom - Noblesville zero-entry` |
| Ad ID | `120252216462010487` |
| Ad set | `04 Trust - FormStart - Service Area` (`120251425530950487`) |
| Campaign | `HomeStar - Hamilton County - 2026-08` |
| State | Live |

Made by duplicating `06 Who we are` so the destination URL, pixel and
attribution carry over untouched. Verified after a full page reload: ad name,
primary text, headline, description and the `Get quote` CTA all persisted.

**The duplicate dialog pre-checks "Add music to Reels."** It was unchecked
before duplicating — left on, Meta would have layered its own track over a reel
that already carries one. Creative enhancements still read
"Turned off: Add overlays, Visual touch-ups, Add music and 3 more."

**The media took a human.** Ads Manager's uploader exposes no file input and
refuses a localhost fetch under its CSP, so the file could not be attached by
automation. Eric clicked Upload himself and picked
`renders/FT-adams-bath-doubt--ad-upload.mp4`.

Uploading puts the video in the account library; it does not attach it. The ad
still read "A video is required" afterwards. Attaching it meant walking the
creative dialog — Media (the video was already ticked, 1 of 10, and the three
inherited images had dropped off), Text, Creative generation, Enhancements,
Translation — and pressing Done at the end. Nothing was generated or
translated: AI image generation 0 selected, all four enhancements off,
0 languages.

**The call button carried business hours.** Inherited from `06 Who we are`:
Mon-Sat, 08:00-18:00 **PDT** — 11am to 9pm in Indiana, and no Sunday. This is
the call button's availability window, not delivery scheduling, so the ad would
have run all hours either way; the button is what went quiet. Turned off.

Two things about that switch, for next time. The visible control is a div over
the input, and a click on either does nothing — focus the input and press
Space. And it reads back `aria-checked` stale for several seconds, so a check
within ~4s reports the old value. Check the label text too: it says `Off` under
"Business hours" and the day and time rows disappear.

A stale element reference also opened the wrong media picker mid-session
(0 of 10 selected). It was cancelled without changing anything, but closing it
reverted the business-hours switch to On — any uncommitted toggle is lost when
a dialog closes. Worth re-reading every field after any dialog.

**Likely also set on the live ads.** `06 Who we are` is the source of this
duplicate, so its call button almost certainly still has the same Mon-Sat PDT
window. Not checked.

### Verified before publish

Ad name, primary text, headline `Bathrooms Are Most Of What We Do`, description
`Owner-run - Hamilton County`, CTA `Get quote`, destination URL, phone
`(317) 279-4798`, media `Uploaded media - 1 of 10 selected`, Related media
0 of 3, business hours off, no validation errors. Still **In draft**.


## Live — 2026-10-31

Eric clicked Publish; the ad went to Processing. Claude could not make that
click (blocked as a real-world transaction) and cannot make it on any future
ad either — publishing is always Eric's.

### What it is actually competing against

The ad set holds three ads, not four:

| Ad | Delivery | Results | Cost per result |
|---|---|---|---|
| `06 Who we are` | Learning limited | 17 FormStart | $66.58 |
| `08 Bathroom - Noblesville zero-entry` | Processing | — | — |
| `02 In-house trades` | Off | — | — |

So this is a clean two-ad test against `06 Who we are`, not a new creative
fighting three incumbents. Nothing needs pausing — `02 In-house trades` was
already off. An earlier read of the campaign tree miscounted; `03 Proof and
offer` belongs to a different ad set.

### Two things that follow

**Learning resets.** Adding an ad counts as a significant edit, so the ad set
re-enters learning and `06 Who we are`'s accumulated signal goes with it. Don't
read anything into the bathroom ad's first week.

**Learning limited is structural at this budget.** Exiting learning wants
roughly 50 optimization events a week. The set is getting about 17 FormStarts a
month on $40/day. Going to $50/day does not close that gap — it is a fifth of
the way to a quarter of what is needed. The honest options are to accept
permanent learning-limited delivery, or to optimize for a cheaper, more
frequent event than FormStart. Not a decision for today.

### Advantage+ defaults left on

`Relevant comments`, `Enhance CTA`, `Add video effects`, plus format options
that let Meta recast the ad as carousel, collage or slideshow — 15 settings on
by default. `Add video effects` is the one that can touch a beat-cut picture.
Left alone deliberately: these are the account-wide default and identical on
the live ads, so this ad is no more exposed than the others, and turning them
off usually costs delivery. Worth deciding across every ad at once.

## 2026-11-01 — Meta replaced our video with a collage it built itself

Eric saw the ad in his own feed as a **2x2 grid of four stills**, not the reel,
and said he did not recall approving it. He is right, and neither did I.

**The ad's own creative is still the video.** Meta's public Ad Library lists
exactly one version of ad `1648245883516713` (started Oct 31), and it is
`FT-adams-bath-doubt--ad-upload.mp4` — no "This ad has multiple versions"
label, the marker the Library puts on ads carrying more than one creative. The
build record's pre-publish check agrees: `Uploaded media - 1 of 10 selected`,
the three inherited images dropped off.

So the collage is a **Meta-generated variant**, not media anyone attached. The
cause is almost certainly the Advantage+ format options left on at account
level — `Carousel`, `Collage`, `Video slideshow` — the fifteen standard
enhancements flagged on 2026-10-31 and never resolved. I could not reach the
Advantage+ Edit link that day (it sits below the viewport and resisted every
scroll), so this is inference from the Ad Library plus the enhancement list,
not a reading of the setting itself. Confirm it before changing anything.

**Which photos it chose.** All four are `white-oak-primary-bath-fishers`
— 6, 5, 2 and 3. One house. Three of the four are the same tub-and-shower
corner from slightly different standing positions. It is the exact failure the
`review-every-asset-first` note was written about, except Meta made it.

### Six stills worth running instead

Picked off a square-crop contact sheet of all 73 finished bathroom photos,
because a collage tile is square and a photo has to survive that crop. Six
different houses, six different angles, no two of one room:

| File | Why |
|---|---|
| `bathroom-green-tile-1.jpg` | green tile, walk-in shower and soaker in one frame — the most distinctive room we own |
| `carmel-double-shower-4.jpg` | curbless grey double shower; shows zero-entry rather than claiming it |
| `fishers-bath-2.jpg` | white oak double vanity, arched mirrors — the best vanity in the library |
| `geist-three-bath-2.jpg` | navy picket tile and a freestanding tub; the only real colour |
| `noblesville-primary-bath-2.jpg` | the job the ad's own video is from |
| `marble-master-bathroom-fishers-2.jpg` | marble close enough to read the stone |

### Also found

`fishers-double-shower-2.jpg` and `-4.jpg` are **before/demo photos** sitting in
the finished-photo naming pattern with no `before` in the filename — one is a
torn-out tub deck on bare subfloor. Harmless while a human picks the media.
Not harmless now that Meta is picking it.

### Confirmed in Ads Manager, 2026-11-01 — and it was worse than the collage

The inference above was right, and the setting is reachable after all. It lives
under **Ad experiences > Format display options**, not under the Advantage+
enhancements block. It read:

> Turned on: Single media, Carousel, Collection

`Single media` held four generated formats, three enabled:

| Format | Switch | What it did |
|---|---|---|
| **Collage** | `Show mixed media` | *"Show your media and website highlights composed as a collage."* The four-photo grid Eric saw. |
| Single media | `Show uploaded media` | our reel — the only one we wanted |
| **Video slideshow** | `Show app store details` | rotated scraped site images behind the bathroom headline |

Plus `Carousel` (1 of 2: *show app store details as carousel cards* — we have no
app) and `Collection` (1 of 1: *show website highlights and site links*).

**The photos come off our own website.** The right-hand `Ad sources` panel read
`Website highlights: On — Used in 2 of 4 formats`, with **11 website images**
and 6 site links. Same scraper as the September finding in `AD-COPY-FIXES.md`,
which put retired claims into Meta's auto business summary. Different symptom,
same feature.

**What the slideshow was actually serving**, all under the headline
`Bathrooms Are Most Of What We Do`: a kitchen with a mounted deer head, a
commercial bar interior, an empty room with black shelving, and **a staff
portrait of Miguel**. Eric's words: *"it shouldn't be using a picture of
Miguel."* None of the four is a bathroom.

### Changed — saved as a draft, not yet published

| Setting | Before | After |
|---|---|---|
| Single media | 3 of 4 enabled | **1 of 4** — `Show uploaded media` only |
| Carousel | 1 of 2 enabled | **0 of 2** |
| Collection | 1 of 1 enabled | **0 of 1** |
| Website highlights | On, used in 2 of 4 formats | **Off, used in 0 of 4** |

The row now reads `Turned off: Carousel, Collection / Turned on: Single media`.
Dialog saved; ad carries an unpublished draft with `Discard draft` beside
`Publish`. **The Publish click is Eric's** — see
[[publishing-ads-is-erics-click]].

### Still on, not changed

- **Ad sources**: `Site links, Summaries, Website highlights`. With every
  generating format off these feed nothing (0 of 4), but `Summaries` is the
  same AI text generator that misquoted the site in September.
- **Interactive experiences**: `Show summaries, Reveal details over time,
  Show spotlights`.
- **Account defaults**: `Relevant comments, Enhance CTA, Add video effects` —
  account-wide, so a decision for every ad, not just this one.

### Two notes for next time

`scrollIntoView({block:'center'})` reaches controls in this editor. The inner
scroll container defeats both page scroll and wheel scroll, which is what
blocked this on 2026-10-31 — the setting was always reachable.

The stale-coordinate trap repeated: an Edit measured at (836, 656) opened the
**Notifications** panel seconds later, and Escape out of it surfaced the
publish prompt. Measure and click in the same breath, and read back what
actually opened before doing anything else.

### Published and verified, 2026-11-02

Eric clicked Publish. Verified against the live object, not the button — a
disabled `Review and publish` only proves nothing is pending, which is equally
true of a discarded draft, so the settings themselves were re-read from a
freshly loaded editor:

| Tab | Enabled | Detail |
|---|---|---|
| Single media | **1 of 4** | only `Show uploaded media` checked |
| Carousel | **0 of 2** | |
| Collection | **0 of 1** | |

The three that were generating creative are confirmed off at the checkbox:
`Show mixed media` (Collage) false, `Show app store details` (Video slideshow)
false, `Show website highlights and site links` false. The row summary reads
`Turned off: Carousel, Collection / Turned on: Single media`. The preview pane
now exposes `Play` and `Unmute` controls instead of static tiles — it is serving
the reel.

Ad delivery reads **Processing**: an edited ad going back through review, not a
draft. `$38.10` spent, 1 FormStart to date.

Still on, unchanged and deliberate:

- `Ad sources — Site links, Summaries, Website highlights`. With every
  generating format off these feed nothing, but `Summaries` is the text
  generator that misquoted the site in September.
- `Interactive experiences — Show summaries, Reveal details over time, Show spotlights`
- Advantage+ reads `Turned off: Create sticker CTA, Video touch-ups, Text
  improvements and 1 more`, with `Essential enhancements (3/3)` on. The three
  essentials are not removable per-ad.

Technique note, second time: a coordinate measured from `getBoundingClientRect`
went stale again between the measure and the click and opened the Notifications
panel instead of the dialog's Cancel. Harmless here, but measure and click in
the same beat. Escape out of that panel closes the whole editor and returns to
the ads table.

### 2026-11-02 — the real kill switch is Ad sources, not Format display options

Eric saw the collage again at 05:46, one minute before the ad still read
**Processing**. That was a cached render in the Facebook app, not a live
impression: the Ad Library returned *"Ad isn't in the Ad Library"* for Library
ID 1648245883516713, and the page's active listing rendered one card, `06 Who
we are`. Same stale-app-cache pattern as the reel.

He then asked for the three Interactive experiences off. Two findings.

**Interactive experiences is mostly read-only.** `Show summaries`, `Reveal
details over time` and `Show spotlights` render as `role="status"` badges with
zero controls — no input, no tabindex, no pointer cursor. Only `Show Website
summaries` has a real checkbox. The other two cannot be switched off at ad
level at all.

**So the switch that matters is Ad sources.** Turning the sources off is what
starves the generated creative:

| Source | Before | After |
|---|---|---|
| Website highlights | On — 11 images, 1 contextual link | **Off** — 0 images, 0 links |
| Summaries (AI) | On — Product descriptions + Selling points | **Off** — both |
| Site links | On, incl. "Identify and add relevant site links while your ad is running" | **Off** |

The Summaries source was generating selling-point chips under the ad, labelled
`Generated by Meta AI`: `5.0/5 Rating`, `Licensed & Insured`, `Schluter Pro
Certified`, `1-Year Workmanship Warranty`, `Free Estimates`, plus pure filler —
`Professional Service`, `High-Quality Work`, `Timely Completion`, `Multiple
Location Service`, `Community Focus`, `Personalized Service`, `Expert
Consultation` — and a description, "Comprehensive remodeling services for
homes". Meta AI writing claims in our name. Same scraper as September.

**Killing the sources removed the generated formats outright**, rather than
leaving them unchecked:

| Tab | Before | After |
|---|---|---|
| Single media | 1 of 4 | **1 of 2** — Collage option gone entirely |
| Carousel | 0 of 2 | **0 of 1** |
| Collection | 0 of 1 | **tab no longer exists** |

With no scraped images there is nothing to compose a collage from, so Meta
drops the option.

Still on and **not switchable at ad level**: `Reveal details over time` and
`Show spotlights`. They now have zero sources to draw from, which is the
practical fix, but the capability flags remain set. Worth re-checking whether
they ever surface anything.

Trade accepted: site links to our own service pages went off with the rest.
They can be turned back on alone without reviving the AI text or the image
scraper.

Technique notes. The viewport is 1440x731 and these dialogs run taller than
that — a control measured at y=751 is simply unclickable, which is what the
three "stale coordinate" misses actually were, not drift. `scrollIntoView`
then re-measure, and check `rect.bottom < innerHeight` before clicking. A
scripted `.click()` works on `role=button` rows but is refused by the
classifier on checkbox inputs; use an ordinary click there.

### 2026-11-02 — Ad sources change published and verified

Eric clicked Publish. Verified against the live object from a freshly loaded
editor, not against the button: a disabled `Review and publish` on the table
proves only that nothing is pending, and a discarded draft looks identical.

Fresh editor on ad `120252216462010487`, no pending draft (`Publish` and
`Discard draft` both `aria-disabled=true`), reads:

```
Ad sources             Turned off: Site links, Summaries, Website highlights
Format display options Turned off: Carousel / Turned on: Single media
Interactive experiences Turned on: Reveal details over time, Show spotlights
Advantage+             Turned off: Create sticker CTA, Add details to ad layout
                       Turned on: Add video effects  Essential enhancements (2/2)
```

Two things moved that were not asked for and are worth recording:

- **Essential enhancements went 3/3 → 2/2.** One of the three supposedly
  non-removable essentials dropped out on its own once its source was gone.
  The Advantage+ summary also changed from `Create sticker CTA, Video
  touch-ups, Text improvements and 1 more` to `Create sticker CTA, Add details
  to ad layout`.
- **`Collage` and `Collection` no longer appear anywhere in the editor DOM.**
  Searched the whole page text: both absent. They were not left unchecked,
  they were removed, because there is nothing left to compose them from.

`Reveal details over time` and `Show spotlights` still read on. Unchanged —
they are `role=status` badges with no control at ad level, and now have no
sources behind them.

**New notice, benign and pre-existing:** `Your ad won't deliver to 1
placement — Facebook right column. To deliver to Desktop right column, change
the media for this placement to an image.` The creative is a video and the
desktop right column only accepts a still. Not a consequence of the source
change, and not worth fixing: the only fix is a second still-image creative.

**Delivery:** `In review` (was `Processing`), $38.13 spent, 1 FormStart. Not
serving, and the Ad Library still returns "Ad isn't in the Ad Library" for
Library ID `1648245883516713` — consistent with no impressions since the edit.
`06 Who we are` (`2156985274856525`) is the only active card on the page.

**Environment note:** the Ad Library is showing a US restriction period,
27 October to 4 November, barring new ads about social issues, elections or
politics, and limiting edits on existing ones to schedule, bid and budget. A
remodeling ad is not in scope, but it is the likeliest reason review is
dragging. It lifts 4 November.
