# Monthly Refresh Checklist — Last Coin Standing

A list of values, strings, and data points that go stale over time and need
periodic refresh. The bitcoin price is fetched live at page load (see "Live BTC
price fetch" near the end); everything else here is stored in the source, as
data series, dated constants and date strings, and goes stale unless someone
updates it. Running this checklist once a month keeps pages internally
consistent with the actual market state and the as-of dates the page presents
to the reader.

**§0 is the complete inventory**, by cadence: monthly, quarterly, semiannual,
annual and event-driven. Start there, and start each refresh by running
`python3 scripts/data-freshness.py`. The numbered sections below it hold the
method for each item.

**The UPDATED chip (from 2026-09-30).** A page whose figures or copy a refresh changes gets a line in `src/_data/updates.json` (neutral register, what changed and to when). That entry is what shows the nav's **UPDATED** chip, for 7 days (`_data/freshness.js`; SITE_GUIDE §40). Write it only when a reader would see a change: a constant nobody reads, or a refresh that finds nothing new, gets no entry, so the chip keeps meaning something.

This list will grow over time as the site adds pages with time-sensitive
content. When you add a new page that bakes in a data series, a dated figure or
an as-of date string, add its row to §0 (and a section if the method isn't
obvious) in the same commit.

---

## 0. Refresh inventory: everything that goes out of date, and when

_Added 2026-09-29 after a full-site audit (58 pages; the record is TECH_DEBT "Refresh audit 2026-09-29")._ The Is Bitcoin a Bubble? chart went six months without an update because no section listed it. This inventory is the complete list, so nothing depends on memory. Each row points to the section with the method. **When you add a page, a data series or a dated figure, add its row here in the same commit.**

**Start every refresh with the report:**

```bash
python3 scripts/data-freshness.py            # or: ... 2026-10-15 to run as if on that date
```

**It also runs by itself (from 2026-10-01):** `.github/workflows/data-freshness.yml` runs it every Monday and on demand (Actions → Data freshness report → Run workflow), writes the full report to the run's summary, and keeps one open issue labelled `data-freshness` listing what is DUE or OVERDUE (edited in place each week; closed when nothing is due). It commits nothing.

It reads every data series, dated block and dated string straight from the source and marks each one OK, DUE or OVERDUE against its cadence. It covers what can be checked mechanically. The rows below marked *(judgement)* are not in the report: prose that describes the present, legal status, and event-driven copy.

### 0.1 Monthly

| What | Where | Source | § |
|---|---|---|---|
| Power Law price series `PL_DATA` (also the live-price fallback) | `shared/power-law-data.js` | daily close | §1 |
| Equity comparators `SP500_TR_DATA`, `NDQ_TR_DATA` (Day-28 rows) | `shared/tr-comparator-data.js` | Yahoo `^SP500TR`, QQQ adjusted close | §1 |
| Bitcoin month-end closes `BTC_MONTHLY` | `shared/btc-monthly-data.js` | Yahoo BTC-USD | §1 |
| Gold monthly average `GOLD_MONTHLY` (Bitcoin, Priced in Gold) | `shared/gold-monthly-data.js` | World Bank Pink Sheet, monthly | §1 |
| Weekly hash rate `HASH_WEEKLY` (Bitcoin's Hash Rate) | `shared/hash-rate-data.js` | Blockchain.com hash-rate chart | §1 |
| The Power Law's falsifiability tests and readings (live on `/the-power-law#holding-up` since 2026-12-17; read the six tiles; `woeQA()` must return `ok`) | `the-power-law.js` | computed from `PL_DATA` | §9.8a |
| Values computed once from `PL_DATA` and stored: `TREND_RATIO_PERCENTILES`; ~~Disciplined Rebalancing's percentile table~~ (live since 2026-10-04); What Daily Conviction Bought's FAQ and meta figures; the hurdle-rate meta line; Allocation Sizing's "about 0.44× today" tooltip | several | recompute from `PL_DATA` | §9.8 |
| As-of callouts, captions and hand-typed callout values (Bitcoin vs. the Stock Market's "Through August 2026" returns; the Horizon's "through August 2026"; BvSM's §1 callout is live since 2026-11-21 and its §3 callout since 2026-10-14) | several `.njk` | recompute | §3, §4 |
| Case-Shiller, Zillow rents and values | `shared/housing-monthly-data.js` | FRED, Zillow | §9.4 |
| Is Bitcoin a Bubble? weekly line `BTC_DATA_2014` | `not-a-bubble.js` | Yahoo, Sunday closes | §9.7 |
| Strategy at a glance (Fixed Income Tab II) | `bitcoin-fixed-income.njk` / `.js` | 8-K | §7 |
| The preferreds' rates (STRC, SATA): one file for Fixed Income, the rental page and The STRC Mechanism | `src/_data/preferredRates.json` | 8-K | §0.7 |
| Fixed Income beyond the card: the Tab II table, runway and reserve prose (Tab III is a dated record since 2026-09-30) | `bitcoin-fixed-income.njk` | 8-K, Strategy IR | §7.1 |
| `STRC_DATA`, the reserve's months-of-dividends figure, the episode decision | `the-strc-mechanism.js` / `.njk` | 8-K | §7.5 |
| STRC daily close (automatic; check the Action ran) | `src/_data/strcClose.json` | GitHub Action | §7.6 |
| `YIELD_RATES` and the rental page's dated rates | `shared/real-estate-model.js`, `bitcoin-vs-rental-property.njk` | FRED, DefiLlama, issuers | §9.3a |
| Metcalfe ETF-era figures | `bitcoin-and-metcalfes-law.njk` | ETF trackers, Coin Metrics | §9 |
| Regulatory status lines (CLARITY Act etc.) on Bull & Bear and Bitcoin as Collateral *(judgement)* | `.njk` | Congress.gov, press | §2, §3 |
| How Much Bitcoin? risk-free rate (move it at ±50bp) | `how-much-bitcoin.njk` / `.js` | FRED `DTB3` | §3 |
| Bitcoin as Collateral loan table and its "as of" | `bitcoin-as-collateral.njk` | lender pages | §3, §8.6 |
| Bitcoin Inheritance Planning: every card in full, and the change log | `src/_data/inheritance.json`, `inheritanceLog.json` | each provider's own pages | §7.7 |
| Cross-page agreement: Strategy's BTC count, the STRC rate, reserve figures | BFI, STRC page, rental page | 8-K | §0.7 |
| For Podcast Hosts: the three dated facts (copied from Horizon, Heatmap, BvSM) | `for-hosts.njk` | those pages | §3 |
| The live price loads | `/dashboard` | — | §5 step 7 |
| Product-forward OG cards | `scripts/build-og-images.py` | — | §6 |
| Search Console sweep; GA4 notes | — | — | §9.5, §9.6 |
| Claude project mirror | project docs | repo | §10 |

### 0.2 Quarterly

| What | Where | § |
|---|---|---|
| Institutional guidance citations (How Much Bitcoin?) | `how-much-bitcoin.njk` | §8 |
| Copy-tell drift re-grep | site-wide | §8.5 |
| Bitcoin as Collateral: the record | `bitcoin-as-collateral.njk` | §8.6 |
| Lenders: the regulator sweep, every card's *Regulators, courts and incidents* line (`record`, `recordSearched`); next due 2027-03-03 | `src/_data/lenders.json` | §7.6 |
| Bitcoin vs. Paying Down the Mortgage defaults: balance, rate, years left (FHFA NMDB, released at quarter end + ~3 months); the hero tooltips and FAQ quote them | `bitcoin-vs-paying-down-the-mortgage.{njk,js}` | DATA_AUDIT MPD-1 |
| Compare Housing Plans' default mortgage rate (PMMS 30-year, rounded); the FAQ quotes it | `compare-housing-plans.{njk,js}` | DATA_AUDIT CHP-1 |
| Metcalfe pinned weekly series `METCALFE_SERIES` | `bitcoin-and-metcalfes-law-data.js` | §9 |
| The Doubling Ladder series (`DEVIATION`, `MONTHLY_HIGH`, rung crossings) and the checksum figures in its text | `the-doubling-ladder.js` / `.njk` | §9.9 |
| Rates, fees and product terms quoted in prose (lenders, cards, mortgages, savings rates, the rental page's reference rates) *(judgement)* | several | §9.10 |
| Market-structure facts quoted in prose (custody shares, ETF counts, holdings, pool concentration, national debt) *(judgement)* | several | §9.10 |

### 0.3 Semiannual

| What | Where | § |
|---|---|---|
| Legal and tax status statements, plus dated deadlines (next: the broker-relief notice ends **2026-12-31**; review Spend and Replace by early December) *(judgement)* | several | §9.11 |
| DATA_AUDIT rows whose "Next due" has arrived (the report lists them, and those due within 30 days as SOON) | `DATA_AUDIT.md` | the row |
| Real-estate price, rent and cost defaults | `bitcoin-vs-real-estate.*`, `bitcoin-vs-rental-property.*` | §9.3 |

### 0.4 Annual

| When | What | § |
|---|---|---|
| January | Annual data (`homeData`, `btcData`, `csData`, `incomeData`, `mortgageRates`) and every year-bounded figure, range, input minimum, axis label and age string (the full list is in §11), then the static chart image built from them (`bitcoin-vs-house-prices.png`) | §11 |
| Quarterly (Jan, Apr, Jul, Oct) | Bitcoin's Yearly Lows: rebuild the stored daily closes and block heights (`python3 scripts/build-btc-daily-history.py`) | §11 item 9 |
| February | Strategy's return-of-capital classification for the prior year | §7.5 step 6 |
| March | Gold's supply growth (DATA_AUDIT I-5): the WGC's year-end above-ground stock and the year's mine output, usually out by March. Recompute growth (output ÷ opening stock), the doubling time and the stock-to-flow; if the rounded figures move (1.7%, 41 years, about 60), update the five pages in §0.7 and both source notes, which quote the tonnages | DATA_AUDIT I-5 |
| May | Demographia affordability (both copies) | Annual: Demographia |
| November | Power Law exponent survey, with the PL-1 recheck | §1 |
| October | Bitcoin's Spikes snapshots: peak-buyer recovery (Nasdaq, Nikkei, gold, nominal and real) and the unit refits, in `src/_data/spikeSnapshots.json`; re-pull FRED and the World Bank gold series, update DATA_AUDIT SP-4 and SP-5, and update the `spikesQA()` snapshot expectations in `bitcoin-spikes.js` with them | DATA_AUDIT `bitcoin-spikes` |

### 0.5 Event-driven

When one of these happens, run its list in §12: a **new all-time high**; the **bear market ends** (a cycle low is confirmed); the **halving** (next about April 2028); a **Strategy capital event** or STRC rate change; **legislation** passing or failing (CLARITY, PARITY, Lummis); a **standing claim** ("never", "every", "no window") that the latest data could falsify, checked at every refresh.

**Price is below the floor, or a floor episode is open** (added 2026-11-19; first use November 2026)
- The Bitcoin Floor: read the status box and the note under the hero on the live page. The day count comes from daily candles fetched on load (Coinbase, then Kraken); if it reads "did not load" on two visits, check both endpoints from the site's origin.
- Dated sentences written in the November 2026 pass, each to re-read at every refresh until the episode closes, then rewrite as history: the Floor page's record lead, its "What the floor is" lead (added 2026-11-21), falsifier paragraph and two FAQ answers (and their JSON-LD); Discount or Premium's never-reverts sentence ("through October 2026 price went beneath the 0.42× floor only briefly", added 2026-11-21); Borrowing Against Your Stack's zone hint and two check details, and The STRC Mechanism's "If bitcoin doesn't recover" row (same dating, 2026-11-21); `what-would-change-my-view.njk` item 1 (shared by Floor, Power Law, Spikes); The Power Law's hero paragraph and the "two ways this model could break" paragraph; Disciplined Rebalancing's "asymmetry is real" paragraph; The Bitcoin Retirement's Math-tab floor sentence; Discount or Premium's floor note; the Retirement Stress Test's "sampled record before November 2026" strings.
- Bitcoin vs. The Stock Market: the §1 "As of" callout is live since 2026-11-21 (`renderAsOfCallout`), so there is nothing to rewrite; check it reads the same multiple as the caption under the chart. Its bottoms range (0.41–0.66×) is the §1 prose's, dated through October 2026: if this episode's low is added to that prose, update both.
- Live-price clauses that exist only while price is below the record (added 2026-11-21): The Rundown's position module and its "Times at the floor" card count the open approach from live price until `PL_DATA` contains it; The Power Law's test 1 adds a "below the floor today" line; the cycle-low sentences on The Power Law and The Bitcoin Horizon add "price is below all of them today". When the November samples land, check the Rundown's count now comes from the series (it should not change) and that the Floor page's fifth card agrees with it.
- The episode's depth is a daily-close fact the ~12-day grid may miss: the deepest close was 0.357× (14.9% under the floor) on 2026-11-20, a day the grid does not sample. After the refresh, check what the series' 2026 cycle low reads on The Power Law, the Horizon and Bitcoin's Spikes record table, and say "in the sampled series" wherever it reads shallower than the Floor page's note.
- Month-end closes that can falsify standing claims while price is this low (added 2026-11-21; **rewritten 2026-12-17**, branch `fix/standing-claims-december`). The claims now carry their basis and date. The Horizon §2 lead says "to the end of November 2026" on month-end closes, and its second paragraph gives the daily-close record (every close since 18 Nov under a close more than 64 months earlier; on 17 Dec, $44,771, a buyer from 8 Feb 2021 was under water) and the month-end condition (below March 2021's $58,918.83 in `BTC_MONTHLY`, Mar 2021 → that month becomes a 69-month-plus losing window). Bull & Bear's `.bb-empirical` box gives the worst month-end five-year hold (Nov 2021 → Nov 2026, about 1% a year, `#bbWorstHold`), the daily five-year losses (Dec 2022 / Jan 2023 from the Dec 2017 top, up to −15.4%; 15 days since 14 Nov 2026, worst 5 Dec 2021 → 5 Dec 2026, −13.1%) and the four-year range on `BTC_MONTHLY` (118 holds since 2013: min 8.8%/yr Mar 2021 → Mar 2025, median 63.4%, max 172% Mar 2017 → Mar 2021; the old "every four-year hold averaged 60–120% (CoinMarketCap)" was wrong, 53 of 118 under 60%). **At each refresh:** check the December (then each) month-end close against March 2021 ($58,918.83) and the month five years earlier (December 2021: $46,306.45); if either falls, the Horizon's H2 "Sixty-four months", lead, `midMark` (js ~243 hard-codes 64), the homepage card (`index.njk` ~1742), For Podcast Hosts (~95), llms.txt and the Bull & Bear box move with it. Recompute the box's four-year figures when `BTC_MONTHLY` gains months, and re-date the "so far" counts.
- Lump Sum or Ladder In: "above the 0.42x floor about 97% of the time" (njk ~221) is a sampled-series figure; recompute when samples below the floor are added.
- When the episode closes or the tripwire fires: add the fifth episode card and its samples (§5.1), update `floorParityQA()` expectations for the episode list only, and regenerate the Dashboard OG card with `build-og-dashboard.py` (§6).

### 0.6 Nothing to refresh (computed at load)

The Dashboard, The Rundown, Discount or Premium, How Much Cash, Wait or Deploy Now, Disciplined Rebalancing (its QA is §5.1c), The Bitcoin Floor (its QA is §5.1), Bitcoin's Yearly Lows (the year in progress is live; its one stored step is January, §11 item 9; QA `[yl-qa]`), Bitcoin's Spikes (its record QA is `[spikes-qa]`, pinned to 2026-09-30; check the console line after a PL_DATA refresh, and never re-pin the fixture to make it pass), the Heatmap cells, the Calculators tiles, and the calculators on Compare Retirement Plans, The Bitcoin Retirement, Escape Velocity, the Stress Test, What Daily Conviction Bought, The Bitcoin Hurdle Rate, Allocation Sizing and Disciplined Rebalancing all compute from the shared series and the live price. The Bitcoin Retirement's quick answer (2026-10-20) is computed at build time from the latest PL_DATA sample and re-dated by every build, then recomputed at today's price in the browser; it has nothing of its own to refresh. Their prose, presets and year bounds are listed above where they can go stale. Start Here, Synthesis, Work With Me and Bitcoin Defined carry nothing dated.

### 0.7 Cross-page agreement (monthly)

The same fact appears on several pages; after each refresh they must agree:

- **Strategy's bitcoin count:** `BTC_HELD` (`bitcoin-fixed-income.js`) and the Tab II card, `STRC_DATA.btcHoldings`, and the rental page's treasury line and sources list. (On 2026-09-29 they read 845,050, 843,775 and 846,000; on 2026-10-14 all three read 848,250, as of 11 October.)
- **The STRC dividend rate:** one place since 2026-09-30, **`src/_data/preferredRates.json`** (`strc.ratePct`, `schedule`, `source`, and the file's `asOf` / `asOfLabel`; SATA beside it). Bitcoin Fixed Income's prose, tables, tax example (computed at build time by `src/_data/preferredTax.js`) and calculator, the rental page's `YIELD_RATES.strc`, and The STRC Mechanism's `STRC_DATA.rateAnnualPct` all read it (`components/preferred-rates.njk` injects it as `window.PREFERRED_RATES`). A change also needs: a new `rateHistory` row on The STRC Mechanism (§7.5), the rental page's STRC tooltip (by hand), and DATA_AUDIT BvRP-5.
- **Strategy's USD reserve and dividend bill:** `STRC_DATA.usdReserveB`, Fixed Income's Tab II card (*Reading right now*), its Mechanism cash-reserve card and The Risks §3 (Tab III is the dated June record), the rental page's bear-case paragraph and sources. All read $4.88B (11 October) on 2026-10-14.
- **Standing modelling figures quoted in prose:** the dollar's purchasing-power half-life and M2 growth (The Half-Life, The Bitcoin Fixed Share, The Bitcoin Migration, What Money Has to Be, Money Trees' `data.json`, The Gallery, the Melting Ice Cube's placeholder) use one set since 2026-10-14: **M2 about 6.5% a year over 50 years, half-life about 11 years** (DATA_AUDIT I-2, from FRED M2SL; CPI 3.5% gives about 20). Gold's supply growth and half-life are one set since 2026-10-18: **about 1.7% a year, about 41 years, stock-to-flow about 60** (DATA_AUDIT I-5, from the World Gold Council's 2025 figures) on The Half-Life (the card, the bar caption, the leak grid, the mining note and the source note), The Fixed Share (`0.017` in `the-fixed-pie.js`, the card, the legend and the source note), The Bitcoin Migration, What Money Has to Be and What Bitcoin Is (`concepts.json`).

---

## Standing practice: keep the chat-side doc cache in sync

- **Re-sync the Claude project's copies of the repo docs so the chat-side cache tracks repo truth.** The drafting chat works from project snapshots of these docs; when they drift from the committed versions, ideas get re-derived or duplicated and instructions reference stale state. The full procedure — trigger, doc set, steps, and naming hazards — is **§10 (Claude project mirror refresh)**; this note is the standing reminder (added 2026-07-30; procedure moved to §10 2026-08-02).

---

## Per-commit: Recent Updates strip on the homepage

The most frequent maintenance task on this list — not monthly. Every
user-facing commit should add a new entry to the top of
`src/_data/updates.json`. The homepage's Recent Updates strip
(between the hero and the insight carousel) reads from this file and
is the visible signal that the site is actively maintained. Keeping
it current is part of the editorial discipline, not a periodic task.

### What counts as user-facing

A change a reader could plausibly notice on a page they visit:
new chart or calculator field, relabeled scenario, new tooltip, new
section or page, new exploration, materially improved phrasing on a
visible element, fixed visible bug (e.g. wrong number shown).

### What does NOT count

Refactors, bug fixes for issues that weren't visibly broken to
readers, internal renames, build-system / config / dependency
changes, doc updates (DATA_AUDIT, SITE_GUIDE, TECH_DEBT,
STYLE_GUIDE, this file), JS scoping fixes that don't change
observable behavior, type-only fixes, monthly PL_DATA refreshes
(implicit — already covered by §1 below). When in doubt, ask:
*would a returning reader notice this on the page?* If no, skip
the entry; the journal in git history is enough.

### Entry format

Add to the **top** of the array (newest first):

```json
{
  "date": "2026-05-30",
  "display": "5/30/26",
  "page": "/some-page.html",
  "summary": "One-line description of what changed (≤140 chars)"
}
```

- `date` — ISO `YYYY-MM-DD`. Reserved for machine sort if we ever
  add it; not currently used for rendering.
- `display` — `m/d/yy` US format as shown in the strip. Keep
  consistent across all entries (single source: this format).
- `page` — deep link to the page the entry relates to. Pick the
  most relevant single page when a commit touches several. Use the
  full path with leading slash (e.g. `/bitcoin-vs-real-estate.html`),
  not the bare slug.
- `summary` — one declarative sentence in past or active tense
  ("Added X", "Clarified Y", "Fixed Z"). No leading dash or bullet.
  Cap at ~140 chars so the row fits two lines on desktop without
  truncation. Lead with the page name when it's not obvious from
  context, e.g. "Bitcoin vs. Real Estate calculator: …".

### Batching

One PR, one entry typically. If a single PR spans several unrelated
user-facing changes, add a single entry that batches them ("Bitcoin
vs. Real Estate: scenario clarifications, Real/Nominal toggle, and
? tooltips") rather than three near-identical lines. Reader-time,
not commit-history, is the audience.

### Retention

No expiration. The scroller in the strip handles arbitrary length;
older entries scroll out of the default 3-row view but remain
accessible. We do not prune. If the file ever crosses ~50 entries,
reconsider truncation — but not before.

### Sanity-check after committing

Build, then confirm the strip picks up the new row at the top:

```bash
npm run build && \
  grep -A2 'class="update-row"' _site/index.html | head -6
```

The first match should be the new entry. The strip itself is in
`src/index.njk` (search "updates-strip"); the CSS in
`src/_includes/_pageassets/index.css`.

---

## 1. Power Law canonical data — `src/_includes/_pageassets/shared/power-law-data.js`

The shared module is the single source of truth for the Power Law model
constants and the historical price series. Update both on each refresh.

### TODAY_DAYS and TODAY_PRICE — no longer monthly-refreshed

Both anchors now live in `shared/power-law-data.js` and self-update at page
load. **You do not need to touch them on the monthly refresh.**

| Constant | What it is | How it's set now |
|---|---|---|
| `TODAY_DAYS` | Days since the Bitcoin Genesis Block (3 Jan 2009) | Computed at load: `Math.floor((Date.now() / 1000 - GENESIS_TS) / 86400)` |
| `TODAY_PRICE` | Most recent USD BTC price | Seeded to the latest `PL_DATA` sample, then overwritten by `fetchTodayPrice()` (live spot from Coinbase, else Kraken, mempool.space or CoinGecko — SITE_GUIDE §40.2 — with the latest sample as the dated fallback) |

The only thing the monthly refresh now does for "today" is keep the
fallback fresh — and that happens automatically when you append a new
`PL_DATA` sample (below), since the fallback IS the latest sample.

### PL_DATA — the historical price series

Append new monthly samples to the trailing end of the `PL_DATA` array.
Format: `[days_since_genesis, price_usd]`. One sample per month is the
right cadence; daily samples produce a heavier file with no editorial gain.

When you add the sample for the current month, also verify the as-of
caption on the BvSM Power Law chart still reads accurately (see §3).

**Staleness guard (added 2026-07).** `shared/power-law-data.js` warns at load if the
latest `PL_DATA` sample is more than **45 days** behind today (one missed monthly
refresh + slack). It is **console-only, once per load, never user-visible**, and reads:
`[power-law-data] PL_DATA is N days stale (last sample YYYY-MM-DD). Run
MONTHLY_REFRESH_CHECKLIST §1.` If you see it in the console, the fix is this section —
append the current month's sample. A correct refresh silences it.

> **Why this refresh matters most when the network is down.** `fetchTodayPrice()`
> seeds and falls back to the **latest `PL_DATA` sample**. On a normal load the
> live spot (Coinbase first, then Kraken, mempool.space, CoinGecko) overwrites it
> within a second, so a stale seed is invisible. But when no source answers (a
> network or ad-blocker that blocks them all; on 2026-09-29 a fault at CoinGecko,
> then the only source, blocked keyless requests for most of a day and took the
> whole site to the fallback until the other sources were added) the site shows
> this fallback — labelled
> with its date, **"as of Sep 12"**, never "live" (the 2026-07 honesty fix, dated
> 2026-09-29). The date makes a stale refresh visible to readers: a fallback that
> reads "as of Jul 31" in late September says plainly that the series is behind.
> **A stale monthly refresh therefore degrades the fallback path first and
> worst:** in July 2026 the fallback sat ~$10K below spot because the series ended
> in April. Keeping this sample current is what keeps the fallback honest *and*
> close. Append at least the current month every refresh; if you can only source
> one price, source today's.

### Comparator series — `shared/tr-comparator-data.js` and `shared/btc-monthly-data.js`

Three more series to append each month, alongside `PL_DATA`. Registered as
`DATA_AUDIT` EQ-1 / EQ-2 / BTC-M-1 on 2026-09-16, the day both files were
replaced: until then the equity series were straight-line interpolations
between annual endpoints, `BTC_MONTHLY` was hand-entered with five wrong recent
months, and neither file was in this procedure — their headers pointed at a
"§5" that had long since become "Verification after refresh". This subsection
is what those headers now point to.

| Series | File | Sampling | Source |
|---|---|---|---|
| `SP500_TR_DATA` | `tr-comparator-data.js` | **Day-28**: `^SP500TR` close on the last trading day on or before the 28th | Yahoo Finance `^SP500TR` history |
| `NDQ_TR_DATA` | `tr-comparator-data.js` | **Day-28**: QQQ dividend-adjusted close, rebased so 2010-01-28 = 1886.70 (the NASDAQ-100 level that day). Net of the fund's 0.20% fee — a conservative bias | Yahoo Finance `QQQ` history, *Adj Close* column |
| `BTC_MONTHLY` | `btc-monthly-data.js` | **Month-end**: last daily close of the calendar month (UTC) | Yahoo Finance `BTC-USD` history |

**Two sampling conventions — never mix them.** The equity series are Day-28
because the heatmap and BvSM interpolate between samples; the bitcoin series is
month-end because the Horizon and Gallery rolling-CAGR computations key on
`YYYY-MM`. A month-end value in the equity series, or a Day-28 value in
`BTC_MONTHLY`, is a silent error — both would parse and both would be wrong.

**Appending, one row per series per month:**

1. `SP500_TR_DATA` — `["YYYY-MM-28", close]`, the `^SP500TR` close on or
   before the 28th. The row is always dated the 28th even when the sample is
   the 26th or 27th; consumers never assume an exact day.
2. `NDQ_TR_DATA` — same date rule, but **append by ratio, not by level**:
   Yahoo restates QQQ's *entire* adjusted-close history at every distribution,
   so a fresh pull will not match the committed levels. Take the new month's
   and the previous month's adjusted closes *from the same pull* and append
   `previous committed row × (new adj close ÷ previous adj close)`. Every
   ratio between two dates is what the pages use; the level is cosmetic.
3. `BTC_MONTHLY` — `["YYYY-MM", close]`, the last daily close of the month.
   Sanity check against `PL_DATA`'s nearest sample: a gap beyond ordinary
   daily movement (10%+) is a finding, not a rounding difference — that is
   exactly how the 2026 errors were caught.
4. Bump the row counts and "through" months in each file's header comment.

**Hash rate: `HASH_WEEKLY` (`shared/hash-rate-data.js`, from 2026-10-18; DATA_AUDIT HR-1).** Re-pull the whole series, never append: `https://api.blockchain.info/charts/hash-rate?timespan=all&format=json&sampled=false` (reachable from the build sandbox), weekly means of the daily values in 7-day blocks counted from the genesis block, weeks with at least 5 days, EH/s to 4 significant figures (the file header has the method). Blockchain.com revises recent days, which is why it is replaced whole. Then open `/bitcoin-hash-rate`: every figure is live; read the verdicts. The freshness report checks the last week.

**Gold: `GOLD_MONTHLY` (`shared/gold-monthly-data.js`, from 2026-10-18; DATA_AUDIT GLD-1).** One row a month, `["YYYY-MM", dollars]`, the World Bank's monthly gold average in whole dollars, from the Bank's `CMO-Historical-Data-Monthly.xlsx` (sheet *Monthly Prices*, column *Gold*; the Bank posts the previous month in the first days of each month, and the URL's year segment changes each January: find it from the Commodity Markets page). Check the last three stored months against the new file too: the Bank revises. Then open `/bitcoin-in-gold` and read the page: every figure is live, but the prose around *Why the lines parted* describes gold's 2024–26 run and should still read true, and the two-readings paragraph shows only while the gold multiple is below 0.75×. The freshness report checks the series.

**The right edge of two charts depends on this.** The heatmap and the BvSM
wealth chart take their **end date from the last `SP500_TR_DATA` row**, not
from `PL_DATA` or today's date. A missed append here freezes both charts at
the last equity sample regardless of how fresh everything else is — they sat
at 2026-05-28 from May to September 2026 for exactly this reason. If either
chart's right edge is behind the current month, this is the section.

### Annual: Power Law exponent survey — external pairs (piggyback the PL-1 recheck, due 2026-11-02)

The Tab 1 exponent survey (Power Law v2, item b) plots competing coefficient
sets from external sources. At the **PL-1 coefficient audit (DATA_AUDIT, next
due 2026-11-02)**, re-verify these against their live sources in the same pass —
they were taken from the v2 build prompt + in-repo records at ship, not freshly
fetched, and the sites are JS-rendered dashboards that move:

- **PL-4 BitcoinPower.law** — `a=10⁻¹⁶·⁴⁹³ (≈3.2×10⁻¹⁷), b=5.68` — https://bitcoinpower.law/
- **PL-5 bitcoinretirement.net** — `a=1.0117×10⁻¹⁷, b=5.82` — https://bitcoinretirement.net/
- **PL-6 b1m.io / Fred Krueger** — `b=5.566` (a not published) — https://b1m.io/

If a source has refit, update the `PAIRS` array in `the-power-law.js` (exponent
survey IIFE) and the matching DATA_AUDIT row. This is **annual**, not monthly —
listed here because the PL-1 audit is the natural carrier. The canonical
`PL_A`/`PL_B` stay pinned regardless; the survey is presentation-only.

## 2. Page-level TODAY constants — none remaining

**Per-cycle (event-driven, not monthly) — Bull & Bear Cycles status framing.** `src/_includes/_pageassets/bull-and-bear-cycles.js` hard-codes the `CYCLES` table of *documented daily-close* peak/trough extremes (register figures, not live-computed) and treats **2025 (peak $126,198, Oct 6 2025) as the ongoing bear**. The live status, table, and overlay all compute off that peak. Two triggers change the framing and need a manual edit: (a) **a new all-time high above $126,198** — the 2025 entry is no longer a bear; add the resolved 2025 trough and open a new ongoing cycle; (b) **the 2025 trough resolving** (a confirmed bottom) — fill `troughDate`/`trough`/`ddPct`/`recovery` for the 2025 row and flip `ongoing` off. Everything else (drawdown-from-peak, days-since-peak, rank, volatility) is computed live from the shared series and needs no edit.

*Three things on this page carry review flags:*
- **Live-status state copy + thresholds (event-driven).** The panel is a Power-Law-anchored state machine (`renderLive` in the page JS) covering deep-bear / recovery / near-ATH / new-ATH / extended-above-trend, driven by `fromPeak` and the price/trend `ratio` (thresholds `ST_EXTENDED`/`ST_DEEP`/`ST_RECOVERY`/`ST_NEWHIGH`, documented inline). It self-updates for price, but when Bitcoin first enters a regime the page hasn't been seen in (first new-ATH after this build, first sustained extension above trend), **verify the correct state fires and its copy reads accurately**, and tune the thresholds if needed.
- **CLARITY Act / regulatory paragraph (time-sensitive).** In "The pattern → Unproven," the copy states the CLARITY Act passed the U.S. House (July 2025) and cleared Senate Banking (May 2026) but is **not law "as of mid-2026,"** and that the SEC + CFTC jointly classified Bitcoin a digital commodity (March 2026). **Recheck this status at each monthly refresh** (still pending? passed? failed?) and update the "as of mid-2026" wording.
- **Point-in-time bear figures (snapshot data).** Figures like Galaxy's cost-basis-43.7%-of-ATH and reflexive-floor numbers, VanEck/Fidelity CAGR figures, and the analyst bottom-estimate clusters are as-of snapshots. Refresh or generalise them when the cycle resolves; do not present a stale snapshot as current.

**Annual (not monthly) — Risks to Bitcoin time-anchored facts.** `src/risks-to-bitcoin.njk` opens with "Bitcoin is seventeen years old," "As of 2026," and a claim that bitcoin holds the overwhelming majority of proof-of-work hash power. Update the age and year each January, and re-confirm the PoW-dominance claim against current data (it has been true and widening, but verify). This is a yearly task, flagged at launch (SITE_GUIDE §28).


Historically a few pages kept their own `TODAY_DAYS`/`TODAY_PRICE` copies
that needed lockstep updates. As of 2026-05-28 those copies have been
removed; every page that anchors to "today" now reads the shared globals
from `power-law-data.js`, so cross-page disagreement is no longer possible
by construction.

If a future page introduces a local copy, surface it here and prefer
deletion in favor of the shared globals — the cross-page consistency
guarantee depends on a single source.

**`/the-rundown` adds ZERO items after v2 — re-confirmed 2026-09-05.** The
page's own §1 fence is that it adds nothing to this checklist, and v2 grew it
by a great deal (reader inputs, an intent router, ten snacks, a live standfirst,
a state-aware position module) without breaking that. Verified rather than
assumed, by scanning the template and the page script for baked figures:

- **The inputs are session or device state**, never content. The retirement
  year, target income and chosen question are the reader's; the stack is
  session-only and stored nowhere. None of it is authored copy, so none of it
  can go stale.
- **Every snack computes at render time** from the shared modules
  (`power-law-data`, `channel-entries`, `ladder-advantage`,
  `reversion-durations`, `return-window`, `retirement-engine`). Nothing is
  transcribed from another page — the §1 "echo, not a copy" rule is what keeps
  this true, and it is why a figure moving on a source page moves here for free.
- **The dated standfirst is generated, not written.** It prints the client date
  and the live multiple on load (`STYLE_GUIDE §10.9`), so it is self-updating
  by construction — the opposite of the BvSM as-of callouts, which are
  hand-edited and *do* carry a line in §3.
- **The only literals in the template are definitional constants** — `0.42×`,
  `1.00×`, the `1%` graze band, the `20%` drawdown threshold. Each changes by a
  published act, not by a data refresh. The one static tooltip figure that had
  crept in was removed on 2026-09-05 under `STYLE_GUIDE §10.8`.
- **The OG card is brand-forward and carries no figure** (`OG_SPEC_THE_RUNDOWN.md`),
  so it does not enter §6's regeneration list either.

The A3 timeline agreement check in §5.1 is the page's **only** appearance in
this document, and it is a confirmation step on someone else's edit rather than
a refresh task of its own.

Sanity-grep to confirm no copies have crept back in:

```bash
grep -rn "^[^/]*\bvar (TODAY_DAYS|TODAY_PRICE)" src/_includes/_pageassets/
# Expected: only the declarations in shared/power-law-data.js
```

## 3. As-of date strings in callouts and chart captions

Hardcoded date strings that appear in callout boxes and chart sub-captions.
These tell the reader the data freshness of the page they are reading;
stale strings undermine the editorial discipline of the page.

Grep across the repo to find every instance:

```bash
grep -rni "as of\|through mid-\|through late-\|through early-\|through [a-z]* 20[0-9][0-9]" src/*.njk
```

Case-insensitive on purpose: the case-sensitive version of this grep missed
"Through August 2026" on Bitcoin vs. the Stock Market (found 2026-09-29).
`scripts/data-freshness.py` lists every dated string with its age, which is the
quicker way to see which ones are due. Bitcoin vs. the Stock Market's §1
callout also carries **hand-typed values** (the multiple, the floor and trend
prices): recompute those, don't just re-date them. Its §3 callout (the gap to
trend above the forward projection) is written by the page from the latest
sample since 2026-10-14 (PR C), so it needs no edit; check that it reads right.

Known patterns to expect:

- **As-of callout boxes** — uppercase label `AS OF [MONTH] [YEAR]` above
  the body text. Used on BvSM §1 (Power Law context) and §3 (forward
  projection context).
- **Chart freshness captions** — sentence-case `through mid-[Month]` or
  `through [Month]` beneath a chart. Used to indicate the trailing edge
  of the plotted data.
- **In-prose date references** — phrases like *"in May 2026"* or
  *"as of [Q] [Year]"* that anchor the prose to a specific moment.
  Update these to match the current month.

Update every instance to the current month-year. Bump even the in-prose
references if they would otherwise read as historical when they describe
the present.

**How Much Bitcoin? — risk-free rate as-of.** `src/how-much-bitcoin.njk` carries
"Risk-free rate held at **4.0%** (short Treasury yield, June 2026)" and
`src/_includes/_pageassets/how-much-bitcoin.js` carries the matching
`var R = 0.04`. Update BOTH together when short rates move materially
(±50bp); the month string updates whenever the rate does. The Power Law
preset inputs need no refresh — they compute live from the shared globals.

**Bitcoin as Collateral — the "as of [Month] 2026" string and the $100 table** (last refreshed 2026-10-14, "as of October 2026").
`src/bitcoin-as-collateral.njk` carries two coupled things that stale together
and must move together:

1. The Gap tab's `Figures as of October 2026.` line, and the same tab's
   CLARITY Act status (since the 2026-10-14 refresh it records the 15 Sep 2026
   cloture vote, failed 49–50, and the motion to reconsider; nothing new as of
   2 Oct 2026, per Orrick) and the Basel line (the Committee's targeted review
   expects an update by end-2026, BIS release of 1 Oct 2026).
2. The **$100-of-collateral table** it labels — the bitcoin loan row
   (`$40–60` / `≈9–14% APR`; checked against `/bitcoin-lenders`' data, read
   30 Sep–1 Oct 2026), the mortgage `≈7.4%` (PMMS 7.40%, 8 Oct 2026; was
   `≈6.6%` in August), the Reg T margin `≈5–8% (tiered)` (IBKR Pro 4.38–5.38%,
   Lite 6.38% on 2026-10-14, after the Fed's 16 Sep move to 3.75–4.00%), the
   repo `≈0.5%` haircut, and India's gold-loan LTV caps, `75–85%` by loan size
   (RBI Lending Against Gold and Silver Collateral Directions, 2025, in force
   from 1 April 2026; was "75%").
   The margin band is **best-commonly-available, matching the repo row's basis** — the
   "(tiered)" parenthetical is load-bearing, because small retail balances pay 10–11%
   base under $25K and the band would otherwise read as universal.

The loan-market rows are the fastest-staling numbers on the page and the page
says so in print, which means a stale month string here is a broken promise
rather than cosmetic drift. The **2026 Q3 row of the rate & LTV series** in The
Practice tab quotes the same LTV and rate ranges — if the table moves and the
series row does not, the page contradicts itself in two tabs. Check both, always.

```bash
grep -n "as of [A-Z][a-z]* 2026\|as of \[Month\]" src/bitcoin-as-collateral.njk
```

## 4. Conditional disclosures and percentile markers

Pages that compute and display a *current* state value — e.g., *"bitcoin
is currently 0.59× trend (41% below)"* — typically derive this from
`TODAY_DAYS` and `TODAY_PRICE` at page-render or page-load time. Once §1
and §2 above are updated correctly, these should refresh automatically.

After updating constants, spot-check the live page to verify the derived
values read correctly:

- BvSM §1 — *"As of [date]"* callout with multiple-of-trend value (live since 2026-11-21: written from the live price, dated with the day of the price it uses)
- BvSM §3 — *"As of [Month]"* callout with forward-projection anchor (live since 2026-10-14: the month, the gap and the trend price come from the latest sample)
- BvSM page header — any in-prose current-state references
- BAYB §1 — *"As of [Month]"* callout below the CAGR-vs-rates chart with
  trend CAGR (~46% currently), realized CAGR (~13% currently), and
  trend-multiple gap clause. Self-computing from PL_DATA's last sample
  at page load — refresh confirmation is *"the date in the callout
  matches the current month."*

If a derived value reads wrong, the most likely cause is a per-page TODAY
constant that wasn't updated in lockstep with the shared module.

## 5. Verification after refresh

Quick post-refresh checks to confirm everything's coherent:

1. **Grep for any remaining "old month" string** — easy to miss one.
   `grep -rn "[Pp]rior_month_name" src/` should return no matches.
2. **Load BvSM live** — verify the §1 Power Law chart shows the "you
   are here" pulse at the actual current price level, the as-of callouts
   read with the current month, the chart caption shows the right
   trailing date, and the §3 forward projection anchor is correct.
3. **Load BAYB live** — verify the §1 CAGR-vs-rates chart's as-of
   callout date matches the current month, the trend CAGR value reads
   in the 40–50% range (gradually decreasing as bitcoin's day-count
   grows), and the realized CAGR value matches the trailing-4-year
   computation against the new PL_DATA sample.
4. **Load Power Law live** — same checks against this page since it
   shares the model.
5. **Cross-check pages** — Bitcoin Retirement, Disciplined Rebalancing,
   BvRE, and any future page that uses the shared Power Law model
   should all show the same "you are here" position.
6. **Load The Bitcoin Floor live and read the console** — see §5.1. This one
   is not cosmetic: it is the only check here that can tell you the historical
   record itself has changed shape.
7. **Confirm the live price loads** — open `/dashboard`: the price tile should
   read **"Today (live)"** and name its source ("Live price from Coinbase, …").
   If it reads "Price as of …", no live source answered: check the console and
   whether a source is failing or has changed its terms (on 2026-09-29 a fault
   at CoinGecko blocked keyless requests for most of a day). The sources and their order are
   `LCS_PRICE_SOURCES` in `shared/power-law-data.js` (SITE_GUIDE §40.2).

### 5.1 The Bitcoin Floor — `[floor-qa]` after a PL_DATA refresh

`/the-bitcoin-floor` logs a single line to the console on every load:

```
[floor-qa] pass — parity fixture …, 4 episodes verified against the series.
```

The episode half of that assertion compares the page's four hand-authored
approach cards against `computeEpisodes()`, which derives them live from
`PL_DATA` under the unified visit definition (within 1% of the floor or below,
>100-day gap starts a new episode — the page's method note states it, and The
Rundown echoes it). A refresh can therefore turn this red, and **what the
failure means depends on which assertion broke.**

**An `open` failure is the tripwire working, not a regression.**

```
episode 2026 open false ≠ true
```

means the July 2026 approach **has closed** — the new samples put price back
outside the band, so the episode now has an "after" and, in time, an outcome.
The page is correctly refusing to keep showing a card that says *no outcome
yet* about an episode that has one. Do this, in order:

1. Set `open: false` on the `2026` entry in `EPISODES`.
2. Fill in `to`, `samples`, `spanDays` and `bracketDays` from the failure text
   and the derivation (`computeEpisodes()` returns all four).
3. `xt24` / `gap24` stay `null` until **24 months after the episode's deepest
   close** have actually elapsed — a closed episode with no outcome is a
   legitimate state for up to two years. Do not estimate one. **The parity
   check enforces this in both directions, measured on the series rather than
   the clock** (corrected 2026-09-13 — until then this step claimed an
   enforcement the code did not have: `[floor-qa]` failed *any* closed episode
   without a `gap24`, so steps 3 and 6 could not both be satisfied). The window
   has arrived when the last `PL_DATA` sample sits at least `OUTCOME_WINDOW_D`
   (730.5 days) past `deepestOn`; before that a filled-in outcome fails the
   check, and after it a missing one does. `samples` and `bracketDays` are
   asserted too (also added 2026-09-13; neither was checked before). When the
   window arrives, derive the outcome **by the FL-1 method in `DATA_AUDIT.md`**
   — that row is an open item precisely because the published outcomes do not
   reproduce by naive interpolation.
4. Rewrite the card body: it currently opens *"the only one on this page with
   no outcome"*, which becomes false the moment step 1 lands.
5. Update the dependents the same commit changes them in every time — the FAQ,
   the section lede's *"two out of two"*, the *"third is still running"* clause,
   the reversion stats' exclusion note, and the tripwire paragraph. Grep
   `two out of two` and `still open` to find them.
6. Reload; the line must read `pass` again.

*Fired for the first time at the 2026-09-13 refresh: the July 2026 approach
closed (`bracketDays` 78; `xt24` / `gap24` due July 2028). Steps 4–5 describe
the copy as it stood then, since rewritten. The next `open` failure belongs to
an episode that does not exist yet, so expect an `episode count` failure first
— and treat it as the page event described below, not a number to bump.*

*The `episode count` failure came at the 2026-12-17 refresh: the November 2026 approach, added as the fifth card (`id: '2026b'`, open). **While it is open, every append fails `[floor-qa]` on its `to`, `samples`, `spanDays` and depth:** copy the new values from `floorParityQA().episodes[4]` into the entry, rewrite the body's dated figures, and re-read the section lead and "What counts as one approach" (the 108-day gap between July and November 2026 is stated there). When it closes, follow the `open` steps above.*

**Any other episode failure is a real finding.** A changed `from`, `to`,
`belowPct` or `spanDays` on a *closed* episode means the historical series moved
underneath a published card — investigate the data before touching the card.
An `episode count` failure means a **new approach has begun**, which is a page
event worth its own commit and its own card, not a number to bump.

**The Rundown's A3 module echoes this same set.** It computes its own timeline
from the same rule, so it follows automatically — but its copy claims *"same
rule, same episodes, same count"*, so if you edit the Floor cards, load
`/the-rundown` and confirm the timeline agrees before you close the refresh.

### 5.1a The Dashboard's reversion tile changing shape is AUTOMATIC, not a finding

Added 2026-09-05, alongside the Floor note above, because the two look alike
and only one of them wants your attention.

Since the tile moved to the **episode basis** (`SITE_GUIDE §47` v3.1) its N<3
branch is reachable: below about **0.40×** there are fewer than three completed
episodes at that depth, and the tile **stops publishing a median and a spread
and names the individual stretches instead** — *"the longer of the 2 completed
stretches on record — 5 mo and 20 mo. Too few to read a median from, so they
are named rather than averaged."*

**That is the thinness rule firing correctly.** A refresh that moves price
deeper, or that adds samples changing an episode's grouping, can flip the tile
into or out of that form with no code change and nothing to fix. Do not open an
investigation, and do not "restore" the median — a median over two episodes is
a statistic with the honesty removed, which is the whole reason the branch
exists.

**What WOULD be a finding, and the difference is worth holding.** The Dashboard,
`/discount-or-premium` and `/the-rundown` all read one scan
(`shared/reversion-durations.js`), so they cannot disagree about the count
unless something is wrong. If a refresh leaves them stating **different episode
counts or different completed/open splits**, that is a real defect — the local
port that used to allow it is retired, so a divergence now means the shared
module or its consumers have broken, not that two pages drifted.

**Check them in ONE page load if you check at all.** Every figure here derives
from `TODAY_DAYS`, which advances with the clock; captures taken minutes apart
differ by drift that is indistinguishable from a regression, and that has
already cost one round of investigation (`NEW_PAGE_CHECKLIST §11`).

### 5.1b The parity FIXTURE half of `[floor-qa]` — fix the anchor, never the constants

Added 2026-09-13, the day it first fired. `[floor-qa]` has a second half that
§5.1 does not cover: `floorParityQA()` re-grades the fixed entry set to the
published analysis's endpoint and asserts **63.8 / 65.1** (full set, n=26) and
**60.5 / 61.9** (modern set, n=20) ± 0.1pp. Until 2026-09-13 it computed that
endpoint from `PL_DATA`'s *newest* sample — which was the analysis's date only
on the day the constants were captured — so the first append after the analysis
moved the endpoint 43 days and +22.6% and realized read **69.28 against 63.8**,
with the constants right all along. It now anchors to
`ANALYSIS_PARITY.measuredOn` (2026-07-31), located in `PL_DATA` by exact date.

After a refresh, a `median realized` / `median trend` / `entry count` failure
from the fixture therefore means one of three things, and none of them is
"bump the constant":

- the anchor sample is missing or renumbered — its own failure line names the
  date (`parity fixture anchor 2026-07-31 is no longer in PL_DATA`);
- the historical series was rewritten under the anchor (a §1 edit to samples
  before 2026-08-01, not an append);
- `gradeTo()` or the entry rule (`entrySet()`, `MODERN_FROM`) changed.

**Fix the anchor or investigate the data. Never re-pin the four constants to
this month's numbers** — that converts a regression test into a snapshot and
adds a re-pinning chore to every refresh, which is the trap the moving endpoint
already was, one month later. The four figures reach the page through the
constants (`flParityRead`, the honesty-endpoint copy) as a measurement dated
2026-07-31, which is exactly what they are; a fixture failure is a broken test,
not a published error.

### 5.1c Disciplined Rebalancing — `[dr-qa]` after a PL_DATA refresh (fix the anchor, never the constants)

Added 2026-10-04 with DR v2 Stage A. `drQA()` (console-runnable on `/disciplined-rebalancing`, and run on every load as `[dr-qa]`) truncates the series at the **2026-09-30** sample, located by exact date, and asserts the §5 fixture: the three presets in an IRA and taxable (20% + NIIT) from 2011 and 2014 (±0.01×), Conservative's per-cycle sales and buy backs, the context shares (17% / 13% at or above 2×, 56% at or below 1×), the legacy `sell=80&rebuy=50` mapping, FIFO vs highest-cost vs average cost on a two-lot case, the deadline firing on the first sample at or past `cap × 30.44` days, and a clean bare load.

After a refresh, load the page and read the console line. Same rule as §5.1b: **if `[dr-qa]` fails, fix the anchor, never the constants.** A failure that names the anchor means the 2026-09-30 sample moved or was renumbered; a failure on a figure with the anchor present means the engine or the series under the anchor changed, which is a defect to investigate, not a constant to re-pin. The live figures on the page move with every refresh and are not asserted.

*Fired at the 2026-12-17 refresh on the legacy mapping (1.77 / 0.86 against 1.78 / 0.87): `parseParams` mapped `sell=80&rebuy=50` on the whole record while the rest of the fixture stopped at the anchor. Fixed at the anchor: `parseParams(p, asOf)` passes the anchor to `ratioAtPercentile`, from `drQA` only.*

## 6. OG image regeneration (product-forward cards)

The 2026-05-17 OG rollout introduced **product-forward OG cards** that
embed live chart screenshots in their composition (STYLE_GUIDE §6.15.2).
Seven cards in this family will visibly drift from current data after a
monthly refresh and should be regenerated:

| OG card file | Live visual embedded |
|---|---|
| `og-heatmap.jpg` | full heatmap grid, all entry months to today |
| `og-bitcoin-vs-the-stock-market.jpg` | the §2 wealth-curve chart |
| `og-the-bitcoin-retirement.jpg` | the projection chart with current-state annotations |
| `og-calculators.jpg` | the featured-row mini-renderers (which themselves embed live data) |
| `og-compare-retirement-plans-v2.jpg` | the paired balance curves for Plan A and Plan B (added 2026-08-26; bumped to `-v2` the same day after the copy review changed the page title and cut the legend to two entries) |
| `og-bitcoin-spikes.jpg` | the Tab 2 cycle range chart (`#spDecayChart`): each cycle's low and spike against trend, with the live upper-band caption (added 2026-10-04; the stats line is fixed copy: 14× in 2011, 1.19× in 2024, 43% above trend; recheck those if a new spike or a refresh moves them) |
| `og-bitcoin-hash-rate.jpg` | the hash-rate chart (`#hrHashChart`) with the three fits and today's dot; stats line fixed copy with no figure (added 2026-10-18; `--only bitcoin-hash-rate`) |
| `og-bitcoin-yearly-lows.jpg` | the lows chart (`#ylLinesChart`, default window: one calendar year): each year's lowest close since 2011 on log-log axes, the line through them and the year in progress as a ring (the trend and floor are off by default since 2026-11-30); title *Bitcoin's lows: the tightest power law*; the live pulse is hidden for the still; stats line fixed copy with no figure (added 2026-11-28; `--only bitcoin-yearly-lows`) |
| `og-bitcoin-in-gold.jpg` | the ounces chart (`#gbOzChart`): bitcoin in gold since 2011, the gold trend, the usual range and today's dot; the stats line is fixed copy with no figure (added 2026-10-18; `--only bitcoin-in-gold`) |
| `og-disciplined-rebalancing-v2.jpg` | the calculator's rules card (`#dr2RuleCard`): both sliders on the shared 0.42×–4× scale, marked with past spikes and lows, beside the results against HODLing; the script's `inject_js` hides the page's text blocks so it fits 1280×720 (added 2026-10-06 as `-v2` so X refetched after caching a failed fetch of the old card) |

Each card embeds `weeklyBtc` / `PL_DATA` / projection state, so each monthly
refresh advances the visible window by one month and changes the embedded
values. The homepage (`og-image.jpg`) was migrated to the brand-forward
family on 2026-05-17 — its glyph is static atmospheric artwork with no data
dependency, so it is excluded from this regeneration step.

**Regeneration is one command:**

```bash
npm run build-ogs       # or: python3 scripts/build-og-images.py
```

The script visits each page in headless Chromium, clones or screenshots
the live visual, composes the editorial chrome, downsamples to 1280×720,
and writes the seven updated JPGs to the repo root. Re-commit alongside
the monthly refresh commit (or as an immediate follow-up); the same
filenames are reused so no head-file or `.eleventy.js` changes are
needed.

**Brand-forward OG cards** (STYLE_GUIDE §6.15.1 — Power Law, BvRE,
WMHTB, Half-Life, Money Trees, Synthesis, Migration, Trilemma, etc.)
do NOT need this. Their composition is conceptual / atmospheric and
has no data dependency. Leave them alone during refresh.

**Dashboard OG card (`og-dashboard.jpg`) — `python3 build-og-dashboard.py` (since 2026-11-22).**
The card prints live figures and their date (JM ruling 2026-11-22, `SITE_GUIDE §47`).
Run the script from the repo root at every refresh, and whenever the zone word changes
(e.g. below the floor → near the floor): it reads the live Dashboard, refuses to build
from a fallback price, writes the card and bumps `?v=` on `og:image`/`twitter:image` in
`dashboard-head.html`. Commit both files, then verify
`curl -I "https://lastcoinstanding.com/og-dashboard.jpg?v=⟨stamp⟩"` returns `image/jpeg`.
It needs Playwright with a Chromium it can launch (`CHROME=/path/to/chrome` to use an
installed one); the drafting chat's sandbox has both.

**Static chart images (2026-10-20) — not OG cards, and annual, not monthly.**
`scripts/build-chart-images.py` writes crawlable PNG copies of live charts,
shown on their pages to save or share (SITE_GUIDE §14). One so far:
`bitcoin-vs-house-prices.png`, from Bitcoin vs. Real Estate's *BTC Required to
Buy the Median US House*. It runs on annual series, so it is rebuilt in January
with the annual data (§11 item 7), not with the monthly OG run. Verify with
`curl -I https://lastcoinstanding.com/bitcoin-vs-house-prices.png` →
`image/png`.

**Verification after regeneration:**

```bash
curl -I https://lastcoinstanding.com/og-heatmap.jpg
```

Must return `HTTP 200` with `Content-Type: image/jpeg`. Then validate
the social card preview via metatags.io or a draft tweet. X/Facebook
will cache the previous version; first new share triggers re-scrape, or
use [Facebook's debugger](https://developers.facebook.com/tools/debug/)
to force a fresh fetch.

## 7. Strategy (MSTR) snapshot values — Bitcoin Fixed Income, Tab II

The "Strategy at a glance" card on Tab II shows four snapshot fields plus one truly-live field. The treasury USD value updates live (BTC count &times; shared `TODAY_PRICE`) and doesn't need a manual refresh, but the four underlying snapshots and the "Reading right now" insight prose do.

For each value, verify against the source listed and update in the BFI files as needed.

| Field | Where it lives | Source to verify against |
|---|---|---|
| **BTC held** | `src/bitcoin-fixed-income.njk` (the `848,250` figure) AND `src/_includes/_pageassets/bitcoin-fixed-income.js` (`var BTC_HELD = 848250`) | The latest Strategy 8-K (primary). Cross-check CoinGecko's `/api/v3/companies/public_treasury/bitcoin` (keyless; the Strategy entry has `symbol: "MSTR.US"`; out for most of 2026-09-29 by a CoinGecko fault, working again 2026-09-30), bitcointreasuries.net or Strategy IR. |
| **mNAV** | `.njk` (`~0.8&amp;times;`) | SaylorTracker.com headline mNAV figure. Or compute: (MSTR price &times; shares outstanding) &divide; (BTC count &times; BTC price). |
| **Shares outstanding** | `.njk` (`~384M`) | Latest 10-Q "Diluted shares outstanding" or Yahoo Finance MSTR Statistics page. Basic, all classes. |
| **ATM issuance** | `.njk` (`Active` value cell + sub-text) | Latest 10-Q ATM disclosures + 8-K announcements for new facilities. Phrase as `Active` or `Paused` with a brief structural note. |
| **Reading right now insight prose** | `.njk` `.sg-insight-text` paragraph | Rewrite when mNAV crosses ~1.0&times; (issuance accretive vs dilutive boundary) or ATM status changes (Active &harr; Paused). Stable otherwise. |
| **As-of date** | `.njk` footer (`Snapshot as of October 2026`) | Update to the current month/year whenever any other field is refreshed. |

**Critical**: the two BTC count locations on this page (the visible cell text in `.njk` AND the `BTC_HELD` constant in `.js`) MUST stay in sync. Otherwise the displayed BTC count and the live USD value will drift apart.

**There is a THIRD location off this page** (found 2026-09-13, when it had drifted to a different figure again): `src/bitcoin-vs-rental-property.njk` states the treasury in prose (“Strategy currently holds **N BTC** as of …”) and repeats it in the sources list at the foot of the page, alongside the USD Reserve figure. Grep the BTC count sitewide rather than trusting this list — `grep -rn "84[0-9],[0-9]\{3\}" src/` — and fix every hit in the same edit.

**`/bitcoin-vs-rental-property` dated figures (added 2026-09-27; DATA_AUDIT BvRP-1–8, 14–15, 18).** Refresh these with the Strategy block, from EDGAR, and update the as-of dates in the body, the Methodology list and DATA_AUDIT in the same edit:
- Strategy BTC holdings, USD Reserve, and the published "Annual interest + preferred dividends" from the latest MSTR Investor Briefing (SEC FWP filing). When it changes, recompute the three coverage tiles: holdings × $100K / $50K / $30K ÷ that figure.
- The convertible-note stress point (paraphrased from the latest quarterly results presentation; currently Q2 2026, p.11). Update it when the Q3 deck lands.
- STRC rate and schedule. **The rate lives in `src/_data/preferredRates.json` (§0.7, since 2026-09-30)**, which `YIELD_RATES.strc` in `src/_includes/_pageassets/shared/real-estate-model.js` reads (its literal is only the fallback); see §9.3a. The calculator, the Path 4 label, the slider hint and the $500K example's rate cells all read it. By hand, only the STRC tooltip in `src/bitcoin-vs-rental-property.njk` ("Paying 12.00% annualized…").
- STRC's next rate announcement: none by 2026-09-30 11:00 PT (12.00% held since July); check at each refresh (DATA_AUDIT BvRP-5).
- **Verify after any rate change:** open either page with `?qa` and run `await rePairQA.all()` in the console. The hashes will change; that is expected. The identity checks must still pass. Record the new ones in the refresh commit.
- Convertible notes outstanding.
- SATA rate and schedule; Strive BTC holdings and the STRC shares in its reserve.
- SATA's rate is `preferredRates.json` `sata.ratePct` (§0.7), read by `YIELD_RATES.sata`; by hand, only the SATA tooltip.
- Monthly until the Ledn US LLC transition settles (from October 2026), then semiannually: the Ledn Growth Account rates (rendered page, not the HTML placeholders) and whether US residents are eligible. Since PR 4d the calculator doesn't use Ledn (the slice is generic stablecoin lending); Ledn is a row in `YIELD_RATES.verifiable` (§9.3a) and an example in the CeFi prose.

If the values haven't materially changed (BTC count moved &lt;1%, mNAV moved &lt;0.1&times;, ATM status unchanged, insight prose still accurate), the only required update is the as-of date.

## 7.1. Bitcoin Fixed Income beyond the Tab II card (MONTHLY, from 2026-09-29)

§7 covers the "Strategy at a glance" card only. The rest of the page quotes the same company's figures in about a dozen other places, and on 2026-09-29 they had drifted: Tab III still read June 6 and contradicted the card (it said the ATM was paused, cash ~$900M; the card said Active, ~0.8× mNAV and the reserve was $5.04B), and the page presented STRC at 11.5% after the rate had moved to 12%. Refresh these with §7, from the same filings, in the same commit. Line numbers are as of 2026-09-29.

- ~~**Tab III "Where we are now"**~~ **Became a dated record on 2026-09-30 (JM's ruling): "Where things stood on June 6, 2026", not refreshed, pointing to The STRC Mechanism for current figures. Leave it as it is.** Was (`bitcoin-fixed-income.njk` ~484–517): It is dated ("As of Friday, June 6, 2026. This snapshot is refreshed monthly") and carries the bitcoin price and its distance from the high, STRC's price and implied yield, SATA's price and rate, the mNAV reading, cash and months of runway, dividend arrears, ATM status and the month's actions. Rewrite it from the latest 8-K and check the weekday matches the date (June 6, 2026 was a Saturday). `scripts/data-freshness.py` reads this date.
- **Every STRC rate on the page** now comes from `src/_data/preferredRates.json` (§0.7, 2026-09-30); nothing to edit here by hand except the payment-frequency row in the Tab II table (njk ~219) when the schedule changes. Was: the card "11.5–13%" (njk ~87), the table's "Current dividend rate" (~218), the prose at ~160, 172, 245, 373, 388–389 and 773, and `PATHS` in `bitcoin-fixed-income.js` (~76–80; the path buttons are at njk ~604–607). They must equal `YIELD_RATES.strc` and `STRC_DATA.rateAnnualPct` (§0.7). Check the payment frequency wording (monthly or semi-monthly) at ~160, 219 and 235 at the same time.
- **The Tab II capital-stack table** (njk ~218–227, 243): $7.98B, ~$35.6B, 2.93×, ~44 years, $44–62B, ~$1.08B, 843,738 BTC, and Strive's count.
- **"As of Q1 2026" capital structure** (njk ~285–361): move to the latest 10-Q when it lands.
- **Reserve, runway and dividend-bill prose** (The Mechanism's "The cash reserve" card; The Risks §3 and §4): updated 2026-09-30 to the $5.04B reserve (2026-09-20), the $1.70B annual bill and September's mNAV below 1.0×; on 2026-10-14 to the $4.88B reserve (2026-10-11). The buybacks are paid mostly from USD Cash, not the reserve (the 8-Ks of 5 and 13 October): say so wherever the prose names what funds them. Refresh with the rental page's Strategy block (DATA_AUDIT BvRP-2, BvRP-3) and the Tab II card.
- **Present-tense state statements** (njk ~476, 785 "ATM channel has frozen", 795 "has not" crossed 1.0×): rewrite whenever the state they describe changes.

The page's path reference rates (Treasury 4.3%, investment grade 5.5%, M2 6.5%, trend CAGR ~28%; njk ~72–116, 146, 383–390, 773) move slowly; check them quarterly under §9.10.

## 7.5. The STRC Mechanism — the `STRC_DATA` block (`/the-strc-mechanism.html`)

**Episode state: RESOLVED, POST-MORTEM (JM, 2026-12-01).** The page opens with a dated post-mortem of the June–October 2026 episode (`#post-mortem` in the `.njk`); its figures are closed and are **not** refreshed at the monthly review. The nav entry is retired (`explorations.json` group "Retired"; the entry stays so related links resolve). The live tools, `STRC_DATA` and the last-updated line are still refreshed monthly as below, and every review checks the **re-open watches (JM, 2026-12-26; the page prints them at `#sbEpisodeWatch`)**: (1) a preferred dividend not declared or not paid; (2) the preferred repurchase authorization exhausted and not raised, or Strategy saying it has paused buying; (3) the USD Reserve below 12 months of `annualObligationsB`. If one is met, set the group back to "Living on Bitcoin" and treat it as a live episode again, or a new one. **The earlier trigger, a close below $92, is retired:** STRC closed below it on six days from 4 to 16 December 2026 (low $87.06 on 4 Dec) and was back at $98.76 on 24 Dec after $928.2M of buybacks in three weeks, so a price rule fires and clears with the buying. A price dip is logged as a line in the status paragraph, not treated as an event. At each review, restate the three watches' current readings in that paragraph (at the 8-K filed 2026-12-28: January dividends declared; $722.5M of the $5.0B authorization left; reserve $3.64B, ≈36 months of the derived $1.21B bill. Before: at the 8-K filed 2026-12-21, $965.1M left, reserve $3.66B).

**Cadence — at least monthly, and on events (JM, 2026-10-19).** This is the site's one live-episode page, so it is reviewed:
- **On the 1st of each month**, by a monthly scheduled task ("Monthly STRC page review") that works through this section and opens a PR for JM to review; it never merges.
- **Whenever Strategy files something that changes the page**: the next month's rate (usually an 8-K in mid-month), a shareholder-vote result, a change to the repurchase authorization, a dividend action, or a material statement about par. Check Strategy's 8-Ks on EDGAR at each review and fold in anything since `STRC_DATA.asOf`.
- **Every review moves the page's "Last updated" line**, even when nothing else changes (a quiet month reads as checked, not neglected). It is the front matter at the top of `src/the-strc-mechanism.njk`: `strc_reviewed` / `strc_reviewed_label` = the review date; `strc_filings_through` / `strc_filings_through_label` = the period end of the latest filing used, which **must equal `STRC_DATA.asOf`** (the page warns in the browser console if they differ).
- **Applied 2026-11-01:** the October 28 vote passed; STRC is paid daily from November 1 (`preferredRates.strc.schedule`, BFI's frequency row, the STRC status line and stat card, the rental page and the supply log all say so). **Pending as of 2026-11-01:** JM's direction on the episode (test (i) met for October, item 4 below); the December rate 8-K (≈ mid-November). **Pending as of 2026-12-01:** the post-mortem the page promises for early December (JM's direction; November's VWAP ≈ $98.17 is below $99, low close $93.60 on Nov 20, above the $92 re-open line); the January rate 8-K (≈ mid-December).

_Last refreshed 2027-01-01 (scheduled review), through the 8-K filed 2026-12-28 (period to Dec 27; no bitcoin bought, $242.6M of STRC bought back, $722.5M of the authorization left); December VWAP ≈ $93.96 estimated from Yahoo daily bars (22 sessions; closes $87.06–$99.30); lowest close since the Dec 26 review $98.66 (Dec 28); January's 12.00% hold (8-K Dec 16) now in `preferredRates.json`; `annualObligationsB` re-derived to $1.21B. Due at the February review: the February rate 8-K (≈ mid-January) and, if filed by then, the Q4 results' own yearly bill. Before that: 2026-12-26, through the 8-K filed 2026-12-21 (period to Dec 20), with the Dec 7, 14 and 16 8-Ks folded in. The yearly bill (`annualObligationsB`) is $1.24B since 2026-12-26, derived (DATA_AUDIT BvRP-3): re-derive it at each review from the STRC float until Strategy publishes its own. Before that: 2026-12-01 (scheduled review), through the 8-K filed 2026-11-30 (period to Nov 29), with the Nov 9, 16 and 23 8-Ks folded in (December held at 12.00%; authorization $4.0B; $1.0B moved from the USD Reserve to USD Cash); November VWAP ≈ $98.17 estimated from Yahoo daily bars (20 sessions; closes $93.60–$99.99). Before that, 2026-11-01 (scheduled review), through the 8-K filed 2026-10-26 (period to Oct 25), with the vote and Q3 8-Ks filed 2026-10-28/29 folded in; October VWAP ≈ $99.28 estimated from Yahoo daily bars (22 sessions; the same script reproduces August $95.45 and September $98.31). Before that, 2026-10-19, through the 8-K filed 2026-10-19 (period to Oct 18). Before that, 2026-10-14, through the 8-K filed 2026-10-13 (DATA_AUDIT STRC-2); the October VWAP and the episode test wait for the 1 November refresh. Before that, 2026-09-30, through the 8-K filed 2026-09-28. `sharesOutstanding` and `claimStack.strcNotionalB` are derived (the 10-Q's July count less the weekly 8-K repurchases) until a filing gives a newer count; `priorMonthVWAP` is estimated from Yahoo daily bars, Σ(typical price × volume) ÷ Σ volume, and labelled so on the page. The weekly 8-Ks list each week's repurchases, bitcoin bought or sold, and the USD Reserve and USD Cash: append a `buybackLog` row per week (avg = dollars ÷ shares), and rows to `fuelLog` / `supplyLog` for anything new._

This page is **deliberately episodic** (design doc `STRC_BELOW_PAR_DESIGN.md` §7; aging-policy comment at the top of `src/the-strc-mechanism.njk`). It examines a live episode — STRC trading below its $100 par — and the monthly refresh does more than update constants: it **decides whether the episode is still live**.

All dated constants live in **one object**, `STRC_DATA`, at the top of `src/_includes/_pageassets/the-strc-mechanism.js`. The price, effective yield, and the three coverage ratios recompute live from bitcoin spot; everything else is dated and refreshed here.

Each month:

1. **Refresh `STRC_DATA`** from the latest 8-Ks / press releases (primary sources, not aggregators):
   - `asOf` — set to the refresh date. This drives every "as of" badge on the page.
   - `price` — **AUTOMATED, do NOT edit by hand.** STRC's official daily close is refreshed by the `strc-daily-close` GitHub Action into `src/_data/strcClose.json` each market day (see §7.6 and `DATA_AUDIT` STRC-1). The `STRC_DATA.price` constant is only the fallback if the data file is ever absent; leave it.
   - `rateAnnualPct` + append any new `rateHistory` row (one row per change; the latest gets the "latest" badge automatically).
   - `priorMonthVWAP` — **populate this.** While `null`, the bracket dial honestly shows "populate at monthly refresh"; once set, the dial computes framework-recommended vs board-did vs posture.
   - `sharesOutstanding` — from the latest 8-K (net of buybacks). The page derives STRC notional from `sharesOutstanding × par` (single source of truth) and cross-checks the filed `claimStack.strcNotionalB`; keep both current so the console reconciliation gap stays small.
   - `claimStack` (converts, STRF, STRC notional), `btcHoldings`, `usdReserveB` (**the USD reserve**), `authRemaining`, and **operating cash flow** if/when it is displayed in the gauge — from the latest balance-sheet filing. These are the fuel-gauge constants and each visibly inherits the on-page "as of" badge, so refresh them **together** and bump `asOf` in the same edit; a stale reserve or op-cashflow figure is the drift JM flagged.
   - Append rows to `buybackLog`, `supplyLog`, `fuelLog` for any new disclosed action (append-only; newest last).
   - **The months-of-dividends figure is typed, not computed** (corrected 2026-09-29; this list used to say `usdReserveB` drives it). "≈ 25 months" appears in `the-strc-mechanism.js` (~56, 349, 351) and the page text (njk ~377, 383), and `RESERVE_IMPLIED_TOTAL_BILL_B` divides the reserve by that same 25 (js ~137). Updating the reserve alone therefore makes the "total preferred bill" grow with the reserve, which is wrong. When the reserve changes, take the annual bill from the filing, recompute months = reserve ÷ (bill ÷ 12), and update the divisor and every "25 months" together. (At the $5.04B reserve of 20 September 2026 and the $1.703B annual interest-plus-dividend bill of 23 August, it is about 35 months; preferred dividends alone would give more.)
2. **Re-verify the rate** and the dividend mechanics against the 424B5/CoD if anything changed (rate-setting mechanics are load-bearing for the rate lever).
3. **Re-run the build-verify reconciliation** (design §5): confirm `sharesOutstanding × $100 ≈ strcNotionalB`; recompute the STRC dividend bill from float × rate (do NOT inherit any "$1.2B"/"$1.8B" figure); confirm anything not independently reconciled still carries a visible `verify` badge (currently: the reserve-implied total preferred bill, and the company BTC-breakeven-ARR figure). The console logs the notional gap, the bills, and the coverage breakevens on load — glance at them.
4. **Decide the episode state** (design §7). **JM's test (2026-09-30):** the episode is *resolved* at the first of (i) a full calendar month whose VWAP (estimated from daily bars as `priorMonthVWAP` is) is at or above $99, or (ii) Strategy changing STRC's rate or stating that par has been regained. Then write the post-mortem and retire the nav entry, as below. **Re-open trigger:** the three capacity watches in the episode-state note at the top of this section (until 2026-12-26: a close below $92). On 2026-09-30 the episode stays *ongoing*: STRC closed $99.56 on 2026-09-29, inside the hold band for the first time, but September's VWAP was ≈ $98.31 and Strategy still holds 12% "until sustained, healthy trading near $100". JM's read: it feels resolved, so expect the test to be met soon; check it first at the October refresh. **2026-10-19 status: still ongoing, and it cannot resolve on test (i) or (ii) by November 1.** STRC closed $97.72 on 2026-10-16 after $99.5–99.9 the week before, so October's VWAP is unlikely to reach $99; and the 8-K filed 2026-10-16 already held 12.00% for November. Strategy also raised the preferred repurchase authorization to $3.0B (8-K filed 2026-10-19) and posted that its objective is for STRC to trade at $99–$100 over time. Next decision point: October's VWAP at the November refresh, then November's at the December one. **2026-11-01: test (i) is MET.** October 2026's VWAP, estimated from daily bars as `priorMonthVWAP` is, is ≈ $99.28 (≥ $99; daily closes $97.72–$99.99, the Oct 30 close $99.13 is ex the Oct 31 record-date dividend). Test (ii) is not met on a strict reading: no rate change (12.00% held for November), and the Q3 release (8-K filed 2026-10-29) says Strategy "returned STRC to health" and "STRC returning to strength" but also that 12.00% is held "to support STRC trading near its $100" and that it will keep buying "while STRC trades below $100", which is not a statement that par has been regained. The scheduled review did **not** write the post-mortem or retire the nav entry: that waits for JM's direction. The page's own description of the episode is typed into the intro (njk ~20 "persistent 12% discount", ~24 "recently traded below par", ~28 "13.9%"): check it against the latest close in `src/_data/strcClose.json` ($99.10 on 2026-09-28) whichever way you decide.
   - **Ongoing** → the live numbers carry it; leave the nav entry and this block in place.
   - **Resolved** (par regained, or a dividend action taken) → convert the page to a **post-mortem**, **retire the `explorations.json` entry** (nav sunset — reachability reverts to the parent + related links), and mark this block "resolved, post-mortem" here.
5. **GSC glance** — confirm `/the-strc-mechanism` is still indexed (indexed-count didn't drop); the URL is in `sitemap.xml` at weekly changefreq. (The old `/strc-below-par` 301s to it via `_redirects`.)
6. **ROC classification note** (STRC mechanism card + BFI tax paragraph): carries "calendar-2025, 100%, announced Feb 2 2026" — Strategy publishes each year's classification ~early Feb; when the next announcement lands, update both pages' year references and re-verify the IR link. Until then, confirm the claim still reads as a dated historical fact, not a standing promise.

`SOFR_FLOOR_PCT` (the illustrative floor for the "cut" dividend scenario in the lens) is a labelled stand-in, not a sourced constant — bump it toward the current 1-month term SOFR level when you refresh.

## 7.6. STRC daily-close Action — silent-death check (`strc-daily-close`)

The STRC price is now maintained by the site's first CI automation (SITE_GUIDE §42; `DATA_AUDIT` STRC-1). It is designed to fail **loudly** (a red run on fetch failure or the >25% fuse) rather than commit bad data — but a silently-broken source (Yahoo returning stale-but-valid data) or a disabled schedule would go unnoticed. **Each monthly refresh, glance at the Action's recent runs:**

- **GitHub → Actions → "STRC daily close"** (or `gh run list --workflow=strc-daily-close.yml`). Confirm it has run on recent market days and that runs are green (or that a red run has a known cause). GitHub disables `schedule` triggers after ~60 days of repo inactivity — if the whole repo has gone quiet, re-enable / re-dispatch once.
- Cross-check the on-page **"official daily close · as of <date>"** against the true last close; if the date is stale by more than a few market days, the Action has silently stopped — investigate the source (Yahoo keyless access can change) and fall back to a hand-updated `src/_data/strcClose.json` until fixed. Alternative sources are noted in `DATA_AUDIT` STRC-1.
- **Before concluding the Action has stalled, check `git log origin/main -- src/_data/strcClose.json`** (added 2026-09-13, after exactly this false alarm): a local branch behind origin looks identical to a dead scheduler — the bot's commits land on `origin/main` and the local file stays stale until you fast-forward. Also, the early-September runs each recorded the close of the market day *before* the run date, so a one-market-day lag on the page is the Action's normal behaviour, not staleness.

## 7.6. Borrowing against bitcoin: the lenders — the cards (MONTHLY, every card in full, `/bitcoin-lenders.html`)

Twenty cards in `src/_data/lenders.json`, each with `asOf` and `sources`. Rates on this page move more than anything else on the site (Ledn's standard rate rose 10.99% → 11.49% between March and September 2026; Strike's 7.75% floor left its calculator; APX cut its liquidation fee to 0% and moved to partial liquidation on 2026-08-25), so:

- **Start from the weekly watch (from 2026-10-05).** The `lender-watch` issue lists the cited pages whose term lines changed since the previous Monday, and the pages it couldn't read. Work through it first, then read the rest; close the issue when done. A hit is a lead, not a change: open the page and decide. The watch can't read Ledn's state list (use the desktop browser) or, some weeks, Coinbase's help centre; it skips the live markets on purpose (SITE_GUIDE §57).
- **Every check goes in the change log (from 2026-10-01).** `src/_data/lenderLog.json` drives the page's *What changed* section, the card badges (shown for 60 days) and each card's *Changes logged* line. After each re-read add **one `check` entry** even if nothing moved ("Monthly re-read: twenty rate lines checked against each lender's own pages; none changed" / "…; two changed"), plus **one `lender` entry per change** (`type` rate / terms / availability / launch / exit; `lender` = card id; `source` = the lender's page; text says from what to what; **`changes: [{field, was}]` names the card lines that moved**, so the card highlights them with the old value for 14 days) and give the `check` entry `lenders: [...]` when it covered only some cards, and set `nextCheck` / `nextCheckLabel` to the next due date. A card added or removed is a `page` entry. The build fails on an unknown lender id. Entry order doesn't matter; the index sorts by date. JM's rulings: a quiet month is logged, so it reads as checked, not neglected.
- **Monthly — every card in full (JM's ruling, 2026-10-01; was rates monthly, the full card quarterly).** Re-read each lender's own pages (the `sources` on the card) for every line: rate and rate note, LTV lines, cure windows, fees, terms, what happens at the end of the term (`end`, from 2026-12-04: renewal conditions and their LTV limits, renewal fees, what happens if the loan isn't repaid), minimums, custody and rehypothecation wording, state lists, track record. The fall chart (`#how-far`, from 2026-12-08) redraws itself from the cards' `ltv` lines, so it needs nothing unless a card's lines change shape: a card that moves between `trig.mode` auto and text gains or loses its `fallNote`, and each `fallNote` is re-read with its card. *December 2026: the lines at work* is a dated record and is not refreshed. Then keep *The rate isn't the cost* (`#rate-isnt-cost`) and the seventh FAQ in step: every figure in them is on a card (Strike's volatility-proof premium, the renewal and opening fees, the early-repayment and sale costs). The 2026-10-01 pre-read is why: three cards checked, two had moved or been incomplete in lines other than the rate (Strike's states, minimum and volatility-proof terms; Ledn's states). A change moves the card's `asOf` and gets a Recent Updates entry naming the lender and the move (so the UPDATED chip); a card brought into line with the lender's pages without a dated lender change is logged as `kind: page`, `type: updated` (the badge reads "Updated"; JM 2026-10-01: "Corrected" read as an admission where it was often the lender's page that moved). `scripts/data-freshness.py` reports the oldest card. Playwright helpers in the QA toolkit (`pw-text.js`, `pw-html.js`) render script-heavy lender pages; Strike's calculator is driven with `pw-calc3.js`, Figure's with `pw-figcalc2.js`; FAQ accordions that aren't in the DOM are read from the page's JSON-LD. **Strike** moved its help center to `strike.me/support/` (Oct 2026): the rates table, the margin-call table and the state table are three articles (the card's `sources`). **Ledn's** state list is its eligibility tool (`help.ledn.io/hc/en-us/p/eligibility`), which reads five JSON files behind a Cloudflare challenge: headless Chromium is refused, so read it in the desktop app's built-in browser and fetch the US JSON from the page (`dollar_loans` per state). **Nexo US** rehypothecation: the US Platform Terms and support articles are silent and defer to a non-public loan agreement; only a written support answer would change the card.
- **Rules that don't move.** A figure the lender withholds stays *not published*; never estimate. State availability comes only from the lender's own list (`states.type`); a third-party chart is a lead, not a source. Press is used only where the lender publishes nothing, and labelled on the card.
- **Quarterly — the regulator sweep (JM, 2026-12-03; first sweep 2026-12-03, next due 2027-03-03).** Every card's *Regulators, courts and incidents* line: `record` and `recordSearched` in `lenders.json`, checked at build by `src/_data/lenderRecord.js` (an unknown `type`, a bad date or an item without `sources` fails the build). For each of the twenty lenders, search: the DFPI enforcement-actions page and monthly bulletins; SEC, CFTC, CFPB and NYDFS releases; state attorneys general; ASIC, the FCA, the OSC and the Czech and Cypriot regulators where the lender operates; NMLS Consumer Access (state actions per licence, behind a CAPTCHA JM must pass; it does **not** carry the DFPI orders against SALT and Unchained, so an empty record there proves nothing); open court dockets (update each lawsuit's status); and the press for outages, freezes, liquidations the lender's own line doesn't explain, custody changes and broken terms. The NotebookLM run (`claude/NotebookLM_Research_Workflow_General.md`) is the efficient way to cover the press; every item that goes on a card is then read in its original. **What goes on a card** (JM, 2026-12-03): only what touches the loan, its collateral or customers' access to assets the lender holds. Leave out reviews and forum posts, unverified claims, liquidations at the published line, administrative licence lapses, and company-wide matters (data breaches, investor suits, other products' settlements). Regulator findings in the regulator's words, with "neither admitting nor denying" where the order says so; a finding with no harm or refunds says so (Unchained); lawsuits always with their status, plaintiffs not named. Move every card's `recordSearched` to the sweep date, add a DATA_AUDIT LEN-R row per new item, and log one `page` entry plus a `page`/`updated` entry with `changes: [{field: 'record'}]` for each card that gained an item. The first sweep's record and its exclusions: `claude/LENDER_CONDUCT_NotebookLM_2026-12-03.md`.
- **Events to watch** (each is a card edit the same day): a lender pausing withdrawals or liquidating at scale; a regulatory action (it goes on the card's record line the same day, not only at the quarterly sweep); a US launch or exit (Hodl Hodl barred US persons in June 2026; Nexo returned in February 2026; Kraken Borrow US launched 2026-09-24); a product the page doesn't have (add a card, never a paragraph).
- **After any edit**, run the chat-side probe (`ln-qa.js`): parity with the BAS formula at every card, the own-LTV path, filters, NY/TX state verdicts, mobile overflow.

## 7.7. Bitcoin Inheritance Planning — the cards (MONTHLY, every card in full, `/bitcoin-inheritance-planning.html`)

Seventeen cards in `src/_data/inheritance.json` (SITE_GUIDE §67), each with `asOf`, `sources`, `site` and a `notPublished` list. Prices, claim processes and beneficiary features move (Strike launched beneficiary plans on 2026-07-29; AnchorWatch moved to fixed custody fees in October 2026; Nunchuk added an on-chain design in November 2025), so:

- **Start from the weekly watch.** Since 2026-11-26 the `lender-watch` issue also lists inheritance pages whose lines changed (cards named "… , inheritance"). A hit is a lead, not a change: open the page and decide.
- **Monthly, every card in full.** Re-read each provider's own pages (the card's `sources`) for every line: the wait and who can stop a claim, what the heir needs, whether it works without the company, what the owner must renew, the steps, price and the plan it needs, keys, upkeep, identity checks, beneficiary, probate, documents. Then the `notPublished` list: a line that is now published moves onto the card and out of the list.
- **Every check goes in the log.** One `check` entry per re-read even when nothing moved; one `provider` entry per change (`type` launch / terms / price / availability / exit; `plan` = card id; `source`; text from what to what; `changes: [{field, was}]` with fields wait, heir, without, renew, steps, price, keys, keep, gone, identity, beneficiary, probate, time, documents, which lights the card's 14-day marker); set `nextCheck`. A card added or removed is a `page` entry. The build fails on an unknown plan id, kind or field. A changed card moves its `asOf` and gets a Recent Updates entry.
- **If an answer code changes, re-run the check's QA.** `codes.heirUse`, `codes.without`, `codes.renew` and the `fit` words decide what the three questions say on each card; after editing them run the interaction probe (all 36 answer combinations) and look at the card under each answer.
- **Rules that don't move.** Facts from the provider's own pages only, never a competitor's comparison (two were found misstating the services they compare); press only where the provider publishes nothing, and labelled. A withheld line stays *not published*, never estimated. No ranking, no "best", no referral links.
- **Look for new solutions every month** (JM, 27 Nov 2026). Search for bitcoin inheritance services and features launched since the last check: each provider's blog or changelog, and a web search for new inheritance services, beneficiary features at exchanges and brokerages, and timelock wallets. List what you find for JM with the provider's own page; a new card only on his word.
- **Events to watch** (each a card edit the same day): a provider closing, pausing withdrawals or changing its claim process; a new beneficiary or inheritance feature at a provider on the page; a provider not on the page launching one (a card, never a paragraph; JM decides additions; candidates noted 2026-11-26: Cash App, Robinhood, Bitcoin Keeper, Theya; 2026-12-03: Ownbit, whose Family MultiSig lets the remaining family member recover access after a signer has been inactive for 416 days, but on Bitcoin only with Ownbit's own co-signature, "discretionary under our Terms" (ownbit.io/en/family-multisig), raised by Ownbit itself through the feedback form).

## 8. Institutional guidance citations — How Much Bitcoin? (quarterly is fine)

The gap ladder and §B cite live institutional positions. Quarterly, verify:

- BlackRock's 1–2% guidance and its Target Allocation model-portfolio
  implementation are still current; update the ladder rung and §G if the
  range moves.
- Fidelity's "Getting Off Zero" (Mar 2026) remains the latest edition; if a
  successor publishes, re-verify the 9.4% / 65% / 10% trio at the primary
  before swapping numbers.
- GUARD: never reintroduce the retracted "Fidelity 84% continuous Kelly"
  figure (corpus hallucination — see SITE_GUIDE §26 register).

## 8.5. Copy-tell drift re-grep — reader-facing §5 tells (quarterly is fine)

STYLE_GUIDE §5 (show, don't claim) stops *new* imports of self-describing tells
at authoring time, but nothing catches drift between full sweeps — and the
2026-08-08 site-wide sweep found ~70 reader-facing breaches against an entry
that had expected "most hits in older explorations." The tell had spread into
current pages, homepage cards, FAQ answers, and `/calculators` tile taglines.
So, quarterly (piggyback any refresh), re-grep reader-facing copy:

```
grep -rniE 'honest|candid|transparent|canonical' src --include=*.njk --include=*.json --include=*-head.html
```

- **FIX** only when the site describes *its own* copy/analysis/answer as
  honest/candid/transparent, or uses data-sense "canonical" in reader copy
  (→ "reference"). Deletion beats substitution; when a sentence needs a word,
  describe the action or content, never swap in another self-claim.
- **Leave** subject-matter uses ("an honest ledger", "transparent on-chain
  holdings"), first-person/quoted voice, archetypal "canonical" ("the canonical
  sensory image", "the canonical exhibit"), and all code comments /
  `<link rel="canonical">` / CSS-token names.
- New pages and new homepage/tile copy since the last check are the likely
  carriers. Full method + the last sweep's carve-outs: the de-tell entry in
  `PAGE_IDEAS_BACKLOG.md`.

## 8.6. Bitcoin as Collateral — the record (QUARTERLY, `/bitcoin-as-collateral.html`)

The page promises the reader, in print, that "the tripwires in The Gap and the
three series below are refreshed quarterly." That promise is the whole
instrument: a page arguing bitcoin is maturing as collateral earns nothing if
its own evidence goes stale. This is the one recurring obligation the page
carries, and it is **quarterly, not monthly** — the monthly `as of` strings and
$100-table figures are §3 above.

Each quarter, in The Practice tab:

- **The rate & LTV series** — add a new quarter row. Record the LTV range, the
  rate range, **and the lender composition**, because the series is only
  comparable if it compares like quotes; a compression caused by a different mix
  of lenders is not the maturity signal the page claims to be watching. Convert
  the current quarter's placeholder row into a real reading and add the next
  placeholder.
- **The collateral panel** — refresh the named publishing sources (lending-protocol
  BTC visible on-chain, disclosed lender loan books, attested treasury holdings).
  Read each **both ways**, coins and dollars. Anything that cannot be observed
  stays listed as exactly that; do not substitute an estimate to fill the gap.
- **The event ledger** — sweep for any at-scale liquidation since the last check,
  including at LTVs that had been considered safe. Note the standing
  "2023 – present: no major bitcoin lender has failed" row is a *scope* claim
  about credit-system failures, not exchange-margin cascades — if it stops being
  true, that row is the most consequential edit on the page.

And in The Gap tab:

- **Tripwire status lines** — Basel haircut schedule, UCC Art. 12 adoption map,
  and especially the **CLARITY Act** status (passed the House 2025; cloture
  filed 8 Aug 2026; on 15 Sep 2026 cloture on the motion to proceed failed
  49–50 and a motion to reconsider was entered; no new vote as of 2 Oct 2026).
  A moved tripwire is the page's headline event, so this line earns a real
  check rather than a glance.

## 9. Bitcoin & Metcalfe's Law — ETF-era time-sensitive figures (`/bitcoin-and-metcalfes-law.html`)

These figures are date-stamped on the page and drift over time; stale numbers
would undercut the page's "verified, not asserted" standard. Refresh monthly
(a structural argument tolerates a monthly cadence — see the cadence note).
Source files: prose + credits in `src/bitcoin-and-metcalfes-law.njk`; the fit
table in `src/_includes/_pageassets/bitcoin-and-metcalfes-law.js`.

| Figure on page | Current value (as of) | Source to re-pull | Notes |
|---|---|---|---|
| US spot ETF holdings | ≈1.25M BTC (2026-09-11) | walletpilot.com/bitcoin-tracker/etfs (cross-check Farside, Glassnode, The Block, Bitbo) | Credit [8] + §VI prose ("roughly 1.25 million BTC"). Update both the BTC figure AND the "% of circulating supply." |
| ETF holdings as % of supply | ≈6.2% | = ETF BTC ÷ circulating supply | Appears in §VI prose, the inline holder-growth/ETF visual ("6.2%"), and the visual caption. Recompute when either input moves. |
| ETF AUM (owner-count basis) | ~$96.6B | same ETF trackers | Credit [9] order-of-magnitude basis for the "millions of owners" claim. |
| ETF-era on-chain holder growth | ~3.6%/yr | recompute: Coin Metrics `AdrBalCnt` CAGR over 2024–present | §VI prose + the inline visual ("3.6%/yr"). Will drift as the ETF era extends. **Trackers disagree** by ≈1% on the BTC figure (2026-09: Wallet Pilot 1.251M vs Bitbo 1.268M, almost all of it IBIT) — quote the headline to three significant figures and name the spread in credit [8] rather than carrying false precision. |
| Long-term-held supply share | ~67% ("two-thirds today") | Bitcoin Magazine Pro HODL Waves (sum of ≥1yr bands) | §V callout ("roughly two-thirds today"). |

**Re-pull recipes** (so future-you doesn't reconstruct the method):

- **On-chain fits (β, R² by era — the `FITS` object).** Coin Metrics Community
  API — `community-api.coinmetrics.io/v4/timeseries/asset-metrics`, metrics
  `PriceUSD` + `AdrBalCnt` (holders) and Blockchain.com Charts
  `n-unique-addresses` + `market-price` (active), daily, full history; OLS on
  log-log per era. Era boundaries: retail 2011→2016-12-31; institutional
  2017-01-01→2020-03-31; ETF 2024-01-01→present; full 2011→present (calibrated
  so the holders fit reproduces the exact `bal` cells — see SITE_GUIDE §29).
  Re-running monthly mainly moves the ETF-era and full-history rows. The `bal`
  cells are exact OLS; the `act` cells were recomputed at launch.
- **HODL / long-term-held share.** Bitcoin Magazine Pro Dash app `hodl_waves`,
  POST to `_dash-update-component` with `display.children="lg 1082px"`. Free,
  full history.
- **ETF holdings.** No clean free API; read the current figure off Wallet Pilot
  / Farside and cross-check one other tracker before updating.
- **Pinned chart dataset (`src/_includes/_pageassets/bitcoin-and-metcalfes-law-data.js`).**
  The §IV fit chart reads a committed static weekly series — 808 points, one per
  ISO week: Coin Metrics `PriceUSD` + `AdrBalCnt` (holders) and Blockchain.com
  `n-unique-addresses` (active) — **pulled 2026-10-01** (823 points to 2026-09-28; source + pull date are in
  the file header). That pull found Coin Metrics had revised `AdrBalCnt` history ~1% lower since 2015, so the series
  was replaced whole rather than appended (never mix vintages), and `FITS` was re-measured from the same pull. Re-pull **quarterly** (not monthly — it's a structural scatter,
  not a date-stamped headline figure): regenerate the weekly series, and **before
  committing, confirm the refreshed full-history holders fit still reproduces
  β ≈ 1.83 / R² ≈ 0.94** (1.84 / 0.95 before the 2026-10-01 vintage) (and the era pattern: retail strong → ETF-era broken). If
  it drifts materially, reconcile against the `FITS` object before shipping.

**OG card — no regeneration needed.** `og-bitcoin-and-metcalfes-law.jpg` is a
**brand-forward** card (STYLE_GUIDE §6.15.1) — static atmospheric ₿, no embedded
chart data — so it does **NOT** go stale on data refresh and is **excluded** from
the §6 product-forward OG-regen list above.

**Cadence note.** ETF figures move daily but a monthly refresh is sufficient
for a page making a structural (not real-time) argument. If the page ever
quotes a "today" figure prominently, consider a quarterly re-fit of the era
exponents too, since the ETF-era window lengthens.

## 9.3. Real-estate pair: price, rent and cost defaults (SEMIANNUAL and ANNUAL, from PR 4b)

_Added 2026-09-28 (PR 4b; DATA_AUDIT RE-3–RE-13)._ Every sourced default for `/bitcoin-vs-real-estate` and `/bitcoin-vs-rental-property` lives in **one object**, `PAIR_DEFAULTS`, at the top of `src/_includes/_pageassets/shared/real-estate-model.js`. BvRE writes it into its inputs and link defaults on load; BvRP's `state` and sliders read it. So a refresh edits the object, then the tooltip prose that quotes the number, then the DATA_AUDIT row. Returning readers pick up a new default automatically: BvRE's settings storage (`lcs.bvre.calc.v2`) keeps only values a reader changed.

- **Semiannual (next ≈ March 2027): price-to-rent (RE-7).** Run `python3 scripts/verify-real-estate-sources.py` and read the M4 section. If the latest ratio differs from `priceToRent` by more than 0.1, update `priceToRent` and `priceToRentAsOf`, and the rent tooltip in `src/bitcoin-vs-real-estate.njk` ("15.77", "August 2026", "$2,193"). The rent default follows the price automatically.
- **Annual, each spring, with the latest full year:**
  - `homePrice` (RE-6): the new year's average of FRED `MSPUS`, rounded to the nearest $5,000, and the home-price tooltip ("2025", "$415,000"). Keep it a *new-house* median, and say so.
  - The three home-appreciation presets (RE-3–RE-5): see STYLE_GUIDE §3.5; they live in `shared/modeling-assumptions.js`, not in `PAIR_DEFAULTS`. Both pages' preset buttons read them there; the tooltip that quotes them is written once, in `components/real-estate-baseline.njk` (PR 4f).
  - `closingPct` (RE-8) when LodeStar's annual report lands (late April): its "% of the home sales price" figure, and the closing-costs tooltip.
  - `propTaxPct` (RE-9) when ATTOM's annual property-tax analysis lands (April): the national effective rate on single-family homes, and the property-tax tooltip.
  - `insurancePer400K` (RE-10) from NerdWallet's average-cost page (keep the $400K dwelling-coverage basis), and BvRE's insurance tooltip.
  - `sellPct` (RE-12) from Clever's latest agent surveys (midpoint of the most recent two) + the 1% estimate, and the selling-costs tooltips on **both** pages.
- **Verify after any change:** open each page with `?qa` and run `await rePairQA.all()`; the hashes move, which is expected, and every identity check (parity, tax parity, ledger = stat block = chart) must still pass, which is expected. Record the new digests in the refresh commit.

## 9.3a. Rental page: the dated rates object and the stablecoin-lending disclosure (MONTHLY, from PR 4d)

_Added 2026-09-28 (PR 4d; rulings §7 item 12; DATA_AUDIT BvRP-5, BvRP-14, BvRP-28)._ `/bitcoin-vs-rental-property` takes every yield rate from **one object**, `YIELD_RATES`, in `src/_includes/_pageassets/shared/real-estate-model.js`: `asOf`, `strc`, `sata`, `lending`, and `verifiable` (the rows of the disclosure under the calculator). The calculator, the slider labels, the Path 4 rows, the $500K example's rate-dependent cells (`data-yr-ex`) and the disclosure table all read it, so a refresh is one edit plus the dated tooltips.

- **STRC and SATA:** from the latest 8-Ks (with the Strategy and Strive blocks above). Set `strc` / `sata`.
- **The verifiable lending rates:** run `python3 scripts/verify-real-estate-sources.py` (Item 12 section): FRED `DTB3` (3-month T-bill, the reference), and from DefiLlama (`https://yields.llama.fi/pools`, **base** APY, token rewards excluded, the largest pool per asset on Ethereum) the Sky Savings Rate (sUSDS), Aave v3 USDC and Compound v3 USDC. Update each row's `rate` and `source` date.
- **Ledn:** re-check its rates page and whether US residents are eligible after the Ledn US LLC migration; update its row (`us`).
- **The 4.0% default (`lending`):** move it only if the median of the four lending rows drifts more than half a point from it. Then also update the BvRP-28 row, and the Year 1 figures in the prose if any quote it.
- **`asOf`:** the month of the refresh.
- **Verify:** open the page with `?qa` and run `await rePairQA.all()`; the S-bvrp and yield-portfolio hashes move, which is expected. Record the new digests in the refresh commit.

## 9.4. The retrospective's monthly series: Case-Shiller, Zillow rents and values (MONTHLY, from PR 4e)

_Added 2026-09-27 as a placeholder (design v1.2, ruling P8); **live since PR 4e** (2026-09-28; DATA_AUDIT RE-16–RE-20)._ `/bitcoin-vs-real-estate`'s retrospective runs month by month from July of the start year to **today**: bitcoin at today's price (the shared `fetchTodayPrice`), the house at the **latest published month** of Case-Shiller, and rent, mortgage and equal-cash-out flows through the current month. Its series live in **`src/_includes/_pageassets/shared/housing-monthly-data.js`**, one `['YYYY-MM', value]` pair per month. The flows run to the current month by the clock; the house's month ("June 2026" on the cards) comes from the data, so **the refresh is appending months; no label is edited by hand.**

- **`CS_NATIONAL`** (RE-16): FRED `CSUSHPINSA`, https://fred.stlouisfed.org/series/CSUSHPINSA. Publishes on the last Tuesday of each month with a two-month lag (late September brings July). Append each new month to 3 dp. The index is revised: compare the last three stored months with FRED's current vintage and update them if they moved.
- **`ZORI_US`** (RE-17) and **`ZHVI_US`** (RE-18): Zillow Research, https://www.zillow.com/research/data/: the metro files `Metro_zori_uc_sfrcondomfr_sm_month.csv` and `Metro_zhvi_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv`, row `United States` (the same files as RE-7, so do this with §9.3's price-to-rent check). Append each new month, ZORI to 2 dp and ZHVI to the dollar. Zillow revises its smoothed series; if the last months moved by more than rounding, update them. **Compare the whole series, not just the tail:** on 2026-10-27 Zillow had rebased both series uniformly back to 2014–2015 (ZORI about 0.9% lower, ZHVI about 0.78%), so both were replaced in full, as `CS_NATIONAL` is when FRED re-vintages. A uniform rebase barely moves growth rates or the retrospective's ratios, but it moves every dollar level by the same percentage. A new **July** of ZORI is what resets every start year's rent, so check it lands.
- **`CPI_RENT`** (RE-19): 2014–2015 only. Nothing to refresh unless the start range moves before 2014.
- **Bitcoin** (RE-20): nothing here. The start-year averages come from `PL_DATA` (§1) and the monthly flows from `BTC_MONTHLY` (§1, BTC-M-1). A month whose previous month's close isn't in `BTC_MONTHLY` yet trades at today's price, so a late §1 refresh degrades gently rather than breaking.
- **`csData`** (RE-16, in `shared/bvre-annual-data.js`): the annual averages behind the growth-of-$1 and every-starting-year exhibits and The Gallery's chart 4. Append the new full year each January, when `homeData` and `btcData` roll forward (the annual step in that file's header; it has no section here yet, see TECH_DEBT), not monthly.
- **Start years:** the select offers 2014–2024. Add a year to it (and the URL notes in `bitcoin-vs-real-estate.js`) only once that calendar year is complete in `ZHVI_US`, `ZORI_US` and `PL_DATA` (the engine returns nothing for a year without them, and the page says the data isn't complete) and `homeData` and `mortgageRates` carry a sourced full-year value for it (the 2025 values are due a check first; see TECH_DEBT).
- **Verify:** open `/bitcoin-vs-real-estate?qa` and run `await rePairQA.all()` (it includes `ledgerCheck()`). A new Case-Shiller month moves every retrospective hash (E1–E5, E20, E21), which is expected; a new ZORI or ZHVI month moves them only when it lands in a July or in a start year. Record the new digest in the refresh commit.

## 9.5. Search Console indexing sweep (MONTHLY)

The publish-day habit (`NEW_PAGE_CHECKLIST`) covers a single new page on the day it ships. This is the recurring pass that catches everything the one-click sitemap resubmission does not.

**Why it is a monthly job and not a per-ship one:** Google **retired its sitemap ping endpoint** (404, verified 2026-08-20; Bing returns 410 Gone), so nothing about indexing can be automated any more. And per-URL Request Indexing carries a **~10 requests/day quota**, which a multi-page ship exceeds in one sitting. The sweep is where the overflow lands.

**Steps:**

1. **Indexing → Pages.** Scan the not-indexed reasons for anything **unexpected**. "Crawled – currently not indexed" and "Discovered – currently not indexed" on recent pages are normal and self-resolve; **"Excluded by 'noindex' tag"**, "Redirect error", "Soft 404", or a canonical pointing somewhere surprising are not — those are bugs on the page, not queue latency. Trace any of them back to the page before requesting anything.
2. **Request Indexing** for pages that are new since the last sweep, or that have been sitting stale-unindexed. Mind the **~10/day quota** — when you hit it, **spill the remainder to the next day rather than skipping them**. A page left unrequested for a month is the failure mode this sweep exists to prevent.
3. **Sitemaps.** Confirm `sitemap.xml` shows **Success** and that the **discovered URL count matches** the current entry count in the repo's `sitemap.xml`. A count that has drifted below the file's means Google is holding a stale copy — resubmit.

**Never request indexing for `/demo/*` paths.** Those pages are deliberately unlisted and carry `X-Robots-Tag: noindex` (see `SITE_GUIDE`); they exist to be reached by a direct link in an email and nothing else. Seeing them absent from the index is the system working, not a defect to fix. The same applies to any future unlisted outreach artifact.

## 9.6. GA4 comparability notes (read before comparing months)

Dated breaks in the GA4 series. Check this list before reading any month-over-month or year-over-year number that spans one of these dates.

- **2026-09-19: Enhanced-measurement history-change page_views turned OFF — views on slider pages are not comparable across this date.** (Pages that rewrite the URL as sliders move were logging a page_view per history change.) **Internal traffic tagged from 2026-09-20; filter Active from 2026-09-21.** Tagging is `traffic_type=internal`, set in `base.njk` — see `SITE_GUIDE` "GA4 internal-traffic tagging". Until the "Internal Traffic" data filter is switched from Testing to Active, internal hits are still IN the reports (labelled, not excluded); from the Active date they are permanently dropped, so sessions/views step down by JM's own usage at that date.

## 9.7. Is Bitcoin a Bubble? — the weekly bitcoin line (MONTHLY, from 2026-09-29)

`/not-a-bubble`'s chart plots bitcoin as a multiple of its 2014 price, one point per
week, in `BTC_DATA_2014` at the top of `src/_includes/_pageassets/not-a-bubble.js`
(DATA_AUDIT NB-1). Nothing refreshed it until 2026-09-29, when it was found ending
at 2026-03-15 — six months short of the chart's "today" point, with a visible gap.

- **Source:** Yahoo Finance BTC-USD **daily close** (UTC) on each **Sunday**. The
  keyless chart endpoint works from a script:
  `https://query1.finance.yahoo.com/v8/finance/chart/BTC-USD?interval=1d&range=1y`
  (`chart.result[0].timestamp` and `indicators.quote[0].close`).
- **Append** one `{"x": …, "y": …}` per Sunday after the last stored point, through
  the latest **completed** Sunday: `x = round((date − 2017-12-16) in days / 365.25, 4)`,
  `y = round(close / START_PRICE, 4)` with `START_PRICE = 398.8210144042969` (the
  2014-09-21 close). Both formulas reproduce every stored point exactly (13 of 13
  checked on 2026-09-29); if a check point doesn't, stop and find out why.
- **Never append a partial week.** The "today" point is drawn from the shared live
  price, so the line doesn't need to reach today.
- **Verify:** load `/not-a-bubble`; the line should end within a week of the today
  point, and the ATH annotation (`2025 ATH $123,513`) should not move.

## 9.8. Values computed once from `PL_DATA` and stored (MONTHLY, with §1)

Some figures were computed from the price series once and written into the source. They don't move when `PL_DATA` does, so after each §1 append, recompute them:

- **`TREND_RATIO_PERCENTILES`** (`shared/calculator-helpers.js`). The Bitcoin Retirement's status line reads it ("historically, BTC has traded below this trend level N% of its history"). Rebuild from every `PL_DATA` sample: the ratio `price ÷ (PL_A · day^PL_B)`, sorted, one row at every second percentile from 0 to 100. Update the header's "spanning days 592 → N" (the freshness report reads it). On 2026-09-29 it stopped at day 6304 (2026-04-08), six samples short. The header's note to regenerate "when PL_DATA in the-power-law.js changes" is out of date: `PL_DATA` lives in `shared/power-law-data.js`. Computing the table at load would retire this item (TECH_DEBT).
- ~~**Disciplined Rebalancing's reference thresholds**~~ **Retired 2026-10-04 (DR v2 Stage A): the Math table and chart lines are computed live by the engine; nothing to refresh by hand.** Was: (`disciplined-rebalancing.njk` ~376–396 and the chart lines in `disciplined-rebalancing.js` ~75–78). The page says they are "computed against current PL_DATA"; recompute the percentile multiples and fix the sample count ("~5,500+ samples"; the series has about 480).
- **What Daily Conviction Bought**: the FAQ answer (njk ~16), the drawdown figure (~20, 165) and the head meta (`what-daily-conviction-bought-head.html` ~7, 15). Recompute with the page's own tool at the default settings ($30 a day from 2017-01-01).
- **The Bitcoin Hurdle Rate**: the head meta ("near 30% over ten years"; it falls about a point a year) and the forty-year figure (njk ~24).
- **Allocation Sizing**: the tooltip "about 0.44× today" (njk ~70). Prefer rewriting it without a number, since the live figure is on the page.
- **Anything else in prose that states today's multiple or growth rate**: `grep -rni "× today\|currently ~\|currently about\|currently below trend" src/*.njk`.

## 9.8a. The Power Law's falsifiability tests (MONTHLY, with §1; from 2026-10-01)

`/the-power-law#holding-up` (in `#when-reliable` until 2026-12-17) states three conditions under which the Power Law would count as breaking down, and computes them live from `PL_DATA` (JM's rulings, 2026-10-01; measurement `ROLLING_OOS_FITS_2026-09-23`). After each §1 append, open the page and read the three status lines; for the numbers, `node scripts/measure-rolling-oos.js` (or the page with `?qa` → `window.roosQA`, which must agree with the script).

1. **A sustained break of the floor:** price below 0.42× the reference trend for more than six months in a row (runs measured in elapsed time between `PL_DATA` samples, since 2016-01-01). At 2026-10-01: one sample since 2016, 2023-01-06 at 0.418×.
2. **A refit that leaves the stable range:** the full-record fit's implied trend today outside 0.68×–1.24× the reference line. At 2026-10-01: 0.91× (b = 5.630).
3. **A fit that fails its own channel:** any 2016+ quarterly fit with less than 80% of its next four years inside 0.42×–3.0× its own trend. At 2026-10-01: weakest 83% (Q2 2017), 26 fits with full hindsight; one more fit gains its four years each quarter.

**The thresholds are fixed as ruled. Never re-derive them from new data**, or the tests stop being tests. A status that turns to "Broken" is a page event: record it in DATA_AUDIT, tell JM, and rewrite the section's copy (it says the fit has held since 2016) in the same commit. The section's other live figures (the 2016+ ranges, the ~9% "reads richer" note) move by themselves.

## 9.9. The Doubling Ladder: its own series (QUARTERLY, from 2026-09-29)

`the-doubling-ladder.js` embeds three arrays computed offline from blockchain.info daily closes (method in the file header): `LADDER` (each doubling rung and the first daily close at or above it), `DEVIATION` (month-end ln(actual ÷ trend)) and `MONTHLY_HIGH`. The page uses its own coefficients (`DL_A`, `DL_B`), not the shared ones, by design (DATA_AUDIT PL-3). On 2026-09-29 the arrays ended in June 2026 (a partial June, built on June 14); on 2026-09-30 they were extended through August 2026 (June's point moved to the June 30 close). September was added 2026-10-01 (its Sep 30 close). Add **October** at the next refresh, once its month-end close is in the series. The method reproduces the stored points exactly from `https://api.blockchain.info/charts/market-price?timespan=6months&format=json&sampled=false` (May 2026: −0.6407).

Each quarter:
1. Append the months since the last point with the same method and coefficients.
2. Record any rung crossing in `LADDER` (first daily close at or above the level).
3. Restate the checksum the page prints (months, mean ln-deviation, months above and below trend with their shares, the date span): the file header, and the text at njk ~86–90 and 112–114 (since 2026-10-01: "mid-2010 to September 2026", 41.2% / 58.8%, 80 / 114, mean +0.002, 194 months).
4. The page's cycle peaks and troughs (js ~271–272, njk ~92) stop at 2021–22. The 2025 peak and the next trough belong there when confirmed (§12).

`scripts/data-freshness.py` reports the last point of `DEVIATION` and `MONTHLY_HIGH`.

## 9.10. Rates, terms and market facts quoted in prose (QUARTERLY, judgement)

These are typed into the copy, not computed. Re-read each against its source every quarter; the quoted examples show what to look for, and line numbers are as of 2026-09-29.

**Rates, fees and product terms**
- **Borrowing Against Your Stack**: lender list and terms (njk ~130–139, 167–193, 263), APR and LTV bands (~377–408, 485 "as of mid-2026"), provider APRs (js ~560, 613–636) and the chart's rate bands (js ~1347–1400). The opening example (njk ~76–86) says "Bitcoin is now near $110,000"; that sentence needs rewriting (TECH_DEBT), not refreshing.
- **Living on Bitcoin**: the tools survey (fees, APYs such as "currently ~3.8% APY", card terms; njk ~65–186, 280) and Lightning's capacity ("$1.17B, November 2025", ~185).
- **Bitcoin-Backed Mortgages**: product terms (LTV, rate premiums, delinquency triggers) and rates (30-year default 7%, multisig 12–16%, Strike 7.5–10.5%).
- **Bitcoin vs. Rental Property**: vacancy (7.3%, Q2 2026), FHFA, 30-year fixed, Prime and HELOC rates (njk ~100–103, 374, 782, 792, 884, 887) and the YBTC figure (~323, 906).
- **Bitcoin Fixed Income**: the path reference rates (Treasury 4.3%, investment grade 5.5%, M2 6.5%, trend CAGR ~28%; §7.1).
- **The Bitcoin Hurdle Rate** presets: money-market ~4.3%, savings ~4%, mortgage ~6%, WACC ~9%, rental ~8%, and S&P total return 10.86%, which has no source on the page.

**Market-structure facts**
- **Paper Bitcoin**: custody concentration (Coinbase ">80%" of ETF coin), the ETF count, the lost-coin range, the France abduction figures.
- **Bitcoin vs. the Stock Market**: ETPs holding 6.4% of supply, "49+ companies", "23 states", MVRV ~2.0× (njk ~75, 366).
- **Trilemma**: "~400,000 transactions per day"; Fedwire volumes.
- **Risks to Bitcoin**: the top three pools' share (~60%) and China's hash share.
- **The Bitcoin Migration**: the national debt ("past $36 trillion") and its servicing cost (njk ~221).
- **Bull & Bear Cycles**: "~$2 trillion asset" (njk ~141).
- **What Bitcoin Is** and **Money Trees** keep their copy in `concepts.json` and `data.json` at the repo root: counts such as "~180 currencies", "~4 billion unbanked", "over 16 years".

## 9.11. Legal and tax status (SEMIANNUAL, plus dated deadlines)

Pages that state what the law is, or what is pending, go stale when a bill passes, a notice expires or a court rules. Read each against its source twice a year, and on the deadlines below. A change on one page usually means a change on the others.

- **Spend and Replace** (US tax, "as of mid-2026"; njk ~300 says "Last updated: May 2026", so update the two together). Check each rule it states: Notice 2014-21, the FIFO default, Rev. Proc. 2024-28 wallet-by-wallet tracking, the 1099-DA phase-in, §1091 and wash sales, the rate tables, the donation thresholds; the case law it cites; and the pending bills (PARITY, Lummis–Gillibrand). **Deadline: the Notice 2025-7 relief, extended by Notice 2026-20, ends 2026-12-31** (njk ~177–186, 220, 260–272). Review in early December and again in January.
- **Living on Bitcoin**: tax notes (njk ~66, 87–88, 171, 290, 332, 433, 442; the $200 threshold in js ~231–234) and the CLARITY Act status (~88).
- **Borrowing Against Your Stack**: DFAL and the state count (njk ~131), §1259, step-up basis, the capital-gains rates. njk ~151 says "The PARITY Act of 2026 confirmed §1259 applies to digital assets", but Spend and Replace and Living on Bitcoin say PARITY has not passed. Resolve that (TECH_DEBT).
- **Bitcoin-Backed Mortgages**: the QM prepayment cap, the GENIUS Act, capital-gains rates, §1259, Fannie Mae's conservatorship.
- **Bitcoin Inheritance Planning**: the US law panel (`#us-law`): the federal basic exclusion amount (**every January**, when the IRS publishes the new year's figure: $15,000,000 for deaths in 2026), the basis-at-death and gift-basis rules, inherited IRA treatment (Pub. 590-B), transfer-on-death registration (Investor.gov) and RUFADAA. Re-read each against its linked source; the panel's "Read on" date moves with it. The FAQ on capital gains quotes the same rules.
- **Paper Bitcoin**: the IBIT prospectus terms, in-kind redemption, SIPC, retirement-account access.
- **Bitcoin vs. Rental Property**: California AB 1154 (njk ~151).
- **Risks to Bitcoin**: China's rounds of restriction (Circular 42, Feb 2026).
- **Bull & Bear Cycles and Bitcoin as Collateral**: the CLARITY Act status is a monthly check (§2, §3); this is the full re-read.

## 10. Claude project mirror refresh

**Last mirror refresh: 2026-10-29** (update this line BEFORE exporting,
not after — see step 3).

The Claude project holds a copy of the repo's strategy and design docs. That
copy is what Claude reads at the start of every session — so when it goes
stale, Claude reasons from outdated facts and states them confidently. This
already happened once: SITE_GUIDE narrated the out-of-sample chart's fit window
for fifteen months after commit 6604126 changed it.

**Trigger:** after any merge to main that touches the doc set below. Not
file-by-file when someone notices — as a set, after the merge.

**Doc set:** PAGE_IDEAS_BACKLOG, SITE_GUIDE, STYLE_GUIDE, TECH_DEBT,
DATA_AUDIT, MONTHLY_REFRESH_CHECKLIST, NEW_PAGE_CHECKLIST,
POSITIONING_STRATEGY_GUIDE, TOOLS_FORWARD_LANGUAGE_KIT, FEEDBACK_SETUP, and any
design doc that changed.

**Steps:**
1. Copy the working-tree versions out of the repo; verify SHA-256 against the
   repo copy. Leave line endings as-is (CRLF matches the on-disk convention and
   makes future comparison clean).
2. In the Claude project, replace each doc AT ITS EXACT EXISTING PATH. Delete
   the old entry first if the UI would otherwise create a duplicate.
3. Before exporting, set the "Last mirror refresh" line above to
   today's date and commit it. Sequence matters: update the line,
   merge, THEN export — so the exported copies carry the correct
   date. Do not record a commit SHA; a file cannot state the SHA of
   the commit that contains it.

**Is the mirror current?** Empty output means yes:

```bash
git log --since="<last refresh date> 00:00" --oneline -- PAGE_IDEAS_BACKLOG.md \
  SITE_GUIDE.md STYLE_GUIDE.md TECH_DEBT.md DATA_AUDIT.md \
  MONTHLY_REFRESH_CHECKLIST.md NEW_PAGE_CHECKLIST.md \
  POSITIONING_STRATEGY_GUIDE.md TOOLS_FORWARD_LANGUAGE_KIT.md \
  FEEDBACK_SETUP.md '*_DESIGN.md'
```

Pin the `00:00` — a bare date in `--since` resolves to the current time-of-day,
not midnight, so it silently drops commits made earlier on the refresh day, and
an empty result would then read as "all current" when it isn't.

**Naming hazard — this is how the mess starts.** Docs shuttled by hand pick up
renames: a project doc exported to the repo becomes `claude_NAME.md` (namespace
slash flattened to underscore), and a re-downloaded file becomes `NAME (1).md`.
Both happened. Periodic check:

```bash
git ls-files | grep -E 'claude_| \(1\)'
```

Should return nothing.

**Direction of truth:** the repo is canonical for everything in the doc set
above. The planning/strategy docs (OPEN_ITEMS, X_STRATEGY_PLAYBOOK,
FUNDING_STRATEGY, REACH_GROWTH_PLAN, CREATOR_CREDIBILITY_KIT,
PARTNERSHIPS_REFERRALS_POLICY, plus the rest of the former project-only set) are now
repo-tracked at root — the `claude/` project-only split was retired 2026-08-08
(SITE_GUIDE §7); edit them in the repo directly. See PAGE_IDEAS_BACKLOG conventions.

## Live BTC price fetch — shipped 2026-05-28

The "Why not live fetch?" reasoning that previously sat here is preserved
in git history (last revision before this commit). The decision was
reversed because (a) the credibility cost of cross-page disagreement on
spot price was clearly visible — three different pages were showing three
different "current" prices on the same day — and (b) the two coherence
concerns we originally raised are addressed by computing `TODAY_DAYS` at
load and centralizing the fetch + fallback in one shared helper:

- **Reliability:** `fetchTodayPrice()` in `shared/power-law-data.js` is the
  single network surface. On any failure it falls back to the latest
  `PL_DATA` sample, which is itself refreshed monthly — so the worst-case
  is the same staleness the old hardcoded path had, never worse.
- **Coherence:** `TODAY_DAYS` is now computed from `GENESIS_TS` at load,
  so the trend anchor advances in lockstep with whatever `TODAY_PRICE`
  resolves to. No partial-coherence drift.
- **Editorial review:** the as-of strings and chart captions in §3 still
  benefit from the monthly eyeball; that discipline is preserved
  independently of the live-fetch change.

Pages consuming the shared helper: every page that shows a "today" price
(about 25; `grep -rn fetchTodayPrice src/_includes/_pageassets`), plus the
channel ribbon on every content page. Since 2026-09-29 that includes Is Bitcoin
a Bubble? and Living on Bitcoin, which had their own CoinGecko calls.

**2026-09-29 — several sources, dated fallback.** A fault at CoinGecko blocked
keyless requests from 06:42 UTC (CoinGecko fixed it that evening), and because it
was the only source, every page showed the fallback until PR #133 shipped the
same morning. `fetchTodayPrice()`
now tries Coinbase → Kraken → mempool.space → CoinGecko and takes the first
sane answer; the fallback is labelled with the sample's date rather than
"latest monthly data". Nothing is added to the monthly refresh except the §5
check that the live price loads.

## Annual: Demographia global affordability dataset — May each year

Bitcoin vs. Real Estate's Affordability Crisis tab includes a 5-market
price-to-income time series (HK, Sydney, Vancouver, Greater London,
US national — see DATA_AUDIT BvRE-4 for full provenance). The series
extends by one data point per year and the source — Demographia
International Housing Affordability — releases each May, reporting Q3
data for the prior calendar year.

**Annual procedure (do this once per year, within ~4 weeks of the
Demographia release):**

1. **Find the new edition.** Check `http://www.demographia.com/db-dhi-index.htm`
   for the latest annual edition, and `https://www.chapman.edu/communication/`
   (search "Demographia") for the Chapman-co-published PDF if newer than
   what demographia.com lists.

2. **Extract the five values** from the new PDF's "Executive Summary" /
   "Housing Affordability Ratings by Nation" table and the "Least
   affordable markets" paragraph in Section 3:
   - **Hong Kong** — appears as a national row in the by-nation table
     ("China: Hong Kong … 14.4" style)
   - **Sydney** — named in the least-affordable paragraph ("Sydney at
     13.8") and in the per-market ranking table near the front of
     Section 3
   - **Vancouver** — same: least-affordable paragraph + ranking table
   - **Greater London** — same: least-affordable paragraph + ranking
     table
   - **United States (national)** — by-nation table ("United States … 4.8")

3. **Append the new data_year** to the arrays in
   `src/_includes/_pageassets/bitcoin-vs-real-estate.js`:
   - Add the new year (integer) to `globalYears`
   - Append the five new values, in order, to `ratHK`, `ratSydney`,
     `ratVancouver`, `ratLondon`, `ratUS`
   - `affordThresh` is derived from `globalYears` length, so it
     auto-extends with no edit

4. **Update DATA_AUDIT** BvRE-4 row: `Last audited` → today, `Next due`
   → today + 1 year.

5. **Verify visually** on the built page: the chart should show one
   additional data point on the right edge for each line; the US line
   should remain the lowest of the five; the legend, tooltip, and
   y-axis range should not require any code changes (the y-axis is
   bounded at min:2 / max:25 which comfortably covers HK's all-time
   peak of 23.2 in 2021).

**Annual-cadence rationale, not monthly.** Demographia is the only
multi-market price-to-income dataset with consistent methodology across
this set of markets and the depth we need. It is published once a year.
Sub-annual updates from other sources (national stats agencies, BIS,
OECD) would introduce methodology mixing and aren't worth the editorial
inconsistency.

## 11. Annual — January (from 2026-09-29)

In January, once the prior year's data is complete. `scripts/data-freshness.py` flags the annual series, the © year and year inputs whose minimum has passed; the rest is a read-through.

1. **Annual data** (definitions settled 2026-10-03; DATA_AUDIT BvRE-1, BvRE-3).
   - `homeData` (`shared/bvre-annual-data.js`): FRED `MSPUS`, annual average of the four quarters, rounded to the dollar (`fredgraph.csv?id=MSPUS&fq=Annual&fam=avg`). Wait for the fourth quarter, which Census posts in late January.
   - `btcData` (same file): the mean of the year's `PL_DATA` samples (the retrospective's method, RE-20); the file header has a one-line console snippet that computes it.
   - `csData` (same file): the mean of the year's `CS_NATIONAL` months.
   - `mortgageRates` (`bitcoin-vs-real-estate.js`): Freddie Mac PMMS, FRED `MORTGAGE30US` annual average (`fq=Annual&fam=avg`), two decimals. `incomeData` (same file) by its own source.
   - What reads them: Bitcoin vs. Real Estate (the stat cards, narrative figures, houses visual and return table now read the series; the "1985 = 100" subtitle's two percentages and the 2025 price-to-income card are still typed in njk ~74 and ~100) and The Gallery (charts 3, 4; chart 3's stat figures read the series). Both charts' projection years (`projYears`, 2026–2032) and the BvRE stat card labelled "2025" are typed. **Chart 7 does not read `btcData`**: it uses `BTC_MONTHLY` December closes, and gains a completed window each January; re-read its prose (`the-gallery.njk` ~265) against the chart.
   - After the roll-forward, run `rePairQA` on BvRE (`?qa`): the look-back vectors move when `homeData` does, so record the new digest.
2. **Year bounds.** Retirement-year minimums (`the-bitcoin-retirement.njk` ~317 and js ~1513; `shared/retirement-engine.js` ~317; the Stress Test njk ~70, 121 and `RETIRE_YEARS` js ~333); Escape Velocity's "2026–2055" (njk ~101, 103, 231); The Power Law's "today" column label and slider minimum (njk ~269, 287; js ~652) and year buttons (njk ~621–622); the calculator tiles' axis labels (`calculators-minis.js` ~270–272); the Metcalfe page's era end and axis year (js ~46, 49; njk ~26, 55, 78, 190, 213).
3. **Completed windows.** The Fixed Pie's `historicalCagrs` (January to January, js ~302–313) and the average its prose quotes (njk ~193); the four-year windows in `lump-sum-or-ladder-in.js` (~123) and `your-deployment-plan.js` (~400), which gain a window only when one completes (next: 2027–30).
4. **Age strings.** `grep -rni "fifteen years\|sixteen years\|seventeen years\|years old" src/*.njk`, plus Risks to Bitcoin's opening (§2).
5. **The footer's © year** (`layouts/base.njk`).
6. **The Gallery's BTC-per-house line** ("20 / 1.4 / 0.23 / 0.06 BTC", `the-gallery.njk` ~236) changes on 1 January.
7. **The static chart image** `bitcoin-vs-house-prices.png` (2026-10-20): after `homeData` and `btcData` gain the year, rerun `python3 scripts/build-chart-images.py` (from production once the data is merged, or `--base` a preview), commit the PNG at the repo root, and check `curl -I https://lastcoinstanding.com/bitcoin-vs-house-prices.png` returns `image/png`. If the height changed, update the `<img>` `height` on `bitcoin-vs-real-estate.njk` to match, and update the alt text's years (2013 to 2025, the path to 2032) with the chart's (§6).
8. **The federal estate-tax exclusion** on Bitcoin Inheritance Planning's law panel (`bitcoin-inheritance-planning.njk`, *The federal estate tax*, and its source link): on 1 January the line must name the new year and the IRS's figure for it (the IRS publishes it the autumn before). $15,000,000 for deaths in 2026 (§9.11).
9. **Bitcoin's Yearly Lows** (`shared/btc-daily-history.js`, SITE_GUIDE §68, §55.8; quarterly). Run `python3 scripts/build-btc-daily-history.py` (it stores through yesterday, UTC; about five minutes). It stops if a day is missing or a stored close moves over 0.5%: look before overriding. Commit the file, read the page (`[yl-qa]` must still pass: its fixture is on the stored closes through 2026-11-29, which the script never changes), and update DATA_AUDIT YL-1/YL-2's dates. Nothing is needed in January: a completed year becomes a completed window on its own, live. Between rebuilds the page reads the days after the stored record live, and block heights past the last monthly anchor are extrapolated, so a stale file degrades gently, but a year-old one makes the live read slow.

## 12. Event-driven triggers (from 2026-09-29)

Not on a calendar: when one of these happens, run its list.

**A new all-time high** (a daily close above the prior record)
- Is Bitcoin a Bubble?: the ATH annotation ("2025 ATH $123,513", `MILESTONES` in `not-a-bubble.js`) and the "~310×" insight card (njk ~86–89).
- Bitcoin vs. the Stock Market `TOPS` (js ~75–81) and its preset (njk ~139); the Heatmap preset (njk ~174); Discount or Premium's "Oct 2025 ATH" (js ~939).
- Bull & Bear Cycles: `CYCLES` and the live-status copy (§2).
- The Power Law's cycle list (njk ~549–551) and "$100,000… In progress" (~173).
- The Doubling Ladder: a rung crossing (§9.9).
- The Dashboard's ATH tile computes from `PL_DATA`; nothing to do.

**The bear market ends** (a cycle low is confirmed)
- Bull & Bear Cycles (§2): the trough, "the ongoing bear", and the analyst-bottom paragraph (njk ~237).
- Allocation Sizing's crash presets and "modern default" (njk ~92–101); the Stress Test's presets (njk ~22, 136–138); the Hurdle Rate's "−73% drawdown" (njk ~20, 221; js ~351); Bitcoin as Collateral's "2026 bear market" (njk ~224); the Horizon's "only one still open" (njk ~121); the Doubling Ladder's cycle list (§9.9).

**The halving** (next about April 2028)
- The Melting Ice Cube's issuance rate and epoch labels (js ~265–280); What Money Has to Be's "Current issuance rate is 0.8%" (js ~7); any block-subsidy figure.

**A Strategy capital event or an STRC rate change**
- §7, §7.1, §7.5, `YIELD_RATES` (§9.3a), and the rental page's Strategy lines (§0.7).

**Legislation passes or fails** (CLARITY, PARITY, Lummis–Gillibrand, state DFAL-type laws)
- The §9.11 pages, and the CLARITY lines on Bull & Bear and Bitcoin as Collateral (§2, §3).

**Standing claims** (re-verify at every refresh; one more month of data can falsify them)
- The Gallery: "no historical 5-year window in which a bitcoin holder failed to outperform the S&P 500" (njk ~306). False on 2026-09 data (TECH_DEBT).
- Lump Sum or Ladder In: every entry, "even the literal worst tops", has recovered (njk ~40). False while the October 2025 top is underwater.
- The Fixed Pie: no negative four-year window (njk ~142, 153). The Melting Ice Cube: no four-year window below its starting price (njk ~277).
- The Horizon: the worst case "at three years and beyond stays positive" (njk ~130; the margin was 1.6% at 36 months on 2026-09 data) and "64 months" (njk ~117–119, 218; js ~245 hard-codes 64).
- Disciplined Rebalancing: the floor has "never sustained a daily close below" (njk ~92).
- Is Bitcoin a Bubble?: "crashed over 80% three times (2011, 2018, 2022)". The 2022 drawdown was about 77% (TECH_DEBT).
