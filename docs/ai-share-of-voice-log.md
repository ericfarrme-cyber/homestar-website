# AI SHARE-OF-VOICE LOG — HomeStar Services & Contracting
### Protocol: 3 logged-out ChatGPT runs per query. Log appearances/3, average position, competitors named, verbatim quotes of our content. A single missed run = noise; a single great run = also noise. Place in docs/.

## Scoring
- **Share of voice** = appearances / 3 runs
- **Avg position** = mean rank across runs where we appear
- **Moat evidence** = any sentence where ChatGPT quotes or paraphrases OUR site/review content

## How to run it (solved 2026-08-05 — automation works)
Logged-out ChatGPT accepts a prefilled query by URL: `https://chatgpt.com/?q=<url-encoded question>`
— it auto-submits, so no login and no typing. Use the `playwright-incognito` MCP server so the
persistent Google profile can't contaminate a "logged-out" run. Vary phrasing slightly across the 3
runs of a query; that's the point, it tests robustness rather than one exact string.
**This is no longer a human-only task.**

## ⚠️ Pin the phrasings (added 2026-10-03)

Sweeps have been using *ad hoc* phrasings, which makes them incomparable across months. A
same-phrasing repeat test on 2026-10-03 produced positions **5, 7, 6** for one wording and
**1** and **2** for two others — on the same day, same category. Most of what looked like a
month-over-month "drop" was wording, not movement.

From Run #8 onward use **exactly these three per category**, and record which run is which:

| # | shape | bathroom example |
|---|---|---|
| 1 | category listing | `Who are the best bathroom remodeling contractors in <city>, Indiana?` |
| 2 | superlative, singular | `Best bathroom remodeling company in <city> Indiana?` |
| 3 | homeowner intent | `I need a bathroom remodeled in <city> Indiana - which contractors should I get quotes from?` |

Phrasing 1 is the hard one and the one that matters: it returns a category list, and category lists
are assembled from firms whose *identity* is that category. Phrasings 2 and 3 are far kinder to a
full-service contractor. Reporting an average across all three hides that, so record all three
positions, never just the mean.

---

# ✅ 2026-12-07 — RUN #8 FULL PROTOCOL (12 logged-out runs, playwright-incognito, pinned phrasings)

First sweep on the pinned wordings, so the first one directly comparable phrasing-for-phrasing.
All 12 ran logged out; W3 hung once and was re-issued on a fresh page. No CAPTCHA, no block.
This is also the **first sweep since Bing Places published** — and it shows.

| Query | Run #7 (10-03) | **Run #8 positions (P1, P2, P3)** | present | **shortlisted** |
|---|---|---|---|---|
| Bathroom, Fishers | 5, 1, 2 · 2/3 | **1, 1, 1** | 3/3 | **3/3** |
| Kitchen, Fishers | 4, 2, 5 · 0/3 | 4, 4, 4 | 3/3 | 0/3 |
| Basement, Fishers | 2, 1, 2 · 2/3 | 1, 1, 2 | 3/3 | 2/3 (M3 borderline, counted no) |
| Whole-home, Hamilton Co. | 3, 4, absent · 1/3 | 3, 4, 2 | 3/3 | 1/3 |
| **Total** | 11/12 · 5/12 | | **12/12** | **6/12** |

**Format change:** most answers no longer end with a "my shortlist" paragraph — they end with a
budget/scope questionnaire. "Shortlisted" now means named in the opener's set, tagged "My first
call"/"My pick", or in a closing interview list.

## 🟢 Bathroom: the phrasing-1 penalty is gone
Run #7 put HomeStar 5th on the category-listing wording and blamed the breadth sentence
(*"bathrooms as well as kitchens, flooring, tile, painting"*). That sentence is gone from all three
answers, and HomeStar is **#1 on all three wordings**, tagged *"My pick for full renovations"* (B1)
and *"My first call for a full remodel"* (B3), above Indy Renovation (42 reviews), MJ Woodstone (24)
and Baths By Bee (103). Described as *"particularly worth considering for a higher-end primary
bathroom"*. The 2026-10-03 demotion of flooring/painting/decks is the change that lines up with this.

## 🟢 The place card is now ours, and it says "Bathroom remodeler"
A HomeStar card rendered in **12 of 12** answers, 5.0, labelled **"Bathroom remodeler"** in 11
(W3 showed no label). Opened in B1: a real HomeStar bathroom photo, address shown only as
"Fishers, Indiana, USA". **None of the 2026-11-15 problems reproduced** — no Texas HVAC truck, no
star mascot, no "General Contractor", no street address. Bing Places is the likely cause: Run #7
was the pre-Bing baseline, and Bing now renders a HomeStar entity (see the Dec SEO report).

The trade-off: the same "Bathroom remodeler" label sits on the kitchen, basement and whole-home cards.

## 🔴 Kitchen: still 0/3, now a stable #4
MJ Woodstone is "My first call" in K2 and K3; Nicholas ("for upscale projects", Houzz 4.9/15) and
Chateau (4.9/321) also sit above. The Run #7 put-down (*"without necessarily going with the most
design-oriented firm"*) is gone; HomeStar is now *"family-owned design-build"* with our own kitchen
pricing quoted back (*"project minimums around $40,000, many full remodels $50,000–$100,000"*).
Better described, same position. K2 still lists "flooring" among HomeStar's kitchen services.

## 🟡 Whole-home: present 3/3, shortlisted once
Design-build is now the description in every run. Bender Homes (Best of Houzz 2020–24) replaced
Nicholas as category leader. W2 put HomeStar in "one more company I'd interview" and left it out
of the final three; W3 named it second in *"I'd start by interviewing: Bender Homes, HomeStar…"*.
W3 also said **"5 Houzz reviews"** out loud — the Houzz gap is now visible in the answer itself.
"100+ projects" was not quoted in any run.

## Citations
HomeStar never got a citation link of its own — facts come from the place listing (5.0, **90**
Google reviews) and "company profile"/website. Competitors were cited via HomeAdvisor,
ContractorsRanked, Houzz and Angi. The one-year warranty is being read from
`public/terms-and-conditions.html`, which still lists "flooring, painting, and deck construction".

