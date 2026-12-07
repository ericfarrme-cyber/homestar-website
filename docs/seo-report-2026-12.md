# SEO and AI search report — December 2026

Run 2026-12-07. Sources: a full crawl of the live sitemap; Search Console read in Eric's Chrome
(performance to 12-05, indexing to 12-03, detail in `gsc-exports/2026-12/summary.md`); Bing web
and Maps; the Houzz profile; and AI Run #8 — 12 logged-out ChatGPT runs on the pinned phrasings
(`ai-share-of-voice-log.md`). Last report: 2026-10-03. Last baseline: 2026-11-14.

## Scorecard against past results

| | Oct report (to 09-29) | Nov 14 baseline | **Now (to 12-05)** | read |
|---|---|---|---|---|
| Clicks, 90 days | 498 | 537 | **559** | 🟢 up 12% on October |
| Impressions, 90 days | 90.4K | — | 79.8K | 🟡 down; the deck/flooring/painting and neighbourhood pages were removed |
| CTR | 0.6% | — | **0.7%** (0.9% last 28d) | 🟢 |
| Avg position, 90 days | 15.0 | — | **13.5** | 🟢 |
| Clicks, last 28d vs prior 28d | — | — | **197 vs 147 (+34%)** | 🟢 |
| Avg position, last 28d vs prior | — | — | **15.8 vs 13.3** | 🔴 money pages slipping, see below |
| Indexed / not indexed | 185 / 109 | 141 / 93 | **128 / 101** | 🔴 but not yet a verdict |
| Crawled – currently not indexed | 68 | 32 | **38** | 🟡 every one crawled before the 11-14 fix |
| Sitemap URLs | 242 → 224 | — | **140** | consolidation complete |
| Strike zone (pos 8-25, ≥40 impr) | 168 q / 16.6K impr / ~0 clicks | — | **143 q / 15.4K impr / 4 clicks** | 🟡 |
| Core Web Vitals | No data | No data | **No data** | traffic is the constraint |
| ChatGPT presence | 11/12 | — | **12/12** | 🟢 ties 14 Aug, the only other 12/12 |
| ChatGPT shortlisted | 5/12 | — | **6/12** | 🟢 |
| ChatGPT bathroom positions | 5, 1, 2 | — | **1, 1, 1** | 🟢 first time #1 on the hard category-listing wording |
| Bing business entity | none | — | **exists, "Bathroom remodeling"** | 🟢 but placed in Carmel |
| Houzz reviews | 5 | — | **5** | 🔴 unchanged since September |

## 1. The site itself — clean

All 140 sitemap URLs return 200, none redirect, each has exactly one meta description (value
checked — no `$1` corruption), one H1, a self-referencing canonical (the homepage has none, by
design), no noindex, no duplicate titles or descriptions, and none under 300 words (median 1,326).
robots.txt explicitly allows every AI crawler; llms.txt is live and leads with the bathroom specialism.

Two small defects found:
- **Review count is stale.** Schema and copy say 85 Google reviews in ~10 places (`src/App.jsx`,
  `public/llms.txt`, the Houzz bio); ChatGPT's place card reads **90**.
- **`public/terms-and-conditions.html` still lists "flooring, painting, and deck construction."**
  ChatGPT is reading that page (it quotes our warranty from it). Same breadth sentence the
  October demotion removed everywhere else.
- Minor: apex → www is a **307** (temporary), not 308. Google copes, but it is the one non-permanent hop.

## 2. Google — the blog is carrying the site

**Clicks are up, and the Schluter cluster is why.** Top pages by clicks, last 28 days:
homepage 94 (78), `schluter-vs-cement-board` 46 (35), `kerdi-board-vs-kerdi-membrane` **17 (0 — new
on 11-14, 1,059 impressions in its first month)**. The 11-14 decision — stop expanding city pages,
build technical posts with first-party evidence — is the thing that is working.

Schluter cluster vs the 11-14 baseline (90 days): `kerdi board vs membrane` 0/131 → **3/163**,
`cement board vs kerdi board` 1/199 → 3/188, `kerdi board vs kerdi membrane` 1/70 → 2/81. Whole
cluster: 61 queries, 38 clicks, 2,941 impressions.

**But the service pages slipped.** Of the pages with ≥100 impressions in both 28-day windows that
moved 3+ positions, **15 got worse and 3 better**:

| page | prior 28d | last 28d |
|---|---|---|
| `/kitchen-remodeling-fishers-in` | 12.0 | **21.8** |
| `/guide/bathroom-remodeling-hamilton-county` | 11.4 | **18.0** |
| `/` (homepage) | 9.8 | **13.2** |
| `/home-remodeling-fishers-in` | 18.9 | 24.6 |
| `/basement-finishing` | 33.7 | 40.5 |
| `/blog/signs-bathroom-needs-remodel` | 28.7 | **15.1** (better) |

