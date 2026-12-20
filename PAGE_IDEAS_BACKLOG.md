# Page Ideas Backlog — Last Coin Standing

Candidate page / exploration ideas surfaced during ongoing work but not yet scheduled. This is **feature scope**, distinct from `TECH_DEBT.md` (known issues / deferred cleanups) — ideas here are net-new pages or explorations, captured so good ideas don't get lost in chat history.

**Guiding principle:** capture terse but with enough substance (concept, evidence/sources, where it connects to existing pages) that the idea can be picked up cold and developed into a proper design doc without re-deriving it. When an idea graduates to active development, mark it `→ promoted` with the design-doc name; when shipped, `- [x]` with the page slug + commit.

## Conventions
- **Status:** `- [ ]` open · `→ promoted` in development (note design doc) · `- [x]` shipped (note slug + SHA)
- **When adding:** concept in one line, then sub-bullets for evidence/sources, connections to existing pages, and any open design questions
- Keep entries terse; deep design lives in the eventual design doc
- **Verify-at-build flags** are written into the entry, not left to memory. Anything that would cost credibility if stated loosely gets an explicit blocking line.
- **Where the referenced docs live (updated 2026-08-08).** All planning/strategy docs are now **repo-tracked at root** and edited directly: SITE_GUIDE, STYLE_GUIDE, TECH_DEBT, DATA_AUDIT, MONTHLY_REFRESH_CHECKLIST, NEW_PAGE_CHECKLIST, POSITIONING_STRATEGY_GUIDE, TOOLS_FORWARD_LANGUAGE_KIT, FEEDBACK_SETUP, the design docs, and — migrated 2026-08-08 — OPEN_ITEMS, X_STRATEGY_PLAYBOOK, FUNDING_STRATEGY, REACH_GROWTH_PLAN, CREATOR_CREDIBILITY_KIT, PARTNERSHIPS_REFERRALS_POLICY, SEO_AUDIT, OPENSOURCE_DECISION_BRIEF, GRANTS_RESEARCH_KIT. The one exception is OWN_JOB_STRATEGY, which is project-side (removed from the repo 2026-09-16 per the 2026-08-10 sensitive-docs ruling; cite by name only). **The `claude/` prefix is retired as a location convention** (SITE_GUIDE §7) — do not recreate the project-only split, and cite planning docs by bare `<NAME>.md`. A few older docs still referenced with a `claude/…` path are not yet migrated (`SEO_IMPLEMENTATION_PACK`, `FAQ_BLOCKS_AND_SCHEMA`, `THE_BITCOIN_EXIT_PUBLISHED`); those citations stay legacy until the docs land at root.

_Merge pass 2026-08-03: JM's two-batch idea dump (2026-08-02) folded in — 12 new entries, 6 merges into existing ones, and the open list regrouped into clusters now that it exceeds 30 items. Two phantom cross-references discharged (see MSTR and Owned audience entries)._

---

## Clusters & sequencing notes (2026-08-03)

Captured during the merge pass, because the backlog is now large enough that the *shape* of it is itself a decision.