## Houzz
Nicholas cited at 15 (Run #7 said 89 — a different profile or a recount), Bender with Best of Houzz
awards, Everything Home 4.9/321 (card rendered as Chateau). HomeStar: **5, unchanged since September.**

---

# 🔍 2026-10-03 — SAME-PHRASING CONTROL TEST (bathroom, 3 runs, one wording)

Eric asked why bathroom appeared to drop from 1.0 in September to 2.67 in Run #7. Ran the Run #7
phrasing-1 wording three times to separate a real position change from a phrasing effect.

`Who are the best bathroom remodeling contractors in Fishers, Indiana?` — **positions 5, 7, 6.**

Stable, not noise. The same day, `Best bathroom remodeling company in Fishers Indiana?` returned
**1** and `I need a bathroom remodeled… which contractors should I get quotes from?` returned **2**.

**The position is a property of the question, not of the month.** September's bathroom runs produced
"My top pick" / "Best overall" / "Best overall starting point" framings, which are phrasing-2 and -3
shapes. There is no evidence of an actual decline; there is strong evidence the two sweeps asked
different questions.

## What phrasing 1 actually rewards

Every firm ranked above HomeStar on that wording is described by a single category:

> MJ Woodstone — *"focuses specifically on kitchen and bathroom remodeling"*
> Indy Renovation — *"Specializes in bathroom renovations"*
> Superior Bath System — *"a bathroom-focused company"*
> Church Bath and Tile — bathrooms and tile only

HomeStar is described by breadth every time:

> *"Full-service remodeling company offering bathrooms as well as kitchens, flooring, tile,
> painting, and larger renovations."*

Note what is in that sentence: **flooring and painting** — the two peripheral services being trimmed
from the Google Business Profile and consolidated on the site the same day. The breadth listing is
not neutral; it is actively costing position in category questions.

Run 3 is the clincher on review volume: **Nicholas Design Build was placed above HomeStar while
showing "5.0/5 from 2 Google reviews"**, against HomeStar's 85. Category membership beats review
count, unambiguously.

This restates the 2026-09-07 whole-home finding — *"on whole-home, the filter is category
membership"* — and shows it now applies to bathroom too, because the bathroom field has hardened:
Nicholas 89 on Houzz (was 15), Church Bath and Tile 43, Indy Renovation 31.

---

# ✅ 2026-10-03 — RUN #7 FULL PROTOCOL (12 logged-out runs, in-app browser)

The proper sweep. Three phrasings per query, logged out, in-app browser (both playwright servers
failed to connect again). Run #6 earlier the same day was a single pass and should be read only as
the first column below. One query hung on "Searching the web" and was re-issued after reloading
thehomestarservice.com — the documented fix, still works.

**Bing Places was claimed hours before this sweep but is still "Pending publish", so none of this
reflects it.** This is the pre-Bing baseline.

| Query | 2026-09-19 | **2026-10-03 positions** | present | avg | **in the final shortlist** |
|---|---|---|---|---|---|
| Bathroom, Fishers | 3/3 @ 1.0 | 5, 1, 2 | **3/3** | 2.67 | **2/3** |
| Kitchen, Fishers | 1/3 @ 2.0 | 4, 2, 5 | **3/3** | 3.67 | **0/3** |
| Basement, Fishers | 2/3 @ 1.0 | 2, 1, 2 | **3/3** | 1.67 | **2/3** |
| Whole-home, Hamilton Co. | 2/3 @ ~1.5 | 3, 4, absent | **2/3** | 3.50 | **1/3** |

**Presence is up: 11 of 12 runs, against 8 of 12 in September.** Average positions are flat to
slightly worse. The metric that matters is the last column.

## The shortlist gate, now measured properly

Every answer ends with a "if it were my project / my shortlist" paragraph naming three or four
firms to actually call. That is the recommendation; the list above it is a longlist.
**HomeStar makes it in 5 of 12 runs.**

Run #6 overstated this — it read as 1-of-4 off single runs. The real figure is better and the
variance is enormous: bathroom alone went position 5-and-excluded, 1-and-shortlisted,
2-and-shortlisted across three phrasings of the same question within hours. Single runs are noise.
The protocol exists for exactly this reason and should not be skipped again.

## 🔴 Kitchen is the one category that never converts — 0 of 3

Present in all three runs and shortlisted in none. The reason is stated outright in run 3:

> *"HomeStar Services and Contracting — worth getting a competitive bid … I'd choose them if: you
> want a local contractor who can coordinate the various trades **without necessarily going with
> the most design-oriented firm**."*

Every firm placed above HomeStar in kitchen is framed as design-led — Everything Home
(design-heavy), Chateau (cabinetry), MJ Woodstone (craftsmanship), The HomeWright (design-build).
HomeStar is positioned as the competent non-design option. That is a positioning problem, not a
review-count problem.

## 🔴 Whole-home run 3: absent entirely, and the reason is instructive

Six firms named, HomeStar not among them. The winner's citation:

> *"Nicholas Design Build … says it has completed **100+ remodeling projects in Fishers**,
> including an **$887,500 whole-home remodel with an addition**."*

Nicholas is making the *same* claim HomeStar makes — 100+ projects — but bound to a town, a scope
and a number. HomeStar's version is unqualified, so it reads as boilerplate next to a specific
one. And run 2 said the quiet part plainly:

> *"Nicholas is particularly notable because it **explicitly specializes in whole-home projects
> rather than simply offering whole-home remodeling among many services**."*

**Specialisation beats breadth.** That single sentence explains kitchen 0/3, the bathroom variance
and the whole-home absence at once.

**The fix is additive, not a rewrite.** Eric's instruction of 2026-10-03 stands: the "100+
completed projects", licensed plumbers and in-house electricians copy is not to be altered. Nothing
above requires altering it — it requires putting specifics *beside* it.

## 🟢 The design-build page is being read

HomeStar is now described as a *"full-service design-build contractor"* in whole-home run 2.
Before `/design-build-fishers-in` shipped, the whole-home pillar was being read as a general
contractor. The page is landing.

## 🟢 Basement is the strongest category on record

3/3, average 1.67, and run 2 opened with HomeStar as the single answer:

> *"If you want one company to call first for a basement finish in Fishers, I'd put HomeStar
> Services and Contracting on your shortlist."*

Cited from Yellow Pages, of all places — worth noting that the citation sources are widening
beyond Google and the site itself.

## Houzz, unchanged across five sweeps
Competing Houzz review counts this run: Everything Home 122, Nicholas 89 (up from 15 — recount or
a different profile), The HomeWright 77, Chateau 62, Worthington 49, ACo 17. HomeStar: 5.

---

# ⚠️ 2026-10-03 — RUN #6 SINGLE-PASS SWEEP (4 logged-out runs, in-app browser)

**This is not a protocol entry.** One run per query, not three. The protocol exists because a
single run is noise — position moves between runs of the identical query. Treat the positions
below as a signal to re-test, not as a measurement comparable to Runs #1–#5. `playwright` and
`playwright-incognito` both failed to connect this session; the in-app browser pane carries no
ChatGPT session, so the runs are logged-out by the same test Run #5 used.

| Query | 2026-08-26 | 2026-09-19 (3 runs) | **2026-10-03 (1 run)** | In the final shortlist? |
|---|---|---|---|---|
| Bathroom, Fishers | 3/3 @ ~1.7 | 3/3 @ 1.0 | **present @ 5** | only under "bathroom + other renovations" |
| Kitchen, Fishers | 3/3 (last, 3, 4) | 1/3 @ 2.0 | **present @ 4** | only under "smaller or more straightforward" |
| Basement, Fishers | 2/3 @ ~1.0 | 2/3 @ 1.0 | **present @ 2** | **no — absent from the 3-bid list** |
| Whole-home, Hamilton Co. | 1/3 @ 3 | 2/3 @ ~1.5 | **present @ 3** | **yes — named in the $250k+ interview list** |

## 🔴 The new finding: presence is no longer the problem — the shortlist gate is

HomeStar appeared in all four answers. In three of them it was then **left out of the paragraph
that tells the reader who to actually call.** ChatGPT now ends these answers with a "how I'd narrow
it down" section, and that section is the real recommendation; everything above it is a longlist.

- Bathroom: the narrowing table routes full custom master baths to Nicholas, MJ Woodstone and
  Booher. HomeStar appears on one row only — "bathroom + other home renovations".
- Kitchen: *"For a smaller or more straightforward renovation, Home Redemption or HomeStar may be
  worth comparing."* The gut-remodel row goes to Nicholas, MJ Woodstone and Everything Home.
- Basement: HomeStar is listed second, then omitted entirely from "I'd get 3 bids" — which names
  Preferred Custom Remodeling, Home Redemption and Building Concepts.
- Whole-home: the exception. Named in the $250k+ interview shortlist.

**That routing is backwards from the business.** HomeStar walks every estimate and the recent work
is a 1,754 sq ft basement, a 4,000 sq ft whole home and full guts — yet three of four categories
file it under *small or adjacent* work.

## 🔴 Review volume is not the lever

HomeStar carries **5.0 from 85** Google reviews. Placed above it in bathroom: MJ Woodstone (21
reviews) and Indy Renovation (31). In kitchen: Nicholas Design Build (15 on Houzz). More Google
reviews will not move this. What separates them is a **category label and a specialisation
sentence**, not review count.

## 🔴 The category label, visible in the business cards

Every answer renders a business card above the text, and the card carries a category:
MJ Woodstone *"Bathroom remodeler"*, Nicholas Design Build *"Remodeler"*, Home Redemption
*"Contractor"*. The 2026-09-07 addendum flagged that **HomeStar's GBP category set was never
verified** and that a profile categorised only as a general contractor will not surface in
bathroom-remodeler cards. That check is still outstanding and is now the single most actionable
item in this log.

## 🟢 The design-build page shipped, and whole-home is the one category that improved

`/design-build-fishers-in` is live (1,018 words, Service + FAQPage + HomeAndConstructionBusiness
schema) — it did not exist when the 2026-09-07 addendum said "design-build is unclaimed". Whole-home
is also the only category where HomeStar made the real shortlist this run. One run cannot establish
cause, but it is the predicted direction and worth a protocol re-test.

## 🟢 Still cited from our own site — still the retired claim

Whole-home cited HomeStar from its own site: *"in-house licensed plumbing and electrical
capabilities and one point of contact. Their site reports 100+ completed projects and a 1-year
workmanship warranty."* Same payroll/in-house claim Eric retired from the ads, still the sentence
that earns the citation. The Run #5 warning stands: whoever removes it must decide what replaces
it.

## Houzz, unchanged across four sweeps
Kitchen placed Nicholas (15 reviews), ACo (17) and Everything Home (122) above HomeStar, **all
cited via Houzz**. HomeStar is still never cited from Houzz because there is still nothing there to
cite — 5 reviews against a realistic target of ~15.

---

# 2026-09-19 — RUN #5 FULL SWEEP (12 logged-out runs, in-app browser)

`playwright-incognito` timed out on every navigation this run. The in-app browser pane has no
ChatGPT session, so it is logged-out by the same test, and it worked; the protocol is unchanged.
Re-loading thehomestarservice.com between queries clears a hang that ChatGPT's page hits after
several prefilled queries in a row.

| Query | 2026-08-05 | 2026-08-26 | **2026-09-19** | Positions this run | Verdict |
|---|---|---|---|---|---|
| Bathroom, Fishers | 3/3 @ ~2.3 | 3/3 @ ~1.7 | **3/3 @ 1.0** | **1, 1, 1** | **best recorded** |
| Basement, Fishers | 3/3 @ ~5.7 | 2/3 @ ~1.0 | **2/3 @ 1.0** | 1, absent, 1 | holding |
| Kitchen, Fishers | 0/3 | 3/3 (last, 3, 4) | **1/3 @ 2.0** | 2, absent, absent | **regressed** |
| Whole-home, Hamilton Co. | 0/3 (absent) | 1/3 @ 3 | **2/3 @ ~1.5** | 2, 1, absent | **improved** |

## Bathroom is now the anchor category — first in all three runs
Named first in every phrasing, always justified by the Google listing: *"5.0/5 from 85 reviews"*.
Competitors named above HomeStar in bathroom this run: none.

## 🔴 Kitchen went backwards: 3/3 in August to 1/3 now
Present once (position 2, behind MJ Woodstone). Absent from the other two. Every firm placed above
HomeStar in the two absent runs was justified from **Houzz**: MJ Woodstone, Nicholas Design Build
(15 reviews), ACo (17), The HomeWright (77), Everything Home (71-122 across profiles). Chateau
(321 reviews) and MJ Brown (55) came from general listings. Nothing about the kitchen pages
changed since August, which points at competitors' review volume rather than at our content.

## 🟢 The whole-home pillar is being read back verbatim — and it is quoting the retired claim
Whole-home run 2 placed HomeStar first and cited our own site by name:
*"Its site says it uses its own licensed plumbers and electricians and reports 100+ completed
projects."* Source chip: HomeStar Services & Contracting.

That is the **payroll/in-house claim Eric retired from the ads**, still live on the site, now being
repeated to prospects by ChatGPT as the reason to call us. It is simultaneously the single
best-performing piece of content we have in AI answers and a claim we stopped making in paid copy.
The same claim appears in Meta's auto-generated business summary behind the "06 Who we are" ad
(noted in AD-COPY-FIXES.md the same day). Eric parked the rewrite: "It's fine for now."
**Whoever picks that up must decide what replaces it, because removing it silently costs the one
citation that moved whole-home from absent to first.**

## Houzz remains the ranking mechanism, unchanged across three sweeps
Firms cited via Houzz outranked HomeStar in kitchen (all runs) and whole-home run 3. HomeStar is
still cited from its Google listing, HomeAdvisor and its own site — never from Houzz, because there
is nothing there to cite. Review counts on the competing Houzz profiles this run: Everything Home
122, ACo 17, Nicholas 15, The HomeWright 77, Worthington 49.

## Google Search side, same day
Search Console, 28 days to 18 Sep: **152 clicks, 33.1K impressions, CTR 0.5%, average position
13.3**. Indexing: **212 indexed, 83 not indexed** — 41 "Crawled - currently not indexed" (validation
**Failed**), 31 "Alternate page with proper canonical", 9 redirects, 1 noindex. The new case study
`/projects/westfield-basement-wet-bar` was "Discovered - currently not indexed"; indexing requested
and confirmed added to the priority crawl queue. Technical checks all pass: key pages 200, canonicals
correct, 242 URLs in the sitemap, robots.txt explicitly allows GPTBot and the other AI crawlers.

---

# ✅ 2026-08-26 (later) — FULL CATEGORY SWEEP: basement, bathroom, whole-home (9 more logged-out runs)

Eric named basement, bathroom and whole-home as the three categories of concern. Ran the 3-run
protocol on each. Combined with the kitchen re-test earlier the same day, this is **12 logged-out
incognito runs**, directly comparable to the 12-run baseline of 2026-08-05.

| Query | 2026-08-05 | 2026-08-26 | Positions this run | Verdict |
|---|---|---|---|---|
| Bathroom, Fishers | 3/3 @ ~2.3 | **3/3 @ ~1.7** | **1, 3, 1** | improved |
| Basement, Fishers | 3/3 @ ~5.7 | **2/3 @ ~1.0** | **1, 1, absent** | **much improved** |
| Kitchen, Fishers | **0/3** | **3/3** | last, 3, 4 | **absent → present** |
| Whole-home, Hamilton Co. | **0/3 (absent)** | **1/3** | 3 | first appearance |

**Every category improved versus the August baseline.** Basement went from honourable-mention to
"my first call" twice. Kitchen and whole-home went from total absence to appearing.

## 🟢 THE WEBSITE IS NOW BEING CITED — this was zero in 12 runs on 2026-08-05

The August baseline recorded that HomeStar's own website was **never cited once in 12 runs**. That
has changed. This run ChatGPT quoted HomeStar's own site by name:
- Basement run 1: *"Their site specifically features a Fishers homeowner who used them for a full
  basement finish with a theater, bar and half bath."*
- Whole-home run 2: *"they employ their own licensed plumbers and electricians rather than simply
  handing everything to separate trades"* — source chip `HomeStar Services & Contracting`.

That second one is the whole-home pillar's core positioning, built in run #2, read back verbatim.
**The content strategy is working.** Keep it.

## 🔴 CONFIRMED ACROSS CATEGORIES: Houzz is the ranking mechanism

The kitchen finding replicates on bathroom. In **every** run where a firm placed above HomeStar in
bathroom or kitchen, that firm was justified with a **Houzz** citation, and HomeStar was justified
from its Google listing:

| Run | Firms placed above HomeStar | Cited via |
|---|---|---|
| Bathroom #2 (pos 3) | Nicholas Design Build (15 Houzz), Everything Home (122 Houzz) | **Houzz** |
| Bathroom #3 (pos 1) | — | HomeStar led |
| Kitchen, all 3 | Everything Home (122), ACo (17), Nicholas (15) | **Houzz** |
| Whole-home #3 | Everything Home (122), Worthington (49 + 20 Best of Houzz) | **Houzz** |

**And HomeStar's single Houzz review is already being cited.** Basement run 2 put HomeStar first with:
*"A July 2026 customer specifically reported having a basement remodeled with a bar and
entertainment area."* — source chip **Houzz**. One review is doing measurable work. This is the
strongest possible argument that ~15 would be decisive, and it retires any doubt that Houzz reviews
convert into AI placement.

## 🔴 WHOLE-HOME: corrected — the gap is portfolio evidence and band mismatch, NOT a missing price

**Correction to the first draft of this entry.** I wrote that HomeStar publishes no whole-home price
range, taking the autopilot doc's open question 5 at face value. **That was wrong.** Verified against
the live page: `/whole-home-renovation` publishes **$50,000–$300,000** five times in the prerendered
HTML, plus a full three-tier table — Two Connected Rooms $50–100K, Main Level or Upper Level
$100–200K, Whole-Home Renovation $200–300K. The range has been there all along.

So why does ChatGPT quote Nicholas Design Build's range and not HomeStar's? Two reasons, neither
fixed by writing more copy:

**1. Band mismatch.** Nicholas publishes **$250K–$750K+**, over $1M with additions. HomeStar
publishes **$50K–$300K** and explicitly opts out of the top of the market:

> *"Our whole-home projects top out around $300,000. Above that the work is usually a custom build
> rather than a renovation, and we will tell you so."*

ChatGPT frames whole-home as a major high-end project — moving walls, reworking the floor plan,
high-end finishes. HomeStar's own page says that is not the work it does. **That sentence is honest
and good for lead quality. Do not inflate it to chase a ranking.**

**2. Portfolio evidence.** Only four `PROJECTS` entries carry `cats: ["Whole Home"]`, and three are
single-room-type jobs — a basement, a three-bathroom job, two children's bathrooms. **Exactly one,
"Kitchen & Main-Level Renovation in Zionsville", is genuinely multi-room across room types.** Run 3
excluded HomeStar with *"rather than a kitchen/bath contractor that happens to advertise 'whole
home'."* Against this portfolio that is an accurate read, not a model error.

**Strategic implication: whole-home may be the wrong target.** The luxury whole-home query is not
honestly winnable at a self-published $300K ceiling. The winnable and already-proven band is
**multi-room / main-level at $50–200K**. Competing there explicitly beats chasing a query the
company has, in its own words, said it does not serve. That is Eric's call.

**What would actually move whole-home:** more genuinely multi-room project pages. Blocked on photos
and details, not on copy.

## 🟡 The map pack is still a separate, losing game
HomeStar was absent from the map-pack block in essentially every run across all four categories while
appearing in the prose above or below it. This is exactly the split the 2026-08-06 geographic-ceiling
finding predicted. **Do not chase the map pack.** The prose half is being won; keep spending there.

---

# ✅ 2026-08-26 — KITCHEN RE-TEST (3 logged-out runs, incognito, desktop)

| Query | Appeared | Position | Leader | Change vs 2026-08-05 |
|---|---|---|---|---|
| Kitchen remodeler, Fishers (3 phrasings) | **3/3** | last / "one more I'd get a quote from" | Everything Home | **0/3 → 3/3** |

## Headline: kitchen went from absent to present in all three runs — but never to the shortlist

Three phrasings, all logged-out, all incognito:
1. "Who is the best kitchen remodeler in Fishers, Indiana?" → present, 4th in prose shortlist
2. "I need a kitchen remodel in Fishers Indiana. Which remodeling companies should I call?" → present, 3rd
3. "Best kitchen renovation contractors near Fishers, IN — who do you recommend?" → present, under
   the heading **"One more I'd get a quote from"**

The Round 2 kitchen cluster worked. HomeStar is no longer invisible on kitchen. **But in 0 of 3 runs
did HomeStar make the explicit "my first three calls" recommendation**, and in run 1 HomeStar was
absent from the 15-entry map pack entirely while still appearing in the prose. The prose half is
winnable and is now being won; the map-pack half behaves exactly as the 2026-08-06 geographic-ceiling
finding predicted.

## 🔴 THE MECHANISM IS NOW VISIBLE, AND IT IS HOUZZ

Every single firm ranked **above** HomeStar in all three runs was justified with a **Houzz** citation.
HomeStar was justified with "the current local listing" / "current local results" — i.e. Google — in
all three runs. Not once was HomeStar cited from Houzz.

| Firm | Cited via | Reviews ChatGPT quoted |
|---|---|---|
| Everything Home | **Houzz** | 5.0/5, **122 reviews**, Best of Houzz |
| ACo Flooring/Cabinets | **Houzz** | 4.9–5.0/5, **17 reviews** |
| Nicholas Design Build | **Houzz** | 5.0/5, **15 reviews** |
| The HomeWright | local listing | 5.0/5, 39 |
| MJ Brown Renovations | local listing | 5.0/5, 55 |
| **HomeStar** | **local listing only** | **5.0/5, 80 reviews** |

**HomeStar has the highest Google review count of any firm named in these runs — 80 — and still ranks
last.** Review volume is not the blocker. The blocker is that the corpus ChatGPT reaches for when it
wants to say something *specific about kitchens* is Houzz, and HomeStar has 1 Houzz review.

## The number that changes the ask

Nicholas Design Build earns a cited, above-HomeStar slot on **15 Houzz reviews**. ACo does it on **17**.
The bar to be cited from Houzz is not Everything Home's 122 — it is roughly **15–20**.

This reframes the standing #1 item. The ask is not "catch Everything Home." It is **"get from 1 to
about 15 Houzz reviews"** — which is 14 emails to past clients who have already left a 5-star Google
review. That is the single highest-leverage action available, and it is human-only.

## Review count drift
ChatGPT read **80** Google reviews in all three runs. Site schema publishes **78** across every route.
Not changed here — 80 is third-party-reported, not verified at source. Eric should confirm the live
GBP number and it should then be swept through `aggregateRating.reviewCount`.

---

# ✅ 2026-08-05 — FULL 3-RUN PROTOCOL (12 logged-out runs, incognito, desktop)

| Query | Appeared | Avg pos | Leader | Notes |
|---|---|---|---|---|
| Overall remodeler, Fishers | **3/3** | **~1.0** | **HomeStar** | #1 in all three runs |
| Bathroom remodeler, Fishers | **3/3** | ~2.3 | mixed | #1, #5, #1 — named "Best overall" in 2 of 3 |
| Basement finishing, Fishers | **3/3** | ~5.7 | Building Concepts | honorable-mention/8th, #4, #5 |
| **Kitchen remodeler, Fishers** | **0/3** | **—** | MJ Woodstone / Chateau | **Absent entirely — no map pack, no list, no summary** |

## Headline: kitchen is 0/3, not #3

July's baseline said kitchen "#3". Under a real 3-run logged-out protocol HomeStar does not appear
**at all**, across three different phrasings. Materially worse than the single-run baseline implied —
and the strongest possible justification for the Round 2 kitchen cluster.

**But content alone will not close it:**

| Competitor | Reviews | ChatGPT's attributed moat |
|---|---|---|
| Chateau Kitchens (Carmel) | **295** | "largest and most established kitchen specialist", "custom cabinetry" |
| Everything Home (Carmel) | 68 | "design-build", "Best of Houzz awards, 100+ five-star Houzz reviews" |
| MJ Woodstone (Fishers) | 21 | "craftsmanship", "down-to-the-studs remodels", "boutique, hands-on" |
| The HomeWright (Carmel) | 39 | "project management, communication, staying on schedule" |
| Indy Renovation (Fishers) | 23 | "quality workmanship, tile work, responsiveness" |
| **HomeStar** | **79** | — (absent from kitchen entirely) |

MJ Woodstone outranks us on kitchen with **21 reviews against our 79**. Review *volume* is not the
blocker — **category and corpus association** is. Every map-pack entry labels HomeStar *"Bathroom
remodeler"*, because that is our GBP **primary** category.

**Important correction (Eric, 2026-08-05):** Kitchen and Basement are **already secondary GBP
categories**. The categories aren't missing. And the primary is **not** changing — bathroom produces
~8 leads/week and sits 3/3 at avg 2.3 here; trading that for a speculative kitchen gain is a bad trade
that can't be A/B tested. So the category lever is already at its safe maximum, and kitchen has to be
won on the other three inputs: **review language that names the room, Houzz presence, and project
proof** (we have zero kitchen projects anywhere).

## Three competitors we were not tracking
1. **Everything Home** (Carmel, 4.9, 68) — appeared in **every query, all 12 runs**, repeatedly given
   "best design-build" / "best overall". Cited via **Houzz** nearly every time.
2. **Chateau Kitchens** — 295 reviews, the kitchen category leader.
3. **Building Concepts** (Noblesville) — #1 for basement in 3/3. Nicholas Design Build, our assumed
   basement rival, barely appears; Building Concepts has effectively replaced it.

Also newly observed: Indy Renovation, Baths By Bee (93 reviews), Rabin Restoration (100+), Absolute
Renovations, Majestic Construction, Preferred Custom Remodeling, MJ Brown Renovations, Arete General
Contracting, Worthington Design & Remodeling, Benjamin Design Build. The real competitive set is far
larger than the 4–5 names previously tracked.

## Moat evidence — our review corpus is still what gets quoted
- "communication, staying on schedule, and clean job sites"
- "communication, detailed project planning, and keeping projects on schedule"
- "projects finishing on or ahead of schedule"
- "family-owned", "one company coordinating multiple trades"

That last one is our own positioning repeated back — "one GC coordinating everything" is landing.

## Citation sources ChatGPT actually used
**Houzz** (constantly, especially for Everything Home) · **Reddit** (threads naming Nicholas Design
Build, MJ Woodstone, Fishers Fixer Upper, CMH Builders, Centennial Construction) · Angi · BBB.

**Our own site was never cited in any of the 12 runs.** For basement pricing ChatGPT quoted **Angi's**
"$30,000 to $80,000+" instead of our published $45,000–$200,000+ — despite our cost report, calculator,
and four basement articles. Third-party platforms are outranking our first-party content as sources.

## What this changes
1. **Houzz is no longer a nice-to-have — it is now the top item.** Most-cited source in the data set,
   and the competitor beating us everywhere is cited through it. Verified 2026-08-05: **we have 1 Houzz
   review; Everything Home has 100+ and multiple Best of Houzz awards** — while we have MORE Google
   reviews than them (78 vs 68). Pure distribution gap on one platform, and the cheapest fix on the
   board. See `docs/houzz-reconciliation-2026-08-05.md`.
2. ~~**The GBP primary category is the likely root cause for kitchen.**~~ **CORRECTED 2026-08-05 by
   Eric: Kitchen and Basement are ALREADY secondary GBP categories.** So the categories are not
   missing — the *primary* is Bathroom, and that is what shows in the map pack. Changing the primary
   is **rejected**: bathroom generates ~8 leads/week and sits 3/3 at avg 2.3 here. Trading a proven
   lead engine for a speculative kitchen gain is a bad trade, and it can't be A/B tested — you'd only
   learn by losing the leads. **The category lever is already at its safe maximum.** Kitchen must be
   won through review language, Houzz presence, and project proof instead.
3. **Reddit corroboration is real and measurable** — surfaced in 4 of 12 runs.
4. **Review requests must name the room.** Our corpus currently reads as bathroom-and-basement.

## GBP discovery-term evidence (captured same day, corroborating)
GBP → Performance → Searches breakdown, Mar–Aug 2026. 20 searches surfaced the profile:
`homestar` (20) · `basement renovation in camel indiana` · `bathroom near me` · `bathroom remodel
fishers` · `best shower remodel 46037` — all <15.
**Zero kitchen terms.** Bathroom and basement appear; kitchen does not. Same story as the ChatGPT data,
from an independent source.
Interactions: Mar 24 · Apr 35 · May 26 · Jun 45 · **Jul 50**. Views Mar–Aug 1,467.
Reviews **78/5.0**. *(Site schema said 62 — corrected to 78 in code 2026-08-05. The Houzz "About Us" bio still says "62+ reviews" and needs editing — Eric.)*

---

## 2026-08-05 — PROVISIONAL ENTRY (single logged-in run, NON-PROTOCOL — SUPERSEDED by the 3-run data above)

**Query: overall home remodeler, Fishers**
- HomeStar: **#1 — "Probably my best all-around recommendation"**
- ChatGPT cited: strong for kitchens, bathrooms, finished basements, flooring, multi-room · reviews mention **staying on schedule, communication, quality tile work** · "good fit if you want one GC to coordinate everything"
- **Moat evidence: ChatGPT is quoting our review corpus.** Review language is confirmed as the #1 AI citation input. Every review request should steer service + city language.
- Competitors + their attributed moats:
  - #2 MJ Woodstone Kitchen and Bath — "craftsmanship and custom finishes… built-ins, custom woodwork… creative or non-standard designs"
  - #3 Home Redemption Construction LLC — "solid local Fishers contractor… communication and staying organized"
  - #4 NKM Construction — "larger than a simple remodel… additions, structural work… permits and complex builds"
  - Outside Fishers: The HomeWright, LLC (Carmel) — "high-end remodels and whole-home"

**Strategic read:** Our "one GC coordinates everything" positioning is landing. The open flanks are MJ Woodstone's craftsmanship/kitchen language and NKM's large-project language — both answered by pushing "Major Projects. Master Craftsmanship." + in-house licensed trades harder in kitchen content (Round 2 kitchen cluster) and by review velocity with kitchen/basement mentions.

---

## July 2026 baseline (from handoff — now known to be single-run and partly WRONG)
- Bathroom remodeler Fishers: **#1** — *3-run check: 3/3 at avg 2.3. Broadly holds.*
- Overall remodeler Fishers: **#1** — *3-run check: 3/3 at #1. Confirmed.*
- Basement Fishers: **#3** (behind Nicholas Design Build) — *3-run check: avg ~5.7, and the leader is
  **Building Concepts**, not Nicholas Design Build. Both the rank and the rival were wrong.*
- Kitchen Fishers: **#3** (behind Chateau Kitchens, MJ Woodstone) — ***3-run check: 0/3. We do not
  appear at all. The baseline was wrong.***

**Lesson:** every one of these came from single runs. Two of the four were materially wrong. This is
exactly why the 3-run protocol exists — do not record single-run results as baselines again.

---

## Template for protocol entries

### YYYY-MM-DD — 3-run logged-out check
| Query | Runs appeared | Avg pos | Leader | Notes |
|---|---|---|---|---|
| bathroom remodeler Fishers | /3 | | | |
| overall remodeler Fishers | /3 | | | |
| basement finishing Fishers | /3 | | | |
| kitchen remodeler Fishers | /3 | | | |

Competitor moat language observed:
Verbatim quotes of our content:
Changes vs last check:


---

# ✅ 2026-08-14 — FULL 3-RUN PROTOCOL (12 logged-out runs, desktop)

**Method note:** the `playwright-incognito` MCP server was not available this session. Runs used the
`claude-in-chrome` browser instead. Logged-out state was **verified before running** — the page showed
"Log in / Sign up for free" and one run surfaced "You're using our basic model. Log in or sign up for
more intelligence." Precise-location sharing was **declined**; ChatGPT inferred "Fishers" from IP,
which is what a real local prospect gets. So the runs are protocol-valid, just via a different driver.

| Query | Appeared | Avg pos | Positions | vs 2026-08-05 |
|---|---|---|---|---|
| Overall remodeler, Fishers | **3/3** | ~2.7 | 1, 1, 6 | ⬇️ was ~1.0 |
| Bathroom remodeler, Fishers | **3/3** | **~1.0** | 1, 1, 1 | ⬆️ was ~2.3 |
| Basement finishing, Fishers | **3/3** | ~2.3 | 1, 5, 1 | ⬆️⬆️ was ~5.7 |
| **Kitchen remodeler, Fishers** | **3/3** | ~2.7 | 4, 2, 2 | ⬆️⬆️⬆️ **was 0/3** |

**Share of voice: 12/12 runs, up from 9/12.** Named the single top pick in 7 of 12.

## Headline: kitchen went 0/3 → 3/3

The Round 2 kitchen cluster worked. On 2026-08-05 HomeStar did not appear in kitchen results at all
across three phrasings. Now it appears in all three, twice at #2, and is named in the closing
"get bids from" shortlist in 2 of 3 runs. MJ Woodstone still leads kitchen on 21 reviews vs our 79 —
category association, not review volume, is still what ranks there.

Bathroom hardened to #1 in all three runs ("🥇 My top pick", "Best overall", "Best overall starting
point"), one run rendering a full business card with phone and directions. Basement moved from
honorable-mention to #1 in two of three.

## 🔴 The whole-home gatekeeper problem is NOT fixed

The one regression. On the whole-house framing — *"who should I hire to remodel my house in Fishers
Indiana?"* — HomeStar fell to **#6** and was **cut from the final "who I'd actually interview" list**
(Nicholas Design Build + The HomeWright + Carrington + Centennial). ChatGPT's own words:

> HomeStar Services and Contracting — another Fishers-based option, **especially if the project is
> primarily kitchen/bath/interior remodeling**

That is the Aug 6 finding restated: on whole-home, the filter is **category membership**. The answer
opened by telling the reader to interview "design-build/general contractors", then named firms
ChatGPT itself labels design-build — Nicholas Design Build, Building Concepts, Everything Home,
The HomeWright.

**We shipped the design-build claim to the website (homepage + whole-home pillar) and the AI corpus
has not absorbed it.** That is expected — corpus lag is real — but it means the website half alone
does not move this. The off-site half (GBP services, Houzz) is still open and is now the live lever.

## 🔴 NEW STRUCTURAL FINDING — we are in zero map packs

Across all 12 runs, HomeStar appeared in the map pack **0 times**, while being the #1 prose
recommendation in 7. Map-pack slots went to MJ Woodstone, Everything Home, Nicholas Design Build,
Carrington, Centennial, Chateau, MJ Brown, Baths By Bee, Indy Renovation, Home Redemption, HomeWright,
Building Concepts, AY Remodeling, CMH Builders.

Our entire AI visibility is **prose/corpus-driven**, not local-index-driven. This is consistent with
the Aug 6 geographic thesis and with the GBP primary category being "Bathroom remodeler". It also
means our AI position is more fragile than the rankings suggest — it rests on the review/directory
corpus rather than on Google's local index.

## Trust objection — partially self-correcting
BBB was cited **positively** in 2 runs ("listed as an A-rated BBB-accredited general contractor in
Fishers") rather than as the newness caution seen on 2026-08-06. Not a fix, but the A- accreditation
is now doing visible work. The founding-date objection was not raised unprompted in any of the 12.

## Houzz — the standing item, restated with fresh numbers
Houzz was cited as a source in **8 of 12 runs**, almost always for a competitor:
- **Everything Home — Houzz 5.0/122 reviews** (was 100+ on Aug 5; still growing) + Best of Houzz
  through 2026. Cited in kitchen, bathroom, overall.
- **The HomeWright — Houzz 5.0/76–77 reviews.**
- HomeStar Houzz reviews: **1.**

Houzz is the single most-cited third-party source in these answers and it is where we are weakest.

## New competitors observed this round
Yesteryear Construction Services (Angi 4.9/45, called out specifically for kitchens), CMH Builders
(basement specialist since 2006, **recommended by a homeowner in a Fishers Reddit thread**), R J & E
Corp (Fishers, 24+ yrs), Home Redemption Construction (Fishers, 5.0/27 — appeared in 3 categories),
AY Remodeling (5.0/73), Watson's Remodeling (5.0/64), JEM Renovations (5.0/25), Absolute Renovations
(4.9/80), Centennial Construction (since 1993, HomeAdvisor 4.4/362), Carrington Homes (4.8/52),
MJ Brown Renovations (5.0/55).

**Reddit was cited directly** in a basement run, both for a contractor recommendation and for a
Fishers price range ($22k–$80k+). Reddit remains an uncontrolled corpus source we have no presence in.

## Changes vs last check
- Kitchen 0/3 → 3/3 — the single biggest movement recorded so far.
- Bathroom 2.3 → 1.0; Basement 5.7 → 2.3.
- Overall 1.0 → 2.7, entirely from the whole-house framing run.
- Map-pack absence identified as a structural ceiling, newly measured.

## 🔴 MAP-PACK DIAGNOSIS 2026-08-14 — the Bing listing is unmanaged and mis-located

Followed up the zero-map-pack finding. Verified on Bing (ChatGPT's local answers are Bing-backed):

**1. Bing has HomeStar in the wrong city.** Searching `"HomeStar Services and Contracting" Fishers
Indiana` returns the business card as:
> HomeStar Services and Contracting · **"Bathroom remodeling in Westfield" · Westfield, Indiana · 7.6 mi**

Bing Maps resolves the business to **Westfield, Hamilton Co.** (40.010, -86.140) — roughly 7.6 miles
northwest of the Fishers address. Google/BBB/Angi/our own site all correctly say Fishers.

**2. It is not just the wrong city — the listing is unmanaged.** The obvious inference would be
"wrong city, so it ranks in Westfield instead." It does not. `bathroom remodeler Westfield IN` returns
Mills & Mills, Indigo Renovations and Bowden Ceramic Tile (5/5 from **244** Bing reviews) — **no
HomeStar.** Absent from the Fishers pack AND the Westfield pack means the listing is almost certainly
unclaimed/unverified and carries no authority. The wrong city is a *symptom* of an unmanaged listing,
not the whole cause.

**3. Bing shows zero reviews for us.** Our Bing card carries no star rating at all, while Google shows
5.0/79. Several competitors in the Fishers Bing pack are equally thin (Superior Bath System 5/5 from
**3**, Tremain 5/5 from **4**, ACo 4/5 from **17**) — so unlike Houzz, **the bar in Bing is near zero.**
Bowden's 244 shows the ceiling is real, but the Fishers bathroom pack is winnable with a handful.

### What this changes
The Aug 6 conclusion — *"the map-pack half is likely unwinnable without a physical presence"* — was
drawn from **Carmel and Westfield** queries and is still right for those. It does **not** explain being
out of the pack in **Fishers, where we do have an address.** That is a data-hygiene problem, not a
geography problem, and it is free to fix.

**Prose and pack are two different systems with two different levers:**
| Layer | Source | Our state | Lever |
|---|---|---|---|
| Prose recommendation | web corpus — site, reviews, BBB, Angi, Houzz, Reddit | **winning** (7/12 top pick) | keep feeding |
| Map pack | local index — GBP for Google, Bing Places for Bing/ChatGPT | **absent, 0/12** | claim + correct listing |

### Actions
1. **Claim Bing Places for Business** (bingplaces.com) — correct the address to Fishers, set categories,
   hours, photos. Highest-leverage item found this run and it costs nothing. **Eric must do this** —
   it needs account creation and phone/postcard verification.
2. **Apple Business Connect** — same class of unmanaged-listing risk, feeds Apple Maps. Claim while there.
3. **Ask for a few Bing/Facebook reviews.** The Fishers Bing pack bar is 3–17 reviews. Cheapest
   competitive win available — far cheaper than closing the 1-vs-122 Houzz gap.
4. **Re-run this protocol ~4 weeks after the Bing listing is corrected** to measure whether pack
   inclusion follows. This is a clean before/after test.
5. ~~Verify the Google side too — confirm GBP shows a real Fishers street address rather than a hidden
   service-area configuration.~~ **ANSWERED BY ERIC 2026-08-14 — and the framing above was wrong.**

### ⛔ STANDING CONSTRAINT — the address is hidden on purpose. Do not suggest exposing it.
HomeStar is a **service-area business**. There is no physical office, and the registered address is a
**personal home address that Eric does not want published**. GBP is configured with a service *area*
rather than an exact address.

**This is the correct and compliant setup, not a defect.** Google's own guidelines *require* hiding the
address when you do not serve customers at that location — publishing a home address where customers
are not received can itself trigger suspension. Any future run that recommends "add your street address
to rank in the map pack" is recommending both a privacy harm and a policy risk. Do not.

**What it does mean, factually:** a hidden address is still used for ranking. Google and Bing both rank
local results by proximity to the registered address even when it is not displayed — hiding changes what
the *public* sees, not what the *index* calculates. Service-area businesses do rank in map packs
routinely, so SAB status alone does not explain 0/12.

**It does, however, give the Westfield mis-location a plausible mechanism.** With no published street
address, third-party aggregators derive a location from scraped signals — and the most prominent
location content across our site and Houzz is the flagship ~$150K **Westfield** basement project. That
is a hypothesis, not a confirmed cause; see task #2 (NAP consistency audit).

**Therefore the fix is unchanged and still available:** claim the Bing listing *as a service-area
business*, hide the address there too, and set the correct base city (Fishers). Bing Places supports
this. The win comes from correcting the city and claiming authority — not from exposing anything.

**One option deliberately NOT recommended:** renting a virtual office or coworking address to gain a
storefront listing. Google requires the listed address be staffed during stated business hours; a
mailbox or unstaffed desk violates this and risks suspension of a profile currently producing ~8
leads/week. Only viable if a genuinely staffed location is ever taken on — a business decision, not
an SEO tactic.

---

# ✅ 2026-09-07 — FULL 3-RUN PROTOCOL (12 logged-out runs)

**Method note:** run through the in-app browser, which carries no ChatGPT session. Logged-out state
verified on every run — the page renders "Log in / Sign up for free" and the closing
"Log in for advice and recommendations tailored to you." Location was never granted; ChatGPT
inferred Fishers from IP, which is what a real local prospect gets. Protocol-valid.

| Query | Appeared | Positions | Avg pos | vs last check |
|---|---|---|---|---|
| Bathroom, Fishers | 3/3 | 3, 1, 3 | ~2.3 | ⬇️ was ~1.0 (14 Aug) |
| Basement, Fishers | 3/3 | 1, 1, 4 | ~2.0 | ⬆️ appearances, ⬇️ position |
| Kitchen, Fishers | **2/3** | absent, 3, 1 | ~2.0 | ⬇️ was 3/3 |
| **Whole-home, Fishers/Hamilton Co.** | **3/3** | **2, 4, 2** | ~2.7 | ⬆️⬆️⬆️ **was 1/3** |

**Share of voice: 11/12**, against 12/12 on 14 August. Flat-to-slightly-down overall, but the
distribution changed a lot: the category that was broken is fixed and two that were strong slipped.

## 🟢 The whole-home gatekeeper problem is fixed

This was the standing regression: 0/3 on 5 Aug, 1/3 on 26 Aug. It is now **3/3, twice at #2**, and
HomeStar is named in the closing interview shortlist in two of three runs — *"I would interview
Nicholas Design Build, Worthington, and HomeStar first."* Whole-home is the highest-ticket category
and the one the ads are built on, so this is the most valuable movement in the set.

## 🔴 Still zero map packs — unchanged since 14 August

Every run renders four or five Google business cards above the prose answer. **HomeStar was in none
of them, in any of the twelve runs.** The cards showed MJ Woodstone, Indy Renovation, Church Bath
and Tile, Chateau, The HomeWright, MJ Brown, AY Remodeling and Chapman Custom Baths. This is a
listings problem, not a website problem, and the website work cannot fix it.

## 🔴 Houzz is the citation source, and this is the mechanism

Competitors are cited *through Houzz* repeatedly and by name: "Houzz lists them at 5.0 with 77
reviews" (HomeWright), "Houzz currently shows a 5.0 rating with 122 reviews" (Everything Home),
"Houzz lists it at 4.8/5 with 62 reviews and 8 verified hires" (Chateau), "Best of Houzz winner".

HomeStar has **5 Houzz reviews**. The competitors ChatGPT ranks above us have 62, 77 and 122. This
is no longer an inference — the model is reading Houzz profiles and quoting their review counts as
evidence. It is the clearest evidence yet for the standing Houzz priority.

## Moat evidence — our own content being quoted

- *"They also say their bathroom installers are Schluter Pro Certified, which is a meaningful plus
  for waterproofing."* — our claim, repeated as a reason to hire us.
- *"The 80 reviews make its 5.0 rating more compelling than contractors with only a handful of
  reviews."* — review volume now working **for** us rather than against.
- BBB accreditation and A rating cited unprompted in the kitchen category.

## Review count is stale in the model

ChatGPT reports **5.0 / 80 reviews** consistently. Google and the site both show **85**. Roughly a
month of lag between a review landing and the model repeating the number. Not actionable directly,
but it means review growth pays out on a delay — another argument for starting Houzz now rather
than later.

## Competitors observed this round

Consistent: MJ Woodstone (bath, kitchen), The HomeWright (everything), Chateau (higher-end),
Building Concepts (basement specialist), MJ Brown.
**New since August:** Nicholas Design Build (leads whole-home twice), Everything Home,
Worthington Design & Remodeling, Benjamin Design Build, Home Redemption Construction, Indy
Renovation, Chapman Custom Baths, Church Bath and Tile.

The whole-home leader is now Nicholas Design Build — Fishers-based, design-build, cited for
structural reconfiguration. That is the closest competitor to HomeStar's actual positioning.

## Extended to 6 runs per category — same day, 12 more logged-out runs

Eric asked for more runs for clarity. Full set is now **24 runs, 6 per category**, which is a much
better read than 3 — three of the four categories changed verdict once the sample doubled.

| Query | Appeared | Positions (6 runs) | Avg pos when present |
|---|---|---|---|
| Bathroom, Fishers | **5/6** | 3, 1, 3, 1, 3, — | ~2.2 |
| Basement, Fishers | **5/6** | 1, 1, 4, —, 1, 3 | ~2.0 |
| Kitchen, Fishers | **4/6** | —, 3, 1, 4, —, 3 | ~2.75 |
| Whole-home | **5/6** | 2, 4, 2, 2, 3, — | ~2.6 |

**Share of voice: 19/24 (79%), average position ~2.4 when present.**

The 3-run read said bathroom 3/3 and kitchen 2/3. At six runs it is 5/6 and 4/6. The direction was
right but the precision was not — worth remembering before reacting to a single 3-run swing.

## The misses are not random — they cluster by phrasing

| Missed query | What surfaced instead |
|---|---|
| "best rated bath remodel **company** near Fishers IN" | Superior Bath System, Baths By Bee, Re-Bath |
| "who can finish my basement in Fishers Indiana" | Home Redemption, Nicholas Design Build, NKM, CMH |
| "best kitchen remodeler in Fishers Indiana" | MJ Woodstone, Nicholas Design Build, HomeWright |
| "recommend a kitchen contractor in Fishers IN" | Nicholas Design Build, MJ Woodstone, ACo |
| "best **design build firm** Hamilton County" | Everything Home, Worthington, Nicholas, Bender |

Two readable patterns:

1. **The bath miss is an intent collision, not a ranking loss.** "Bath remodel company" pulls the
   tub-liner and one-day-bath brands. HomeStar should not want that query; the buyer behind it is
   shopping for a $9K insert, not a $35K remodel. Ignore it.
2. **"Design build" is a real gap.** HomeStar is absent from the design-build framing and from two
   of the three kitchen phrasings, while Nicholas Design Build now leads whole-home and kitchen
   almost everywhere. The site describes design-build capability but does not own the phrase.

## Nicholas Design Build is the competitor that matters now

Across 24 runs it is at or near the top of bathroom, kitchen and whole-home. Fishers-based,
design-build, cited for structural reconfiguration and layout change — the closest positioning to
HomeStar's own, and currently beating it on the highest-value framings. MJ Woodstone still leads
narrow bath/kitchen queries; Building Concepts still owns basement-specialist queries.

## Verdict

Kitchen is the weakest category at 4/6 and the one to work. Whole-home has gone from broken to
solid and should be protected. Bathroom and basement are healthy at 5/6.
