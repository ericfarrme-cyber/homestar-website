# Story queue: automated through Metricool

**Set up 2026-12-05.** Stories are scheduled through Metricool. Claude has a connector to it and schedules each story for **both Instagram and Facebook** at once.

Every story goes into Metricool's **review queue**, not straight out. Eric approves each week's batch from the Metricool app, and nothing posts until he does. Posting to social stays his click.

## How it runs

1. **Cards.** `build_stories.py` renders 1080×1920 cards to `renders/stories/`. All text is baked into the image, because stickers (link, poll, question, countdown) can't be added through any API.
2. **Hosting.** Metricool takes media by public URL. Cards are copied to `public/social/stories/Sxx.jpg`, so once deployed they're served at `https://www.thehomestarservice.com/social/stories/Sxx.jpg`.
3. **Scheduling.** Claude calls Metricool `createScheduledPostForReview` with:
   - providers instagram and facebook
   - `instagramData.type` and `facebookData.type` set to `"STORY"`
   - no text, since stories carry no caption
   - timezone `America/Indiana/Indianapolis`
4. **Cadence.** Stories run Tue, Wed, Thu and Sat. Reels keep Mon and Fri, as in SCHEDULE-2026-09.md. Each story goes out at 10:00am.

**Status 2026-12-05:**
- **Instagram (`thehomestarservice`) is connected.**
- **All 11 December stories are in the Metricool planner as Instagram DRAFTS.** Drafts never publish.
- Metricool's free plan has no review queue, because `createScheduledPostForReview` returns 403 on FREE. So drafts are the approval step: when Eric says go, flip each one to `draft:false` with `updateScheduledPost`.
- **The Facebook Page is not connected yet.** Facebook only lets the connection go through if all six Pages Eric manages are left selected (CPR stores, concrete); narrowing to HomeStar is rejected with "pages_show_list required". The final Continue is Eric's click. After it, pick only HomeStar in Metricool, then add `facebook` with `facebookData.type "STORY"` to each draft.

**Free-plan limit:** Metricool's API offers no approval flow on this plan.
**Media:** Metricool copies each image to its own storage (static.metricool.com) when the post is created, so later redeploys of the site don't affect queued posts.

## Queue: December 2026

Same-project cards are spread out so no two days in a row show the same house. S43, S44 and S46 have the homeowners' Christmas decorations in frame, so **they run in December or not at all**.

| Date | Card | Project | Headline |
|---|---|---|---|
| Tue 8 Dec | S47 | Geist glass half wall | One wall came down to knee height. The room opened up. |
| Wed 9 Dec | S43 | Carmel primary suite | An empty wall pocket. Now it's the warmest wall in the house. |
| Thu 10 Dec | S38 | Noblesville travertine | The tub and the shower share the window now. |
| Sat 12 Dec | S44 | Carmel lounge | Every beam wrapped. Every board between them, too. |
| Tue 15 Dec | S39 | Noblesville travertine | One tile, three ways. This is the third. |
| Wed 16 Dec | S46 | Carmel coffee bar | The coffee bar got an arch. |
| Thu 17 Dec | S48 | Geist glass half wall | Same window. A much better tub under it. |
| Sat 19 Dec | S41 | Carmel primary suite | Porcelain, laid like flagstone. Floor to ceiling. |
| Tue 22 Dec | S40 | Noblesville travertine | Wallpaper to the ceiling. In a bathroom. On purpose. |
| Wed 23 Dec | S45 | Carmel lounge | X molding on all four walls. |
| Sat 26 Dec | S42 | Carmel primary suite | Split-face travertine, wall to wall. |

Christmas Eve (Thu 24) is left empty on purpose.

## Reserve for January

- **Never posted:** S34, S35 and S36 (Noblesville curbless). They were built in October.
- **Hold S37** until Eric confirms the thermostat in it is the radiant floor control.
- **Re-runs:** every card S1–S33 last ran in September or October. Stories expire after 24 hours, so a three-month-old card is new to almost everyone.
  - Pair the re-runs with the reels and posts going out that week where possible.
  - Avoid S2 next to S25, because they show the same shower.