One window is not a trend, and average position is sensitive to which queries a page picks up.
Judge it on the 12-12 re-read; if it persists, the November canonical change is the first thing
to rule out.

**Bathroom head terms moved the right way** since October: `bathroom remodeler` 455 @17.6 →
**688 @15.3**; `bathroom remodel` 297 @9.6 → **620 @10.0**. Still almost no clicks at that depth.

**The cost queries** (`average / small / full bathroom remodel cost hamilton`) now sit at
position ~6.5–6.9 with 7,964 impressions and still zero clicks — consistent with the other-Hamiltons
diagnosis. Not chased, correctly.

## 3. Indexing — falling, but the test has not run yet

128 indexed, 101 not. The headline looks bad against 141/93, but **every one of the 38
"crawled – currently not indexed" URLs was last crawled on or before 2026-10-18** — before the
11-14 canonical fix. About 20 of them are neighbourhood URLs that now redirect. Google has simply
not re-judged the site since it changed. The 11-14 note's null-result rule (if this has not moved
by December, the cause was thin content) **cannot be applied yet**; keep the 12-12 date.

**Found and acted on:** `/bathroom-remodeling-fishers-in` — the home-town bathroom page — is not
indexed. Its only crawl (2026-07-06) recorded **user-declared canonical = the homepage**, the exact
bug fixed 11-14. The page has changed since Google judged it, so **indexing was requested** and
accepted.

**Deliberately not requested:** `/basement-finishing-fishers-in` was crawled 07-09 with its *own*
canonical and still refused — a quality judgement on an unchanged page, like Westfield in November.

The two Carmel Dovetail project pages (added 12-01) were already indexed; both were also sent to
IndexNow (200).

## 4. AI search — the strongest run since the phrasings were pinned

| Query | Run #7 (Oct) | **Run #8 (Dec)** | shortlisted |
|---|---|---|---|
| Bathroom, Fishers | 5, 1, 2 | **1, 1, 1** | 2/3 → **3/3** |
| Kitchen, Fishers | 4, 2, 5 | 4, 4, 4 | 0/3 → 0/3 |
| Basement, Fishers | 2, 1, 2 | 1, 1, 2 | 2/3 → 2/3 |
| Whole-home, Hamilton Co. | 3, 4, absent | 3, 4, 2 | 1/3 → 1/3 |

- **Bathroom is solved on every wording.** October's diagnosis was that the category-listing
  phrasing punished HomeStar for being described by breadth ("…flooring, tile, painting"). That
  description is gone, and HomeStar is #1 on the hard phrasing too — *"My pick for full renovations."*
- **The place card is fixed and correctly labelled.** It rendered in all 12 answers as
  **"Bathroom remodeler"**, 5.0, with a real HomeStar photo and no street address. None of the
  November problems (Texas HVAC truck, star mascot, "General Contractor") reproduced. This follows
  the Bing Places publication — Run #7 was explicitly the pre-Bing baseline.
- **Kitchen is the one category that does not convert.** Consistently #4 behind MJ Woodstone (the
  "first call"), Nicholas and Chateau — design-led firms. The negative framing is gone; the
  position is not.
- **Whole-home:** design-build is now how ChatGPT describes HomeStar every time. Bender Homes
  (Best of Houzz 2020–24) now leads the category, and one answer said **"5 Houzz reviews"** out loud.

## 5. Bing — the entity exists, two problems remain

A brand search now renders a HomeStar business card: *"Bathroom remodeling in Carmel, IN"*, phone,
hours, website. In October it rendered nothing. But:
- It is placed in **Carmel**, not Fishers.
- It shows **no rating**.
- HomeStar is **not in the top 10** of Bing Maps for `bathroom remodeling Fishers IN`
  (MJ Woodstone, Indy Renovation and ACo hold the local pack).

## Ranked actions

1. **Bing Places: set the service-area centre to Fishers and connect reviews.** The card is
   doing real work in ChatGPT now; a Carmel pin and no stars are what keep it out of the Fishers
   local pack. Needs Eric's Microsoft sign-in.
2. **Houzz: 5 reviews, unchanged for three months, and now quoted in an answer.** Still the
   standing item. Also worth moving the Houzz category off "General Contractor".
3. **Kitchen.** The only category at 0/3. Every firm above is design-led and Houzz-backed. The
   lever is kitchen project proof and kitchen reviews, not more copy.
4. **Two small site fixes:** review count 85 → current, and drop flooring/painting/decks from the
   terms page.
5. **Re-read on 12-12** (indexing, the slipping service pages, Core Web Vitals) and the ChatGPT
   Business Hub insights on ~12-11, both against the 11-13/14 baselines.