- **The collateral/credit cluster — RESOLVED 2026-08-08 (JM): filed by type, no hub page.** Six related items (pristine collateral, margin-call calculator, services research, RE wedge, credit in a bitcoin world, plus MSTR's "bitcoin-backed credit" framing). The earlier open question — hub-and-spoke vs. six independent builds — is **decided: no hub.** The six are not six pages; they are roughly two site builds, two essays, a research task and a page extension, and the *Living on Bitcoin* nav group already serves as the hub. Each is filed by what it actually is; consistent "bitcoin-backed credit" vocabulary and neighbour cross-links do the binding a hub page would have. Classifications, sequence and reasoning are recorded in the *Collateral & credit cluster* section below.
- **Financialization is becoming the site's centre of gravity.** STRC shipped; MSTR, The Big Long and the collateral cluster all sit there. `STRC_BELOW_PAR_DESIGN` §2 deliberately held financialization *one row back from the flagship*. Three-plus more pieces makes that fence load-bearing — a conscious call, not drift.
- **Essay-to-build ratio is heavy on essays** (~9 Substack pieces vs. ~8 builds). The builds with compounding return — the dashboard and Power Law v2 — should not keep losing sequencing to essays that are read once.
- **Highest persuasion-per-unit-effort in the whole backlog: Power Law v2.** Mostly build-on-existing-data (the shared PL module, the static out-of-sample chart, the Doubling Ladder's already-computed register) rather than new research.
- **The retirement family is now a named cluster, and its hub trigger has fired (2026-08-21, JM).** Retirement · Stress Test · Escape Velocity are live and Scenario Comparison is specced — four spokes, which is the threshold the cluster-thesis canon set for earning a hub ("family earns a hub before nav grows", recorded at `SITE_GUIDE §49` when EV deliberately shipped with no nav entry at three). Both are filed under the new *Retirement family* section below and are sequenced **together**: the hub decision lands with or immediately after the Comparison page. Note this cluster resolves the opposite way from the collateral/credit one — that cluster was six items that turned out to be six *different kinds of thing* and correctly got no hub; this is four instances of one thing, which is exactly when a hub pays.
- **The three competing "come back here" surfaces are now resolved (JM, 2026-08-05).** The **dashboard is the single anchor destination**; the **channel-position chip is its site-wide entry point** (ships after the dashboard); the **Gallery highlights strip is closed**, absorbed as the dashboard's "jump back in" row. See the Dashboard entry for the full ruling. (Was: "resolve into one coherent return-visit story before building any of them" — done.)

- **The position-conditioning arc has a fixed sequence (2026-08-28): exhibits → assumption toggles → the Rundown.** Four entries landed together on 2026-08-28 (the Rundown and the iOS research task under *Site & platform*; the two exhibits — rolling out-of-sample fits, and the Narrowing Channel — under the *Power Law cluster*). The ordering is deliberate: **the Rundown should not carry the burden of introducing era-filtering and position-conditioning in one page.** The exhibits are the evidence gate for the toggles (assumption rule 4 — no option without its exhibit), and the toggles are what the Rundown's v1.1 adds. **The refinement `RUNDOWN_DESIGN.md` makes to this, and the reason the Rundown can build in parallel:** the exhibits gate the *toggles*, not the page — Rundown v1 ships with no toggles, no user inputs and no personalization, so it depends on nothing that isn't already live, and the exhibits run as parallel lanes gating v1.1.

---

## Open ideas

### Site & platform
- [x] **The Floor — entering at the model's worst case. SHIPPED 2026-08-22** as `/the-bitcoin-floor` (production package `1306435`, **merged to production via PR #67 as `560529c`**). Fourth page of the Power Law family, shipped after a preview build, four review rounds and JM's walk. Full record: **SITE_GUIDE §50**. Record closed 2026-08-29 — the entry had been left open at ship and was caught by the Phase 0 pass's record check (`RUNDOWN_PHASE0_REPORT.md` §B3). **Live relevance:** the page examines exactly where price is standing now — the Phase 0 report proposes it as a route target from the Rundown's position read, since today's ~0.42× is the third floor visit in the record. Original entry preserved below. (Analysis-led, 2026-08-20. Source: `analysis/2026-08-20-power-law-floor.md`.) The Power Law channel's floor is the site's most-used conservative anchor, but no page examines the floor *itself* — how often it has broken, how deep, and what buying there actually bought. The analysis produced a page-shaped set of findings, including one that cuts against the obvious thesis. **Headline numbers:** the floor has been breached in **10 of 481 samples (2.1%), across 4 episodes**, totalling **72 days of a 5,826-day record (1.2%)**; the deepest breach was **42.6% below the floor** (2010-10-05, ×0.241 trend) and the longest lasted **48 days**. Cycle lows typically bottom at **1.32× the floor** (MAD ±1.18× in log space) — the floor is well *below* where bottoms usually happen. Its exponent is the trend's **by construction** (a constant 0.42× multiple), and empirically the lower envelope is close to parallel but slightly steeper — 5th-percentile quantile slope **5.88** vs the canonical **5.77** — which also means **0.42× is nearer a 2nd-percentile line than a 5th** (a true 5th-percentile floor sits at ~0.46×). Within **24 months** of a floor touch, **3 of 4 instances closed the gap to trend completely and overshot** (130–228%). **The honest complication, and the reason this page would be worth building:** entering within 10% of the floor delivered a median **63.8% CAGR** but only **−0.3% excess** over the trend's own CAGR across the same window — buying the model's worst case did *not* beat the model. That result is dominated by today's position being back at the floor (×0.423), so the page must make the terminal-date sensitivity part of the argument rather than a footnote. Register: this is a both-sides page by nature — the floor is stronger than a 5th percentile and cycle lows respect it, yet timing entries to it bought no measured edge. **Caveat the page must carry:** n=4 floor touches and n=8 cycle lows; partly in-sample (the coefficients were fitted on this history); `PL_DATA` is a 12-day grid, so all breach depths and durations are lower bounds.
- [ ] **Retrofit WHY-intros to existing interactive pages.** Audit live interactive pages against the Interaction-intent checkpoint (`NEW_PAGE_CHECKLIST` §10.5); add one-to-two-sentence intent ledes wherever a section opens with mechanics only ("drag the slider…") rather than the insight it exists to deliver. Where a page carries several instruments, also check the framing reads as a menu of ways in, not an implied sequence. Likely candidates: the flagship Retirement calculator's slider clusters, Disciplined Rebalancing, Lump-Sum-or-Ladder-In, Bitcoin Portfolio Allocation, How Much Cash. Source: Escape Velocity review, 2026-08-19/20.

- [x] **Direction-aware matching — separate the entry leg from the recovery leg.** → **SHIPPED 2026-10-01** (branch `feat/direction-aware-disclosure`) on JM's ruling: **loose gate with the cycle count printed**. `channel-entries.js` gains `leg` per entry and `legs` per band (additive: an engine fingerprint over 505 position×target cases is identical before and after, and every pooled figure is unchanged); one engine-worded sentence appears only where the legs are more than 20 points apart with at least 10 entries each (today 0.69×–2.02× trend), on Wait-or-Deploy and How Much Cash (both legs) and the Rundown's D1 and R1 (the reader's own leg, from the live 60-day direction). It names the halving cycles behind each side and adds a pattern-not-a-rate line when one side rests on two or fewer. Legs match `scripts/measure-direction-legs.js` exactly (21 positions, 0 mismatches). Not added to the Dashboard. (JM capture, 2026-09-05. **MEASURED 2026-09-23 — `DIRECTION_AWARE_MATCHING_2026-09-23.md`, script `scripts/measure-direction-legs.js`; awaiting JM's build ruling.** Headline: at today's 0.50× the legs agree and nothing published would change; from about 0.7× to 2× trend they split sharply. At 0.92×, the pooled 54% is 72% on a falling leg and 37% on a rising one, and the sign holds across 36/60/96-day windows. The rising legs rest on only 2–3 halving cycles. Recommended: an additive `leg` field plus a disclosure sentence that prints its cycle count; never replace a pooled figure. NOT BUILT.) `shared/channel-entries.js` matches historical samples on **channel position alone**. A stretch below trend is traversed twice — once on the way *down* and once on the way *back up* — and both legs land in the same matched set at the same position, so a "what happened from 0.52×" figure pools an entry made into a deepening fall with one made into a recovery already under way. The engine cannot currently tell them apart, and every consumer inherits that: Wait-or-Deploy's pooled record, How Much Cash's mirror of it, the Rundown's deploy and drawdown modules, and the Dashboard's position-carried links.
  **Why it is the next honest refinement rather than a defect to fix now:** the pooling is disclosed nowhere because nobody has drawn the distinction yet, and separating the legs would roughly halve each matched set — which pushes several published figures toward the N<3 fence and may replace one honest pooled number with two numbers too thin to publish. That is a finding in itself and worth knowing before any page promises a direction-aware read.
  **Shape, if it is built:** a `leg` field on each matched entry (`falling` / `rising`, decided by the sign of the position change over some window before the sample), exposed on `bandMetrics()` so consumers can split, pool, or disclose. Do NOT split the published figures until the resulting counts are measured — the mini-report pattern applies, before/after side by side. Related: the era toggle below, which is the same shape of question about *which* samples belong in a matched set.

- [ ] **Discount-or-Premium era toggle — full record vs modern era.** (JM idea, 2026-08-10.) Add a toggle to `/discount-or-premium`'s duration record letting the reader switch the episode set between the **full record** and a **modern era** (cutoff named on the control, e.g. post-2016), with **both sets shown / comparable**. Motivation surfaced building the dashboard's *Implied reversion rate* tile (SITE_GUIDE §47 v3): the quickest depth-matched resolutions all came from bitcoin's 2010 era, so the full-record "fastest" is not representative of recent behaviour. **The dashboard reversion tile inherits whichever set D-or-P computes** — it ports D-or-P's `scanDurations` verbatim and must keep matching it exactly, so the toggle belongs on D-or-P (the source of truth), and the dashboard follows for free. Scope: name the cutoff, show both eras, keep the "record, not a distribution" honesty.

- [ ] **The Bitcoin Rundown — a position-conditioned decision map ("what does this spot in the
  channel mean for the questions you're carrying?").** → **promoted 2026-08-28 — design doc
  `RUNDOWN_DESIGN.md`** (v1 spec; all eight open decisions ruled by JM the same day; the
  Phase 0 verification report is the next artifact, and JM ratifies it before Phase 1
  builds).
  Surfaced 2026-08-28 (JM); refined the same day in discussion. This entry is the
  requirements capture and supersedes the morning's shorter version. Flagship-scale
  (retirement-hub-class: design doc, register review, counsel-tier pass). Sequencing:
  the two gating exhibits (separate entries in the Power Law cluster) ship first; the GA4
  retention baseline lands before the personalization question is decided. **Refinement the
  design doc makes to that sequencing:** the exhibits gate the *era-filter toggles* (v1.1),
  not the page — v1 ships with no toggles, no inputs and no personalization, so it depends
  on nothing that isn't already live.
  - **Concept:** one page that reads bitcoin's current channel position and lays out, for
    each major reader decision — deploy vs. wait, lump sum vs. ladder, borrow against the
    stack vs. sell, rebalance, DCA, retirement timing — what the historical record on
    this site says about that decision from a position like today's, routing into the
    existing tools preconfigured with the current position. WODN-register throughout:
    "here is what the data suggests, based on the history" — clear guidance that stops
    short of recommendation.
  - **The shipped proof the fence holds:** Wait, or Deploy Now? already answers "has
    waiting paid off from a position like today's" with historical distributions and the
    cases where waiting won — and reads as education, not signals. The Rundown is that
    pattern generalized across the decision set. The Dashboard's "Take your position into
    a tool" row is the routing v0; the Rundown adds the decision framing per row, the
    evidence-graded context at the current position, and (in v2) persistence.
  - **Structural skeleton — the Playbook's arc, self-serve:** Step 1, is this real (the
    premise section); Step 2, what would it do to my situation (the position-conditioned
    rows); Step 3, what do we do when it falls (the drawdown rows). The same method as the
    advisor-method Playbook with no advisor in the room. Built on that skeleton, the
    "self-serve sibling of the licensed method" claim becomes literal architecture.
  - **Premise gate, with off-ramp — not an agreement filter:** everything on the page is
    conditional on the power law holding, stated in the first paragraph so every row
    inherits the conditionality. A reader who hasn't examined that claim is routed to
    the Power Law page first; a reader who has examined it and rejects it is told
    plainly this page has nothing for them — the page working, not failing.
  - **THE COMPLIANCE FENCE — load-bearing above everything else.** The word is *map*,
    never *recommendation*. Every row: conditional, historical, sourced, counter-case
    carried — "from positions this far below trend, deployed lump sums have beaten
    waiting X% of the time; the times it lost, it lost because…" Imperative voice
    banned; second-person directives banned; the reader always the decider (Rule 2;
    FINRA 2210; the educational-communication posture that makes the tools cheap for
    firms to adopt). Structural line to keep wide: a general publication stating what
    the record shows vs. a surface returning individualized position-keyed direction —
    the publisher/adviser boundary; design so it is never a close call. Counsel-
    attention tier: same as the funds-mechanics survey. If the fence can't hold at
    design time, the page doesn't ship.
  - **Zone semantics:** zones are descriptive position-states with base rates attached —
    never action-states. Neutral names only (the rainbow chart's sin is naming zones
    with verbs). Transitions are events in the record: "crossed below 0.5× trend; the
    previous N times price entered this region, here is the distribution of what
    followed — including the visit where it kept falling." Small-N honesty is
    non-negotiable: show the N, show the spread, never the median alone (Discount, or
    Premium? models the discipline). Zone-transition events are also the natural iOS
    widget/notification trigger — that question lives in the app research entry, not
    here.
  - **Position, not price — state the yardstick claim precisely:** the page measures
    price against an independent, slow-moving, falsifiable yardstick (the fitted trend)
    rather than against its own recent pattern. That moves it out of the chartist genre
    and into the valuation genre (CAPE-vs-forward-returns kin) — which is also what
    makes it institutionally legible: platforms treat signal-shaped content as
    radioactive and valuation-discipline content as distributable. Do NOT claim
    "divorced from price" (position is price ÷ trend; the defensible claim is the
    independent yardstick). The skeptic's collapse move — "your yardstick is itself a
    curve fit to the price series" — is answered by the out-of-sample exhibit, which
    ships first.
  - **Model concentration — carry the caveats:** single model, every row; the most
    power-law-dependent page on the site. Carries a what-would-break-this section
    (hurdle-rate precedent) and, as the differentiating honesty move, per-row
    sensitivity notes: does this row's answer survive refitting the exponent on
    subsamples, or moving the zone edges ±10%? Rows that fail perturbation don't ship.
  - **Assumption options (era filters) — five design rules from the 2026-08-28
    discussion:**
    1. *Bias vs. variance, stated on-page.* The full record is biased — it describes a
       market that no longer exists; the modern era is representative but sparse —
       two-ish cycles, so every estimate on it is noisier. No setting is simply "more
       signal"; the toggle is a wager about which error to hold, and saying so on the
       page turns the control into an education in non-stationarity.
    2. *Options may trim expectations; they may never soften the stress.* The evidence
       is asymmetric: upside excursions have compressed markedly, but the floor edge
       has not lifted — price sits ~0.43× vs. the 0.42× all-time floor as of this
       writing (2026-08-28). Era-filter peak multiples and exit-zone expectations
       freely (trimming there is conservative); floors, drawdown depths, and anything
       feeding stress/survival math use the full record, always. Tails are rare, and
       old tails are most of the tail sample.
    3. *The yardstick never toggles.* One trend, fitted on everything. Era options
       filter which history counts around it — never refit the curve per user, or
       position-not-price collapses into fit-your-own-model.
    4. *No option without its exhibit.* Every toggle traces to a documented structural
       observation with its own page — evidence-gated, never preference-gated. The two
       gating exhibits are the Power Law cluster entries below.
    5. *The toggle states its wager.* When flipping it improves the outlook, the page
       says so in one sentence: "the modern-era setting raises this plan's success rate
       from X% to Y%; the difference is your bet that the last two cycles describe the
       future better than the whole record does." Named failure mode this defends
       against: a user toggling assumptions until the plan says yes.
  - **Declining volatility:** enters as a documented observation and an optional
    assumption under the rules above — never a load-bearing default. Defaults stay at
    the channel as it stands: 0.42× floor, roughly −73% drawdowns in the record.
  - **Sticky inputs — defer to v2:** current vs. desired stack, horizon, goals
    (per-page localStorage, STYLE_GUIDE §6.37, sticky-state precedent on How Much Cash /
    WDCB). The Gilger 20/80 datapoint and the GA4 retention baseline decide whether
    returners exist to personalize for; v1 ships as the generic position-conditioned
    map — most of the value at a fraction of the risk.
  - **Return-visit ruling collision — decided:** the 2026-08-05 ruling made the Dashboard
    the SINGLE return-visit anchor. The Rundown is a spoke the anchor routes to — it
    deepens the anchor, never competes with it — and the consider / don't-consider framing
    never migrates onto the dashboard itself, whose refusal to editorialize ("not a signal
    about where they go next") is its credibility. Check `/your-deployment-plan` for
    overlap before scoping: a shipped page may already own part of this ground. **The
    design doc carries this as a blocking Phase 0 overlap read, together with Discount or
    Premium and the Heatmap; the dashboard stays untouched except one routing chip, which
    ships as its own commit after the Rundown is public.**
  - **Borrowing row — gate or drop in v1:** timing + leverage + individual circumstance
    is the most dangerous cell in the grid; March 2020 and October 2025 belong in it
    before anything encouraging does. **Ruled OUT of v1 by the design doc's scope fences;
    Bitcoin as Collateral appears in Related only, with no position-conditioned borrowing
    content anywhere on the page.**
  - **Research at promotion:** precedent scan for position/regime-conditioned decision
    support and where each draws the advice line — robo next-best-action prompts,
    valuation-conditioned allocation content (GMO / Research Affiliates style),
    target-date glidepath framing, tax-loss-harvesting triggers. JM asked specifically
    whether personalized recommendation-engine precedent exists; the useful output is
    the *register* each precedent uses, not the mechanics alone.
  - **Cross-links:** Dashboard, WODN, Lump Sum or Ladder In, Your Deployment Plan, BAS,
    Disciplined Rebalancing, How Much Cash, Discount or Premium, Bull & Bear Cycles,
    the Heatmap, the retirement family.
- [x] **The Bitcoin Dashboard — the site's return-visit surface. SHIPPED + LIVE 2026-08-10** as **`/dashboard`** (slug `dashboard`), build `fd00ee2` / OG `897fa46`, **merged to production via PR #43 as `8d184bc`** (post-deploy verified: §10 curls + OG `image/jpeg` pass). New page. Strategically the answer to the site's structural weakness (explorations are read-once).
  Surfaced 2026-08-02.
  - **What shipped (v1, anchor-destination only — the chip is a SEPARATE follow-up, explicitly out of scope):** five live-compute-only tiles (channel position via the shared `positionLabel()`; live BTC price via `fetchTodayPrice` with honest provenance; trend price today with floor/upper; below-trend share counted live from `PL_DATA`, not hardcoded; days-to-double + the ~12.76% constant, both from `PL_B`) + a six-link jump-back-in row (absorbs the closed Gallery-highlights idea) that carries today's `?pos=` into the two receivers that already accept it (Wait-or-Deploy, How Much Cash) — no new receiver. ZERO new data sources, zero new monthly-refresh lines (the v1 fence held). No nav slot (`category: hub`); surfaced via a `/calculators` tile + a homepage Latest card only. Channel ribbon suppressed on-page (`channel_ribbon:false`). Full record: **SITE_GUIDE §47**. OG card landed via handback (`897fa46`) and is production-verified (`image/jpeg`). The channel-position chip remains the one open follow-up (OPEN_ITEMS).
  - **RETURN-VISIT RULING ADOPTED (JM, 2026-08-05) — this entry is now the single return-visit story; the other two surfaces are subordinate to it.** The structure JM confirmed:
    - **Dashboard = the anchor destination.** It is the one page the return-visit story routes to. Build it first.
    - **v1 tiles are live-computed only** — channel position, trend multiple, zone, drawdown-from-peak, days-to-next-doubling, time-above/below-trend, and the like: everything that computes from data already on the site (`PL_DATA` + spot). **Macro tiles are explicitly OUT of v1** (idle-$17T, fiscal-canary, MMF flows — each carries its own refresh tail; defer until the live-compute core proves the surface).
    - **The channel-position chip = the dashboard's site-wide entry point, and it ships AFTER the dashboard**, not before — the chip is the doorway, the dashboard is the room; a doorway to nothing is pointless. (Freshness entry below re-pointed accordingly.)
    - **The Gallery highlights strip is CLOSED** — absorbed as the dashboard's "jump back in" row (the deep-link-into-a-playground idea becomes a dashboard row, not a separate Gallery surface). Entry below closed with a pointer here.
  - **Concept:** a live, visual, bookmark-worthy dashboard of the dynamics that actually move — so readers come back weekly rather than once. Inspiration is **Clark Moody's dashboard** (`bitcoin.clarkmoody.com/dashboard/`), explicitly as a *foil*: Moody's is purely numeric, no visuals, unengaging, and scoped to **network health** rather than anything personally actionable.
  - **The differentiator, and it is defensible:** Moody owns network health. Nobody owns **"where are we in the channel, and what does that mean for your position"** — the site's own vocabulary, already built and already live-computed across ~20 tools.
  - **Engagement mechanics:** remembered settings are feasible — per-page `localStorage` is an established pattern (`STYLE_GUIDE §6.37`, first used on How Much Cash). Interactive/personalised state is the bookmark hook.
  - **The real cost to weigh:** every tile is monthly-refresh surface — the same maintenance tail that made "power law in other metrics" low priority. The v1-live-compute-only fence above exists precisely to hold that tail down. Bias tile selection hard toward things that compute live from data already on the site.
  - **Open design questions (post-ruling):** which live tiles make v1; grouping/layout; whether it earns a nav slot or lives as a linked surface; SEO is thin by nature (bookmark magnet, not a search target) so it complements rather than replaces exploration pages.

- [x] **Owned audience — email capture, honest update-only framing.** Site surface + policy. **Discharged the phantom cross-reference.**
  Surfaced 2026-08-02 (JM, via the TFTC question). **SHIPPED-AS-SUBSTACK-FIRST 2026-08-05** — JM approved the Substack-first shape; the list lives on Substack (exportable = still owned) and the site's job is channeling readers to it.
  - **What shipped:** a layout-level **Get Updates** house component (`src/_includes/components/get-updates.njk`, included from `base.njk` above the feedback widget, gated `{% if slug and get_updates != false %}`), rendering a styled block with one button to `https://lastcoinstanding.substack.com/subscribe?utm_source=site`. **NOT the Substack iframe embed** — zero third-party scripts, zero iframes, zero new privacy surface (the R1 ruling; one extra click is the price). Canon copy in **SITE_GUIDE (Get Updates section)**. Merged to main in `b5d4b4f`.
  - **Deferred alternative (the upgrade path):** a **native on-site list** (own the addresses directly, not via Substack) is the documented fallback *if Substack ever constrains* — reuse the feedback widget's Cloudflare-Function + KV plumbing (`functions/api/feedback.js`, `SITE_GUIDE §27`). Not needed while Substack export keeps the list owned.
  - **THE FIREWALL — restated (now moot in practice, kept load-bearing):** the site-wide page-feedback widget (`SITE_GUIDE §27`) collects **optional reply emails** under canon copy promising *"it goes straight to the author, never published"*, replies as the stated purpose. **Those addresses are never used for updates** and must never become the newsletter list — a consent violation and the single most brand-damaging move on a site whose pitch is "no funnel, nothing for sale." The Get Updates block is the newsletter's own opt-in surface with its own promise; the two channels stay separate by construction.
  - **Register (as shipped):** update-only, no drip sequence, no upsell — consistent with `FUNDING_STRATEGY`'s permanently-free/ad-free/no-funnel commitment. Heading "Get the essays and tool updates"; body promises "a few emails a month … no funnel, nothing for sale, unsubscribe anytime."
  - **Analytics-lite:** `?utm_source=site` on the subscribe URL lets Substack's stats distinguish site-driven subscribers (feeds the Reach plan's funnel metric).
  - **Cross-links:** `REACH_GROWTH_PLAN` §5 (its "email capture" line is now live), `FUNDING_STRATEGY`, `CREATOR_CREDIBILITY_KIT` (signups are an impact metric).

- [ ] **Audience-mechanics research — TFTC, firebtc, satsvsfiat. Task, not a page.**
  Surfaced 2026-08-02.
  - **Scope, deliberately fenced: copy the audience mechanics, NOT the monetization model.** TFTC monetizes via sponsorships/ads/paid newsletter; firebtc.io runs free-vs-paid tiers. **Both are the model `FUNDING_STRATEGY` explicitly excludes** — "corporate sponsorships/affiliates (funnel)" is on the exclude list, and the core is committed *"permanently free, ad-free, independent — never top-of-funnel for a premium service."* Research what they do to *build and hold an audience*; leave the revenue model alone.
  - **Targets:** **TFTC.io** — email capture, weekly cadence, loyalty/re-engagement mechanics. **firebtc.io** — bitcoin-native FIRE site with calculators; note theirs are *purely numerical, no graphs or trend lines*, which is a direct read on our visual differentiation. **satsvsfiat.com** (Joe Bryan) — **testimonials**, the one concrete import candidate already identified.
  - **Output:** research notes + a shortlist of specific mechanics worth importing, each mapped to an existing site surface.
  - **If JM wants to reopen the paid-tier question**, that is a `FUNDING_STRATEGY` amendment and belongs there — not smuggled in via this entry.

- [ ] **iOS app — App Store distribution exploration. Research task, not a build.**
  Surfaced 2026-08-28 (JM).
  - **Concept:** pros and cons of an app (iOS-first, possibly only) as a second
    distribution point — a curated subset of tools, and/or app-specific experiences that
    web can't deliver. Explicitly a research task; a build decision only follows if the
    app-native value clears the maintenance cost.
  - **Research questions:**
    - Delivery path: installable PWA vs. wrapped web (Capacitor) vs. native — and Apple's
      Guideline 4.2 minimum-functionality bar, which rejects thin web wrappers. What
      app-native value earns the listing?
    - The strongest candidates for app-native value, to price honestly: a home-screen /
      lock-screen **widget showing channel position** (the return-visit mechanic in its
      purest form — web cannot do this on iOS), push notifications (powerful and
      register-sensitive: what would the site even notify about without becoming a
      signal service? The fence from the freshness-chip work applies), offline access.
    - Discovery: does App Store search ("bitcoin calculator", "bitcoin retirement")
      produce meaningful volume? Precedent scan of existing bitcoin edu/calculator apps
      and their apparent traction.
    - Apple's current crypto app policies (information/price apps are generally
      permitted; verify the 2026 state).
    - Costs: $99/yr developer account; the real cost is the second platform's maintenance
      tail against the monthly refresh cadence — the same tail that keeps "power law in
      other metrics" low priority. Weigh a subset-scope (dashboard + 3–4 tools) as the
      tail-limiting shape.
  - **Bundle with:** the audience-mechanics research task above (TFTC / firebtc /
    satsvsfiat) — one distribution-research session, one output doc.
  - **Kinship:** the Rundown's zone-transition events are the natural notification /
    widget trigger, and that question lives here rather than in the Rundown entry.
  - **SHARPENED HYPOTHESIS (JM, 2026-08-28) — the Rundown IS the app.** Not the site
    wrapped: the position surface shipped native. This replaces "a curated subset of
    tools" as the working shape and answers the Guideline 4.2 minimum-functionality
    question with something real rather than a thin wrapper.
    - **Scope:** a home/lock-screen **widget** carrying the position multiple and zone
      (per the site's canonical `positionLabel` bands — see `RUNDOWN_PHASE0_REPORT.md`),
      plus an app body rendering the web Rundown, plus routes out to the full tools.
      iOS widget refresh budgets suit position's slow cadence in a way they do not suit
      price widgets — the constraint that kills most price widgets is not binding here.
    - **Architecture principle — non-negotiable: no engine reimplementation.** The site
      publishes the canonical fit parameters and zone edges as **one versioned JSON**;
      the widget computes from it; the app views render the web page. Site and app
      cannot disagree, by construction. A second implementation of the channel math is
      the one thing this project must never produce — the mirror-twin lesson
      (`shared/channel-entries.js`) applies across platforms, not just across pages.
    - **Register fence — NO price/zone push notifications in v1.** Push reads as a
      signal regardless of wording; the widget delivers aliveness passively, which is
      the whole point. **Zone-transition push is parked to v2**, pending a register
      solution and a counsel look.
    - **Expectation — a retention channel more than an acquisition one.** App Store
      search is exchange-dominated, so the site converts readers to installs and the
      widget retains them. Price the project against retention, not downloads.
    - **Decision gate:** Rundown web v1 shipped, plus a GA mobile-share and retention
      baseline. Not before both.
    - **Side value:** App Store presence as a costly signal for the capability story;
      a white-label widget as a licensing extension SKU.

- [ ] **Testimonials — credibility surface.** Small build; spun out of the audience research above.
  Surfaced 2026-08-02. Prior art: satsvsfiat.com.
  - **Concept:** reader testimonials as a trust signal, in the site's register (no hype, no marketing gloss).
  - **Source already exists:** the feedback widget's private pipeline is the natural origin — **but every testimonial requires explicit permission to publish**, given the widget's "never published" promise. Ask, don't assume.
  - **Cross-links:** `CREATOR_CREDIBILITY_KIT` §2 already runs a capture loop for reshares and kind words — this is the public face of that file.

- [x] **Video register remediation — some shipped videos read dark/creepy. CLOSED 2026-08-26 — canon written, audit run, both offenders replaced.**
  Surfaced 2026-08-02 (JM).
  - **Superseded by `SITE_GUIDE §13` "Register canon".** The one-line target this entry carried — *sci-fi, optimistic, inviting, constructive; mysterious, not menacing* — is now written out in full there: the default warm / hopeful / constructive register and the positive vocabulary that produces it, what "sci-fi" means here (**one** engineered-luminous element set against nature — not neon, not cityscapes, not creepy), and the rule that register follows the **page's argument** rather than one site-wide mood. §13 is the canon; treat this line as history, not as the spec.
  - **The audit ran** — `SITE_GUIDE §13` "Register audit — 2026-08-26". The shipped set was rated against the canon and three ratings moved: The Bitcoin Retirement Stress Test was **cleared** (its foreboding is earned by the subject — navigating risk — and the bridge reads as safe passage), while **Bitcoin vs. Real Estate** and **Bitcoin and The Power Law** were confirmed as offenders, measured, and **replaced**. No offender is left open.
  - **What carries forward is the gate, not this entry.** §13 now holds a standing acceptance gate for every future slide — mean-luminance floor at or above ~25%, no sustained falling brightness arc, closing frame at least as bright as the opening frame unless the subject justifies otherwise — measured chat-side per `NEW_PAGE_CHECKLIST §8`. That turns register remediation into a pre-ship check rather than a recurring backlog sweep, which is why this closes instead of staying open.
  - **Prompt-side learnings** stay where they were, in the `OPEN_ITEMS.md` working notes: open sky / horizon / scale prevent "dank" drift, and explicit Avoid entries weigh heavily.

- [ ] **Freshness signals — "New" / "Updated" badges, and an honest channel-position chip.**
  Surfaced 2026-07-14. Small, anytime.
  - **Badges:** "New" / "Updated" markers in nav + index, driven by the existing `src/_data/updates.json` on a ~30-day window. Optional per-page "Updated &lt;month&gt;" line, but only where it means something — not stamped site-wide.
  - **Channel-position chip (separate, more interesting):** price · trend multiple · zone vocabulary, with a subtle glow **gated on `todayPriceIsLive`**. This is the honest form of the "site is alive" idea: it says where we are in the channel, in the site's own vocabulary.
  - **RE-POINTED 2026-08-05 (return-visit ruling) — the chip is now the dashboard's site-wide entry point, and it ships AFTER the dashboard.** It is no longer piloted independently: the chip is the doorway that routes readers to the dashboard (the anchor destination), so it is built once the dashboard exists, not before. See the Dashboard entry's ruling. (Note: the site already ships a live channel *ribbon* site-wide — `SITE_GUIDE §40` — so the chip's job narrows to being the dashboard's linked entry point rather than a fresh "site is alive" pilot.)
  - **Badges half unchanged:** the "New" / "Updated" nav+index badges (driven by `src/_data/updates.json` on a ~30-day window) are already shipped (`SITE_GUIDE §40`) and are untouched by the return-visit ruling.
  - **Rejected:** a raw price ticker. Off-thesis — the site is about the channel, not the tape.

- [x] **Interactive highlights strip in The Gallery — deep-link cards into the best playgrounds. CLOSED 2026-08-05 — absorbed into the Dashboard entry.**
  Surfaced 2026-07-12 during the drift-chart Phase C build (which shipped the deep-link anchors this depends on).
  - **CLOSED by the return-visit ruling (JM, 2026-08-05):** the deep-link-into-a-preconfigured-playground idea is **not** a separate Gallery surface — it becomes the **dashboard's "jump back in" row**. One return-visit story, one destination. See the Dashboard entry's ruling for the absorbed structure. This entry is retired to avoid a third competing surface; the *idea* lives on as a dashboard row.
  - **What carries forward into the dashboard row (do not re-derive):** the 3–4 deep-link cards — e.g. the **allocation crash view** (`/bitcoin-allocation-sizing?…&cy=3&rec=weak#crash`), **Wait or Deploy Now**, the **Retirement Stress Test**, **The Bitcoin Retirement** — each landing the reader on an open, configured playground in one click. Depends on the Phase C deep-link anchors (**shipped**, `154f84a`-line drift work; other playgrounds already carry URL state). Open sub-questions for the dashboard build: which 3–4 to feature; static thumbnail vs. live mini-preview; per-card copy register.

- [x] **Tool-hero sweep — apply STYLE_GUIDE §6.10a to the other tool pages. SHIPPED 2026-08-08 (`433e064`, three hero rewrites — merged to main `dda8b98`).** Small, anytime.
  Surfaced 2026-07-15 with the How Much Cash v3 rebuild; JM's request, added to the guide as canon in that build and deliberately not swept there.
  - **The rule:** every tool/exploration hero states declaratively what the tool is and how to use it. No assumed reading order — a hero may not need a sibling page to parse. The failure it fixes: How Much Cash v2 opened *"The other end of the sizing question — for the reader who already went all in"*, legible only to someone who had read How Much Bitcoin.
  - **The shape that satisfies it:** subtitle names the question the tool answers; the line under it names the audience and the two or three actions. See `/how-much-cash` for the reference implementation.
  - **Candidates to audit:** every page with a `calculator_tile` (currently 22). Expect most to pass; the ones to check first are those whose subtitle opens on a relationship to another page rather than on their own question.
  - **Audit done (2026-08-08):** all 22 `calculator_tile` pages checked. Three fails, and all three are **paired/sequel pages** — `/wait-or-deploy-now` (trilogy page 3, "the third of the trilogy…the others ask how"), `/the-bitcoin-retirement-stress-test` (Part 2, "the retirement calculator shows the upside path"), `/bitcoin-allocation-sizing` (the How-Much-Bitcoin counterpart, "a companion exploration…finds the optimal fraction"). Every standalone tool passed. **Pattern for the next sweeper (recorded here and in STYLE_GUIDE §6.10a's sweep note): sequels drift into sibling-framing because their identity is relational — check them first.** Hero rewrites shipped in `433e064` (three heroes: `/wait-or-deploy-now`, `/the-bitcoin-retirement-stress-test`, `/bitcoin-allocation-sizing`), merged to main via `dda8b98`.
  - **Scope note:** copy-only, no engine risk. Natural to bundle with any other hero-touching pass.

- [x] **Site-wide de-tell sweep — `honest`/`canonical` and similar tells in reader-facing copy. SHIPPED 2026-08-08 (`2a2de3c` copy + `1a8c0fd` canonical — merged to main `dda8b98`). Carve-out `/bitcoin-vs-rental-property` title retitle stands as its own open SEO item below.** Small, anytime; copy-only, no engine risk.
  Surfaced 2026-08-05 during the Power Law v2 polish audit. The power-law page was swept in that pass; this entry carries the rest of the site.
  - **The rule (now canon):** STYLE_GUIDE §5 "Copy register: show, don't claim" — never call our own copy honest/candid/transparent (the disclosure does the work; deletion beats substitution), and avoid "canonical" in reader-facing copy (say "the reference fit/value"). The STYLE_GUIDE rule prevents *new* imports; this sweep clears the existing ones.
  - **Candidates:** grep every page's reader-facing copy for `honest`/`honestly`/`candid`/`transparent` and reader-facing `canonical`. Expect most hits in older explorations. Bundleable with the tool-hero sweep above (both copy-only, both hero-/prose-touching).
  - **Exempt:** first-person Substack/memoir voice ("honestly, I…" is natural speech, not the site describing itself).
  - **Executed 2026-08-08 (branch `chore/copy-sweeps`, two commits — copy, then canonical):** swept ~70 reader-facing hits across ~20 files — body prose, FAQ answers, related-strip descs, homepage cards, `/calculators` tile taglines, dynamic JS strings, and meta/OG/Twitter/JSON-LD descriptions. `honest`/`honestly`/`transparent` deleted where the sentence stood, reworded to describe the *action/content* where deletion broke it (never swapped one self-claiming adjective for another). The M2 "honest measure of debasement" cluster → "accurate" (per §3.5), with `bitcoin-fixed-income.njk:146` → "broadest measure…available" (defensible on its face). Data-sense `canonical` → "reference" in the second commit.
  - **Drift note (why this isn't one-and-done):** this entry expected "most hits in older explorations." The sweep found **~70**, and the tell had spread into **current** pages, homepage cards, FAQ answers, and tile taglines — not just legacy prose. STYLE_GUIDE §5 stops *new* imports at authoring time, but nothing catches drift between sweeps. Chosen home for the recurring guard: **`MONTHLY_REFRESH_CHECKLIST.md` §8.5** (quarterly re-grep of reader-facing copy) rather than a standing backlog item — the monthly refresh is the process that actually fires; a vague "periodic" backlog line would rot.
  - **Carve-outs (deliberate, not misses):** (1) **archetypal `canonical`** left as ordinary English — "the canonical sensory image", "the canonical exhibit", "the canonical tech-tilted comparator" mean *quintessential*, which §5 never targeted; (2) **`updates.json` changelog** left untouched — it is a record of what was said at the time, and editing it rewrites history for no reader benefit; (3) **`/bitcoin-vs-rental-property` title/meta "The Honest Comparison"** held — see the retitle item below; (4) subject-matter uses ("an honest ledger", "transparent on-chain holdings", Saylor "candid") and first-person/quoted voice left per the exemption.

- [x] **`/bitcoin-vs-rental-property` — retire "The Honest Comparison" from the page title & social identity. DONE 2026-09-23 (`fix/rental-retitle`), JM ruling: "Bitcoin vs. Rental Property: Yield After Landlord Costs".** Applied to `<title>`, meta description, OG/Twitter titles, descriptions and image alts, and the JSON-LD name/description; `llms.txt` description too. The phrase was also **printed on the social card**, so the card was regenerated as `og-bitcoin-vs-rental-property-v2.jpg` (subtitle "The yield comparison, once landlord costs and tax are surfaced.") by the new `build-og-bitcoin-vs-rental-property.py`, adapted from the BAS generator (which reproduces its own committed card byte-for-byte); the old card stays registered for cached shares. **Second JM ruling, same PR:** the subtitle's "no policy risk" dropped on the page, in the social descriptions and on the homepage Explore card — STRC/SATA dividends are discretionary, so the claim overstated; the qualified body sentence ("no policy risk in the form a city council can produce") stays. **Owed after merge:** X/LinkedIn card re-scrape. Original entry follows. SEO decision, not a copy fix.**
  Surfaced 2026-08-08 during the de-tell sweep. This is the single **most-breaching** instance of STYLE_GUIDE §5 on the site: it is a *claim about the page* ("The Honest Comparison") rather than a description of it, and it sits in the load-bearing SEO surfaces — the `<title>`, `meta[name=description]`, the OG + Twitter descriptions and image-alts, and the JSON-LD `name`/`description` in `bitcoin-vs-rental-property-head.html`. The page **body, hero and FAQ were swept** in the de-tell pass (branch `chore/copy-sweeps`); these were deliberately held.
  - **Why held:** changing the `<title>` changes the page's canonical identity, its SERP snippet, and its social cards — an SEO/branding decision with real downside if done casually, not a mechanical deletion.
  - **Requires:** a replacement title that describes what the page does (the yield comparison after landlord costs and tax leakage), applied consistently across `<title>` / meta / OG / Twitter / JSON-LD; **plus an X card re-scrape** once retitled, so the new title/description propagate to the social cards. Fold into the pending X-card re-scrape batch (OPEN_ITEMS) if convenient.

- [ ] **Site-wide language revision: "tools" over "education".** Replace education-framing with tools-framing across every reader-facing surface, and write the distinction into STYLE_GUIDE so it doesn't drift back.
  Surfaced 2026-08-16 (JM).
  - **The argument, which is register rather than marketing.** "Education" positions the reader as someone to be taught. The site's entire claim is the opposite: it doesn't tell you what to think, it hands you instruments and lets you reach your own conclusion — every figure recomputes, every assumption stated, no house allocation number anywhere. "Tools" positions the reader as capable. That is what the site actually does, and it is what keeps it credible with the two audiences that matter most: the sceptic who would bristle at being educated, and the experienced Bitcoiner for whom "education" reads as condescension.
  - **The rule to add to STYLE_GUIDE:** *"Tools" describes what the thing is. "Education" describes the category it belongs to.* Reader-facing surfaces say tools. Commercial and partnership documents may say education, because that is the budget line at an institutional buyer and the name of the thing they already fund. **Never mix registers inside one artifact** — "our education tools" is wrong everywhere.
  - **Surfaces to sweep** (derive the full list from the repo; this is the known set):
    - The OG social cards. The string "Bitcoin education through contrast and clarity" is baked into the card artwork. **This is the bulk of the work** — SITE_GUIDE documents ~50 `og-*.jpg` cards generated by individual `build-og-*.py` scripts, each registered by name in the `staticAssets` array.
    - Page `<head>` meta descriptions and OG/Twitter description tags in `src/_includes/_pageassets/<slug>-head.html`.
    - The About page and any positioning copy that describes the site to a reader.
    - Homepage hero and section copy. _(Note: the hero already reads "Interactive tools to see Bitcoin clearly" — the tools framing is partly in place, which is what surfaced the inconsistency.)_
    - Substack description and any off-site profile copy.
  - **Do not sweep:** `POSITIONING_STRATEGY_GUIDE.md`, SITE_GUIDE §positioning ("investment-education resource"), and the chat-side commercial docs. Those are internal and buyer-facing, where "education" is the correct category term. Changing them would lose the distinction the rule exists to preserve.
  - ⚠️ **Preview-first on three counts** (SITE_GUIDE §preview-first exceptions): it affects social metadata (failures are invisible on the rendered page and surface only in crawlers), it regenerates static assets referenced in head/meta (the phantom-200 risk — verify each regenerated card serves as `image/jpeg`, not `text/html`), and any shared-template edit touches pages beyond the one being edited.
  - **Sequencing note:** if the OG cards are being regenerated anyway, this is the natural pass in which to also adopt the new brand mark on the cards — one regeneration run rather than two. See the separate mark-adoption item.
  - **Register flags:** maintain Bitcoin/bitcoin capitalisation; avoid "honest/honestly" and "load-bearing" per the de-tell discipline; the replacement copy still has to read as neutral rather than promotional.

- [ ] **Mobile "full-canvas" notice — site UX. Small build.**
  Surfaced 2026-07-30. Pairs naturally with any future mobile-QA pass.
  - **Concept:** on canvas-heavy explorations, detect small viewports and show a dismissible one-line invitation — "this exploration rewards a bigger screen." Nudge, never nag, never gate.
  - **Implementation notes:** per-page front-matter flag (opt-in by page); appears once (dismiss persists per the no-storage constraint as best-effort — session in-memory only, acceptable to reappear per visit); zero SEO impact (content itself never hidden — mobile experience remains fully functional per the checklist QA standard).

- [ ] **Light-mode toggle — dark/light theme switch, `prefers-color-scheme` default.** (JM idea, 2026-08-11.)
  - **HONEST SIZING:** largest infra change on the books. Prerequisite is tokenizing all colors to CSS variables across every page CSS + JS chart configs, then a *designed* (not inverted) light palette, then permanent 2-theme QA on every future page.
  - **Do NOT build speculatively** — trigger is real reader feedback or a partner conversation that asks.
  - **Interim:** (a) new/touched pages use CSS color variables from now on (add one line to NEW_PAGE_CHECKLIST §CSS), which incrementally retires the prerequisite; (b) the trad-fi palatability need is served per-engagement (artifacts re-skinned to partner palettes — see Fidelity mock).

- [ ] House pattern for multi-tab explorations. Adopt sticky tab bar + end-of-tab continue links (History → Scorecard → … → closing anchor) as the standard for all multi-tab pages, per the Bitcoin as Collateral build. Audit existing tabbed pages (Retirement first) for retrofit. Rationale: tabs hide sequence; continue links restore it without giving up random access.

- [ ] **Desktop nav capacity + The Dashboard entry.** Surfaced 2026-08-18, building the dashboard mobile-nav fix. The mobile overlay item shipped; **the matching desktop anchor was built, measured and reverted before merge** because the desktop row has no room for it. This entry carries the measurements so the next pass does not re-derive them.
  - **STATUS 2026-10-11 — the wrap defect and the mark's presence are fixed; the seventh item is still open.** JM chose option A of three mocked: the menu button takes over below **1100px** (was 768px), so the full brand lockup shows at every width and the six-item row appears only where it fits (69–128px to spare at 1100px, by page). Measured before on the deployed site: the wordmark wrapped from 769px to about 950px on every page (nav 65 → 90px) and "About" was clipped at 769–800px. Declined: links down to 1000px (mark and tagline still hidden at 1000–1099px) and links down to 880px with the coin mark alone (the proposed shape below; no name or tagline at 880–1099px). The hardcoded-offset page (Bitcoin Defined) now measures the header. **What's left here:** a seventh item (Dashboard or Retirement) needs about 115px, more than the tightest page's 69px of slack at 1100px, so raise the breakpoint (to roughly 1200px) before adding one, and re-measure on the deploy. SITE_GUIDE §56, item 3.
  - **Why it doesn't fit.** `.site-nav .nav-links` is a `nowrap` flex row, and the only shrinkable element beside it is `.brand`. A 7th item ("The Dashboard", 115px including gap) is absorbed by squeezing the wordmark until it wraps, and then by overflowing the nav entirely. Measured on the branch preview at `/bitcoin-defined`, isolated by toggling `display:none` on the added anchor and re-measuring in place:

    | Viewport | With "The Dashboard" | Without it |
    |---|---|---|
    | 1250px+ | nav 65px, brand 1 line | same |
    | ~919–1150px | **nav 90px, brand wraps to 2 lines** | nav 65px, 1 line |
    | 769–918px | **row overflows, "About" clipped** | fits down to 804px |

    Thresholds: minimum viewport with the item **919px**, without it **804px**. The hamburger does not take over until **≤768px**, so `769–804px` is a **pre-existing overflow on main** — narrow (~35px) but real, and the added item widens the broken band to ~150px.
  - **`overflow-x: clip` masks it.** base.njk's site-wide `html, body { overflow-x: clip }` means the spill never becomes a scrollbar: "About" is simply cut off, silently. Any future nav-width work should measure `lastItem.getBoundingClientRect().right` against the nav's content box rather than trusting `document.scrollWidth`, which reports no overflow.
  - **The nav-height change is the serious half, not the wrap.** Several pages hardcode sticky offsets against a 65px nav (`bitcoin-defined` `top: 65px`; `money-trees` `top: 44px`, which is already wrong — fixed separately 2026-08-18). A nav that silently becomes 90px across a wide desktop band puts those sticky elements under it. **When this pass runs, move the hardcoded-offset pages to self-measured offsets** following the Bitcoin as Collateral pattern (measure `.site-nav` height into a CSS custom property on load + resize, `top: var(--nav-h, 65px)`) rather than swapping one magic number for another.
  - **Proposed shape — design intent, not instruction.** Make capacity first, then add the item: (a) collapse the brand wordmark to the coin mark below ~1150px, which returns the width the wordmark is currently eating; (b) raise the hamburger breakpoint to ~880px, which also eliminates the pre-existing 769–804px overflow; (c) then add the "The Dashboard" anchor immediately before The Gallery, at 65px nav height across the full range. Label must match the mobile overlay item exactly.
  - **Rejected: accepting the 90px band.** Considered and turned down (JM, 2026-08-18) because the band is **viewport-crossing** — the nav would be one height on a laptop and another on a slightly narrower window, so every hardcoded offset would be correct or broken depending on how the reader sized their browser. A layout that is right at 1280 and wrong at 1100 is worse than one that is consistently either.
  - **THREE CUSTOMERS NOW, AND THEY CLOSE TOGETHER (updated 2026-08-29).** This item started as "where does The Dashboard go". It now blocks three separate things, all of which turn on **one decision about the wordmark**, so it wants **one scoped session** rather than three passes: (1) the **wrap defect below ~950px**, which is live on production today and is nobody's feature; (2) the **brand mark's full-width presence** — the mark shipped guarded, absent from 769–1099px, and only the wordmark decision gives it back; (3) the **top-level Retirement entry**, which the retirement-family hub wants and which capacity currently forbids.
  - **Measured on the deployed site, 2026-08-29** (brand-adoption branch, homepage, mark hidden and re-shown at the same viewport so the comparison is like-for-like):

    | Viewport | Without the mark (= production today) | With the mark |
    |---|---|---|
    | 1100px+ | nav 65px, 1 line | nav 65px, 1 line |
    | ~1060px | nav 65px, 1 line | nav 65px, 1 line |
    | ~1040px | nav 65px, 1 line | **nav 90px, wraps** |
    | 1000px | nav 65px, 1 line | **nav 90px, wraps** |
    | 900px | **nav 90px, wraps** | (mark hidden by the guard) |
    | 820 / 780px | **nav 90px, wraps** | (mark hidden by the guard) |

    So: **production wraps below ~950px with no mark involved** — a pre-existing defect, not something the mark introduced — and the mark moves that threshold to **~1050px**. The shipped guard hides the mark from **769–1099px**, which clears the measured threshold by 40px and leaves nav geometry byte-identical to production everywhere it is hidden (verified at 1024px: nav 65px, no wrap, exactly as without the mark).
  - **DISCREPANCY TO RECONCILE, not to resolve by picking one.** The 2026-08-18 table above puts the no-7th-item nav as fitting **down to 804px**; the 2026-08-29 deploy measurement above has it wrapping at **900px**. Both are recorded rather than one overwriting the other. The 2026-08-29 figure is the more trustworthy of the two for present purposes — it was taken on the live deploy with real fonts loaded, and the nav-height jump 65px → 90px is unambiguous corroboration of the wrap. Candidate explanations for the gap: the nav gained width between the two dates, the earlier pass measured a page with a per-page brand override, or fallback-font metrics before the webfont settled. **The session should re-measure from scratch before designing to either number.**
  - **What the wordmark decision has to satisfy**, given all three customers: enough width returned to clear a 7th nav item AND the ~42px the mark costs, at every viewport down to the 768px hamburger breakpoint, without changing the 65px nav height that pages hardcode sticky offsets against.

- [ ] **Em-dash sweep — retire em-dashes from existing reader-facing copy.** The dash rule landed in STYLE_GUIDE §10.2.1 on 2026-08-18 (prefer commas, full stops or colons; where a dash earns its place use a spaced en-dash, never an em-dash, never a spaced hyphen). New copy complies from that date; **existing pages were deliberately not swept** (JM: "a separate, deliberate job"). Bitcoin as Collateral is the first page built fully to the rule and is the reference for what compliant copy reads like.
  - **Scope it as one decision, not per-page drift:** the sweep covers page body copy, homepage concept-card and carousel copy, `updates.json` summaries, and `related:` descs.
  - **Metadata title separators — decide once, globally (JM 2026-08-18).** Every page's `<title>` and OG/Twitter title uses ` — Last Coin Standing` with an em-dash, and TECH_DEBT records a past pass that *standardised* on it. Bitcoin as Collateral shipped with the em-dash separator deliberately, for family consistency, rather than becoming a lone en-dash outlier. Whether the separator changes site-wide is a single call to make inside this job; do not let individual page ships decide it.
  - **Do not contort sentences** to avoid a dash that is genuinely the clearest choice (§10.2.1 says as much), and leave code comments, `<link rel="canonical">` and CSS token names alone.

- [ ] **Queued documentation accuracy fixes — small, batch them.** Found in passing; none worth their own pass, all worth not re-discovering.
  - **NEW_PAGE_CHECKLIST §5 describes Latest as "a rolling 2–3 card display".** It has actually held **six** cards for some time, and the rotation rule that gets applied is "insert at top, drop the genuinely oldest by ship date". Correct the description to match practice (found during the Bitcoin as Collateral ship, 2026-08-18, where the stale line nearly caused the wrong card to be rotated out).
  - **SITE_GUIDE §13 calls Featured a "~10-slot" set; markup carries 13.** The phrase recurs (§13 itself and the STRC prominence note), so fix it in one pass rather than inline. Found 2026-08-18 applying JM's Featured swap, which was count-neutral and so unaffected by the error.
  - **SITE_GUIDE §13 slide-inventory table has drifted from `src/index.njk`.** Table and markup agree only for rows 1–9; recent slides were appended to the table rather than inserted at their markup position (Discount, or Premium? and The STRC Mechanism are the clearest, the latter still tabled under its retired name *STRC Below Par*), and markup now carries one more slide than the table lists. Reconciling reorders ~30 rows of hand-written video-concept prose and the row numbers are live citation anchors, so it wants one deliberate pass. Full detail in the ⚠️ note under §13's renumber log.

### Power Law cluster

- [x] **Bitcoin's Yearly Lows — BUILT 2026-11-28 (branch `feat/bitcoin-yearly-lows`; in review).** JM's idea from Fred Krueger's chart of 27 November 2026 (a power law through each year's lowest price). Its own page in *The Power Law* group, presented as an extension of The Bitcoin Floor (JM: discoverability, as for gold and hash rate). Findings: through 2011–2025 the lows' slope is 5.83 against the trend's 5.77 (in step), R² 0.988, median 0.55× trend; a typical low, not a floor (9 of 15 below the line); 2026's low so far is further below the line, and lower against the trend, than any year's since 2011; the line misses a single year by a median of 25%; refitted with 2026, $100,036 for 1 January 2027, matching Fred's ~$100,000. SITE_GUIDE §68; analysis `claude/YEARLY_LOWS_ANALYSIS_2026-11-28.md` (project side).
- [ ] **Annual lows across assets: a candidate exploration of its own, refreshed monthly (JM, 2026-11-30; confirmed same day).** Fred Krueger's four-asset chart (29 Nov 2026) as a standing, monthly-refreshed table or grid: the line through each asset's annual lows, its yearly rise and its R², for bitcoin, the S&P 500, QQQ, gold (and perhaps real estate, bonds). Bitcoin's Yearly Lows shows Fred's figures, credited, until this exists (JM: crediting Fred is fine and gets the insight across; a monthly refresh from the site's own data keeps it credible later). Needs a daily price source for the indices and gold the build can fetch (Yahoo refused the workspace on 2026-11-30); be explicit that bitcoin's line is a power law in age and the others exponential in time. Could be a section of the Yearly Lows page or its own exploration in The Numbers.
- [ ] **Yearly Lows: block height on the time axis (option).** Fred's block-interval charts fit against block height (100k blocks: exponent 5.607, R² 99.49%); the page fits every window against age. A toggle could show both; low priority, since the results agree.

- [x] **Rolling out-of-sample fits — when did the power law become reliable?** → **SHIPPED 2026-10-01** as `/the-power-law#when-reliable` (branch `feat/power-law-rolling-oos`), on JM's rulings: build now; the three falsifiability tests adopted as proposed, shown live on the page and checked monthly (MONTHLY_REFRESH §9.8a); the "reference line reads ~10% richer than a fresh fit" note on the page, not only in DATA_AUDIT. Computed in the browser from `PL_DATA` with the script's method; `?qa` exposes `window.roosQA` for parity (matches the script row for row at ship).
  **MEASURED 2026-09-23 — `ROLLING_OOS_FITS_2026-09-23.md`, script `scripts/measure-rolling-oos.js`; awaiting JM's build ruling.** Headline: cutoffs before 2016 failed badly. An end-2014 fit implies about 7× today's trend, and 78% of the following four years fell outside its channel. All 36 quarterly cutoffs from 2016-Q1 on keep b within 5.48–5.86 and today's trend within 0.68–1.24× canonical, with 83–100% of the next four years inside. That stability is not inertia: two years at the floor would still move the fit about 19%. The limits: roughly two and a half cycles, and a canonical line that is hindsight. Today's full-record refit reads 0.91× canonical. Three falsifiability criteria are proposed for the monthly refresh.
  Surfaced 2026-08-28 (JM's observation: a trend fitted only through 2014 does not
  project to today's data; fitted through 2017 and later, it does).
  - **Concept:** fit the trend on data only through year X; project forward; measure the
    miss. Sweep X across the record. One chart holding the model's early fragility and
    its later stability in the same frame — the years a believer would have been wrong,
    and the years the fit held out-of-sample.
  - **Why it matters:** the data answer to the strongest skeptic move against the whole
    channel framework — "your yardstick is itself a curve fit to the price series."
    Both-sides by construction, because it displays the failures prominently. It is
    also the evidence gate for the Rundown's era-filter options (assumption rule 4):
    no option without its exhibit.
  - **Register:** name what would count as the fit degrading again — falsifiability
    forward, not just backward. State the small number of independent eras plainly.
  - **Placement decision at promotion:** likely a section on the Power Law page rather
    than a standalone — it strengthens the page every Rundown row depends on.
  - **Build-on-existing note:** Power Law v2 already shipped a draggable training-cutoff
    OOS chart with presets (end-2014/2016/2017/2020/2023) and an in-browser refit,
    deep-linkable via `?fit=YYYY-MM`; the end-2014 preset already reproduces the
    documented bad fit (b=6.787). This exhibit is the *swept, measured* version of that
    interaction — the miss quantified across every cutoff rather than explored one at a
    time — so scope it against what v2 already computes rather than from scratch.

- [ ] **The Narrowing Channel — amplitude compression as an exhibit.**
  Surfaced 2026-08-28.
  - **Concept:** residual spread (distance from trend) over time. The visible story:
    the upside excursions of the early regime have not recurred in years — the tops
    have compressed. The maturation case stated; the counterpoints carried at equal
    weight: a small N of cycles, the October 2025 leverage cascade, and the standing
    rebuttal to overclaiming — the floor edge has NOT lifted, with price at ~0.43× vs.
    the 0.42× all-time floor as of this writing (2026-08-28).
  - **The asymmetry IS the finding:** compression is real on the top edge and absent on
    the bottom edge. This is the evidence behind the Rundown's "options trim
    expectations, never soften the stress" rule — the exhibit exists so that rule is
    data, not caution.
  - **Data note before ship — BLOCKING:** reconcile the historical maximum trend-multiple
    (JM cites ~5× early spikes) with the channel's stated 3× upper band — likely a
    definition-window question (which era the band edges were measured over). Resolve
    in DATA_AUDIT terms so the exhibit and the dashboard tiles agree.
  - **Feeds:** the Rundown's optional assumptions (evidence gate) and the volatility
    conversation site-wide. Never feeds softer stress-test defaults.
  - **Placement decision at promotion:** standalone exhibit vs. a Power Law page
    section; either way it cross-links Bull & Bear Cycles and the Heatmap, which
    already show the compression informally.
- [x] **Power Law v2 — a consolidated pass on `/the-power-law`.** Shipped as one pass; sub-items below are kept as the build record.
  **SHIPPED 2026-08-04 &mdash; commit `d492650` (branch `feat/power-law-v2`), all six sub-items in one pass (JM-approved all-six-in-one).** (a) The out-of-sample chart's training cutoff is now a drag handle + preset chips (end-2014/2016/2017/2020/2023, default end-2017); regression, projection and a live readout recompute in-browser and the view is deep-linkable via `?fit=YYYY-MM`. The end-2014 preset reproduces the documented bad fit (b=6.787) and the copy owns it. (b) Exponent survey table + page-local explorer ranking five plottable (a,b) pairs by implied PRICE at 2026/2035/2045/2060 (never by bare exponent); b-only sources (b1m.io 5.566, naive full-series 5.63) listed-not-plotted. (c) Live days-to-double stat strip from `TODAY_DAYS`. (d) Time above/below-trend split computed live from PL_DATA (~43% / ~57%, mean log-dev ≈ 0), framed as candor not confidence (R4). (e) "Two ways the model could break" caveat &mdash; floor breach (down) folded in + Mežinskis's upside break, graded as speculation (R5). (f) Proportionality constant resolved to 12.76% (2^(1/5.77)) / ~12.8% in prose; ~13% kept only as the hero hook. Canonical `PL_A`/`PL_B` untouched and byte-identical (R1) &mdash; everything is page-local and presentation-only. Bookkeeping in the same PR: SITE_GUIDE §11, DATA_AUDIT (survey-pair rows), MONTHLY_REFRESH_CHECKLIST, updates.json. **Deferred at ship (see TECH_DEBT):** live web re-verification of the external survey pairs (BitcoinPower.law, bitcoinretirement.net, b1m.io) and the Mežinskis OOS / upside-break prior-art cites &mdash; coefficient values were taken from this build prompt + in-repo records rather than freshly fetched; re-verify at the 2026-11-02 PL audit. Original capture + method notes follow.
  Surfaced 2026-08-02 (JM, across both batches; several sub-items are refinements of the 2026-07-30 CAGR idea, now folded here).
  **Why one entry:** five separate ideas all land on the same page cluster, all build on data the site already has, and shipping them piecemeal would mean five separate refresh/QA passes. Highest persuasion-per-effort in the backlog.

  - **(a) Dynamic out-of-sample validation — the strongest single build here.** Tab 1 already carries a **static** out-of-sample chart (regression fitted through end-2017 (slope 5.657), per the refit in commit 6604126, 2026-05-07, projected forward, overlaid with actual 2015–present). Make the **fit window draggable** so the reader chooses the training range and watches the extrapolation land. The reader does the convincing themselves.
    - **Source to verify + cite:** Mežinskis (Porkopolis) shows a fit through **2016** extrapolating to today, off by **~$14K** — statistically near-identical despite omitting the last decade. Locate the original and cite it.
    - **Anticipate, don't discover:** a draggable window will also surface windows where the fit is *poor* (very early data, or recent-only). On this site that's a feature — say so in the copy up front rather than look caught out.
    - **The refit history IS the argument for making this draggable.** DATA_AUDIT records that the original end-2014 cutoff gave slope 6.787 — dominated by the 2013 Mt. Gox rally on a small training sample — and over-projected by ~4x by 2025. Moving the cutoff to end-2017 gave 5.657 with near-zero out-of-sample bias. The site has already run this experiment; the feature just hands the dial to the reader.
  - **(b) Exponent survey + a reader-selectable exponent.** Different power-law proponents use different exponents, yielding materially different results. Document **what each uses and how they justify it**, then let the reader pick and see trend CAGR by decade.
    - **Known (a, b) pairs on the site — paired, because `a` and `b` trade off and neither is comparable alone:** canonical Porkopolis/Santostasi **(1.6×10⁻¹⁷, 5.77)** (DATA_AUDIT PL-1); Doubling Ladder's cited Porkopolis **(1.69×10⁻¹⁷, 5.763)** — its live self-fit display rounds to **5.76**; BitcoinPower.law **(10⁻¹⁶·⁴⁹³ ≈ 3.2×10⁻¹⁷, 5.68)**; OOS chart self-fit **(3.9×10⁻¹⁷, 5.657)** (fitted in-browser through end-2017; within 2% of canonical). **`a` not published by the source, so these cannot be paired or ranked:** naive full-series fit through 2026 (b **5.63**), b1m.io/Krueger (b **5.566**), bitcoinretirement.net (b **5.82**).
    - **Compare implied prices, never bare exponents.** `a` and `b` trade off. Worked example: bitcoinretirement.net has the HIGHEST exponent in the set (5.82) yet sits 2.0% BELOW canonical trend today, crossing above it by 2045 — because its `a` is lower. Ranking sources by exponent alone gets the ordering wrong. The survey must tabulate implied trend price at fixed dates.
    - **The real finding:** exponent choice barely moves *where we are* (all sources fitted to the same history agree within single digits today) and moves *where we're going* a great deal — the spread widens monotonically with horizon. Deviation from canonical Porkopolis: BitcoinPower.law -8.8% (2026) -> -14.6% (2045) -> -17.2% (2060); bitcoinretirement.net -2.0% -> +1.7% -> +3.4%. That asymmetry IS the risk-disclosure device.
    - **The two Porkopolis variants** in SITE_GUIDE (1.6e-17/5.77 in section 11 vs 1.69e-17/5.763 in the Doubling Ladder section) differ by only 0.66% today and 1.4% by 2060 — almost certainly two snapshots of the same source refitting over time, not a contradiction. No code change needed.
    - **The OOS chart is the only self-fit on the site.** Every other exponent above is used as a fixed canonical value; the out-of-sample chart is currently the *only* place that fits its own coefficients in-browser rather than using the canonical Porkopolis values (per DATA_AUDIT).
    - **The payoff framing (better than "here's the CAGR"):** *how much of the long-run return case rests on a parameter that is itself uncertain.* That is a risk-disclosure device in the site's register and exactly what an allocator looks for.
    - **ARCHITECTURE DECISION — do not skip.** `PL_A`/`PL_B` live in `shared/power-law-data.js` and feed ~20 tools. A reader-selectable exponent **on the Power Law page** is easy; site-wide is not. And JM's "update the exponent month to month" would **move the canonical trend line monthly** — breaking every shared scenario URL, every cached figure, and every as-of callout. **Recommended ruling:** exponent *explorer* on the Power Law page; canonical exponent stays pinned with a slow (annual) review, divergence disclosed.
    - **Fences:** does not own the fit-window caveat (Doubling Ladder does) and does not own withdrawal implications (retirement cluster does).
  - **(c) Days-to-double as a headline stat.** Currently days-to-double appears only in the Tab 1 tooltip and the projection widget. Promote it: **bitcoin is 6,420 days old** (genesis 3 Jan 2009; computed 2026-08-02), and at b=5.77 the doubling interval is **12.76% of its age → ~819 days ≈ 2.24 years**.
    - **The exponent sensitivity makes the point for (b):** 819 days at b=5.77 · 821 at 5.76 · 833 at 5.68 · 841 at 5.63 · 851 at 5.566. A ~4% spread on the headline number.
    - JM's original framing ("~6,000 days old, ~800 days") was close; use the computed figures.
  - **(d) Time above vs. below trend — CAUTION, it says the opposite of the intuition.** JM's idea was to show % time above/below trend "to give confidence about expected return to at or above trend." **The figure already exists** on the Doubling Ladder's verification register: over 191 months, **80 above / 111 below = 41.9% / 58.1%.** Bitcoin has spent *more* time below trend than above.
    - **Used naively as a confidence device this backfires.** The honest reading — already on the Doubling Ladder — is that mean log-deviation is **+0.014 (essentially zero)** because *a few violent overshoots balance many quiet undershoots.*
    - **The stronger, true framing:** *below trend is the normal condition; the returns arrive in bursts.* Which is a better argument for not selling during the quiet stretch than the one originally intended.
  - **(e) The power law breaking to the *upside*.** Mežinskis's point: bitcoin could turn exponential and break the power law upward, as the network's size and importance relative to fiat becomes unstable in a good way.
    - **Why it belongs:** the site already carries the *downside* break (falsifiability via floor breach) and Santostasi's ~2040 horizon warning. An upside-break section is the symmetric counterpart — and a site that will say "the model may break against us" earns the right to say "it may break for us."
    - **Historical analogues to test at build:** monetary regime transitions generally (JM suggested precious metals eclipsing prior money forms); technology S-curves.
  - **(f) Consistency sweep on the proportionality constant.** JM cites **~12.9%** (implies b≈5.70); the site variously says ~13%, 12.7%, 12.8%, 13.1%. Resolve into one stated figure or an explicit range tied to the exponent — this is (b)'s natural by-product.
  - **Also carries forward:** "bitcoin's growth is stable *and* scalable" — it can grow enormously in size and still hold the trend — as an explicit stated claim rather than an implication.

- [ ] **Power law in other metrics — hash rate, energy, addresses. Low priority.**
  Surfaced 2026-07-14. Extension, not a new page.
  - **Concept:** additional power laws beyond price — hash rate, energy, active addresses — as **sections on the existing Power Law (`/the-power-law`) or Metcalfe (`/bitcoin-and-metcalfes-law`) pages**. Explicitly not a new page.
  - **Check first:** what the Metcalfe address scatter already covers — the addresses angle may be substantially done.
  - **Cost to weigh:** each new series adds monthly-refresh surface. The maintenance tail is the reason this is low priority, not the difficulty.
  - **Sequencing note (2026-08-03):** if Power Law v2 happens, decide then whether this rides along or stays parked — v2 already adds refresh surface.

### Data & modeling assumptions

- [x] **Stock-market comparator review — the "15% with dividends" question. SHIPPED 2026-10-18 (`fix-accuracy-balance-oct18`)** as BvSM's *Stress test: since 2010* chips: each index's own total return from January 2010 (where the page's series and bitcoin's price record begin; the March 2009 low rejected as picking the bottom), computed live, 14.6% and 19.5% through September 2026 (SITE_GUIDE §19). Original entry: Data/assumptions review. **Contains a correction.**
  Surfaced 2026-08-02 (JM proposed raising the default stock-growth assumption to as high as 15% if dividends are reinvested).
  - **The correction, and it matters:** the site's figures **already include reinvested dividends.** BvSM's forward projection uses **S&P 500 TR 10.86%** and **NDQ-100 TR 16.26%** — "TR" *is* total return. `DATA_AUDIT` R-1 carries S&P long-run **real** return ~6.7% (Damodaran 1928–2024), likewise dividend-inclusive. So "we forgot dividends" is not the gap.
  - **What 15% actually is:** roughly the S&P's *post-2009* total return — a ~16-year window, not a long-run figure. Adopting it as the default would import a cherry-picked era.
  - **The worthwhile version:** add a selectable **"recent era (2009–present)" comparator** as a *stress test on bitcoin's case*. It's the strongest form of the sceptic's argument, and surfacing it is exactly the site's register. Conservative in the right direction — it makes bitcoin's edge look smaller, not larger.
  - **Affects:** `/bitcoin-vs-the-stock-market` primarily; check the sitewide real-returns preset (`STYLE_GUIDE §3.5`, `lcs.realReturns.preset`) and `DATA_AUDIT` R-1/R-3/R-4 for consistency.
  - **Verify at build:** current Damodaran long-run TR figures; the exact post-2009 window figure and its start date; whether NDQ 16.26% needs the same treatment.

- [ ] **The idle $17T — money-market dry powder vs. bitcoin (macro data addition).**
  Surfaced 2026-07-30.
  - **Concept:** US+EU money-market funds as parked "monetary energy" — a live/periodic on-site figure ("the sidelines, measured") + a what-if device (X% of MMF assets moving → effect vs bitcoin market cap). A natural section for STRC-persona content (the Treasury-shore reader's neighborhood).
  - **Verify the figure at build:** ~$17T per JM — US MMF AUM is ~$7T range, EU adds meaningfully; source current numbers (likely ICI + EFAMA).
  - **Distinct from:** allocation-sizing (personal) — this is macro flows.

- [ ] **The fiscal canary — national debt as the fiat signal (macro data addition).**
  Surfaced 2026-07-30.
  - **Concept:** track US national debt (and interest-payments trajectory) as a standing signal of fiat-credit unsustainability — "fiscal dominance's canary" — alongside/within the Power Law exploration, or as a Half-Life-adjacent mini-exploration (melting-ice-cube kinship). Plus an updated **debt-by-president infographic** (JM has a reference image): the trajectory barely depends on who governs.
  - **Register guardrail (load-bearing):** the entire value of the by-president framing is its bipartisanship — scrupulously even-handed, zero partisan language; the inexorability IS the argument (site political-neutrality rules apply in full).
  - **Open design question:** overlay on an existing page vs. standalone — decide at promotion.
  - **Cluster note (2026-08-03):** pairs with *Second-order effects of adoption* and *Deflation without fear* — same neutrality guardrail, adjacent arguments.

### Collateral & credit cluster

- [ ] **Bitcoin Lenders Compared: v2 candidates** (from the 2026-10-01 handoff, in its order of value; JM decides). **C shipped 2026-10-01** (the dated *What changed* log, badges and per-card history; SITE_GUIDE §57), and with it the weekly page watch and the 14-day fresh-change marker (JM's ruling the same day).
  - **A. "How often would this trigger have fired?"** For each priced card, the share of month-ends since 2017 (or 2020) at which a maximum loan would have hit the call and liquidation lines within 12 months, client-side from `BTC_MONTHLY`. Drawdown history, not performance, but needs the pair's hypothetical-history framing and a compliance read.
  - **B. "My loan" mode.** Stack and loan amount in the live line; each card shows the dollars of bitcoin sold at its trigger and the year's interest. BAS's engine has the math.
  - **D. A country select** beside the state select. Lower: the audience is US-first.
  - **F. Each lender's other products (tracked, not built; JM 2026-10-01).** Lenders sell more than the one product a card describes (Strike's credit line and volatility-proof loan, SALT's stabilization, APX's line of credit, Lava Prime, Arch's Perpetual Income). Today they live in sentences on the card. JM: a long tail that is hard to track and expose, so it stays a backlog item; revisit if B ("my loan" mode) is built, since B would need a product picker anyway.
  - **E. Essays that point at the page:** a Substack piece in the "one vocabulary" voice; *Bitcoin as pristine collateral* (the 80% collateralisation figure needs real sourcing first).

> **RULING — no hub page; file by type (JM, 2026-08-08).** A filing/classification decision only — nothing here is promoted, designed or built by this ruling.
>
> **Decision: no collateral-hub page.** The "six entries needing an architecture" framing overstated it — the six are not six pages but roughly **two site builds, two essays, a research task and a page extension** (several entries already say so in their own text: "task, not a page"; "possibly an essay angle + a page extension rather than a new page"). And the site already has the hub: the **"Living on Bitcoin" nav group** (Borrowing Against Your Stack, Bitcoin-Backed Mortgages, Living on Bitcoin, Bitcoin and Fixed Income, STRC Below Par). A collateral-hub page would compete with it and stack a second organising layer over the same material. What a hub would have provided is achieved instead by **discipline** — consistent vocabulary ("bitcoin-backed credit" throughout, per the MSTR entry) and each piece cross-linking its neighbours.
>
> **Type per item:**
> - **Bitcoin as pristine collateral — EXPLORATION + ESSAY.** The cluster's intellectual anchor, and the hardest to do well (two blocking honesty flags; the 80% collateralisation figure needs real sourcing).
> - **Margin-call / borrow-against-stack calculator — SITE TOOL** (with an open new-page-vs-extension question — see the entry).
> - **Collateral/services company research — TASK,** and a **prerequisite** for the calculator's "compare offerings side-by-side" feature.
> - **Real estate as the wedge — ESSAY ANGLE + PAGE EXTENSION,** not a new page.
> - **Can there be credit in a bitcoin-denominated world? — ESSAY,** coupled to *Deflation without fear*; one-piece-vs-two-parter still open at drafting.
> - **"Bitcoin-backed credit" terminology — RESOLVED, not a work item.** Settled: "bitcoin-backed credit" is the house term (over Saylor's "digital credit"), used throughout the cluster to bind it.
>
> **Sequence (set by dependency, not preference):** services research → margin-call calculator (or BAS extension) → pristine-collateral exploration + essay → credit in a bitcoin world → RE-wedge extension.
>
> **The financialization prominence fence stays load-bearing.** `STRC_BELOW_PAR_DESIGN §2` deliberately held financialization one row back from the flagship; with five more pieces sitting in this space, that is now a conscious **standing constraint**, not incidental (reaffirms the cluster note at the top of this doc).

- [ ] **Bitcoin as pristine collateral — argument exploration + essay. Anchors the collateral cluster.** **EXPLORATION HALF BUILT 2026-08-18 as `/bitcoin-as-collateral` ("The pledge you can see") — merge HELD pending JM's pre-ship verification gate. Essay half still open.**
  Surfaced 2026-07-30. Extended 2026-08-02. Timeliness: live product wave.
  - **Filed as EXPLORATION + ESSAY (JM 2026-08-08)** — the cluster's intellectual anchor, and the hardest to do well: the two blocking honesty flags below, plus the 80% collateralisation figure needs real sourcing.
  - **What the shipped exploration settled (SITE_GUIDE §48).** Both blocking honesty flags below are answered structurally, not asserted away: flag 1 became **The Gap**, an entire tab on why today's terms run *against* the thesis (the $100 table, the five forces split into three structural and two market, and a named tripwire watchlist); flag 2 became the **two bitcoin columns** on the scorecard, self-custody/multisig scored separately from custodial, with the page stating in print that it claims the capability and not the practice. The etymology opener landed as written (*hypothēkē* → hypothecation → rehypothecation, "the term for lending's oldest safeguard contains, inside it, the name of lending's oldest failure").
  - **STILL OPEN after the exploration:** (a) the **80% collateralisation TAM figure** — deliberately left out of the page rather than shipped unsourced, so the verify-at-build note below stands unchanged and the sizing argument is unmade on the site; (b) the **Substack essay** in the "unrecognized-but-inevitable" thesis voice; (c) the page's own quarterly record now needs feeding (MONTHLY_REFRESH §8.6).
  - **Concept:** the emergent case the market hasn't priced — 24/7 liquidity, fully marked-to-market, fungible (vs real estate), verifiable, securable in multisig → better collateral → structurally lower rates and lender friction/risk.
  - **The sizing argument (added 2026-08-02):** roughly **80% of loans/debt is collateralized** — this converts "bitcoin is better collateral" from a qualitative claim into a **TAM**: this is the size of the market bitcoin is competing to collateralize.
    - **Verify at build:** the 80% figure is segment-dependent — US commercial bank lending, corporate bond markets and global secured credit differ wildly. Likely defensible for bank lending, likely *not* for total debt. Say which. Sources to try: Fed H.8, BIS credit statistics, SIFMA.
  - **The etymology (added 2026-08-02) — good opener:** collateral's pledge concept descends from Greek *hypotheke* (a pledge/deposit) → hypothecation; **rehypothecation** is pledging the same collateral again. Bitcoin's contribution is that a pledge can be *seen*: on-chain, marked to market, liquid, and verifiably not pledged twice.
  - **BLOCKING HONESTY FLAGS — both load-bearing:**
    1. **The rate claim runs against today's market.** Bitcoin-backed loans currently price **above** mortgages and often above unsecured corporate credit. The thesis is "lower over time"; the observable fact is "higher today." The page must explain the gap — regulatory capital treatment, rehypothecation/custody risk, lender cost of capital, novelty premium — and name what would have to change. That version survives an asset manager reading it; the assertion-of-endpoint version does not.
    2. **"Definitely not pledged twice" is conditional.** It holds for on-chain, self-custodied or visible-multisig collateral. It does **not** automatically hold for collateral at a custodian or exchange — which is where most institutional collateral actually sits. And proof-of-reserves without proof-of-liabilities is incomplete. The true claim is *"bitcoin makes verifiability possible,"* not *"bitcoin collateral is verified."*
  - **Register:** both — site Arguments/Numbers treatment (facts, mechanics, comparisons) + Substack for the "unrecognized-but-inevitable" thesis voice.

- [x] **Margin-call / borrow-against-stack calculator — site tool (The Numbers).** **Shipped 2026-10-01 as `/bitcoin-lenders` (SITE_GUIDE §57)** — resolved as a *new page*, not a BAS extension: BAS's loan-health tab already computes the margin-call price for one loan; the new page is the "compare offerings side-by-side" half, nineteen lender cards with the trigger price computed from each lender's published LTV lines at the live price (same arithmetic as BAS), and a reader's-own-LTV control. No lender recommendations; no affiliate links; PARTNERSHIPS_REFERRALS_POLICY honoured. The house-drawdown / power-law stress test of a trigger price stays on BAS.
  Surfaced 2026-07-30. Collateral cluster.
  - **Filed as SITE TOOL (JM 2026-08-08)** — but see the open question below before promotion.
  - **OPEN — new page vs. extension (verify at promotion, JM 2026-08-08):** this may be an **extension of `/borrowing-against-your-stack`** rather than a new page — BAS already covers bitcoin as collateral and already carries a tool. **Precedent:** the three-track scenario entry rules "extend the BFI calculator, do **not** build a new page." **Verify at promotion:** check what BAS's tool currently computes before deciding new page vs. extension. (Captured so it isn't rediscovered — do not resolve now.)
  - **Concept:** loan amount, LTV, lender terms → the bitcoin price that triggers a margin call, stress-tested against house drawdown / power-law paths; compare offerings side-by-side (the compare feature depends on the services-research task below).
  - **Prior art:** Strike's new borrow product has a calculator to review.
  - **Guardrails:** facts-not-signals; leverage content = elevated counsel attention; no lender recommendations — computed comparison only, PARTNERSHIPS_REFERRALS_POLICY applies.

- [x] **Collateral/services company research + freshness pass — task, not a page.** **Done 2026-09-30** (`claude/LENDER_RESEARCH_2026-09-30.md` in the project; `src/_data/lenders.json`): nineteen lenders from primary sources, dated. Not covered and still open as leads: AnchorWatch (custody, not a lender today), People's Reserve, "Horizon". Debifi was researched (3-of-4 multisig, institutional lenders). The freshness line is MONTHLY_REFRESH §7.6.
  Surfaced 2026-07-30. Collateral cluster.
  - **Filed as TASK (JM 2026-08-08)** — and a **prerequisite** for the margin-call calculator's "compare offerings side-by-side" feature. First in the cluster sequence.
  - **Research:** current offerings — AnchorWatch, People's Reserve, Strike borrow-against-bitcoin, **Debify** (L1 multisig — added 2026-08-02), "Horizon" (disambiguate at research — several bitcoin cos use the name).
  - **Purpose:** (a) keep borrowing/services-adjacent explorations current (freshness = credibility); (b) partner-candidate notes per PARTNERSHIPS_REFERRALS_POLICY (no coverage-for-consideration entanglement; research and partnership tracks stay separate).
  - **Output:** research notes + a freshness diff for affected pages.

- [ ] **Real estate as the wedge — People's Reserve / REIT angle.**
  Surfaced 2026-07-30. Collateral cluster; extends the Bitcoin-vs-Real-Estate cluster.
  - **Filed as ESSAY ANGLE + PAGE EXTENSION (JM 2026-08-08)** — not a new page (the entry already said as much). Last in the cluster sequence.
  - **Source:** CJKonstantinos (People's Reserve founder) on a recent podcast — significant inbound interest from REITs and real-estate syndicates in bitcoin-backed structures.
  - **Explore:** real-estate holders as a conversion audience (a "wedge" from RE toward bitcoin); possibly an essay angle + a page extension rather than a new page.
  - **Verify at build:** locate/cite the podcast episode. Partnership-adjacent — same separation discipline as the research task above.

- [ ] **Can there be credit in a bitcoin-denominated world? — essay. The cluster's third leg.**
  Surfaced 2026-08-02.
  - **Filed as ESSAY (JM 2026-08-08)** — coupled to *Deflation without fear*; one-piece-vs-two-parter still open at drafting (see below).
  - **Concept:** whether a credit system can or should exist in a bitcoin-denominated economy. Completes the arc: *pristine collateral* = the asset · *bitcoin-backed credit* = today's market · *this* = the endpoint.
  - **Why it earns its place:** it directly answers the standard objection that deflation kills lending — the strongest routine critique of the bitcoin monetary thesis. Answering it well is worth more than another bull argument.
  - **Tightly coupled to:** *Deflation without fear* (below). **Open question: one piece or a deliberate two-parter?** Decide at drafting; written separately they will overlap heavily.
  - **Terminology — RESOLVED, not a work item (JM 2026-08-08):** **"bitcoin-backed credit"** is the settled house term (over Saylor's "digital credit") — more precise, and it is the vocabulary that binds the cluster in place of a hub page. Used throughout; nothing pending.

### Financialization cluster

- [ ] **MSTR, Rationalized — the treasury flywheel explained mechanically.** (JM idea, 2026-08-10.) Explain how the flywheel actually works, as a mechanism: **mNAV** (why the premium exists and what closes it), the **preferred stack** (STRD/STRF/STRK/STRC — the last is the parent structure examined on the sibling page **[[the-strc-mechanism]]** / `/the-strc-mechanism`), **leverage in a drawdown** (what forces or doesn't force selling; the no-margin-trigger point), and **dilution** (BTC-per-share accretion vs. share issuance). **Rationalize, don't advocate** — the house register: show why it works when it works, and **risks are first-class content**, not a footnote. Likely overlaps / should be reconciled with the broader **"MSTR / Strategy — the examination"** entry just below (this is the *mechanical explainer* angle of it); decide at build whether they are one page or two. Same financialization prominence fence applies (one row back from the flagship, per the cluster note above).

- [ ] **MSTR / Strategy — the examination. Discharges the STRC scope fence.**
  Surfaced 2026-08-02 (JM, both batches).
  - **Why flagged:** `STRC_BELOW_PAR_DESIGN.md` §6 fences *"Not the MSTR/mNAV examination (separate backlog idea; share no more than a cross-link)"* — **but that backlog idea did not exist.** This entry creates it and closes the dangling reference.
  - **The angles JM named:**
    - **S&P inclusion as a passive bid.** If/when MSTR enters the major indices, index demand creates a premium and a capital-raising flywheel. **Both-ways treatment required:** index flows are largely one-time rebalance events, not a perpetual bid, and inclusion creates symmetric **forced selling on removal**. *Verify current status* — eligibility has hinged on GAAP earnings under fair-value accounting (ASU 2023-08); do not assume.
    - **Bear-market criticism is not news.** The pile-on during bitcoin drawdowns is as unremarkable as the drawdown itself. Pairs with `STRC_BELOW_PAR_DESIGN` §10(b), which already makes the criticism-is-bear-correlated point.
    - **A young strategy, not yet assessable.** It needs a full bull *and* bear before a verdict is fair. **This is the most defensible frame on the page** — same evidence-grading posture Bull & Bear Cycles used.
    - **Balance-sheet comparison vs. Strive/SATA (ticker to confirm — ASST?).** Strive carries no debt; MSTR does, which may push Strategy toward retiring some. **Honest finding to state:** "no debt" is a *snapshot*, not a structural property — and zero debt also means no leverage-driven BTC-per-share accretion. It's a trade-off (cleaner risk / slower accumulation), not strictly cleaner positioning.
    - **Terminology:** Saylor calls the space "digital credit"; **"bitcoin-backed credit" is the better term** and links this piece to the collateral cluster.
  - **BLOCKING VERIFICATION — "the principal never comes due."** The stack has two halves that behave completely differently. **Convertible senior notes have maturities and holder put dates** — principal absolutely can come due. **The perpetual preferreds (STRK/STRF/STRD/STRC) have no maturity**, and dividends are payable only when declared. The accurate claim is *"the preferred stack never matures,"* not *"the principal never comes due."* Stated loosely this costs credibility with exactly the audience the site is built for.
  - **The analytical device — Hamilton Helmer's Seven Powers on MSTR (credit Helmer by name, house habit).** Preliminary read to test at build: plausible **Counter-Positioning** (incumbents structurally *cannot* hold BTC on balance sheet — accounting, mandate, career risk), **Scale Economies** (cheaper capital at size), **Branding** (Saylor), possibly **Cornered Resource** (index/capital-market access). Almost certainly absent: **Network Economies, Switching Costs, Process Power**. **The finding worth writing:** most of the powers it does have are *conditional on mNAV > 1* — not durable moats but a state. Original, defensible, and neither bull nor bear propaganda.
  - **Related framing:** MSTR could become the most valuable company in the world while being *a repository of capital*, not a killer app like Apple. Honest, and it's the frame that makes the Seven Powers analysis land.
  - **MAINTENANCE COLLISION:** BFI Tab II already ships a "Strategy (MSTR) at a glance" card and `MONTHLY_REFRESH_CHECKLIST §7` already maintains BTC held / mNAV / shares outstanding / ATM status. An MSTR page must **relocate or reuse** that card — not duplicate the refresh surface.
  - **Guardrails:** single-security coverage = counsel attention; no-position / no-compensation disclosure line (reuse the STRC page's, authored fresh there); the flagship/financialization prominence fence applies.

- [ ] **Three-track scenario comparison — extend the BFI calculator, do NOT build a new page.**
  Surfaced 2026-08-02.
  - **JM's idea:** compare owning **bitcoin** vs **STRC** vs **Treasuries** over time; bitcoin "wins" over ten years but less reliably over short horizons, and best when entered at the low end of the channel; STRC beats Treasuries but carries real risks (below par, company/management risk, dividend suspension); reader sets risks with sliders and runs scenarios, randomised by which risks hit.
  - **FINDING — most of this already exists.** `/bitcoin-fixed-income`'s calculator already carries `pa` = incomePath (`strc | sata | treasury | igcorp`), `st` = stressPreset (`base | mild | mreit | winter`), three Power-Law growth scenarios (`sc`), and a dynamic "income path's case is weaker/fair/stronger" verdict that already flips (weaker at 15yr default; stronger at Bitcoin-winter + 4yr).
  - **The genuinely net-new part, and it's the better idea:**
    1. **Randomised risk draws** instead of fixed stress presets — dice-roll below-par / dividend-suspension / management-risk events per run and show a *distribution* rather than one path.
    2. **Entry-point-in-the-channel as an explicit axis** — JM's instinct that entering near the floor changes the ranking is not currently exposed anywhere.
    3. **Dramatise the short-horizon flip** the calculator already discovers but presents quietly.
  - **PRECEDENT DECISION — flag before building.** Monte Carlo has been a deliberate site-wide *no*: `RETIREMENT_CALCULATOR_DESIGN_22` §3.6 states the scenario grid *"is **not** a Monte Carlo."* Randomised risk draws would be the first breach. Worth doing — but it's a precedent, not a feature, and it should be decided consciously and then applied consistently.
  - **Cross-links:** `/bitcoin-fixed-income` (the host), `/the-strc-mechanism`, the retirement stress test.

- [ ] **STRC return profile over the instrument's life — expected value across a 5–10 year horizon.**
  Surfaced 2026-08-23 (JM), out of podcast prep for `/the-strc-mechanism`.
  - **Concept:** run the three dividend scenarios the live page already models (sustained / cut / suspended) out over a **5–10 year** holding period and compute the **expected-value interaction** across them, rather than the single-year snapshot `/the-strc-mechanism` shows today. The net-new axis is tax: **ROC basis-deferral compounding against an after-tax Treasury baseline.** The two interact rather than stacking — basis exhausts on a schedule set by the dividend path, so the scenario that pays most is also the one that exhausts basis soonest and converts to capital gain first.
  - **Inputs already shipped:** the ROC facts now on **[[the-strc-mechanism]]** (the *"Not a lever: how the distributions are characterized"* card, added 2026-08-23) and the after-tax comparison table on `/bitcoin-fixed-income` (*The tax structure does most of the work*). Both hedges travel with the fact and must survive into any build: Strategy's own caveat that its expectations on E&P may change, and treatment that is holder-specific.
  - **Overlaps — reconcile before building.** *Three-track scenario comparison* (above) is the closest neighbour and carries a **"do NOT build a new page"** ruling, scoping it as a `/bitcoin-fixed-income` calculator extension. Decide at promotion whether this is the same extension with a tax axis added or a genuinely separate artefact; the default assumption should be the former.
  - **SEQUENCING — PARKED (JM).** Hold until after the current retirement-family sequence (Compare Retirement Plans → family hub) ships. Not a queue-jumper.
  - **Guardrails:** single-security coverage = counsel attention; the financialization prominence fence applies; no verdicts, buy zones, or price targets — the STRC page's register rule governs anything built from it.

### Retirement family

_Cluster opened 2026-08-21 (JM). Three pages live — **The Bitcoin Retirement** (flagship) · **Retirement Stress Test** · **Bitcoin Escape Velocity** — plus the two entries below. `SITE_GUIDE §49` already names the family and its standing rule: "No nav entry: the family earns a hub before nav grows (cluster-thesis canon)." The Comparison page is the fourth spoke that fires that trigger, which is why the two entries below are sequenced together rather than independently._

- [x] **Retirement Scenario Comparison — two independent plans, side by side. SHIPPED + LIVE 2026-08-26** as **`/compare-retirement-plans`** (slug `compare-retirement-plans`), build `e3e27c1`, **merged to production via PR #82 as `9056f5a`**; carousel slide PR #86 (`6ae37f4`), OG card PR #85 recut to `-v2` PR #90 (`6d3d9a9`), copy review PR #88 (`a454828`). Post-deploy verified: page + slide + `-v2` card all serving, `crpParityQA` passing. New page. Built to `COMPARE_RETIREMENT_PLANS_DESIGN.md` (historical from ship; `SITE_GUIDE §52` is authoritative). Original entry below.
  Surfaced 2026-08-21 (JM).
  - **Concept:** full-canvas comparison of two (v1: **exactly** two) fully independent retirement scenarios — separate stack / retirement year / withdrawal per column — with aligned verdict rows, per-scenario thresholds, and one overlaid growing-vs-spending chart as the hero.
  - **NAMING COLLISION — resolve before a design doc is opened.** `RETIREMENT_SCENARIO_COMPARISON_DESIGN.md` **already exists at repo root** and describes a **different, already-shipped** feature: the flagship's on-page `rt-compare` panel (shipped 2026-07-25; current behaviour is authoritative in `RT_COMPARE_HANDOFF.md` §2, catalogued at `SITE_GUIDE §17` → *Scenario comparison — "Compare — what if you…" (rt-compare)*). Do not reuse that filename or that title. **Resolved 2026-08-21 (JM):** the page is **"Compare Retirement Plans"** — verb-first and purpose-explicit, per the toolbox naming canon this ruling also established (`STYLE_GUIDE §10.4`; the earlier suggestion here, *"Plan vs. Plan"*, is the worked counter-example in that rule — it names the shape of the comparison, not its subject). **The design doc takes a distinct filename, `COMPARE_RETIREMENT_PLANS_DESIGN.md`**, so it can never be confused with `RETIREMENT_SCENARIO_COMPARISON_DESIGN.md`, which documents the shipped on-flagship `rt-compare` panel.
  - **What makes it distinct, stated three ways** (the fence that justifies a page rather than a panel):
    - the flagship's compare panel = **one plan ± canned relative nudges** ("what if I retire two years later?"), variants derived from a base;
    - **Escape Velocity** = **one plan, threshold-finding** on three inputs;
    - this = **plan-vs-plan**, two independently configured scenarios with no base/variant relationship.
  - **Engine: 100% reuse, no new research.** Flagship projection + EV's threshold solver and consequences engine. This is a composition job, not a modeling job — which is what makes it cheap relative to its payload.
  - **Shareability is a first-class goal, not a follow-up.** Namespaced URL params per scenario (`a_`/`b_`) so any comparison is a sendable link; carry-over from the other family pages pre-fills scenario A. Note the params must be namespaced from the first commit — retrofitting a namespace breaks every link already shared.
  - **Open design questions:** list-spine vs. overlay-hero balance; whether assumptions are shared across both scenarios (**recommend: shared, one card** — the page compares *plans*, not *models*); mobile layout (two columns don't fit — stacked with a sticky A/B switcher?); does a third scenario ever earn its cost (**v1: no**).
  - **VERIFY-AT-BUILD (blocking):** the parity assertion extends to **both** columns, and the two scenarios must run off **one engine instance's constants** — no drift between columns. Extend the existing `evParityQA` tripwire rather than writing a second one.
  - **Provenance — verified 2026-08-21.** This entry promotes the deferred note in `ESCAPE_VELOCITY_DESIGN.md` **§5**: *"Possible future: compare-scenarios feature reusing the consequences engine."* The citation was flagged unverifiable when this entry was written, because the EV design doc was chat-side only and Escape Velocity had shipped (PR #56) without it in the repo. **The doc is now committed at `ESCAPE_VELOCITY_DESIGN.md`** and the note reads as cited. One caution to carry forward: the "consequences engine" the note proposes reusing is the one behind EV's *"One step in any direction"* rows (`ESCAPE_VELOCITY_DESIGN.md` §1, section 4), and the same doc's §5 flags those rows as *"possibly vestigial — revisit post-launch with usage."* Confirm they have earned their keep before designing a page that leans on them.
  - **Cross-links:** `/the-bitcoin-retirement`, `/the-bitcoin-retirement-stress-test`, `/bitcoin-escape-velocity`. **Not** to be confused with *Three-track scenario comparison* in the Financialization cluster — that one is bitcoin-vs-STRC-vs-Treasuries, is explicitly scoped as a `/bitcoin-fixed-income` extension, and carries a "do NOT build a new page" ruling. Two live entries now contain the words "scenario comparison"; they are unrelated.

- [x] **Retirement family hub — the trigger has fired. SHIPPED + LIVE 2026-08-26** as **`/bitcoin-retirement`** (slug `bitcoin-retirement`, title *Plan Your Bitcoin Retirement*), build `5e20a59`, **merged to production via PR #83 as `0ab4c1f`**; prominence options 1+2 via PR #89 (`5ff5951`). Post-deploy verified: hub + family strip on all five surfaces, nav bar geometry unchanged at every measured width. Landing page + shared component; NO nav-bar change. `SITE_GUIDE §53`. Original entry below.
  Surfaced 2026-08-21 (JM), per the standing cluster-thesis canon ("family earns a hub before nav grows").
  - **Concept:** with Retirement, Stress Test and Escape Velocity live and Scenario Comparison specced, the family is **four strong** — carve the navigational grouping (nav subsection, or a grouped block inside The Numbers) plus a short hub landing page: what each tool answers, one sentence each, targeting the **"bitcoin retirement"** head term.
  - **Sequencing:** decide/build the hub **with or immediately after** the Comparison page ships. Four spokes is the threshold; three was deliberately not — `SITE_GUIDE §49` records EV shipping with no nav entry for exactly this reason, so the rule has already been paid for once and should not be quietly re-litigated at three.
  - **SEO claim — record the base rate before leaning on it.** JM observes `/the-bitcoin-retirement` already draws the site's organic search traffic, and the hub would compound the site's strongest cluster. True in *share*; the honest qualifier is that `SEO_AUDIT` measures site-wide organic as **near-zero in absolute terms** (~5 users / 84 sessions in its sample). So the hub is a bet on a cluster that leads a very small base — still the right bet on head-term grounds, but the entry should not read as though it is defending existing volume. Re-pull GSC numbers at promotion time rather than inheriting either figure.
  - **Nav capacity is a hard constraint, not a preference.** The desktop `.nav-links` row has no headroom: a 7th item wraps the wordmark and grows the nav 65px → 90px below ~1150px, then clips "About" below ~919px, with the hamburger not taking over until ≤768px (measured and reverted before merge — `SITE_GUIDE §47`, and the proposed fix is filed in this backlog as *Desktop nav capacity + The Dashboard entry* with the full measurement table). The nav-height change is the serious half, because several pages hardcode sticky offsets against 65px. A "Retirement" nav item therefore **cannot** be added without either the grouped-subsection treatment or making capacity first. Settle which before design.
  - **Open questions:** hub as a thin landing page vs. the shared-scenario **"your plan travels with you"** surface (params already carry between the family pages — the hub could be where that becomes explicit rather than incidental); nav label (**"Retirement"** vs **"Plan Your Retirement"**).
  - **Cross-links:** all four family pages; `/calculators` (today's discovery surface for the family) and the dashboard's jump-back-in row.

  - **PROMINENCE SHIPPED 2026-08-26 (JM ruling, options 1+2), option 3 explicitly NOT resolved.** The hub itself shipped earlier the same day (`SITE_GUIDE §53`); this closes the *discoverability* half. **Option 1 — a grouped "Retirement" subsection inside The Numbers dropdown:** the hub listed first and marked as the entry point, then the four tools in funnel order (Build → Size → Choose → Stress). **Option 2 — the family strip on the homepage:** one include above the Explore grid, which supersedes any reliance on the rotating **Latest** card for family discovery. **Option 3 — a top-level nav item — stays filed with the nav-capacity project and is not resolved here**, because it is the only one of the three that costs bar geometry; the bar was measured unchanged at every width (65px at 1920/1150, 90px at 919 — the last being the pre-existing wrap, confirmed against production as a control). The nav-*label* question travels with option 3.
- [x] **Family coherence pass — one deliberate read of all four pages plus the hub. DONE 2026-09-23 — findings in `RETIREMENT_FAMILY_COHERENCE_2026-09-23.md`.** Seven findings, no page edits, cross-filed: F1/F4/F6 to `TECH_DEBT` §1, F2/F3/F5 as the three entries directly below. Headline: the flagship calls a plan "escape velocity" that EV, Compare and the Stress Test all say is shrinking (1 in 7 non-depleting plans on an 80-plan grid). Original entry follows. Audit, not an edit pass.
  Surfaced 2026-08-26, on the Compare + hub ship.
  - **When:** after Compare Retirement Plans and the hub are both on production and have had a little use. Not before — the point is to read the family as a reader meets it, and two of the five surfaces are a day old.
  - **What to read for, in one sitting rather than page by page:** (a) **overlap** — claims or explanations that now appear on three pages and should live on one, with the others pointing at it; (b) **vocabulary drift** — the same quantity called different things across the family (*threshold* vs *escape velocity* vs *the line*; *withdrawal* vs *draw* vs *income*; *holds* vs *survives*), which is the failure mode a funnel makes expensive because a reader crosses all four; (c) **carry-link gaps** — every place a reader would reasonably move between two of the five surfaces, checked against whether a link exists and whether it carries state.
  - **The method matters: edits are FILED, not made in the pass.** A coherence read that fixes as it goes stops being a read — it turns into four page edits made under the pressure of finishing, and the whole point is one consistent judgement across five surfaces rather than five local ones. Findings go into this backlog (or `TECH_DEBT` for mechanical ones) and get their own scoped PR.
  - **Cross-links:** `SITE_GUIDE §52` (Compare), `§53` (the hub + the shared family strip), `COMPARE_RETIREMENT_PLANS_DESIGN §1` (the four questions and the fences between them — the coherence read is partly a check that those fences held once built).

- [x] **Make "your plan travels between them" true — flagship and Stress Test senders (coherence F2, 2026-09-23). SHIPPED 2026-09-23 (`fix/family-carry-and-copy`).** The flagship gained a "Take this plan to the next question" row under its verdict (Size it / Weigh it against another plan / Stress-test it); the Stress Test gained a "Carry this plan" row under its headline, and its flagship connect card now carries state. **Stack semantics handled, not assumed:** EV and Compare receive the BTC *at retirement* read off the page's own projection (its `retire` row), the Stress Test and flagship exchange raw inputs including `dca`; under "today's gap persists" EV gets the active-path count plus `basis=current` and Compare the trend-path count, since it runs trend only. A footnote says so whenever the receiving page will see something different from this one. Verified by round trip: 4 trend plans (with and without DCA) reach the same verdict on every receiver; current-basis plans agree with EV and disclose the trend-only receivers. Original entry follows. Small build. The strip, hub and homepage all promise the plan carries; measured on production, only EV and Compare send it. The flagship — the funnel's entrance and 30% of site users — carries nothing into EV, Compare or the Stress Test (its `TEASER_SELECTORS` targets only Borrowing Against Your Stack), and the Stress Test carries nothing back. **Receivers already exist and were verified** (EV, Compare-as-Plan-A and the Stress Test all adopt `stack`/`retire`/`income`/`years`/`incbasis`), so this is sender-only: extend the flagship's selector list to its family links and give the Stress Test the same sender. Detail: `RETIREMENT_FAMILY_COHERENCE_2026-09-23.md` F2.

- [x] **Compare replaces a carried `years` with 30 without saying so (coherence F3, 2026-09-23). SHIPPED 2026-09-23 (`fix/family-withdrawal-horizon`), JM ruling: adopt it.** An arriving `years` (clamped 5–60, as on EV) and `incbasis` now set the shared horizon and withdrawal basis for both plans, show on the shared card, persist in Compare's own URL when non-default, and carry onward. **`incbasis` was the larger half:** Compare had ignored it too, so a fixed-dollar plan the flagship called escape velocity read "runs out in 2049" on Compare, and since #110 that was one click away. The memo key gained both settings, so Reset cannot serve a stale result. Original entry follows. Ruling, then a small edit. Arriving with `years=27`, Compare runs its shared 30-year horizon (design §3, correct) but does not tell the reader, and forwards `years=30` to every onward link, so a reader's Stress Test run via Compare is a longer retirement than the one they set. Options: adopt an arriving `years` as the shared horizon, or keep 30, say so on carry-in, and forward the original. Detail: `RETIREMENT_FAMILY_COHERENCE_2026-09-23.md` F3.

- [x] **One name for the spending input; say what a carried stack means (coherence F5, 2026-09-23). SHIPPED 2026-09-23 (`fix/family-withdrawal-horizon`), JM ruling: "Annual withdrawal".** 75 reader-facing strings across the flagship, EV, Compare and the Stress Test: labels, tooltips, toggles ("Interpret my withdrawal as"), table headers, summaries, formulas, CSV headers and aria labels; the spending cut speaks of *spending*. Rule recorded as `STYLE_GUIDE §10.11`. Deliberately kept: essay prose on the flagship's Question and Strategies tabs that discusses retirement income as a concept, and the page name *Bitcoin and Fixed Income*. The carried-stack half shipped in #110 (the carry footnote). Original entry follows. Ruling, then a copy pass. The `income` param is labelled "Target income" (flagship), "Target annual income (USD)" (Stress Test) and "Annual withdrawal" (EV, Compare). "Stack" is today's holdings plus DCA on the flagship/Stress Test but the stack at retirement on EV/Compare; the carry is numerically safe (DCA lands at 0, verified), but the receiving page never says how it read the number. Suggestion: "Annual withdrawal" family-wide, plus one line on carry-in. Detail: `RETIREMENT_FAMILY_COHERENCE_2026-09-23.md` F5.

- [ ] **Candidate fifth spokes — captured 2026-08-26, none promoted.** Ideas only; the family is deliberately closed at four until one of these earns its own design gate.
  Surfaced 2026-08-26 during the Compare + hub ship. **Recorded so they are not re-derived, NOT queued.**
  - **Reach Your Number** — from a current stack and a monthly buy, to the stack the plan needs. Would bridge **accumulation into the family**, which is the one gap the four questions leave: every existing spoke starts from a stack you already have at retirement, and no page answers *how do I get there from here*. Carry-in from **What Daily Conviction Bought** (the habit, replayed) is the natural sender; carry-out to Escape Velocity (is the number enough?) and Compare (which route to the number?). Cheapest of the three — the projection already exists; the new work is the accumulation leg and one solver.
  - **Flexible Spending** — what cutting withdrawals in bad years buys in plan longevity. **Needs its own design gate: this is new modeling, not reuse.** The Stress Test already carries a `FLEX` spending-cut lever bound to the price path, so the question is partly answered inside that page; the open design question is whether a standalone page has anything the lever does not, and the honest default answer is no until someone shows otherwise. Do not promote on the strength of the idea alone.
  - **Funds-mechanics survey** — already filed above as the counsel-gated *Retirement-funds-to-bitcoin mechanics* entry, and that entry already notes a **hub section** is the lightest way past the gate. Now that the hub exists, that option is real rather than hypothetical. Still counsel-gated; nothing changes here until that read happens.
  - **The bar for promotion is the one the family already set:** a fifth spoke must own a question the other four refuse, in one sentence, and reuse the engine rather than extend the model. Reach Your Number clears the first half and probably the second; the other two do not clear both today.

- [ ] **Retirement-funds-to-bitcoin mechanics — SCOPING QUESTION (counsel-gated).**
  _Moved here 2026-08-21 from "Tools & suite plumbing" — the entry's own text already predicted this home ("likely better as an extension of the retirement cluster than a standalone page"), and the cluster now exists to hold it. It was never really a plumbing item._
  Surfaced 2026-07-30. Open question — decide at promotion time; do not build ahead of the counsel read.
  - **Why flagged:** the action-steps content ("how to actually move retirement funds") sits closer to the advice line than anything on the site, incl. STRC.
  - **Split:** JM's first-person experience → the Bitcoin Exit essay (memoir). Site version IF ANY = facts-only survey of existing mechanisms (self-directed IRA, ETF-in-IRA, rollover paths, custody trade-offs), US-flagged, heavily disclaimed, hard counsel gate — likely better as an extension of the retirement cluster than a standalone page.
  - **STATUS 2026-08-03 — memoir half discharged.** The first-person half shipped as **The Bitcoin Exit** (published 2026-08-03; see Promoted / shipped). What this entry still tracks is the *facts-only site survey* — which remains the open, counsel-gated question. Publishing the memoir does not move the counsel gate on the site version.
  - **If the hub ships first,** this becomes a candidate hub spoke rather than a standalone page — which may also be the lightest way to carry it past the counsel gate (a survey section under a hub reads less like an instruction than a page titled for the action).

**Cross-references — family-adjacent items filed elsewhere, deliberately not moved:**
- *Three-track scenario comparison* (Financialization cluster) — BFI extension, not a retirement page; see the disambiguation note above.
- *House pattern for multi-tab explorations* (Site & platform) — names **Retirement first** for the sticky-tab-bar + continue-links retrofit audit.
- *Retrofit WHY-intros to existing interactive pages* (Site & platform) — lists the flagship's slider clusters among its likely candidates.
- *Power Law cluster* — its fences already state the Power Law page "does not own withdrawal implications (retirement cluster does)". That fence now points at a named cluster.

### Tools & suite plumbing

- [x] **Bitcoin, Priced in Gold — SHIPPED 2026-10-18 (JM; SITE_GUIDE §63).** The power law in ounces of gold, standalone, first page of the new *The Power Law* nav group. JM's prompt: Mezinskis's observation that bitcoin sits at the floor against gold. The page confirms it in measured form (0.25× the 2011+ gold trend in February 2026, below every cycle low since 2015) and shows why: gold's own 2024–26 run, with bitcoin's dollar low ordinary. Possible follow-ups: a daily gold series (the page uses monthly averages); a gold toggle on The Power Law's main chart pointing here.

- [x] **Hash rate and the Power Law — SHIPPED 2026-10-18 as Bitcoin's Hash Rate (SITE_GUIDE §64; the measurements below held on the page).** Measured 2026-10-18 from Blockchain.com's daily hash rate (7-day smoothed): a power law fits any one stretch well (R² ≈ 0.95), but the exponent keeps falling with the start (≈ 11 from 2011, 7.4 from 2016, 5.7 from 2020), so it is a decelerating curve, not one stable law; hash rate today is 0.11–0.56× of the full-history fits. Price tracks roughly the square root of hash rate (price ∝ hash^0.49 from 2011; 0.75 from 2016), and price leads hash by about 2–5 months (residual correlation peaks at +72 to +144 days). So: hash rate as the security the price pays for, not a price predictor. Sources to credit: Perrenod's difficulty power law (index 11.36), Santostasi's address and hash-rate work. Data: `api.blockchain.info/charts/hash-rate` (reachable from the build sandbox); decide pinned weekly series vs. live.

- [ ] **"Measure in BTC": a bitcoin-denominated view on the comparison tools.** *First page shipped 2026-10-18 (JM): Bitcoin vs. the Stock Market's history calculator, history only (SITE_GUIDE §19). The series question is settled there: divide through by the price the dollar view already uses, so the two views agree by construction; log scale kept. Next candidates: the rental page, the Gallery, a standalone page.*
  Surfaced 2026-10-01 alongside the denominator essay: the claim made something a reader can do. A toggle that re-prices the comparison in bitcoin: the median house (the Gallery already carries a BTC-per-house line), the S&P 500, a salary, a rental property's income.
  - **Candidates:** Bitcoin vs. Real Estate, Bitcoin vs. Rental Property, Bitcoin vs. the Stock Market, the Gallery; possibly a standalone "priced in bitcoin" page.
  - **Open design questions:** month-end `BTC_MONTHLY` vs `PL_DATA` as the series; log scale by default (a BTC-priced asset falls by orders of magnitude, which reads as a crash on a linear axis); how to say plainly that the view is historical pricing, not a forecast.
  - **Compliance read before build:** historical re-pricing, not performance, but it sits beside performance comparisons; run it through the marketing-rule pass.

- [x] **WODN position receiver — enable the underwater-manager handoff from How Much Cash. SHIPPED 2026-08-09 (branch `feat/wodn-position-receiver`, `2d945a7`).**
  Surfaced 2026-07-16 during the How Much Cash v3.3 build (addendum A2).
  - **Concept:** teach `/wait-or-deploy-now` to read its slider position from a URL param (it currently encodes nothing in URL state). Then How Much Cash's underwater-manager block ("the target never came → deciding when to redeploy is Wait-or-Deploy's question") can carry **today's channel position** into WODN, so the reader lands on the deploy-or-wait question already at their spot — suite carry pattern (senders speak the receiver's vocabulary).
  - **Why it's blocked today:** WODN has no URL handling, so the handoff link is currently **plain**. This is the receiver half; the sender (HMC) is ready.
  - **Cross-links:** How Much Cash (`/how-much-cash`, the sender), WODN (`/wait-or-deploy-now`, the receiver). Mirror-twin pair already share `shared/channel-entries.js`.
  - **Open design question:** WODN's slider is a channel position (0–1) like HMC's — decide the param name/encoding to match HMC's `pos`/`rebuy` convention so the suite reads consistently.
  - **RESOLVED + SHIPPED (`2d945a7`):** param = **`pos`**, adopted verbatim from HMC (same normalized channel-position quantity, `[-0.08, 1.0]`, 3dp; the mirror twins share the engine). WODN takes **only `pos`, not `rebuy`** — it is a single-position tool with no rebuy leg (adopt the half that fits, refuse the half that doesn't). Precedence is **2-tier** (URL > today's live default); WODN adds **no localStorage** by design — its relevance is always "today", so a stored drag would contradict the page. Write-back on drag (`replaceState`, debounced) gives reload/deep-link persistence; reset strips `?pos=`. HMC's underwater-manager link now carries `?pos=<today's livePos>`. Verified end-to-end on the `feat/wodn-position-receiver` preview: deep links at several positions, sub-floor, invalid→fallback, reload, bare-URL→today, mobile 375, no console errors. Suite vocabulary recorded in **SITE_GUIDE §46**; per-page notes in §34 (WODN) and §39 (HMC).

- [ ] **How Much Cash tracking input — enter your actual sell, auto-set the sell slider.**
  Surfaced 2026-07-16 (v3.3 spec §6, deferred). For the reader **managing** an existing position, not exploring a hypothetical.
  - **Concept:** a small input — enter the date or price you actually sold at — that auto-positions slider 1 to where you sold, so the manager sees their real round trip's stats without hunting for the position by hand. The v3.3 copy already addresses this reader (the manager/underwater passage); this is the input that serves them directly.
  - **Why deferred:** v3.3 covered the manager in **copy + routing** (the underwater block + WODN handoff); the dedicated input is the next step, not the same build.
  - **Cross-links:** builds on `/how-much-cash`'s existing sell slider + sticky-state persistence (STYLE_GUIDE §6.37 — a tracked position would persist naturally).
  - **Open design question:** date→position vs price→position (price alone is ambiguous without the date, since the trend moves); likely needs both, or date with price as a cross-check.

- [x] **"Sell, Borrow, or Wait?" — funding a real-world goal from a stack.** **FOLDED INTO BORROWING AGAINST YOUR STACK, 2026-12-20 (JM): no page of its own.** Tab III of `/borrowing-against-your-stack` already compared borrow, sell and HODL for a dollar need; the Wait path, the stress test and a replay from every month since 2014 were added there (`SITE_GUIDE §21.x`, branch `feat/bas-wait-path`). Scoping: `claude/SELL_BORROW_WAIT_SCOPING_2026-12-20.md` (project side). The entry below is kept as history.
  Surfaced 2026-07-14. New page, sequenced after **How Much Cash?**.
  - **Concept:** one concrete goal (house deposit, car), three strategies, all simulated on the channel: **sell at strength** (Disciplined Rebalancing's zone logic), **borrow** (the BAS math), or **delay the purchase** (Wait or Deploy Now's regime logic). The reader brings a goal, not a market view.
  - **Why this framing:** deliberately reframed from "when to sell" so it **triangulates** Borrowing Against Your Stack (`/borrowing-against-your-stack`) rather than competing with it. A "when to sell" page would duplicate DR and undercut BAS; a "fund this goal" page uses both as inputs.
  - **Cross-links:** DR (`/disciplined-rebalancing`), BAS (`/borrowing-against-your-stack`), WODN (`/wait-or-deploy-now`).
  - **Open design question — settle at spec time:** own page (lean) vs. an extension of Disciplined Rebalancing. Decide before drafting; the answer changes the scope substantially.

- [ ] **Applied Disciplined Rebalancing: user-defined rules (Phase 4 of `/disciplined-rebalancing`).**
  - **Stage A SHIPPED (branch `feat-dr-v2-stage-a`, 2026-10-04):** presets and Custom in multiples of trend, sell timing (on the way up / as the spike fades), share to sell, buy-back level with a 0–36-month deadline, cash yield, IRA or taxable with federal / NIIT / state and FIFO or highest-cost lots, since-2011 and since-2014 results, the per-cycle table, two charts, the Spikes handoff. Engine: `shared/rule-engine.js`. SITE_GUIDE §62.
  - **Stage B SHIPPED (branch `feat-dr-stage-b`, 2026-10-06):** presets replaced by two marked sliders (spike peaks, cycle lows, the next-spike projection), a sticky results panel with risk as counts, "History at every sell level", and Looking ahead (replays at any future spike height, "if spikes stop", "if bitcoin breaks away"; bitcoin only). SITE_GUIDE §62.
  - **Declined (JM, 2026-10-06):** calendar triggers, extra sell steps, OR buy backs (including drawdown from the high). Kept for the record below.
  - **Possible later idea:** drag the sell and buy-back lines on the channel chart to set the levels.
  - ~~**Stage B, pending (separate PR):**~~ (superseded above) calendar triggers (months after the halving, optionally AND a ×trend floor, with a fixed four-cycles warning); up to two more sell steps; OR buy backs, including drawdown from the high with its record shown; the forward view (swing size against 2014–2026, with the "if spikes stop" and "if bitcoin breaks away" cards). Also decide then whether Spikes card C moves onto the engine (TECH_DEBT).
  Surfaced 2026-10-04 from reader demand: an IRA holder wanting a mechanical sell/rebuy rule to follow. Let the reader define their own exit and re-entry rules and test them against history and conservative projections.
  - **Extend, don't build new.** DR already has sell/rebuy thresholds, sell fraction, account type, tax rate and trade history.
  - **Partly answers the open question on "Sell, Borrow, or Wait?" (directly above).** That entry asks whether goal-funding is its own page or a DR extension. This one settles that standing *rules* belong in DR; the goal-funding question stays open.
  - **Additions:**
    - Rules in channel terms (×trend: floor, trend, upper band, any multiple), not only percentiles.
    - Trigger types: ×trend, drawdown from ATH, cycle calendar (days from prior low), and AND/OR combinations.
    - Fallback for a rebuy that never comes: a time cap, then buy back at market.
    - Backtest every cycle in coins and dollars versus buy-and-hold, with a trade log.
    - Forward projection with narrowing cycle swings (the conservative case) beside constant swings.
    - Taxable vs IRA, with cost basis and state tax (reuse the state dropdown from Bitcoin Lenders Compared, `/bitcoin-lenders`).
  - **Findings to design around** (`SPIKES_ANALYSIS_2026-10-04.md`, project side, not in the repo):
    - Rebuy triggers set relative to trend beat drawdown-from-ATH triggers in every cycle; a −80% rebuy never fired after 2013.
    - A 2× trim with rebuy below trend gained 22–49% more coins in an IRA (2017, 2021) but lost coins in a taxable account at 23.8% in most cases. A 2013 trigger fired at the April spike and cost 51–74% of coins.
    - Peak excursion fell from 14× to 1.19× trend; the Oct 2025 high was ~1.07× trend.
    - A "sell at trend" rule now fires close to trend, so the narrowing-swing projection is essential, not optional.
  - **Overlap to manage:** How Much Cash (`/how-much-cash`, a single sell/rebuy decision), Spend and Replace (`/spend-and-replace`), and the planned spikes page, which routes "standing rule" readers here.

- [ ] **Borrowing instead of selling: how a mature bitcoin lending market could change the supply that ends spikes.**
  Surfaced 2026-10-04 in the Bitcoin's Spikes review (JM). With issuance fixed, the supply that answers a spike is HODLers selling. If borrowing against bitcoin becomes the normal way to raise cash, fewer HODLers sell at a spike, which would leave less supply to meet demand.
  - **Evidence to gather:** lender loan books and collateral held over time (Bitcoin Lenders Compared's sources), on-chain spending by long-term holders near the 2021 and 2024–25 spikes, and whether either moved as lending grew.
  - **Connections:** Bitcoin's Spikes Tab 3 ("No supply glut", where the idea is stated as a possibility, not a measured effect), Borrowing Against Your Stack, Bitcoin Lenders Compared.
  - **Guard:** keep it consistent with the Spikes borrowing warning. Borrowing near a spike is the risky moment; the supply effect is about HODLers who borrow instead of selling, not about borrowing at the top.

- [x] **What Daily Conviction Bought — daily-conviction DCA tool (The Numbers).** → shipped as `what-daily-conviction-bought` (`/what-daily-conviction-bought.html`) in `1601a05`, 2026-08-05. Full record in **SITE_GUIDE §43**.
  - **SHIPPED 2026-08-05.** Retrospective daily-DCA backtest: pick a start date + daily amount → BTC accumulated · total invested · value today · multiple · longest underwater stretch · deepest drawdown, plus a contributions-vs-value chart. Ports `scripts/thirty-a-day-chart.ps1` (log-linear daily interp of `PL_DATA`); parity gate passed exactly (crossing 2024-11-19 / $86,400 / day 2,880; drawdown −73.3%; latest $104,970 in / 11.3447 BTC). All six collision fences honored via cross-links (Doubling Ladder / Wait-or-Deploy / Power Law). Zero added refresh surface (reads shared `PL_DATA`).
  - **v1.1–v1.2 SHIPPED 2026-08-06** (one merge; JM's additions + preview audit): (1) "If the habit continued" forward scenario block — now a **two-band planning range (floor → trend)** after the v1.2 upper-demotion (upper excursions are brief spikes, per RETIREMENT_CALCULATOR_DESIGN's floor-vs-upper asymmetry; upper is a caption clause + Bull-&-Bear link, no `$` figure), with a `?stack=`+`?dca=` handoff into The Bitcoin Retirement and a humility clause linking the Power Law caveats; (2) an 8-card stat grid in four pairs, "Value"→"Current value", and a NEW **Annualized return** card = money-weighted **IRR** (~38%/yr legend, not the ~22% naive CAGR) with a live CAGR-contrast tooltip; (3) a Peak-value stat ("visible only in the rearview mirror"); (4) a rich chart hover/tap tooltip (date · contributions · value · BTC held · multiple); (5) BTC-bought copy reframed as the second-decade insight. Narrowly amends R1 (banded scenarios allowed; sustainability stays the retirement cluster's) — SITE_GUIDE §43. Parity untouched.
  - **v1.1 candidate STILL DEFERRED — worst-day / cycle-top start presets.** After v1.1, JM still holds these out: no cycle-top framing anywhere; only neutral convenience presets shipped (Jan 2017 / 5 years ago / 1 year ago). Adding cycle-top chips (e.g. "started at the Nov-2021 top") is the natural next candidate.
  - **Essay-edit reminder for JM:** the page links the Bitcoin Exit Substack essay; the essay still needs its reciprocal link back to the tool (edit post-launch — the essay↔page pair, STRC precedent).
  - **Original capture notes below.**
  - **Concept:** don't retell the $30/day legend — recompute it live: pick a start date + daily amount → BTC accumulated, total inputs, value today, multiple. The anecdote generalized into an instrument. Full price history, house live-compute conventions.
  - **Verify at build:** source the original anecdote (arithmetic dates it ~2023: $30/day from 2017 ≈ $66K inputs at ~6 yrs; run to 2026 ≈ $105K in — the live recompute IS the upgrade).
  - **Collision fences:** exponential-blindness belongs to the Doubling Ladder; lump-sum-vs-DCA belongs to Wait-or-Deploy — scope to the conviction-DCA computation only, cross-links do the rest.
  - **Seed exists (2026-08-03):** `scripts/thirty-a-day-chart.ps1` — sim + chart computed from `PL_DATA`, parameterized `-Daily`/`-StartDate`, log-linear daily interpolation. Written for The Bitcoin Exit's one-off chart but built to generalize. The essay is now live and will link the tool when built — the ready-made re-promotion moment.

_(**Retirement-funds-to-bitcoin mechanics** moved 2026-08-21 to the new **Retirement family** cluster above — the entry itself had always flagged that as its likely home.)_

### Thesis, arguments & essays

- [ ] **"When bitcoin is the denominator": a dated thesis essay (Substack-first, then an on-site companion). JM's to write.**
  Retitled 2026-10-01 from "Bitcoin is the denominator" (JM's variation): "when" turns a claim into a horizon and removes the conflict with the site measuring in dollars today. The same phrase is the proposed **umbrella name for the money pages** (The Fixed Pie, What Money Has to Be, The Bitcoin Migration) and for the "Measure in BTC" view below, and a social/bio line; the site's brand line stays "Bitcoin, measured." (method), with this as its direction.
  Surfaced 2026-10-01 in the tagline discussion (SITE_GUIDE §56.6). Declined as a masthead because it contradicts About's "Why USD?" on every page; kept as a *dated* declaration, which can age into foresight in a way an undated slogan can't. JM's view: fantastical-sounding now, increasingly prescient over the years.
  - **Outline (draft):** (1) *The honest start:* this site measures bitcoin in dollars, and About says why; that is where the world is today. (2) *What a denominator is:* unit of account, money's third function and historically the last to move (store of value, then medium of exchange, then unit of account). (3) *It is already happening at the edges:* companies reporting per-share bitcoin; prices quoted in sats; the "does it beat bitcoin?" question as a hurdle rate; this site's own comparisons that put a house, the S&P 500 or a salary against bitcoin. (4) *The steelman for the dollar:* a unit of account needs short-run price stability; contracts, wages and taxes are written in it; bitcoin's volatility is the obstacle, not a detail. (5) *What would have to be true for the flip,* as dated, checkable signposts, in the spirit of the Power Law page's falsifiability work. (6) *Close:* "Written in October 2026."
  - **Connections:** About ("Why USD?"), The Fixed Pie, What Money Has to Be, The Bitcoin Migration and The Bitcoin Hurdle Rate (the pages already using the word or the idea); the "Measure in BTC" feature below.
  - **Verify at build:** every adoption figure in (3) sourced and dated; no claim that the unit-of-account shift is under way at scale unless measured.

- [ ] **The Big Long — the paper-vs-physical thesis (Darkside). Substack-first umbrella; multiple pieces.**
  Surfaced 2026-08-02. Credit **@DarkSide2030** by name — already in the credited macro/philosophy circle (`X_STRATEGY_PLAYBOOK` §6), so crediting is house habit *and* a relationship-layer win.
  - **The sub-claims, deliberately separated because they are not equally strong:**
    - **(a) The derivatives complex needs borrowable float.** Futures markets require the underlying to be freely loanable, longable and shortable; as that breaks, the machinery strains.
    - **(b) Paper → physical flight.** As it breaks, a flood from custodial/paper bitcoin into self-custody. Most participants currently see no difference between physical and paper bitcoin.
    - **(c) Delivery asymmetry vs gold.** You cannot take delivery of $100M in gold — certainly not in five minutes — but you can in bitcoin. Gold *requires* the paper/IOU layer; bitcoin does not.
    - **(d) The 2008 counterfactual.** Bitcoin would have been the exit for economic participants in 2008; instead a trillion dollars was printed overnight. In the next crisis, physical bitcoin *is* the exit — because bitcoin is a parallel economy, not merely another asset. **First time everyone has a viable exit.**
    - **(e) Fiat and bitcoin are ultimately incompatible.** They coexist for a period but not indefinitely; bitcoin's advantages become progressively obvious to people, institutions and governments — game theory does the rest. Bitcoin as the replacement for *both* fiat and gold.
    - **(f) Perpetual futures should trade at a premium — and sometimes don't.**
  - **BUILD OUTWARD FROM (f), NOT FROM (a).** Funding rates are publicly measurable and persistently negative episodes are documented (Coinglass and similar) — **(f) is the one sub-claim with a hard empirical spine.** By contrast **(a)/(b) are the weakest empirically** and are load-bearing for everything else:
    - Gold's paper-to-physical ratio is documented (LBMA/COMEX). **There is no credible published bitcoin equivalent**, and spot ETFs hold audited, *allocated* bitcoin — not the gold-unallocated-claim situation.
    - **Required discipline:** define "paper bitcoin" precisely; separate ETF (allocated/audited) from custodial IOU and rehypothecated derivative collateral; rest the directional argument on the *demonstrated* custody record — **Mt Gox, Celsius, FTX** — rather than an unverifiable multiple. That version is more persuasive to a sceptic, and it is the only version consistent with the house rule that the case needs no embellishment.
  - **SPLIT DECISION at drafting:** **(e) is arguably the singularity umbrella's thesis, not this piece's.** Decide the boundary before writing or it gets written twice.
  - **Check before drafting:** whether the existing bitcoin-vs-gold material already covers (c).

- [ ] **A new asset class / the paradigm layer — grand-thesis essay (Substack-first). "Singularity" umbrella.**
  Surfaced 2026-07-30. Extended 2026-08-02. **SINGULARITY HALF DISCHARGED 2026-09-24** — published as *Is Bitcoin a Singularity?* (see Promoted / shipped). The **asset-class / category-event angle** (bitcoin as an oil- or electricity-scale transformation) is NOT yet written and is what this entry still tracks. Boundary rulings made at drafting, binding on whatever is written next:
    - **Both senses of "singularity", layered** (JM ruling): mathematical uniqueness first, then gravitational pull. The AI sense is set aside in one line.
    - **Altcoins stay out**, one paragraph only ("every one of them exists *relative* to bitcoin"). *Why altcoins are stillborn* / *bitcoin stands alone* remains its own piece, and the affirmative version is now partly spent — a future piece needs a fresh angle, not a restatement.
    - **The Big Long's sub-claim (e)** (fiat/bitcoin incompatibility) **was absorbed here**, via Gresham vs. Thiers. The Big Long must now stay on paper-vs-physical and not re-argue it.
    - **Punctuated equilibrium resolved, not dodged:** *who* adopts moves in jumps, *how much* the network is worth moves along the curve. This is the resolution the entry demanded; a future piece that contradicts it creates the two-metaphor problem the entry warned about.
  - **Concept:** bitcoin as a category event like oil or electricity — not an asset/investment/speculation but an economy-wide (civilizational) transformation.
  - **Singularity kinship (per the merge check):** JM flags kinship with a "Bitcoin is a Singularity" idea. **No existing Singularity backlog entry as of 2026-07-30**, so this is created as the umbrella with two angles — the asset-class lens + the singularity framing; fold any future Singularity capture into this entry rather than duplicating.
  - **Punctuated equilibrium (added 2026-08-02) — more than a merge; it is in TENSION with the site's spine.** The power law says growth is smooth, proportional, sustainable. Punctuated equilibrium (Eldredge/Gould) says change is long stasis then rapid jumps. **Likely resolution to test:** *adoption* is punctuated (individuals → corporations → institutions → nation-states, each a step change) while *price* is smooth. But that is a design question, not a given. Handled well it's a real intellectual contribution; handled loosely it reads as two incompatible metaphors on one site.
  - **"Bitcoin stands alone" (added 2026-08-02):** the positive claim about bitcoin's uniqueness. This pushes the existing *why altcoins are stillborn* sub-topic toward being **its own piece** — "stands alone" is the affirmative version, "altcoins are stillborn" the negative; they are one argument told two ways.
  - **Sub-topic (in or out):** *why altcoins are stillborn* — see above; leaning out, decide at drafting.
  - **May also absorb:** The Big Long's sub-claim (e), fiat/bitcoin incompatibility — settle the boundary at drafting.

- [x] **Bitcoin's CAGR as the new hurdle rate.** **SHIPPED 2026-08-06** as a standalone page — `/the-bitcoin-hurdle-rate` (build commit `1ab4ea4`, 2026-08-06; **merged to production via PR #40 as `d6b9609`, 2026-08-07**). **v2 — the channel-position view — merged to production `52fc022`, 2026-08-08** (record written at `587a020`); see the separate *Channel-position-aware hurdle* entry below, now closed. **JM re-confirmed the page live 2026-08-28**; the ship dates above are the git record, the 2026-08-28 date is the confirmation, not the ship. Design `HURDLE_RATE_DESIGN.md` (+ `HURDLE_RATE_V2_POSITION_DESIGN.md`), build order `HURDLE_RATE_BUILD_PROMPT.md`, SITE_GUIDE §45. Both counters below were resolved: (1) risk-adjustment → the access-conditioned hurdle (design §4.3c) — floor-path band + verdict-changing "can the capital wait? / is the business cashflow positive?" gates; Sharpe dropped (needs a project vol the reader lacks). (2) The declining hurdle is the page's spine, not a caveat. The §2.3 cross-page CAGR-window leak was closed in the same PR (the bare "~28%" was on `/bitcoin-fixed-income`, not the retirement page as premised — windowed to a 10–15-yr-forward basis; DATA_AUDIT BFI-1). Original entry preserved below.
  Surfaced 2026-08-02.
  - **Concept:** the corporate-finance framing. If bitcoin's trend CAGR is X%, any project or investment returning less than X% destroys value relative to simply holding bitcoin. **This is how a CFO and an allocator actually think** — it makes the bitcoin case in the audience's own native language, with no ideology required.
  - **Explanatory power:** it accounts for treasury-company behaviour (why hold cash, why buy back stock, why issue against the stack) without appeal to conviction — and it generalises the opportunity-cost argument that runs implicitly under most of the site.
  - **Two counters the entry must carry:**
    1. **Hurdle rates are risk-adjusted.** A naive CAGR comparison overstates the hurdle given bitcoin's volatility — needs a vol- or Sharpe-adjusted treatment to be honest.
    2. **The hurdle declines over time** by the Doubling Ladder's own structure (trend CAGR ~28% today → ~14% in 2045 → ~10% in 2065, per the retirement calculator's live computation). That is itself the interesting finding, not a caveat to bury.
  - **Placement — open:** own short piece vs. a section inside an existing page. Natural homes: `/the-power-law` (Power Law v2), `/bitcoin-vs-the-stock-market`, or standalone. **[Resolved: standalone — see the SHIPPED note above.]**

- [ ] **The Bitcoin Hurdle Rate — fuller corporate treatment (v2).**
  Surfaced 2026-08-06 (deferred from the v1 hurdle-rate build, design §10.3).
  - **Concept:** the three-way readout v1 deferred — project **IRR vs. WACC vs. the bitcoin hurdle**, the comparison a CFO actually runs (v1 is two-way: candidate vs. hurdle). Adds **funding-source mechanics** (debt- vs. equity-funded decisions differ), **accounting-treatment constraints** under fair-value **ASU 2023-08** (bitcoin's swings hit earnings — a real constraint on decisions, though not an economic cost), and the **second-engine analysis at length** (bitcoin on the balance sheet as a compounding engine alongside operations).
  - **Limit that must travel with it (load-bearing):** the hurdle applies to *surplus* capital at the margin, **never** to the capital that generates the cashflow — a company that stops maintaining its core business stops producing the cash that buys the bitcoin. Without this the passage is advocacy (design §2.2 blocking limit).
  - **Fence:** this is the *general corporate principle* extended. The **MSTR entry owns the single-company examination** — one cross-link each way when that page exists; **no single-security analysis here** (it drags counsel attention onto a page that otherwise needs none).
  - **Home:** most likely a Company-lens deepening of `/the-bitcoin-hurdle-rate` (a third readout or an expanded lens), not a new page — decide at promotion.

- [x] **Channel-position-aware hurdle — HIGH PRIORITY (hurdle-rate v2). SHIPPED 2026-08-08** as the **opt-in channel-position view** on `/the-bitcoin-hurdle-rate` — **merged to production `52fc022`**, record written at `587a020`. Built exactly as the entry demanded: `posCAGR` (spot→trend) is computed live from today's channel position, never hardcoded, and the view **governs the whole answer** (verdict, all five stat cards, chart), not just the chart. View buttons carry the live position ("From trend (1.0×)" / "From today (0.43×)"); shared y-axis across views; plots from H=3 as an overclaim fence; `?view=trend|position` joins the URL vocabulary (§46), with `?k=` as a review-only position override. Default stays the trend view on comprehension grounds. Full record: SITE_GUIDE §45 + `HURDLE_RATE_V2_POSITION_DESIGN.md` / `HURDLE_RATE_DESIGN.md` §13–§13.2. **Open, non-blocking:** trend-view card 2 mixes trend→trend with spot→floor — a labeling question flagged in §13.2. Original entry preserved below.
  Surfaced 2026-08-06 (JM, v1.1 review; held out of v1).
  - **The idea:** v1's hurdle is trend-to-trend — it ignores where bitcoin sits in the channel when capital is committed. V2 makes **channel position a live input to the hurdle** rather than a header decoration: the page reads the current position and interprets the gap between it and trend **dynamically, whatever the position happens to be**. The hook already exists — the channel ribbon shows position today (`0.43× trend · near the floor`) but nothing downstream of it consumes that number.
  - **Today's instance, for scale (NOT content):** at 0.43× trend, simple reversion implies **220%/yr** if trend is reached within 1yr, **108%** within 2, **79%** within 3, **58%** within 5, **41.1%** within 10. The 10-yr figure is already the "optimistic edge" stat card; the rest aren't shown. **These are an instance, not content** — the feature computes them from live position, so a build that hardcodes today's numbers has missed the point.
  - **Why it's cheap:** per design §4.2 the engine already computes the spot→trend path. Closer to a wiring job + a design pass than a new build.
  - **Why held from v1:** it changes what the page *claims*, not how it says it, and at short horizons the numbers read 220% then ~647%/yr, which breaches the §7 flag-1 overclaim on a screenshot. Needs **opt-in framing, default off**, and an explicit statement that it **assumes reversion to trend within the horizon** — an assumption, not a projection.
  - **Symmetry — a copy constraint, not a maths one:** because position drives the computation, the arithmetic is symmetric for free (above trend, the same gap *lowers* the hurdle). The risk is in the **labels** — any wording that presumes the below-trend case ("the opportunity", "the upside", "what you gain by entering here") bakes in today's position and reads as advocacy the moment bitcoin trades above trend. Labels must be position-neutral; **review the copy at a simulated above-trend position before shipping, not only at today's.**
  - **Why high priority (JM):** the numbers are real and defensible, and the argument is **timing-sensitive** — an echo of the Discount-or-Premium thesis; the case for acting on a below-trend entry weakens exactly as the entry point disappears (shipping after a reversion is shipping a history lesson). It is also the direct expression of what the site is for: dynamic interpretation of live position rather than static figures. **Cross-link `/discount-or-premium`** when built.

- [ ] **Funding source drives the arithmetic — MEDIUM (hurdle-rate v2).**
  Surfaced 2026-08-06 (JM, v1.1 review).
  - **The idea:** in v1 the Cash/Debt/Equity control is **presentational only** — it relabels the fifth stat card's comparison (cash yield / debt cost / equity cost) and changes no figure (v1.1 §3a made that honest in the tooltip). V2 makes it drive the maths. **The interesting case is debt:** if bitcoin's trend exceeds the cost of debt, **borrowing to hold is accretive** — the exact mechanism the page's "What this explains" section already argues in prose but the tool doesn't compute.
  - **Standing caveat:** until this ships, the control is presentational. **Removing it is a legitimate alternative** if the feature keeps getting deferred — a control that does nothing but relabel invites the "does the model respond?" question the tooltip currently has to pre-empt.
  - **Relationship:** a promotable slice of the *fuller corporate treatment (v2)* entry above (which lists funding-source mechanics among several); this is the debt-accretion computation on its own, shippable independently.
  - Priority: below the channel-position entry, above the spelling sweep (TECH_DEBT §1).

- [ ] **Second-order effects of bitcoin adoption — essay.**
  Surfaced 2026-08-02.
  - **Concept:** what follows once adoption is assumed — monetization of debt goes away; government can no longer issue debt at will; reliance shifts to taxation only; the state contracts as a mechanical consequence.
  - **NEUTRALITY GUARDRAIL — load-bearing, same as the fiscal canary.** "Government naturally gets smaller" is a politically-coded conclusion. The version that survives an institutional reader presents the **mechanism mechanically** (no debt monetization → hard budget constraint) and carries the **counter-case at full strength**: counter-cyclical spending, social safety nets, war finance, and the transition path itself. Absent that, it reads as libertarian advocacy and forfeits the allocator audience the site is built for.
  - **Clusters with:** the fiscal canary, deflation without fear, credit in a bitcoin-denominated world.

- [ ] **Deflation without fear — Foundations-adjacent essay (Substack).**
  Surfaced 2026-07-30.
  - **Concept:** why deflation is not scary in a bitcoin-denominated world; why "money hoarding" fears don't apply.
  - **Open — JM to brief:** the argument set is deliberately not captured yet; JM to brief the reasons when promoted.
  - **Coupling note (2026-08-03):** tightly bound to *Can there be credit in a bitcoin-denominated world?* — the "deflation kills lending" objection is the hinge both pieces turn on. Decide one piece vs. two-parter at drafting.

- [ ] **The agentic economy runs on bitcoin — grand-thesis essay (Substack-first).**
  Surfaced 2026-07-30.
  - **Concept:** AI agents as a new demand front — machine-to-machine payments want money that is global, universal, borderless, permissionless, neutral, and machine-custodiable — properties dollars/banking rails lack.
  - **Timeliness:** agentic payments are a live industry topic.
  - **Maturation path:** revisit for a site Arguments page if/when concrete rails (Lightning / L2 agent payments) give it an evergreen factual spine.

- [ ] **Value creation vs. value capture — theme essay (Substack).**
  Surfaced 2026-07-30. JM flags as a personally favourite theme; good candidate for the essay cadence between heavier builds.
  - **Concept:** the creation/capture lens applied across bitcoin itself, bitcoin companies, and AI companies (the alternative-investment du jour).

- [x] **Paper Bitcoin — two 2026 custody incidents to fold into the self-custody side. SHIPPED 2026-10-18 (`fix-accuracy-balance-oct18`):** the Trezor breach in "The risk that follows the records" (with its September expansion to about 80,700 customers), the Coldcard flaw in the steelman (vendor fallibility; a quorum from different makers), and, at JM's request the same day, the October 2026 Ledger/CryptoBilis supply-chain implant beside it; five sources added; prose only, the grid unchanged (the open design question's lean). The wrench-attack statistics below were not added (unverified at build). Original entry: Refresh of `/paper-bitcoin.html` (§25). The page's physical-forms column currently understates two failure modes that both materialised in the same fortnight.
  Surfaced 2026-08-13 (JM).
  - **Why it matters:** the page's credibility rests on no column winning (§4 design thesis, legend says so). Both incidents land on the *physical* side, and the page is currently better stocked with paper-side failures (Celsius, Cyprus, 6102, IBIT prospectus language). Adding these keeps the instrument balanced — and both are recent enough that a custody-literate reader will notice their absence.
  - **Incident A — Coldcard entropy flaw (Coinkite).** A build-configuration error in firmware 4.0.1 (March 2021) routed seed generation to a software PRNG instead of the device's hardware RNG, cutting effective entropy from a 128-bit design target to ~40 bits on Mk3 and ~72 bits on Mk4/Mk5/Q. Undetected for five years. Exploitation began 2026-07-30; first wave drained 1,082 BTC from 1,196 addresses in ~41 minutes. Fixed firmware does **not** repair existing seeds — affected users must migrate.
    - **Where it goes: §5, the steelman.** The page currently resolves sovereignty-vs-fallibility through multisig ("it can be both"). Coldcard adds a category the steelman doesn't yet carry — *vendor* fallibility alongside user fallibility — and **strengthens the existing conclusion**: heterogeneous-vendor multisig is precisely the structure that survives a single-vendor entropy bug. This is an argument the page already wants to make; the incident supplies the evidence.
    - ⚠️ **VERIFY AT BUILD — the loss figure is contested and moving.** Reported variously as 1,367 BTC/~$88.6M across 4,585 addresses (Galaxy, as of 2026-08-02), 1,596 BTC across three waves, ~1,816 BTC/~$116M across 5,200+ addresses, and up to ~2,055 BTC/~$130M including a suspected fourth wave. **Use a range with an as-of date, or a single figure with its analyst and date attached.** Galaxy explicitly cautions its work is on-chain analysis and it has not computationally confirmed every identified address was weak-entropy; at least one analysis notes nothing publicly ties the drained addresses *exclusively* to the entropy bug rather than phishing or backup compromise. Both caveats belong in the page per its verified-claims discipline.
  - **Incident B — Trezor / ShipMonk shipping-partner breach.** Disclosed 2026-08-13. ShipMonk, Trezor's fulfilment provider, notified Trezor on 2026-08-10 of unauthorised access; 13,689 customers affected (11,742 full exposure — name, email, phone, shipping address; 1,947 partial). Orders received 2026-05-10 to 2026-08-08 across US, UK, Sweden, Colombia, Brazil, Italy, Portugal. Trezor's own systems, devices and keys untouched; scope limited by a contractual 90-day partner data-retention policy. ShipMonk attributed the intrusion to a vulnerability in third-party analytics platform Metabase. Primary source: Trezor's own disclosure blog.
    - **Where it goes: §5, "the risk that follows the records."** This is a direct new instance of the thread the page already runs (Ledger, Waltio, insider data sale) — physical risk follows *records of ownership*, not location of private keys. Sits alongside the existing Ledger precedent, which it echoes almost exactly.
    - **Supporting data for the wrench-attack framing:** CertiK verified ~52 physical attacks on crypto holders worldwide in H1 2026, up from 39 in H1 2025, with home invasions overtaking kidnapping as the most common method; Chainalysis put the sum stolen via violent attacks at >$30M over the same period, on pace to exceed 2025's full-year $58M. Cross-check against the page's existing Lopp physical-attacks dataset basis and the France ≈25%-of-global figure before adding — **do not let the new numbers contradict the retired "70% of global" correction.**
  - **Framing discipline (matters more than the incidents).** Neither is a risk to *bitcoin*. The protocol was untouched in both. Coldcard is vendor/firmware implementation risk; Trezor is third-party logistics risk converting into physical-security risk. The page's own framing already supports this — every way of holding bitcoin is a different asset — so state them as **custody-execution** failures, not protocol failures. TRM's summary is the register to match: self-custody relocates risk rather than eliminating it.
  - **Open design questions:**
    - Do the ten dimensions in the interactive need re-scoring for single-sig, or is this prose-only? Lean prose-only — the incidents are events, not a change in the structural property set, and the model's states are about properties rather than incident history.
    - Does the DIY-multisig preset's descriptor need a vendor-heterogeneity note? Coldcard is the argument for it.
    - Should there be a `?` tooltip for "entropy"? Define-before-use applies (§ editorial register) and it's a Normie-hostile term.
  - **Register flags:** maintain Bitcoin/bitcoin capitalisation; no staccato fragments; avoid "honest/honestly" and "load-bearing" (de-tell discipline); neutral comparative framing in any updates-strip copy.
  - **Connections:** Risks to Bitcoin (§28) — *considered and rejected as the host*; that page is about existential risk to the network in four death-modes, and holder-level custody failures would break its spine. Its "custody concentration" risk is the opposite axis (too few custodians) and is unaffected. If a cross-link is wanted, Paper Bitcoin → Risks to Bitcoin already exists via the Arguments category.

### Real-estate pair

_Cluster opened 2026-09-26 (JM). `/bitcoin-vs-real-estate` (the tenant's side) and `/bitcoin-vs-rental-property` (the landlord's side) revised onto one engine, one assumption surface and one results pattern._

_Shipped 2026-09-29: the revision entry moved to Promoted / shipped. The pair continues as a series, below._

### Real-estate series

_Opened 2026-09-27 (JM). The pair above plus the pages that extend it, each answering one housing question on the pair's shared engine, linked by the series strip (`components/real-estate-series.njk`, design §11, P9). Standing canon: "a family earns a hub before nav grows" (`SITE_GUIDE §49`). The retirement family built its hub when its fourth spoke shipped (`SITE_GUIDE §53`). With both entries below, this series reaches **four spokes, the same threshold**, so the hub question comes due then, not before._

_**Order and the family (JM, 2026-10-01).** Spoke three (the homeowner, below) is next; **Compare Housing Plans is high priority immediately after it.** At four spokes the series gets the retirement treatment: a family hub page, the pages grouped together in the nav, and a homepage family strip like the retirement one (JM wants real estate vs. bitcoin called out as a section on the homepage). Bitcoin-Backed Mortgages is **not** counted as a spoke to reach four sooner (proposed and declined: wait for the four pages); it stays a neighbour, linked from the hub._

_**Hub shipped 2026-10-02** (`SITE_GUIDE §60`): `/bitcoin-and-real-estate`, the Real Estate nav group, and the homepage section._

- [x] **Compare Housing Plans: two independently configured housing plans, side by side.** Surfaced 2026-09-27 (JM). **Built 2026-10-02** as `/compare-housing-plans` (SITE_GUIDE §59): `housingCompare`, parity with bvreProjection to the cent; a_/b_ URL names; no third column. The series now has four pages: the hub, nav grouping and homepage strip are next.
  - **Pattern:** Compare Retirement Plans (`COMPARE_RETIREMENT_PLANS_DESIGN.md`; `SITE_GUIDE §52`), applied to housing:
    - **namespaced `a_` / `b_` URL names from the first commit**, since retrofitting breaks every shared link (`COMPARE_RETIREMENT_PLANS_DESIGN.md:109`);
    - **one engine instance** for both columns;
    - **parity across columns**, in the house of `crpParityQA`: identical plans give identical figures.
  - **Each plan:** buy, or rent and hold bitcoin; home price; down payment; mortgage rate; purchase year. **Shared assumptions** (appreciation, rent anchor, costs, tax profile, bitcoin scenario) come from the pair's baseline block.
  - **The questions it answers:**
    - buy now vs. rent and buy later;
    - 20% vs. 10% down, with the difference in bitcoin;
    - this house vs. a cheaper one plus bitcoin.
  - **Gate:** after PR 8 of the pair (it needs the shared engine, equal cash out, the ledger and the P3 vocabulary).
  - **Open question:** a third column. Compare Retirement Plans ruled no for v1, and the `a_`/`b_` namespace extends to `c_` if one ever earns its cost.
- [x] **The homeowner's side: pay down the mortgage, or hold bitcoin?** Surfaced 2026-09-27 (JM). **Built 2026-10-02** as `/bitcoin-vs-paying-down-the-mortgage` (SITE_GUIDE §58; `MORTGAGE_PAYDOWN_DESIGN.md`; JM's nine rulings all as recommended). Next in the series: Compare Housing Plans, high priority; then the hub, nav grouping and homepage strip at four pages.
  - **Concept:** for existing owners, the third chair beside the tenant (BvRE) and the landlord (BvRP). Should extra cash go to prepaying principal or to bitcoin? About half of outstanding US mortgages carry rates below 4% (49.9%, FHFA National Mortgage Database, Q1 2026; already cited on BvRP, DATA_AUDIT BvRP-24), so for many owners prepaying earns a low, certain return.
  - **Connections:** ties to housing research on rate lock-in (the same reader the pair is built for); reuses the pair's amortisation, tax and bitcoin-path math.
  - **Gate:** after PR 8 of the pair.
  - **With it the series reaches four spokes** (Buy or rent? · Keep the rental? · Compare housing plans · Pay down or hold?), the retirement family's threshold for a hub. Decide the hub when this entry is promoted.

---

## Promoted / shipped

- [x] **Real-estate pair revision** → **shipped 2026-09-29** (PRs 0–8). `/bitcoin-vs-real-estate` (the tenant's side) and `/bitcoin-vs-rental-property` (the landlord's side) on one engine, one assumption surface and one results pattern. Reference from ship: SITE_GUIDE §14 and §14.1 (with §46, §53.2, §55.4, STYLE_GUIDE §6.49); rulings and per-PR notes: `REAL_ESTATE_PAIR_RULINGS.md`; `REAL_ESTATE_PAIR_DESIGN.md` is historical.
  - **Merges:** PR 0 Phase 0 `9d46050` (#121) · PR 1 BvRP sourcing `2150d4e` (#122) · PR 2 register `d6c8289` (#123), copy follow-up `5cf2c9e` (#124) · series capture `6ba60cf` (#125) · PR 3 shared engine `132834a` (#126), PR 4 sources `2114d59` (#127) · PR 4a nominal frame `3fc13cc` (#128) · 4b rent, costs, equal cash out `a6d7204` (#129) · 4c scenarios `9a5ed11` (#130) · 4d rental `70767ed` (#131) · 4e retrospective to today `05b5cfd` (#132) · 4f Baseline and Real view `e5635e3` (#137) · 5a rental tax `8e6a88a` (#143) · 5b tax on a sale `b34fd9a` (#145) · 5c tax options `5558310` (#147) · 6a ledger `6755de5` (#149) · 6b rental chart `3a53364` (#151), note `be57da0` (#152) · 6c BvRE charts `4f449ad` (#153) · 7 sensitivity grid `3526bd2` (#155) · 8a pair lines, series strip, carry, one hash `928dfbb` (#156) · 8b parity QA and bookkeeping (the close-out PR). Related fixes in the same window: chart colours `2ad5e92` (#140), claims refresh `4d7b2e9` (#141).
  - **Figures at ship** (BTC pinned $100,000; defaults; Real view, M2 6.5%): rePairQA digests BvRE `6cbf3491`, BvRP `31638210`, 37 vectors each; `rePairQA.all()` passes on both.
  - **Open after ship:** TECH_DEBT §6 (real-estate pair) lists what was left.

- [x] **Is Bitcoin a Singularity?** — the singularity half of the "Singularity" umbrella. → **published on Substack 2026-09-24:** https://lastcoinstanding.substack.com/p/is-bitcoin-a-singularity
  ~2,300 words. Both senses layered (singular → therefore it pulls); the ratchet through individuals → companies → institutions → states; punctuated adoption over a smooth price curve; fiat/bitcoin incompatibility via Gresham vs. Thiers; four falsifiers. Boundary rulings are recorded on the umbrella entry above.
  - **Its one measured claim is the rolling out-of-sample test** (`ROLLING_OOS_FITS_2026-09-23.md`, `scripts/measure-rolling-oos.js`): pre-2016 fits fail badly, all 36 fits from 2016-Q1 hold b 5.48–5.86 and today 0.68–1.24× canonical. The essay states the limits (≈2.5 cycles; the canonical line is itself hindsight).
  - **The exhibit is already designed:** `scripts/plot-rolling-oos.py` draws it, shelling out to `measure-rolling-oos.js` so the chart can never disagree with the report. Re-running it reproduced the published image byte-for-byte. If the *Rolling out-of-sample fits* entry is promoted to a Power Law section, the build is a web version of this chart, not new analysis.
  - **Sizing lesson worth keeping:** the first version was wide with fine print and was illegible in the post at Substack's ~700px column. Judge any re-lay-out at display width, not at full size.
  - **Companion row added to `/the-power-law` only** (`feat/singularity-companion`). Deliberately NOT added to the hurdle-rate, Migration or risks pages: STYLE_GUIDE §6.12 scopes Companion to content *about that page specifically*, and the essay merely cites those three. The Power Law row is justified because the essay carries original analysis of that page's central claim.
  - **Links out to four pages** with `utm_campaign=is-bitcoin-a-singularity` (§6.12a).

- [x] **The Bitcoin Exit** — Substack essay on conviction vs. the act of stacking. → **published on Substack 2026-08-03:** https://lastcoinstanding.substack.com/p/the-bitcoin-exit
  Shipped as first-person memoir per the counsel-gate split; the generic retirement-mechanics survey remains a separate, still-gated backlog item (see *Retirement-funds-to-bitcoin mechanics* above — its memoir half is now discharged, the site survey is not).
  - **Recomputed the $30/day story from PL_DATA** — $86,400 in / day 2,880 / $1M crossed 2024-11-19; ~$715K in the drawdown since — which matched the widely-reported legend within rounding (report, don't force). The recompute + chart seed live in `scripts/thirty-a-day-chart.ps1` (see *What Daily Conviction Bought*, its ready-made tool artifact).
  - **Canonical record + full text:** `THE_BITCOIN_EXIT_PUBLISHED.md` (project-only doc — hand over as a file to edit).

- [x] **"How Much Cash?" — the cash-buffer question for the fully-allocated.** → shipped as `how-much-cash` (`/how-much-cash.html`) in `44c4139` (engine + page) + site integration, 2026-07-14. Went spec → build; design doc `HOW_MUCH_CASH_DESIGN_1.md`, build spec `HOW_MUCH_CASH_BUILD_SPEC_1.md`. Full record in **SITE_GUIDE §39**.
  - **The honest-cost requirement drove the whole page.** The entry insisted the buffer's drag be shown as the price of insurance. Built, it turned out stronger than "a drag": at today's ~0.42×-trend floor a 6-month buffer costs ~58% of a 1 BTC stack to raise, so **the default verdict is that the buffer cost more coins than it saved**. JM ruled to ship that as the first paint rather than tune it away, which moved the page's posture from "here is the price of insurance" to "this insurance is expensive right now, and here is exactly when it pays".
  - **The mirror-bookend framing held** — the page opens on How Much Bitcoin ending at a fraction of Kelly, and names the remainder's job. All three arguments (a)/(b)/(c) shipped, in the captured order.
  - **(b) dry powder needed the reconciliation the entry predicted.** WODN's historical-not-prediction posture is inherited, and dry powder ships as contingent on the insurance job — deploy fires only at the crash trough, from what the shock did not need. See §39 for why the spec's floor-zone trigger could not work.
  - **All four cross-links landed and are reciprocal** (DR, WODN, Stress Test, allocation — plus How Much Bitcoin and BAS).

- [x] **Bull & bear market cycles — a dedicated exploration.** → shipped as `bull-and-bear-cycles` (`/bull-and-bear-cycles.html`) in `c0bea4a`, 2026-07-06.
  Surfaced 2026-06-30 during the deployment-trilogy work, when the page-1 risk shed raised the question of how to present drawdown/bear-market severity. Decided NOT to fold into page 1 (scope/measure-mismatch); built as its own page. Went straight to build — no interim design doc.
  - **The spine moved.** The idea was captured as a *volatility-compression* page ("each successive bear market is shallower than the last" as the headline pattern). What shipped is built on **"the volatility is the price of the returns"** — return and volatility as inseparable. Compression survives as *one graded mechanism among several*, not the thesis: the page states the drawdowns have been getting shallower, then grades how much to trust it (an econometric read finds the 2014–2020 downtrend statistically weak) and immediately prices the other side — maturation compresses the upside too, so you cannot sell the shallower drawdowns without also selling the mid-teens returns. Worth knowing if this page is ever revisited: the compression framing was tried and deliberately demoted, not overlooked.
  - **Open question (a) — River vs. own computation: resolved, River dropped.** No River citation on the page at all. Headline drawdowns use documented daily-close cycle extremes; visuals use the shared ~12-day Power-Law series, with the methodology disclosed and the method-dependence stated ("depending on method; the shallower daily-close read is the one used here"). The "everything computed live" integrity option won outright, so the attribution question is moot unless River's table is reintroduced.
  - **Open question (b) — duplicate the Deviation Wave?: resolved by an explicit carve,** now written into the page's own `related` block: Bull & Bear reads the cycles *as deviations from the Power Law*; the Doubling Ladder maps *the trend itself and the wave around it*. Same split for How Much Bitcoin — Bull & Bear owns why sizing is the survival mechanism, How Much Bitcoin owns the Kelly maths. Additive, not redundant.
  - **Open question (c) — anti-timing guardrails: resolved, and made a feature.** The prediction trap is documented *and refused* on the page; no next-bottom prediction. The "shallower each time" pattern is explicitly named as the thing that seduces people into timing the bottom, which is why the mechanisms are evidence-graded. Sources & methodology balances bull and skeptic citations.
  - **Shipped cross-links:** Stress Test, Horizon, Doubling Ladder, How Much Bitcoin, Wait or Deploy Now, Disciplined Rebalancing.
  - **Follow-on commits:** `ff0f78b` (plainer voice, bull/bear callout, price-state live status), `30c2fdb` (OG card + title rename), `9e3e7d1` (live-status tile framed by ratio, not state), `9a83a97` (site-wide fix: "live" never labels a stale fallback).
  - **Still unbanked from the original capture:** the note that River's *cycle peak-to-trough bear drawdown* is a different measure from the trilogy's *drawdown-within-2-years-of-an-upper-channel-entry*. Nothing depends on it today, but if both measures ever appear on one page, say which is which.
