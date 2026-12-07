# GSC read — 2026-12-07 (UI, not CSV)

Read from the Search Console UI in Eric's Chrome. Performance data runs to 2026-12-05;
Page indexing "Last update: 12/3/26".

## Performance, 3 months to 2026-12-05
| metric | value |
|---|---|
| Clicks | 559 |
| Impressions | 79.8K |
| CTR | 0.7% |
| Avg position | 13.5 |

## Last 28 days vs previous 28 (2026-11-08..12-05 vs 10-11..11-07)
| metric | now | prior |
|---|---|---|
| Clicks | 197 | 147 |
| Impressions | 21.2K | 20.9K |
| CTR | 0.9% | 0.7% |
| Avg position | 15.8 | 13.3 |

Pages with >=100 impressions in both windows that moved 3+ positions: 15 worse, 3 better.
Worse: / 9.8->13.2, /kitchen-remodeling-fishers-in 12.0->21.8,
/guide/bathroom-remodeling-hamilton-county 11.4->18.0, /home-remodeling-fishers-in 18.9->24.6,
/basement-finishing 33.7->40.5, /projects/jack-and-jill-zionsville 23.9->39.5,
/projects/double-shower-carmel 20.5->28.1, /projects/basement-bathroom-carmel 18.5->24.3,
/kitchen-remodeling-westfield-in 14.2->20.4, /home-remodeling-mccordsville-in 15.0->26.4.
Better: /blog/signs-bathroom-needs-remodel 28.7->15.1, /projects/bathroom-renovation-fishers
33.6->28.8, /blog/bathroom-flooded-what-to-do 33.7->29.4.

Top pages by clicks, 28d: / 94 (78), schluter-vs-cement-board 46 (35),
kerdi-board-vs-kerdi-membrane 17 (0, new), basement-cost-calculator 4 (2), /team 4 (1).

## Queries (top 1,000 rows, 90 days)
- Brand (home star / homestar): 145 clicks / 1,430 impressions
- Non-brand in the visible rows: 64 clicks / 45,031 impressions
- Schluter/Kerdi cluster: 61 queries, 38 clicks, 2,941 impressions
  kerdi board vs cement board 14/721 @4.8 · cement board vs kerdi board 3/188 @4.1 ·
  kerdi board vs membrane 3/163 @6.4 · kerdi board 0/140 @3.8 · cement board vs schluter 1/113 @6.4 ·
  what is kerdi board 0/104 @11.9 · schluter vs cement board 0/103 @6.4 ·
  kerdi board vs cement board cost 4/86 @2.2 · kerdi board vs kerdi membrane 2/81 @6.6
- Strike zone (non-brand, pos 8-25, >=40 impr, excluding deck/concrete/franchise):
  143 queries, 15,440 impressions, 4 clicks
  design build vs general contractor 735 @21.2 · bathroom remodeler 688 @15.3 ·
  bathroom remodel 620 @10.0 · remodeler 554 @10.5 · basement finishing fishers in 353 @11.5 ·
  bathroom remodel near me 338 @11.7 · basement remodel carmel 282 @16.7 ·
  kitchen remodeler 260 @12.5 · basement finishing 247 @16.4 · bathroom remodeling near me 205 @11.5 ·
  hamilton basement finishing 205 @13.6 · zionsville kitchen remodel 204 @23.3 ·
  bathroom renovation 199 @11.1 · carmel bathroom remodeling 181 @22.1
- Cost queries (not chased): average/small/full bathroom remodel cost hamilton
  2,825 / 2,724 / 2,415 impressions at ~6.5-6.9, 0 clicks
- By topic (non-brand): bath/shower 12c/16,838i · basement 5c/7,093i · kitchen 2c/2,721i ·
  whole-home/design-build 0c/1,982i · deck 0c/2,146i · concrete/patio 0c/1,102i

## Page indexing (as of 2026-12-03)
| | count |
|---|---|
| Indexed | 128 |
| Not indexed | 101 |
| Page with redirect | 32 |
| Alternate page with proper canonical | 22 |
| Not found (404) | 1 |
| Crawled - currently not indexed | 38 |
| Discovered - currently not indexed | 8 |

Of the 38 crawled-not-indexed, every crawl date is 2026-10-18 or earlier, so none reflects the
2026-11-14 canonical fix. Includes /bathroom-remodeling-fishers-in (crawl 07-06, declared
canonical = homepage), /basement-finishing-fishers-in (crawl 07-09, own canonical),
/tools/remodel-cost-calculator, two /portfolio-items/ leftovers, and ~20 neighbourhood URLs
that now redirect.

Core Web Vitals: still "No data".
