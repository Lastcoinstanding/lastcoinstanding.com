// ─── Bitcoin vs. Rental Property — page scripts
//     The page's IIFEs, in order: the Entry-Timing Indicator (below); the
//     Power Law figures quoted in the prose; the rates quoted in the copy;
//     the calculator; tab routing. The calculator's arithmetic is the pair's
//     shared engine, shared/real-estate-model.js (SITE_GUIDE §55); the page
//     reference is SITE_GUIDE §14.1.
//
//     The Entry-Timing Indicator renders BTC's current multiple-of-trend with a categorical
//     label (Favorable / Neutral / Elevated). Data comes from the canonical
//     shared/power-law-data.js (PL_DATA, TODAY_PRICE, fetchTodayPrice).
//
//     The indicator is conservative on thresholds: Favorable ≤ 1.0× trend,
//     Neutral 1.0×–1.5×, Elevated > 1.5×. The bar runs from the floor (0.42×)
//     at the left edge through trend (1×) at the centre to the 3× upper band
//     at the right, log-spaced within each half, so its three labels sit where
//     the marker means them and its colour zones change at the thresholds.
//     Until 2026-10-14 it ran linearly from 0× to 3× under evenly spaced
//     labels, which put the marker for 1.5× under "1× Trend" and labelled the
//     left edge "0× Floor" (DEFAULTS_POLICY bug 10, "check above trend").
//
//     First-paint uses the seeded TODAY_PRICE (current as of the monthly
//     data refresh); fetchTodayPrice replaces it with the live spot when a
//     live source answers. The render path uses display-only DOM updates
//     to avoid layout thrash on the live-price replacement.

(function(){
  function categorize(multiple){
    if (multiple <= 1.0) return { label: 'Favorable', cls: 'favorable',
      copy: 'Bitcoin sits at or below long-term trend. Structurally favorable entry conditions.' };
    if (multiple <= 1.5) return { label: 'Neutral', cls: 'neutral',
      copy: 'Bitcoin trades modestly above trend. Entry conditions are neutral — no urgency, no obstruction.' };
    return { label: 'Elevated', cls: 'elevated',
      copy: 'Bitcoin trades meaningfully above trend. Forward CAGR compresses from elevated entry; consider averaging in or waiting.' };
  }

  function render(source){
    var card = document.getElementById('eti-card');
    if (!card) return;
    // Honest liveness tag: the entry multiple is derived from TODAY_PRICE, which
    // is the latest PL_DATA sample until a live fetch resolves — tagged with
    // that sample's date, never "live".
    var tagEl = document.getElementById('etiLiveTag');
    if (tagEl) tagEl.textContent = (typeof todayPriceIsLive === 'function' && todayPriceIsLive(source)) ? '· Live' : '· As of ' + lastSampleDateShort();

    // Defensive: shared globals must be present (page_scripts ordering
    // ensures power-law-data.js is concatenated before this file).
    if (typeof plPrice !== 'function' || typeof PL_DATA === 'undefined' ||
        typeof GENESIS_TS !== 'number') {
      return;
    }

    var todayDays = (Date.now() / 1000 - GENESIS_TS) / 86400;
    var trendPrice = plPrice(todayDays);
    var livePrice = (typeof TODAY_PRICE === 'number' && TODAY_PRICE > 0)
      ? TODAY_PRICE : PL_DATA[PL_DATA.length - 1][1];
    var multiple = livePrice / trendPrice;
    var cat = categorize(multiple);

    // Bar scale (see the header): floor → trend is the left half, trend → 3×
    // the right, each log-spaced. Clamp the marker to [2, 98] so it never sits
    // flush against the edges of the gradient bar.
    var FL = (typeof PL_FLOOR === 'number') ? PL_FLOOR : 0.42, CE = (typeof PL_CEIL === 'number') ? PL_CEIL : 3.0;
    var scaled = multiple <= 1
      ? Math.log(Math.max(multiple, FL) / FL) / Math.log(1 / FL) * 50
      : 50 + Math.log(Math.min(multiple, CE)) / Math.log(CE) * 50;
    var pct = Math.min(98, Math.max(2, scaled));

    // Multiple value
    var mEl = card.querySelector('.eti-multiple-value');
    if (mEl) mEl.textContent = multiple.toFixed(2);

    // Label (replace classes — keep just the base class + categorical mod)
    var lEl = card.querySelector('.eti-label');
    if (lEl) {
      lEl.className = 'eti-label ' + cat.cls;
      lEl.textContent = cat.label;
    }

    // Marker position
    var markerEl = card.querySelector('.eti-marker');
    if (markerEl) markerEl.style.left = pct + '%';

    // Copy
    var copyEl = card.querySelector('.eti-copy');
    if (copyEl) copyEl.textContent = cat.copy;
  }

  function init(){
    render(); // first-paint with seeded TODAY_PRICE so nothing is empty

    if (typeof fetchTodayPrice === 'function') {
      fetchTodayPrice(function(price, source){
        // TODAY_PRICE is updated in place by the shared fetch helper.
        render(source);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

// ─── Power Law figures quoted in the prose ───────────────────────────
// Copy-rendering only (no engine change): fills the growth figures the
// Bitcoin Case tab and the $500K table quote, so the copy is computed
// from shared/power-law-data.js instead of hardcoded. All figures use the
// "stay at today's multiple" case: the multiple-of-trend is held, so the
// growth factor is plPrice(t1) / plPrice(t0) and doesn't depend on spot.
// Same formula and 365.25-day year as the calculator's 'stay' chip
// (scenarioGrowthFactor, now in shared/real-estate-model.js), so the prose
// and the calculator agree.
//   data-pl-cagr="a,b"      annualised growth from year a to year b, "29%"
//   data-pl-stay-fv="amt"   amt grown over data-years (default 10), "$813K";
//                           data-show="gain" prints the gain instead
(function(){
  function render(){
    if (typeof plPrice !== 'function' || typeof GENESIS_TS !== 'number') return;
    var d = (Date.now() / 1000 - GENESIS_TS) / 86400;
    // 365.25-day years, as in the shared engine (M10, PR 4a).
    function factor(a, b){ return plPrice(d + b * 365.25) / plPrice(d + a * 365.25); }
    document.querySelectorAll('[data-pl-cagr]').forEach(function(el){
      var p = el.getAttribute('data-pl-cagr').split(',');
      var a = Number(p[0]), b = Number(p[1]);
      el.textContent = ((Math.pow(factor(a, b), 1 / (b - a)) - 1) * 100).toFixed(0) + '%';
    });
    document.querySelectorAll('[data-pl-stay-fv]').forEach(function(el){
      var amt = Number(el.getAttribute('data-pl-stay-fv'));
      var yrs = Number(el.getAttribute('data-years')) || 10;
      var v = amt * factor(0, yrs);
      if (el.getAttribute('data-show') === 'gain') v -= amt;
      el.textContent = '$' + Math.round(v / 1000).toLocaleString('en-US') + 'K';
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();

// ─── Rates quoted in the copy (PR 4d; rulings §7, item 12) ───────────
// One dated object, RealEstateModel.YIELD_RATES, drives the calculator,
// the rate labels, the $500K example's rate-dependent cells and the
// stablecoin-lending disclosure, so the monthly refresh is one edit.
//   data-yr="strc|sata|lending"   the rate, "12%"
//   data-yr="asof"                the as-of month, "September 2026"
//   data-yr-ex="…"                a $500K-example figure (see EX below)
(function(){
  function render(){
    var RE = window.RealEstateModel;
    if (!RE || !RE.YIELD_RATES) return;
    var R = RE.YIELD_RATES;
    function pct(v){ return parseFloat(Number(v).toFixed(2)) + '%'; }
    function usd(v){ return '$' + Math.round(v).toLocaleString('en-US'); }
    function near(v, step){ return Math.round(v / step) * step; }
    document.querySelectorAll('[data-yr]').forEach(function(el){
      var k = el.getAttribute('data-yr');
      el.textContent = k === 'asof' ? R.asOf : pct(R[k]);
    });
    // The $500K example: one unencumbered $500K rental sold, about $417K
    // after federal tax (the Path 1 worked example), split 45/30/10/15.
    var base = 417000;
    var a = { strc: base * 0.45, sata: base * 0.30, lend: base * 0.10 };
    var y = { strc: a.strc * R.strc / 100, sata: a.sata * R.sata / 100, lend: a.lend * R.lending / 100 };
    var total = y.strc + y.sata + y.lend;
    var EX = {
      'strc-y1': usd(y.strc), 'sata-y1': usd(y.sata), 'lend-y1': usd(y.lend),
      'total-y1': '~' + usd(near(total, 100)), 'roc-y1': '~' + usd(near(y.strc + y.sata, 100)),
      'blended': (total / base * 100).toFixed(1) + '%',
      'ten-year': '~$' + Math.round(total * 10 / 1000).toLocaleString('en-US') + 'K',
      'ratio': (total / 22000).toFixed(1)
    };
    document.querySelectorAll('[data-yr-ex]').forEach(function(el){
      var v = EX[el.getAttribute('data-yr-ex')];
      if (v !== undefined) el.textContent = v;
    });
    // The disclosure under the calculator: the verifiable rates this month.
    var box = document.getElementById('calc-rates-rows');
    if (box) {
      box.innerHTML = R.verifiable.map(function(v){
        return '<tr><td>' + v.name + '<span class="calc-rates-sub">' + v.kind + ' \u00b7 ' + v.source + '</span></td>' +
               '<td class="numeric">' + Number(v.rate).toFixed(2) + '%</td><td>' + v.us + '</td></tr>';
      }).join('');
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();

// ─── Calculator ──────────────────────────────────────────────────────
// Keeping the rental against four paths out of it (1 sell into bitcoin,
// 2 HELOC into bitcoin, 3 sell some into the yield portfolio, 4 sell into
// the yield portfolio). Continuous: every control re-renders, no Compute
// button. The arithmetic is shared/real-estate-model.js (computeAll and
// friends); this IIFE holds the state, binds the controls and renders.
// Page reference: SITE_GUIDE §14.1; the pair's rulings and build notes:
// REAL_ESTATE_PAIR_RULINGS.md.
//
// Model simplifications, stated on the page:
// - Net rental yield is a direct input rather than computed from gross via
//   the Reality tab's waterfall. The ~4.4% default nets to the editorial's
//   $20-24K on a $500K property.
// - Bitcoin follows one of the pair's four Power Law scenarios (M3): the
//   multiple of trend moves in a straight line to the scenario's target at
//   the horizon. Every scenario assumes the Power Law trend continues.
// - ROC distributions lower each instrument's basis; once it is used up (~8
//   years at 12-13% yields) they are taxed as long-term gains in the year
//   paid (PR 5a). The gain left in the lower basis is due at a sale (the If
//   sold basis, PR 5b).
// - State tax is a single rate per state, no AMT/local nuances.
// - HELOC modeled as interest-only with balloon repayment at end of term.

(function bvrpCalculator(){
  'use strict';

  // ─── State ───
  var state = {
    path: 4,
    propertyValue: 500000,
    netRentalYield: 4.4,       // % net (post-waterfall)
    holdingYears: 10,
    stateCode: 'OTHER',          // typical ~5% — user selects their actual state for accuracy
    federalBracketPct: 24,     // 12, 22, 24, 32, 35, 37
    // PR 5b (rulings M9, R7): 'us' | 'none' (no capital-gains tax).
    taxRegime: 'us',
    adjustedBasisPct: 60,      // % of current value
    yearsAlreadyHeld: 10,
    // Bitcoin scenario, one set on both pages (rulings M3, PR 4c; the two
    // scenarios since 2026-10-11, DEFAULTS_POLICY): 'stay' | 'trend' are the
    // scenarios, 'floor' | 'upper' the stress tests. Until the reader picks
    // (or a link carries a pick), the default is the lower of the two for
    // today's price: stay below trend, trend at or above it
    // (applyScenarioDefault, R2).
    btcScenario: 'stay',
    helocLtv: 80,
    helocRatePct: 9.5,
    // The existing mortgage, per property (PR 4d, rulings M8): every path
    // now carries or repays it. Defaults: RealEstateModel.RENTAL_DEFAULTS.
    existingMortgage: window.RealEstateModel.RENTAL_DEFAULTS.existingMortgage,
    mortgageRatePct: window.RealEstateModel.RENTAL_DEFAULTS.mortgageRatePct,
    mortgageYearsLeft: window.RealEstateModel.RENTAL_DEFAULTS.mortgageYearsLeft,
    numProperties: 3,
    propertiesRetained: 2,     // derived sold = numProperties - propertiesRetained
    // The third slice was Ledn at 5%; it is now generic stablecoin lending
    // at the dated rate (PR 4d; rulings §7, item 12).
    portfolio: { strc: 45, sata: 30, lend: 10, spot: 15 },
    includeSweatEquity: false,
    // Nominal home appreciation, %/yr. The pair's shared input,
    // lcs.homeApprNominal (PR 4a, rulings M1); was a hardcoded 3.0.
    // bindBaseline() sets it from ModelingAssumptions before first render.
    appreciationPct: 4.68,
    // PR 4b (rulings M6): selling costs, one default on both pages (was a
    // hardcoded 8%), and the cost of each bitcoin purchase (was free).
    sellCostPct: window.RealEstateModel.PAIR_DEFAULTS.sellPct,
    btcTxPct: window.RealEstateModel.PAIR_DEFAULTS.btcTxPct,
    // PR 4f (design §7; rulings M1, P5): the display frame. Everything is
    // computed in nominal dollars; 'real' divides each year's value by that
    // year's inflation factor (RealEstateModel.toReal, the deflator Bitcoin
    // vs. Real Estate uses), at the sitewide rate (lcs.inflation). The
    // markup's active button must match. Not stored: like BvRE's toggle, a
    // fresh load shows the default.
    displayMode: 'real'
  };

  // ─── Engine: shared/real-estate-model.js ───
  // The rental, tax, bitcoin-path and yield-portfolio math moved to the
  // shared module in PR 3 (byte-identical). Local aliases keep every
  // call site below unchanged.
  var RE = window.RealEstateModel;
  var STATE_CAPGAIN = RE.STATE_CAPGAIN;
  var currentBTCMultiple = RE.currentBTCMultiple;
  var effectiveCAGR = RE.effectiveCAGR;
  var computeAll = RE.computeAll;
  var calcWealthTrajectory = RE.calcWealthTrajectory;

  // ─── Formatters ───
  function fmtMoney(n){
    if (n === undefined || isNaN(n)) return '—';
    var abs = Math.abs(n);
    if (abs >= 1000000) return (n < 0 ? '-' : '') + '$' + (abs/1000000).toFixed(2) + 'M';
    if (abs >= 1000)    return (n < 0 ? '-' : '') + '$' + (abs/1000).toFixed(1) + 'K';
    return (n < 0 ? '-' : '') + '$' + Math.round(abs).toLocaleString();
  }
  function fmtPct(n){ return (n*100).toFixed(1) + '%'; }
  // The dated rates (PR 4d): the Path 4 rows quote them.
  var YR = window.RealEstateModel.YIELD_RATES;
  // Path 1's rows between tax and deployment: the mortgage repayment when
  // there is one (M8); with none, the rows are as before PR 4d.
  function repaidRows(netCash, repaid){
    return repaid > 0
      ? '<div><span>Net cash after tax</span><strong>' + fmtMoneyFull(netCash) + '</strong></div>' +
        '<div><span>Existing mortgage repaid</span><strong>-' + fmtMoneyFull(repaid) + '</strong></div>'
      : '';
  }
  // When the sale doesn't cover the mortgage (M8), say so where it happens.
  function shortfallNote(shortfall){
    return shortfall > 0
      ? '<div class="calc-detail-warn">The sale doesn\u2019t cover the mortgage: ' + fmtMoneyFull(shortfall) + ' has to come from other money, so it counts against this path.</div>'
      : '';
  }
  function fmtMoneyFull(n){
    if (n === undefined || isNaN(n)) return '—';
    return (n < 0 ? '-' : '') + '$' + Math.round(Math.abs(n)).toLocaleString();
  }

  // ─── The display frame (PR 4f) ───
  // Nominal is the engine's own output, untouched. Real divides a value at
  // year t by (1 + inflation)^t through the shared deflator, so a value, the
  // difference between the paths and the chart all move by one factor per
  // year and the Real view can never change which path is ahead. Cash flows
  // (year 1, cumulative sums) and the sale mechanics stay nominal, as paid,
  // in both views, as on Bitcoin vs. Real Estate.
  function isReal(){ return state.displayMode === 'real'; }
  function inflPct(){
    var MA = window.ModelingAssumptions;
    return MA ? MA.get('inflation').value : 6.5;
  }
  function inFrame(v, t){ return isReal() ? RE.toReal(v, inflPct(), t) : v; }
  // "deflated at 6.5% a year (M2 growth)", named as on the Real label (P5).
  function deflatorPhrase(){
    return window.RealEstateBaseline ? window.RealEstateBaseline.deflatorPhrase() : 'deflated at ' + inflPct() + '% a year';
  }

  // ─── Renderers ───

  // ─── Chart.js rendering ───
  // Five datasets, dataset indices stable (legendVisibility maps to these):
  //   0 = Keep rental (amber dashed)
  //   1 = Bitcoin: Stay at today's multiple
  //   2 = Bitcoin: Trend
  //   3 = Bitcoin: Upper
  //   4 = Bitcoin: Floor (PR 4c; drawn faintly unless it is the selection)
  // The selected scenario (state.btcScenario) determines which line is the
  // "primary" (bold) and which scenario drives the headline / table /
  // path-detail numbers. The user can toggle individual lines via the
  // custom legend.
  var chartInstance = null;
  // Legend visibility defaults: keep-rental, the default-primary scenario
  // (Stay) and Floor, which M3 draws faintly on every chart. Picking a
  // different scenario auto-hides the old primary (never Floor) and shows the
  // new one; manual toggles on the others persist across picks.
  var legendVisibility = { 0: true, 1: true, 2: false, 3: false, 4: true, 5: true };
  // Scenario code → dataset index in the chart (and in legendVisibility).
  var SCENARIO_IDX = { stay: 1, trend: 2, upper: 3, floor: 4 };
  var scenarioPicked = false;   // R2/R7: true once the reader picks, or a link carries a pick
  // The chart's auto-swap, then a render: hide the previously-primary
  // scenario, show the newly-selected. Other scenarios keep their manual
  // toggle state; Floor is never auto-hidden (M3 draws it faintly).
  function selectScenario(newScenario){
    var oldScenario = state.btcScenario;
    if (newScenario !== oldScenario) {
      if (SCENARIO_IDX[oldScenario] !== undefined && oldScenario !== 'floor') legendVisibility[SCENARIO_IDX[oldScenario]] = false;
      legendVisibility[SCENARIO_IDX[newScenario]] = true;
      state.btcScenario = newScenario;
    }
    rerender();
  }
  // R2: the default follows today's price until the reader picks.
  function applyScenarioDefault(){
    if (scenarioPicked) return;
    var d = window.PriceCases.defaultFor(currentBTCMultiple());
    if (d === state.btcScenario) return;
    if (SCENARIO_IDX[state.btcScenario] !== undefined && state.btcScenario !== 'floor') legendVisibility[SCENARIO_IDX[state.btcScenario]] = false;
    legendVisibility[SCENARIO_IDX[d]] = true;
    state.btcScenario = d;
  }
  var chartZoom = 'full';  // 'full' | 'first3' — toggleable via UI above the chart
  // PR 6b (rulings M7, P4): what the lines value. 'ifsold' (the default):
  // both sides sold that year, after tax, as the headline and the table
  // compare them. 'held': before selling costs and tax (the chart before
  // 6b). Dataset 5 is the difference, the selected scenario's path minus
  // keeping the rental, on the same axis.
  var chartBasis = 'ifsold';

  // Colors for the five datasets, distinguishable on dark. Upper uses a
  // distinct hue and is dashed (a stress test, never sustained in the
  // record); Floor is a muted grey, dotted, and faint unless selected.
  // Distinct hues (JM, 2026-09-29: the amber rental and the brown Stay line
  // read as one colour). Checked with the dataviz validator on the dark
  // surface: every set of lines drawn together by default (keep rental, the
  // selected scenario, the Floor) clears the colour-blind and normal-vision
  // floors. The rental is the one blue line, the bitcoin scenarios are warm or
  // green, and the Floor is a light neutral reference; dash patterns (rental
  // and Upper dashed, Floor dotted) and the legend carry identity too.
  var CHART_COLORS = {
    rental:    '#3987e5',  // blue, dashed
    stay:      '#e8801c',  // bitcoin orange (the default below trend)
    trend:     '#199e70',  // green
    upper:     '#d55181',  // magenta, dashed
    floor:     '#d4cdc0',  // light neutral, dotted
    floorFaint: 'rgba(212,205,192,0.5)',
    diff:      '#f4efe6'   // near-white, solid and heavy: the difference (PR 6b)
  };

  function renderChart(s){
    var canvas = document.getElementById('calc-chart');
    if (!canvas || typeof Chart === 'undefined') return;

    // Held: the mark-to-market trajectory; If sold: each year's after-tax
    // value if both sides were sold then (RealEstateModel.calcIfSoldTrajectory).
    function traj(sc){
      if (chartBasis === 'held') return calcWealthTrajectory(s, sc);
      return RE.calcIfSoldTrajectory(s, sc).map(function(r){ return { year: r.year, wealthKeep: r.keep, wealthPath: r.path }; });
    }
    var trajStay  = traj('stay');
    var trajTrend = traj('trend');
    var trajUpper = traj('upper');
    var trajFloor = traj('floor');
    var trajSel = { stay: trajStay, trend: trajTrend, upper: trajUpper, floor: trajFloor }[s.btcScenario] || trajStay;

    // Zoom: if 'first3', slice to the first 4 years (Y0..Y3) so the
    // short-term tax-leakage dip is visible. Auto-scaling y-axis will
    // tighten the value range around the smaller numbers, making the
    // early dynamics legible.
    var endIdx = chartZoom === 'first3' ? Math.min(3, s.holdingYears) : s.holdingYears;
    function slice(arr){ return arr.slice(0, endIdx + 1); }

    // Each year's point in the display frame (PR 4f): nominal as computed,
    // or divided by that year's inflation factor in the Real view.
    var labels = slice(trajTrend).map(function(r){ return 'Y' + r.year; });
    var keepData  = slice(trajTrend).map(function(r){ return inFrame(r.wealthKeep, r.year); });
    var pathStay  = slice(trajStay).map(function(r){ return inFrame(r.wealthPath, r.year); });
    var pathTrend = slice(trajTrend).map(function(r){ return inFrame(r.wealthPath, r.year); });
    var pathUpper = slice(trajUpper).map(function(r){ return inFrame(r.wealthPath, r.year); });
    var pathFloor = slice(trajFloor).map(function(r){ return inFrame(r.wealthPath, r.year); });
    var diffData  = slice(trajSel).map(function(r){ return inFrame(r.wealthPath, r.year) - inFrame(r.wealthKeep, r.year); });

    function primary(scenario){ return scenario === s.btcScenario; }

    var datasets = [
      {
        label: 'Keep rental',
        data: keepData,
        borderColor: CHART_COLORS.rental,
        backgroundColor: CHART_COLORS.rental,
        borderWidth: 2,
        borderDash: [4, 3],
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: false,
        tension: 0.1,
        order: 2,
        hidden: !legendVisibility[0]
      },
      {
        label: 'Bitcoin · ' + scenarioLabel('stay'),
        data: pathStay,
        borderColor: CHART_COLORS.stay,
        backgroundColor: CHART_COLORS.stay,
        borderWidth: primary('stay') ? 2.75 : 1.5,
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: false,
        tension: 0.18,
        order: primary('stay') ? 1 : 4,
        hidden: !legendVisibility[1]
      },
      {
        label: 'Bitcoin · ' + scenarioLabel('trend'),
        data: pathTrend,
        borderColor: CHART_COLORS.trend,
        backgroundColor: CHART_COLORS.trend,
        borderWidth: primary('trend') ? 2.75 : 1.5,
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: false,
        tension: 0.18,
        order: primary('trend') ? 1 : 4,
        hidden: !legendVisibility[2]
      },
      {
        label: 'Bitcoin · ' + scenarioLabel('upper'),
        data: pathUpper,
        borderColor: CHART_COLORS.upper,
        backgroundColor: CHART_COLORS.upper,
        borderWidth: primary('upper') ? 2.75 : 1.5,
        borderDash: [5, 4],  // dashed — historical spikes, never sustained
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: false,
        tension: 0.18,
        order: primary('upper') ? 1 : 4,
        hidden: !legendVisibility[3]
      },
      {
        // Floor (M3): drawn faintly on every chart; bold when selected.
        label: 'Bitcoin · ' + scenarioLabel('floor'),
        data: pathFloor,
        borderColor: primary('floor') ? CHART_COLORS.floor : CHART_COLORS.floorFaint,
        backgroundColor: primary('floor') ? CHART_COLORS.floor : CHART_COLORS.floorFaint,
        borderWidth: primary('floor') ? 2.75 : 1.25,
        borderDash: [2, 3],
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: false,
        tension: 0.18,
        order: primary('floor') ? 1 : 5,
        hidden: !legendVisibility[4]
      },
      {
        // The difference (P4): the selected path minus keeping the rental.
        // Light, solid and heaviest, so it reads as the answer.
        label: 'Difference: ' + scenarioLabel(s.btcScenario) + ' path minus keep rental',
        data: diffData,
        borderColor: CHART_COLORS.diff,
        backgroundColor: CHART_COLORS.diff,
        borderWidth: 3,
        pointRadius: 0,
        pointHoverRadius: 5,
        fill: false,
        tension: 0.18,
        order: 0,
        hidden: !legendVisibility[5]
      }
    ];

    if (chartInstance) {
      chartInstance.data.labels = labels;
      chartInstance.data.datasets = datasets;
      // 'resize' invalidates the layout cache (per STYLE_GUIDE §6.14);
      // safer than 'none' when the chart may have initialized in a
      // display:none container.
      chartInstance.update('resize');
      return;
    }

    chartInstance = new Chart(canvas, {
      type: 'line',
      data: { labels: labels, datasets: datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },  // custom legend rendered below the chart
          tooltip: {
            backgroundColor: 'rgba(15,14,13,0.95)',
            borderColor: 'rgba(224,148,34,0.3)',
            borderWidth: 1,
            titleColor: '#ece4d6',
            bodyColor: '#ccc6b8',
            padding: 10,
            cornerRadius: 4,
            callbacks: {
              label: function(ctx){
                return ctx.dataset.label + ': ' + fmtMoney(ctx.parsed.y);
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: 'rgba(204,198,184,0.6)', font: { size: 11 } }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: {
              color: 'rgba(204,198,184,0.6)',
              font: { size: 11 },
              callback: function(v){ return fmtMoney(v); }
            }
          }
        }
      }
    });
  }

  // Per-scenario tooltip content for the legend's help-tips (the chips that
  // shared it went on 2026-10-11). Stay and Trend read the two-scenario
  // block's notes; Floor and Upper keep M3's wording (PR 4c), with Upper's
  // record computed from the price data (RealEstateModel.upperRecordText),
  // so it can't go stale.
  function scenarioTipHTML(scenario){
    // Stay and Trend: the block's own notes (DEFAULTS_POLICY R4), so the
    // legend can't word them differently.
    if (scenario === 'stay' || scenario === 'trend') {
      var H = state.holdingYears;
      return window.PriceCases.notes(currentBTCMultiple(), { months: H * 12, phrase: 'all ' + H + ' years', words: H + ' years' })[scenario];
    }
    if (scenario === 'floor') {
      // Below the floor the line falls to half today's multiple (PriceCases.floorLine, 2026-12-17).
      var FLn = window.PriceCases.floorLine(currentBTCMultiple());
      if (FLn.below) return 'Bitcoin\u2019s multiple moves in a straight line from today\u2019s to half today\u2019s, ' + FLn.target.toFixed(2) + '\u00d7 the Power Law trend, by the end of the holding period: a stress test. Bitcoin is already below the channel\u2019s floor (0.42\u00d7), so a path to the floor would be a rise. No sample in this site\u2019s record is as low as half today\u2019s multiple; the deepest, 42.6% below the floor, was in 2010, in the genesis era (<a href="/the-bitcoin-floor">see The Floor</a>). Drawn faintly on the chart whichever scenario you pick.';
      return 'Bitcoin\u2019s multiple moves in a straight line from today\u2019s to 0.42\u00d7 the Power Law trend, the channel\u2019s lower bound, by the end of the holding period. From 2011 to October 2026 price approached the floor three times and went below it by 5.1% at most (2015), and each time it moved back above; since November 2026 it has been well below it, an episode still open; the deepest breach on record, 42.6% below, was in 2010, in the genesis era (<a href="/the-bitcoin-floor">see The Floor</a>). Drawn faintly on the chart whichever scenario you pick.';
    }
    if (scenario === 'upper') {
      var rec = window.RealEstateModel.upperRecordText();
      return 'Bitcoin\u2019s multiple moves in a straight line from today\u2019s to 2.5\u00d7 the Power Law trend by the end of the holding period: a stress test, not a forecast.' +
             (rec ? ' For scale, ' + rec + '.' : '') +
             ' Worth modeling as a possible window for disciplined rebalancing or partial divestment: see <a href="/disciplined-rebalancing">Disciplined Rebalancing</a>.';
    }
    return '';
  }

  // Custom legend: clickable items toggle dataset visibility. Pattern
  // adapted from the-bitcoin-retirement.js wireLegendToggles().
  // Help-tip clicks inside legend items are excluded so the ? glyph
  // never toggles the line — it has its own hover/focus behavior.
  function renderChartLegend(){
    var el = document.getElementById('calc-chart-legend');
    if (!el) return;
    var rows = [
      { idx: 0, label: 'Keep rental', color: CHART_COLORS.rental, dashed: true,
        tip: chartBasis === 'held'
          ? 'Net wealth if you keep the rental, collecting after-tax cash flow each year. Held: the property\u2019s market value, less the mortgage, before selling costs and the exit tax.'
          : 'Net wealth if you keep the rental and sell it that year: after-tax cash flow to date, plus the sale after selling costs, the mortgage and the exit tax.' },
      { idx: 4, label: 'Bitcoin \u00b7 ' + scenarioLabel('floor'), color: CHART_COLORS.floor, dashed: true,  // dotted on the chart
        tip: scenarioTipHTML('floor') },
      { idx: 1, label: 'Bitcoin \u00b7 ' + scenarioLabel('stay'), color: CHART_COLORS.stay,
        tip: scenarioTipHTML('stay') },
      { idx: 2, label: 'Bitcoin \u00b7 ' + scenarioLabel('trend'), color: CHART_COLORS.trend,
        tip: scenarioTipHTML('trend') },
      { idx: 3, label: 'Bitcoin \u00b7 ' + scenarioLabel('upper'), color: CHART_COLORS.upper,
        dashed: true,  // visually less confident — matches dashed chart line
        tip: scenarioTipHTML('upper') },
      { idx: 5, label: 'Difference', color: CHART_COLORS.diff,
        tip: 'The selected scenario\u2019s path minus keeping the rental, each year. Above zero, the path is ahead. ' +
             (chartBasis === 'held' ? 'Held: before selling costs and tax.' : 'If sold: both sides sold that year, after selling costs and tax.') }
    ];
    var html = rows.map(function(r){
      var off = legendVisibility[r.idx] ? '' : ' off';
      var swatchStyle = 'background:' + r.color + (r.dashed ?
        ';background-image:repeating-linear-gradient(90deg,' + r.color + ' 0,' + r.color + ' 4px,transparent 4px,transparent 7px);background-color:transparent' : '');
      return '<span class="legend-item' + off + '" data-dataset-idx="' + r.idx +
             '" tabindex="0" role="button" aria-pressed="' + (legendVisibility[r.idx] ? 'true' : 'false') + '">' +
             '<span class="swatch" style="' + swatchStyle + '"></span>' +
             '<span class="legend-label">' + r.label + '</span>' +
             '<span class="help-tip" tabindex="0">?<span class="tip-content">' + r.tip + '</span></span>' +
             '</span>';
    }).join('');
    el.innerHTML = '<div class="legend-hint">click any item to hide / show that line</div>' + html;
    wireLegendToggles();
  }

  function wireLegendToggles(){
    var items = document.querySelectorAll('#calc-chart-legend .legend-item[data-dataset-idx]');
    items.forEach(function(item){
      function toggle(){
        var idx = parseInt(item.getAttribute('data-dataset-idx'), 10);
        if (isNaN(idx)) return;
        var nowVisible = !legendVisibility[idx];
        legendVisibility[idx] = nowVisible;
        item.classList.toggle('off', !nowVisible);
        item.setAttribute('aria-pressed', nowVisible ? 'true' : 'false');
        if (chartInstance) {
          chartInstance.setDatasetVisibility(idx, nowVisible);
          chartInstance.update('none');
        }
      }
      item.addEventListener('click', function(e){
        if (e.target.closest('.help-tip')) return;
        toggle();
      });
      item.addEventListener('keydown', function(e){
        if (e.target.closest('.help-tip')) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggle();
        }
      });
    });
  }

  // The scenario's short name, from the shared words (PriceCases.names):
  // "Stays 47% below trend", "Returns to trend over 3 years", and the stress
  // tests' "Drifts to the floor", "Peaks at 2.5× trend".
  function scenarioLabel(scenario){
    var N = window.PriceCases.names(currentBTCMultiple());
    return N[scenario] || N.stay;
  }

  // Path-specific plain-English description rendered below the path
  // toggle. Helps users who land on the calculator directly (deep link
  // from email, share, etc.) without first reading The Four Paths tab.
  // HELOC path includes a contextual link to the editorial section
  // since "HELOC" is jargon that needs unpacking for a non-finance
  // audience.
  function renderPathDescription(){
    var el = document.getElementById('calc-path-description');
    if (!el) return;
    var descByPath = {
      1: '<strong>Outright Sell.</strong> Sell the rental outright, pay the tax bill up front, redeploy net proceeds into spot bitcoin. The cleanest exit &mdash; cash flow stops, capital concentrates in a single asset, full bitcoin upside on what survives the tax leakage.',
      2: '<strong>HELOC + Bitcoin.</strong> Tap your home&rsquo;s equity via a Home Equity Line of Credit and buy bitcoin without selling the rental. No immediate tax event; ongoing interest carry to service from personal income. Layered leverage &mdash; structurally a leveraged bitcoin position with the rental as collateral. <a href="#paths">More on HELOC mechanics &rarr;</a>',
      3: '<strong>Partial Sale.</strong> If you have multiple rental properties, sell some but not all of them. The sold properties&rsquo; proceeds redeploy into the bitcoin yield portfolio; the retained ones keep producing rental cash flow. The middle path &mdash; partial conviction, partial diversification.',
      4: '<strong>Sell + Yield Portfolio.</strong> Sell the rental, take the tax hit, redeploy net proceeds into a portfolio of bitcoin-treasury yield instruments (STRC, SATA) plus a spot bitcoin slice. Preserves monthly income at a higher yield than the rental produced; swaps tenant-and-property risk for issuer-credit risk.'
    };
    el.innerHTML = descByPath[state.path] || '';
  }

  function renderHeadline(results, s){
    var el = document.getElementById('calc-headline');
    if (!el) return;
    // The totals at the horizon in the display frame (PR 4f); nominal as before.
    // If both are sold at year N, after tax, leads (PR 5b, rulings M7);
    // the before-tax difference is beside it.
    var real = isReal(), H = s.holdingYears;
    var delta = inFrame(results.path.ifSold.afterTax, H) - inFrame(results.keep.ifSold.afterTax, H);
    var deltaPre = inFrame(results.path.ifSold.preTax, H) - inFrame(results.keep.ifSold.preTax, H);
    function signed(v){ return (v < 0 ? '\u2212' : '+') + fmtMoney(Math.abs(v)); }
    var soldAt = ' if both are sold at year ' + H + ', after tax';
    var inToday = real ? ' in today\u2019s dollars' : '';
    var rentalAnn = results.keep.annual.afterTax;
    var bitcoinAnn = results.path.year1CashFlow;
    var ratio = rentalAnn > 0 ? (bitcoinAnn / rentalAnn) : 0;

    var pathName = ['', 'Outright Sell + Spot Bitcoin',
                    'HELOC + Bitcoin', 'Partial Portfolio Sale + Yield', 'Sell + Yield Portfolio'][s.path];

    // Path-specific tradeoff reminder. The user has just made a decision;
    // this line surfaces what that decision *gives up* in exchange for
    // what the headline number promises. Honest framing — these are
    // tradeoffs, not free lunches.
    var explainerByPath = {
      1: 'You\u2019re foregoing operational cash flow and the property\u2019s tax-deferred appreciation in exchange for a higher terminal asset value &mdash; if bitcoin grows as the scenario suggests.',
      2: 'You\u2019re retaining the rental and layering on a leveraged bitcoin position. The HELOC carry must be serviced from personal income through any bitcoin drawdown &mdash; a real and asymmetric risk in the early years.',
      3: 'You\u2019re partially exiting &mdash; keeping some rental cash flow while gaining bitcoin exposure on the sold portion. Mental load and operational risk on the retained properties remain.',
      4: 'You\u2019re foregoing operational landlord cash flow in exchange for higher yield-instrument cash flow plus bitcoin appreciation. The trade preserves monthly income but swaps tenant-and-property risk for issuer-credit risk.'
    };

    var verdict, color;
    if (delta > 0) {
      verdict = '<strong>' + pathName + ' leaves ' + fmtMoney(delta) +
                ' more</strong>' + inToday + ' than keeping the rental,' + soldAt + ' (' + signed(deltaPre) + ' before tax)';
      if (ratio >= 1.3 && bitcoinAnn > 0) {
        verdict += ', with about <strong>' + ratio.toFixed(1) + '&times;</strong> the Year 1 cash flow';
      }
      verdict += '.';
      color = 'positive';
    } else {
      verdict = '<strong>Keeping the rental leaves ' + fmtMoney(-delta) +
                ' more</strong>' + inToday + ' than ' + pathName + ',' + soldAt + ' (' + signed(-deltaPre) + ' before tax). Try adjusting the bitcoin scenario, holding period, or path.';
      color = 'neutral';
    }
    var explainer = '<span class="calc-headline-explainer">' + explainerByPath[s.path] + '</span>';
    var hedge = '<span class="calc-headline-hedge">Under the <strong>' + scenarioLabel(s.btcScenario) +
                '</strong> bitcoin scenario and your specific inputs' +
                (real ? '; values in today\u2019s dollars, ' + deflatorPhrase() : '') + '.</span>';
    el.innerHTML = '<div class="calc-headline-verdict ' + color + '">' + verdict + '</div>' + explainer + hedge;
  }

  function renderComparison(results, s){
    var el = document.getElementById('calc-comparison-body');
    if (!el) return;
    var pathName = ['', 'Sell + Spot Bitcoin', 'HELOC + Bitcoin', 'Partial Sale + Yield', 'Sell + Yield Portfolio'][s.path];

    var rentalY1 = results.keep.annual.afterTax;
    var bitcoinY1 = results.path.year1CashFlow;
    // The totals follow the display frame (PR 4f); the cash flows and the
    // mortgage stay nominal, as paid, and say so in the Real view.
    var real = isReal();
    var H = s.holdingYears;
    var rentalTotal = inFrame(results.keep.totalWealth, H);
    var bitcoinTotal = inFrame(results.path.totalWealth, H);
    // If sold at year N (PR 5b, M7): before tax, the tax, after tax; after
    // tax decides the winner, as in the headline.
    var kS = results.keep.ifSold, pS = results.path.ifSold;
    var winnerClass = inFrame(pS.afterTax, H) > inFrame(kS.afterTax, H) ? 'win-bitcoin' : 'win-rental';
    var unit = real ? ' (today\u2019s&nbsp;$)' : '';

    // The existing mortgage (M8, PR 4d): kept rentals carry it, sales repay it.
    var k0 = results.keep;
    var carried = k0.mortgage0 > 0
      ? fmtMoneyFull(k0.mortgage0) + ' carried: ' + fmtMoneyFull(k0.mortgagePayment * 12) + ' a year in payments, ' + fmtMoneyFull(k0.mortgageEnd) + ' left after ' + s.holdingYears + ' years'
      : 'None';
    var pathMortgage;
    if (s.path === 2) {
      var rr = results.path.retainedRental;
      pathMortgage = rr.mortgage0 > 0 ? fmtMoneyFull(rr.mortgage0) + ' carried, plus the HELOC' : 'The HELOC only';
    } else if (s.path === 3) {
      var r3m = results.path;
      pathMortgage = r3m.mortgageRepaid > 0
        ? fmtMoneyFull(r3m.mortgageRepaid) + ' repaid from the sale; ' + fmtMoneyFull(r3m.retainedRental.mortgage0) + ' carried on the ' + r3m.retained + ' kept'
        : 'None';
    } else {
      pathMortgage = results.path.mortgageRepaid > 0 ? fmtMoneyFull(results.path.mortgageRepaid) + ' repaid from the sale' : 'None';
    }
    var anyMortgage = k0.mortgage0 > 0;
    el.innerHTML = '' +
      '<tr><td>Year 1 cash flow (after tax' + (anyMortgage ? ' and mortgage payments' : '') + (real ? '; nominal' : '') + ')</td>' +
        '<td class="numeric">' + fmtMoneyFull(rentalY1) + '</td>' +
        '<td class="numeric">' + fmtMoneyFull(bitcoinY1) + '</td></tr>' +
      '<tr><td>' + s.holdingYears + '-year cumulative cash flow' + (real ? ' (nominal sum)' : '') + '</td>' +
        '<td class="numeric">' + fmtMoneyFull(results.keep.cumulativeCash) + '</td>' +
        '<td class="numeric">' + fmtMoneyFull(s.path === 2 ? results.path.retainedRental.cumulativeCash : (results.path.yieldPortfolio ? results.path.yieldPortfolio.cumulativeCashAfterTax : 0)) + '</td></tr>' +
      (anyMortgage
        ? '<tr><td>Existing mortgage</td>' +
            '<td>' + carried + '</td>' +
            '<td>' + pathMortgage + '</td></tr>'
        : '') +
      '<tr><td>Operational load</td>' +
        '<td>Tenants, maintenance, turnover</td>' +
        '<td>' + (s.path === 2 ? 'Rental retained; plus HELOC servicing' : 'None' + (s.path === 3 ? ' on the sold portion' : '') + '; issuer-credit and market risk instead') + '</td></tr>' +
      '<tr><td>Liquidity</td>' +
        '<td>Months; ~6–9% to sell (orderly)</td>' +
        '<td>Seconds; spread, fees and market risk</td></tr>' +
      '<tr><td>Tax treatment</td>' +
        '<td>Depreciation-shielded</td>' +
        '<td>' + (s.path === 1 ? 'LTCG on appreciation only' : 'Tax-deferred (return of capital, expected)') + '</td></tr>' +
      '<tr><td>' + H + '-year total if held' + unit + '</td>' +
        '<td class="numeric">' + fmtMoneyFull(rentalTotal) + '</td>' +
        '<td class="numeric">' + fmtMoneyFull(bitcoinTotal) + '</td></tr>' +
      '<tr><td>If sold at year ' + H + ', before tax' + unit + '</td>' +
        '<td class="numeric">' + fmtMoneyFull(inFrame(kS.preTax, H)) + '</td>' +
        '<td class="numeric">' + fmtMoneyFull(inFrame(pS.preTax, H)) + '</td></tr>' +
      '<tr><td>Tax on the sale' + unit + '</td>' +
        '<td class="numeric">\u2212' + fmtMoneyFull(inFrame(kS.tax, H)) + '</td>' +
        '<td class="numeric">\u2212' + fmtMoneyFull(inFrame(pS.tax, H)) + '</td></tr>' +
      '<tr class="' + winnerClass + '"><td><strong>If sold, after tax' + unit + '</strong></td>' +
        '<td class="numeric"><strong>' + fmtMoneyFull(inFrame(kS.afterTax, H)) + '</strong></td>' +
        '<td class="numeric"><strong>' + fmtMoneyFull(inFrame(pS.afterTax, H)) + '</strong></td></tr>';

    var headers = document.getElementById('calc-comparison-headers');
    if (headers) {
      headers.innerHTML = '<tr><th>Metric</th><th>Keep Rental</th><th>' + pathName + '</th></tr>';
    }
    // What the table's dollars are (PR 4f).
    var frame = document.getElementById('calc-comparison-frame');
    if (frame) frame.textContent = real
      ? ('The ' + s.holdingYears + '-year totals are in today\u2019s dollars, ' + deflatorPhrase() + '. The cash flows and the mortgage are nominal, as paid.' + taxNote(s))
      : 'All figures are nominal: future dollars, as paid.' + taxNote(s);
  }

  // Return of capital, said plainly (PR 5a): tax-deferred, not tax-free.
  function rocNote(yp, s){
    if (!yp || (yp.allocations.strc + yp.allocations.sata) <= 0) return '';
    var when = yp.rocGainYear > 0
      ? 'At these rates the basis starts running out in year ' + yp.rocGainYear + ', and distributions beyond it are taxed as long-term gains in the year paid.'
      : 'At these rates it is not used up within ' + s.holdingYears + ' year' + (s.holdingYears === 1 ? '' : 's') + '.';
    return '<div class="calc-detail-warn">STRC and SATA pay return of capital: tax-deferred, not tax-free. Each payment lowers your cost basis. ' + when +
      ' The gain left in the lower basis is due when you sell.</div>';
  }

  // How the If sold rows are taxed (PR 5b).
  function taxNote(s){
    return s.taxRegime === 'none'
      ? ' No capital-gains tax: the sales are untaxed; rent and lending interest are still taxed as income.'
      : ' If sold: the rental pays depreciation recapture and tax on its gain; bitcoin pays tax on its gain over what was paid for it; STRC and SATA are sold at par, so the return of capital that lowered their basis is taxed as a gain. Selling costs are in both the before- and after-tax rows.';
  }

  // The sensitivity grid (PR 7; rulings R9, P1): the after-tax difference
  // if both are sold at the end, the path minus keeping the rental, as two
  // assumptions move; the reader's cell outlined.
  function renderGrid(s){
    if (!window.RealEstateGrid) return;
    var LR = window.ModelingAssumptions ? window.ModelingAssumptions._dimensions.homeApprNominal.presetValues['long-run'] : 3.41;
    function pc(v){ return parseFloat(Number(v).toFixed(2)) + '%'; }
    var H = s.holdingYears, hs = [Math.max(1, H - 5), H, Math.min(30, H + 5)], y = s.netRentalYield;
    RealEstateGrid.render(document.getElementById('calc-grid'), {
      axes: [
        { id: 'scen', label: 'Scenario \u00d7 home prices',
          rows: { label: 'Bitcoin', items: [['floor', scenarioLabel('floor')], ['stay', scenarioLabel('stay')], ['trend', scenarioLabel('trend')]].map(function(x){ return { label: x[1], v: x[0] }; }) },
          cols: { label: 'Home prices a year', items: [{ label: 'Long run ' + pc(LR), v: LR }, { label: 'Yours ' + pc(s.appreciationPct), v: s.appreciationPct }, { label: 'Yours + 2 pts ' + pc(s.appreciationPct + 2), v: s.appreciationPct + 2 }] } },
        { id: 'hy', label: 'Holding period \u00d7 net yield',
          rows: { label: 'Holding period', items: hs.map(function(h){ return { label: h + ' years', v: h }; }) },
          cols: { label: 'Net rental yield', items: [y - 1, y, y + 1].map(function(v){ v = Math.max(0, v); return { label: pc(v), v: v }; }) } }
      ],
      ahead: ['path ahead', 'rental ahead'],
      frame: '(if sold, after tax; ' + (isReal() ? 'real, today\u2019s $' : 'nominal, future $') + ')',
      cell: function(pair, rv, cv){
        var x = pair === 'scen' ? { btcScenario: rv, appreciationPct: cv } : { holdingYears: rv, netRentalYield: cv };
        var t = Object.assign({}, s, x), r = computeAll(t);
        return inFrame(r.path.ifSold.afterTax, t.holdingYears) - inFrame(r.keep.ifSold.afterTax, t.holdingYears);
      },
      mine: function(pair){ if (pair === 'hy') return [1, 1]; var k = ['floor', 'stay', 'trend'].indexOf(s.btcScenario); return k < 0 ? null : [k, 1]; },
      note: 'Each cell: your path minus keeping the rental, both sold at the end, after tax. A map of how the answer moves with two assumptions, not a probability distribution. The outlined cell is yours. <em>Peaks at 2.5&times; trend</em> isn&rsquo;t in the grid: it is a stress test, not a case to plan on.'
    });
  }

  // Show the calculation (PR 6a; rulings P2): the kept rental and the
  // path, year by year, in nominal dollars as paid, and both sold at the end.
  function renderLedger(results, s){
    if (!window.Ledger || !RE.rentalLedger) return;
    var L = RE.rentalLedger(s), $ = 'nominal $';
    var pathName = ['', 'Sell + Spot Bitcoin', 'HELOC + Bitcoin', 'Partial Sale + Yield', 'Sell + Yield Portfolio'][s.path];
    var yr = { label: 'Year', fmt: 'text', get: function(r){ return String(r.year); } };
    // The clarity pilot (2026-11-25): each column's sentence is written
    // from RealEstateModel.rentalYears / yieldYears / rentalLedger.
    var many = s.path === 3;
    var HOW = {
      value: (many ? 'All ' + s.numProperties + ' properties: their' : 'The property\u2019s') + ' value today, grown by the home appreciation rate each year.',
      balance: 'The existing mortgage still owed at the end of that year.',
      noi: 'The value today times the net rental yield. The same every year: rent is not grown.',
      depreciation: 'That year\u2019s depreciation deduction. It lowers the tax, not the cash.',
      interest: 'The interest part of that year\u2019s mortgage payments.',
      debtService: 'That year\u2019s mortgage payments: principal and interest.',
      tax: 'Net operating income minus depreciation and mortgage interest, never below zero, times your ordinary income tax rate.',
      cash: 'Net operating income minus debt service and income tax.',
      cumCash: 'Cash after tax, added up to date.',
      equity: 'Property value minus the mortgage balance.',
      held: 'Equity plus cumulative cash. The chart\u2019s Held line for that year.',
      btcPrice: 'Today\u2019s price, moved along your bitcoin scenario to the end of that year.',
      btcValue: (s.path === 1 ? 'The sale\u2019s proceeds after repaying the mortgage' : s.path === 2 ? 'The HELOC draw' : 'The portfolio\u2019s spot-bitcoin share') + ', put into bitcoin less the trading cost, at that year\u2019s price.',
      heloc: 'The amount borrowed: the HELOC limit on the property\u2019s value, less the existing mortgage. Interest-only, so it does not fall.',
      helocInterest: 'The HELOC balance times its rate, times the years so far.',
      par: 'The portfolio\u2019s shares in STRC, SATA and stablecoin lending, at what was paid for them.',
      dist: 'Each of those shares times its yield, for the year.',
      distTax: 'Lending income at your ordinary rate. The preferreds\u2019 distributions count as return of capital until the basis runs out, then as gains.',
      basisLeft: 'What is left of the amount paid for the preferreds after the distributions counted as return of capital.'
    };
    var PATH_HOW = { cash: 'Distributions minus the tax on them.', cumCash: 'Cash after tax, added up to date.',
                     held: 'Everything the path holds that year before any sale, with the cash collected to date. The chart\u2019s Held line.' };
    function col(label, key, fmt, unit){ return { label: label, unit: unit === undefined ? $ : unit, fmt: fmt, get: function(r){ return r[key]; }, how: HOW[key] }; }
    var rental = { id: 'rental', label: s.path === 3 ? 'Keep all ' + s.numProperties + ' rentals' : 'Keep the rental', rows: L.rental, columns: [yr,
      col('Property value', 'value'), col('Mortgage balance', 'balance'), col('Net operating income', 'noi'), col('Depreciation', 'depreciation'),
      col('Mortgage interest', 'interest'), col('Debt service', 'debtService'), col('Income tax', 'tax'), col('Cash after tax', 'cash'),
      col('Cumulative cash', 'cumCash'), col('Equity', 'equity'), col('Total held', 'held')] };
    var pc = [yr, col('Bitcoin price', 'btcPrice'), col('Bitcoin value', 'btcValue')];
    if (s.path === 2) pc = pc.concat([col('HELOC balance', 'heloc'), col('HELOC interest paid, to date', 'helocInterest')]);
    if (s.path === 3 || s.path === 4) pc = pc.concat([col('Preferreds and lending, at par', 'par'), col('Distributions', 'dist'), col('Tax on them', 'distTax'),
      col('Cash after tax', 'cash'), col('Cumulative cash', 'cumCash'), col('ROC basis left', 'basisLeft')]);
    pc.push(col(s.path === 2 || s.path === 3 ? 'Total held (with the kept rental' + (s.path === 3 ? 's' : '') + ')' : 'Total held', 'held'));
    pc.forEach(function(c, n){ var k = ['cash', 'cumCash', 'held'].filter(function(x){ return c.how === HOW[x]; })[0]; if (k) c.how = PATH_HOW[k]; });
    var k = results.keep, p = results.path;
    var final = { cols: ['Keep rental', pathName], rows: [
      { label: 'Total held', values: [k.totalWealth, p.totalWealth] },
      { label: 'Selling costs', values: [k.ifSold.preTax - k.totalWealth, p.ifSold.preTax - p.totalWealth] },
      { label: 'Before tax', values: [k.ifSold.preTax, p.ifSold.preTax] },
      { label: 'Tax on the sale', values: [-k.ifSold.tax, -p.ifSold.tax] },
      { label: 'After tax', values: [k.ifSold.afterTax, p.ifSold.afterTax], strong: true,
        card: isReal() ? 'The table above shows these two figures divided by ' + RE.deflator(inflPct(), s.holdingYears).toFixed(2) + ', for the Real view'
                       : 'The \u201cIf sold, after tax\u201d row of the table above' }] };
    var FH = { 'Total held': 'Each side\u2019s Total held in the last row of its tab.',
               'Selling costs': 'What selling costs: the gap between the total held and the proceeds before tax.',
               'Before tax': 'Total held minus selling costs.',
               'Tax on the sale': 'Under your tax settings, on each side\u2019s gain.',
               'After tax': 'Before tax minus the tax on the sale.' };
    final.rows.forEach(function(r){ r.how = FH[r.label]; });
    // Side by side: the chart's two lines for your scenario, on the chart's basis.
    var soldB = chartBasis !== 'held';
    var tj = soldB ? RE.calcIfSoldTrajectory(s, s.btcScenario).map(function(r){ return { year: r.year, wealthKeep: r.keep, wealthPath: r.path }; }) : calcWealthTrajectory(s, s.btcScenario);
    var bu = soldB ? 'if sold that year, after tax' : 'held, before any sale';
    var sideRows = tj.filter(function(r, n){ return (r.year !== undefined ? r.year : n) >= 1; }).map(function(r, n){ return { year: r.year !== undefined ? r.year : n + 1, k: r.wealthKeep, p: r.wealthPath, d: r.wealthPath - r.wealthKeep }; });
    var side = { id: 'side', label: 'Side by side', rows: sideRows, columns: [
      { label: 'Year', fmt: 'text', get: function(x){ return String(x.year); } },
      { label: rental.label, unit: bu, get: function(x){ return x.k; }, how: soldB ? 'What keeping the rental would leave if it were sold that year, after selling costs, the mortgage and tax, with the cash collected to date.' : 'The rental tab\u2019s Total held for that year.' },
      { label: pathName, unit: bu, get: function(x){ return x.p; }, how: soldB ? 'What the path would leave if it were sold that year, after costs and tax, with the cash collected to date.' : 'The path tab\u2019s Total held for that year.' },
      { label: 'Difference', unit: 'the path minus the rental', get: function(x){ return x.d; }, how: 'The path minus keeping the rental, in the same row.' },
      { label: 'Ahead', fmt: 'text', get: function(x){ return Math.abs(x.d) < 0.5 ? 'level' : x.d > 0 ? 'the path' : 'the rental'; } }] };
    function u(v){ return '$' + Math.round(v).toLocaleString('en-US'); }
    var IN = [['Path', pathName], ['Property value', u(s.propertyValue) + (many ? ' each, ' + s.numProperties + ' properties' : '')]];
    if (many) IN.push(['Rentals kept', s.propertiesRetained + ' of ' + s.numProperties]);
    IN.push(['Existing mortgage', s.existingMortgage > 0 ? u(s.existingMortgage) + ' at ' + s.mortgageRatePct + '%, ' + s.mortgageYearsLeft + ' years left' : 'none'],
      ['Net rental yield', s.netRentalYield + '% of value a year'], ['Home appreciation', s.appreciationPct + '% a year, nominal'],
      ['Holding period', s.holdingYears + ' years'], ['Tax basis in the property', s.adjustedBasisPct + '% of value, owned ' + s.yearsAlreadyHeld + ' years'],
      ['Selling costs on the property', s.sellCostPct + '% of its value'], ['Trading cost on bitcoin', s.btcTxPct + '%'],
      ['Bitcoin scenario', (window.PriceCases && typeof TODAY_PRICE === 'number' && window.PriceCases.names(window.PriceCases.multipleOf(TODAY_PRICE))[s.btcScenario]) || s.btcScenario]);
    if (s.path === 2) IN.push(['HELOC', 'up to ' + s.helocLtv + '% of value, at ' + s.helocRatePct + '%']);
    if (s.path === 3 || s.path === 4) IN.push(['Yield portfolio', 'STRC ' + s.portfolio.strc + '%, SATA ' + s.portfolio.sata + '%, lending ' + s.portfolio.lend + '%, spot bitcoin ' + s.portfolio.spot + '%']);
    IN.push(['Tax', (s.taxRegime || 'us') === 'none' ? 'no capital-gains tax' : 'US rules, ' + s.federalBracketPct + '% bracket, state: ' + (s.stateCode === 'OTHER' ? 'other' : s.stateCode)]);
    if (isReal()) IN.push(['Inflation (the Real view)', inflPct() + '% a year']);
    Ledger.render(document.getElementById('calc-ledger'), {
      note: 'Every amount is in nominal dollars, as paid' + (isReal() ? '; the Real view above divides the year-' + s.holdingYears + ' totals by ' + RE.deflator(inflPct(), s.holdingYears).toFixed(2) : '') +
            '. <em>Total held</em> is the chart\u2019s line for that year; the last rows sell both at year ' + s.holdingYears + ', as the table does.',
      inputs: IN.map(function(m){ return { label: m[0], value: m[1] }; }),
      tabs: [rental, { id: 'path', label: pathName, rows: L.path, columns: pc }, side], final: final,
      csv: { filename: 'bitcoin-vs-rental-property.csv', meta: [['Last Coin Standing', 'Bitcoin vs. Rental Property: ' + pathName],
        ['Property value', s.propertyValue], ['Net rental yield', s.netRentalYield + '%'], ['Holding period', s.holdingYears + ' years'],
        ['Bitcoin scenario', s.btcScenario], ['Tax', (s.taxRegime || 'us') + ' / ' + s.federalBracketPct + '% / ' + s.stateCode],
        ['Amounts', 'nominal USD, as paid'], ['Live scenario URL', window.location.href]] }
    });
  }

  function renderPathDetail(results, s){
    var el = document.getElementById('calc-path-detail');
    if (!el) return;
    var html = '';
    if (s.path === 1) {
      var r = results.path.saleAtYear0;
      html = '<div class="calc-detail-title">Path 1 mechanics — outright sale, redeploy to spot bitcoin</div>' +
        '<div class="calc-detail-rows">' +
        '<div><span>Gross sale</span><strong>' + fmtMoneyFull(r.grossSale) + '</strong></div>' +
        '<div><span>Selling costs (' + parseFloat(s.sellCostPct.toFixed(2)) + '%)</span><strong>-' + fmtMoneyFull(r.transactionCosts) + '</strong></div>' +
        '<div><span>Net proceeds</span><strong>' + fmtMoneyFull(r.netProceeds) + '</strong></div>' +
        '<div><span>Depreciation recapture (' + parseFloat(r.recaptureRatePct.toFixed(2)) + '% on ' + fmtMoneyFull(r.unrecaptured) + ')</span><strong>-' + fmtMoneyFull(r.recaptureTax) + '</strong></div>' +
        '<div><span>Federal LTCG</span><strong>-' + fmtMoneyFull(r.ltcgTax) + '</strong></div>' +
        '<div><span>State tax (' + (s.stateCode === 'OTHER' ? 'typical ~5%' : s.stateCode) + ')</span><strong>-' + fmtMoneyFull(r.stateTax) + '</strong></div>' +
        '<div><span>NIIT</span><strong>-' + fmtMoneyFull(r.niit) + '</strong></div>' +
        repaidRows(r.netCash, results.path.mortgageRepaid) +
        '<div class="calc-detail-emphasis"><span>Net cash deployed to bitcoin</span><strong>' + fmtMoneyFull(results.path.netCashDeployed) + '</strong></div>' +
        '<div><span>Bitcoin purchase cost (' + parseFloat(s.btcTxPct.toFixed(2)) + '%)</span><strong>-' + fmtMoneyFull(results.path.netCashDeployed * s.btcTxPct / 100) + '</strong></div>' +
        '<div><span>All-in leakage from gross sale</span><strong>' + fmtPct(r.effectiveLeakagePct) + '</strong></div>' +
        '</div>' + shortfallNote(results.path.shortfall);
    } else if (s.path === 2) {
      var r2 = results.path;
      html = '<div class="calc-detail-title">Path 2 mechanics — HELOC against home, buy bitcoin, retain rental</div>' +
        '<div class="calc-detail-rows">' +
        '<div><span>HELOC draw available</span><strong>' + fmtMoneyFull(r2.helocDraw) + '</strong></div>' +
        '<div><span>Annual interest carry</span><strong>' + fmtMoneyFull(r2.annualCarry) + '/yr</strong></div>' +
        '<div><span>Cumulative carry (' + s.holdingYears + ' yrs)</span><strong>' + fmtMoneyFull(r2.cumulativeCarry) + '</strong></div>' +
        '<div><span>Bitcoin purchase cost (' + parseFloat(s.btcTxPct.toFixed(2)) + '%)</span><strong>-' + fmtMoneyFull(r2.helocDraw * s.btcTxPct / 100) + '</strong></div>' +
        '<div><span>Bitcoin position FV (' + scenarioLabel(s.btcScenario) + ')</span><strong>' + fmtMoneyFull(r2.btcFV) + '</strong></div>' +
        '<div class="calc-detail-emphasis"><span>Net gain from leveraged bitcoin</span><strong>' + fmtMoneyFull(r2.netGainFromLeverage) + '</strong></div>' +
        '<div><span>+ Retained rental wealth at exit' + (r2.retainedRental.mortgage0 > 0 ? ' (after its mortgage)' : '') + '</span><strong>' + fmtMoneyFull(r2.retainedRental.totalWealth) + '</strong></div>' +
        '</div>' +
        '<div class="calc-detail-warn">Caveat: HELOC interest used for bitcoin is not tax-deductible (TCJA). Carry must be serviced from personal income through any bitcoin drawdown.</div>';
    } else if (s.path === 3) {
      var r3 = results.path;
      var soldCount = r3.sold;
      var retainedCount = r3.retained;
      html = '<div class="calc-detail-title">Path 3 mechanics &mdash; sell ' + soldCount + ' of ' + s.numProperties + ' properties, redeploy</div>' +
        '<div class="calc-detail-rows">' +
        '<div><span>Sold property value (' + soldCount + ' \u00d7 ' + fmtMoneyFull(s.propertyValue) + ')</span><strong>' + fmtMoneyFull(r3.soldPropertiesValue) + '</strong></div>' +
        '<div><span>Net cash after sale taxes' + (r3.mortgageRepaid > 0 ? ' and repaying ' + (soldCount === 1 ? 'its mortgage' : 'their mortgages') + ' (' + fmtMoneyFull(r3.mortgageRepaid) + ')' : '') + '</span><strong>' + fmtMoneyFull(r3.netCashFromSale) + '</strong></div>' +
        '<div><span>Year 1 cash from yield portfolio</span><strong>' + fmtMoneyFull(r3.yieldPortfolio.year1AfterTax) + '</strong></div>' +
        '<div><span>Year 1 cash from ' + retainedCount + ' retained rental' + (retainedCount === 1 ? '' : 's') + '</span><strong>' + fmtMoneyFull(r3.retainedRental.annual.afterTax) + '</strong></div>' +
        '<div class="calc-detail-emphasis"><span>Combined Year 1 cash flow</span><strong>' + fmtMoneyFull(r3.year1CashFlow) + '</strong></div>' +
        '</div>' + shortfallNote(r3.shortfall) + rocNote(r3.yieldPortfolio, s);
    } else {
      var r4 = results.path;
      var yp = r4.yieldPortfolio;
      var p = s.portfolio;
      var nc = r4.netCashDeployed;
      html = '<div class="calc-detail-title">Path 4 mechanics — outright sale, deploy to yield portfolio</div>' +
        '<div class="calc-detail-rows">' +
        (r4.mortgageRepaid > 0
          ? '<div><span>Net cash after sale taxes</span><strong>' + fmtMoneyFull(r4.saleAtYear0.netCash) + '</strong></div>' +
            '<div><span>Existing mortgage repaid</span><strong>-' + fmtMoneyFull(r4.mortgageRepaid) + '</strong></div>' +
            '<div class="calc-detail-emphasis"><span>Net cash to deploy</span><strong>' + fmtMoneyFull(nc) + '</strong></div>'
          : '<div><span>Net cash to deploy (after sale taxes)</span><strong>' + fmtMoneyFull(nc) + '</strong></div>') +
        '</div>' + shortfallNote(r4.shortfall) +
        '<div class="calc-detail-portfolio">' +
        '<div class="calc-detail-portfolio-title">Year 1 distributions by instrument</div>' +
        '<div class="calc-detail-rows">' +
        '<div><span>STRC (' + p.strc + '%, ' + fmtMoneyFull(yp.allocations.strc) + ' @ ' + YR.strc.toFixed(1) + '% ROC)</span><strong>' + fmtMoneyFull(yp.year1Distributions.strc) + '</strong></div>' +
        '<div><span>SATA (' + p.sata + '%, ' + fmtMoneyFull(yp.allocations.sata) + ' @ ' + YR.sata.toFixed(1) + '% ROC)</span><strong>' + fmtMoneyFull(yp.year1Distributions.sata) + '</strong></div>' +
        '<div><span>Stablecoin lending (' + p.lend + '%, ' + fmtMoneyFull(yp.allocations.lend) + ' @ ' + YR.lending.toFixed(1) + '% ord.)</span><strong>' + fmtMoneyFull(yp.year1Distributions.lend) + '</strong></div>' +
        '<div><span>Spot BTC (' + p.spot + '%, ' + fmtMoneyFull(yp.allocations.spot) + ', no dist.)</span><strong>—</strong></div>' +
        '<div class="calc-detail-emphasis"><span>Year 1 after-tax total</span><strong>' + fmtMoneyFull(yp.year1AfterTax) + '</strong></div>' +
        '<div><span>Spot BTC value at year ' + s.holdingYears + ' (' + scenarioLabel(s.btcScenario) + ')</span><strong>' + fmtMoneyFull(yp.spotFV) + '</strong></div>' +
        '</div></div>' + rocNote(yp, s);
    }
    // The mechanics stay in nominal dollars, as paid, in both views (PR 4f).
    // In the Real view, say so, and give the factor for the year-N values
    // Paths 2 and 4 show.
    if (isReal()) {
      html += '<div class="calc-detail-frame">' + ((s.path === 2 || s.path === 4)
        ? 'These mechanics are in nominal dollars, as paid. The year-' + s.holdingYears + ' values are future dollars; in today\u2019s dollars, ' +
          deflatorPhrase() + ', divide them by ' + RE.deflator(inflPct(), s.holdingYears).toFixed(2) + '.'
        : 'These mechanics are in nominal dollars, as paid.') + '</div>';
    }
    el.innerHTML = html;
  }

  // Bitcoin's price: the two scenarios (components/price-cases.njk;
  // DEFAULTS_POLICY_2026-10-11, version B; replaced M3's four chips). Each
  // half shows the path minus keeping the rental, both sold at year N, after
  // tax, in the display frame, as the verdict does; its line under the
  // number keeps the chips' growth rate. Floor and Upper are the stress tests.
  var PATH_SHORT = ['', 'Sell + Spot Bitcoin', 'HELOC + Bitcoin', 'Partial Sale + Yield', 'Sell + Yield Portfolio'];
  function renderPriceCases(s){
    var el = document.getElementById('pcBvrp');
    if (!el) return;
    var m = currentBTCMultiple(), H = s.holdingYears, real = isReal();
    function val(sc){
      var r = computeAll(Object.assign({}, s, { btcScenario: sc }));
      var delta = inFrame(r.path.ifSold.afterTax, H) - inFrame(r.keep.ifSold.afterTax, H);
      return { num: (delta > 0 ? '+' : '') + fmtMoney(delta),
               sub: PATH_SHORT[s.path] + ' minus keeping the rental, both sold in year ' + H + ', after tax, ' +
                    (real ? 'in today\u2019s dollars' : 'in future dollars') + ' \u00b7 bitcoin about ' + (effectiveCAGR(sc, H) * 100).toFixed(0) + '% a year' };
    }
    var T = window.PriceCases.titles(m), sc = s.btcScenario;
    var note = sc === 'upper' ? ' A stress test, not a forecast: ' + (window.RealEstateModel.upperRecordText() || 'past cycle peaks were brief') + '.'
             : sc === 'floor' ? window.PriceCases.floorLineNote(m) : '';
    window.PriceCases.render(el, {
      mult: m, selected: sc, drives: 'the chart, the verdict and the tables below',
      plan: { months: H * 12, phrase: 'all ' + H + ' years', words: H + ' years' },
      values: { stay: val('stay'), trend: val('trend') },
      showing: T[sc] + ': bitcoin grows about <strong>' + (effectiveCAGR(sc, H) * 100).toFixed(1) + '% a year</strong>, today\u2019s price to its price in year ' + H + ', in nominal dollars.' + note
    });
  }

  function bindPriceCases(){
    window.PriceCases.bind(document.getElementById('pcBvrp'), function(k){
      scenarioPicked = true;
      selectScenario(k);
    });
  }

  function bindBasisToggle(){
    document.querySelectorAll('.calc-chart-basis-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        chartBasis = btn.dataset.basis;
        document.querySelectorAll('.calc-chart-basis-btn').forEach(function(b){
          var on = b.dataset.basis === chartBasis;
          b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
        renderFrameUI(); renderChart(state); renderChartLegend();
        try { renderLedger(computeAll(state), state); } catch (e) {}   // the ledger's Side by side tab follows the chart's basis
      });
    });
  }

  function bindZoomToggle(){
    document.querySelectorAll('.calc-chart-zoom-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        chartZoom = btn.dataset.zoom;
        document.querySelectorAll('.calc-chart-zoom-btn').forEach(function(b){
          b.classList.toggle('active', b.dataset.zoom === chartZoom);
          b.setAttribute('aria-selected', b.dataset.zoom === chartZoom ? 'true' : 'false');
        });
        // Force chart rebuild so Chart.js recomputes axis scales for
        // the new data range. update('resize') alone keeps the prior
        // y-axis max baked in, which defeats the purpose of zoom.
        if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
        renderChart(state);
      });
    });
  }

  // Path 3 derived display — the sold count + property-value reminder.
  // Called every rerender so it stays in sync with the two sliders
  // (numProperties and propertiesRetained) controlling the partial-sale
  // composition. The total and retained values are already visible
  // on the sliders themselves; this surfaces the implicit "sold" count
  // so the user sees the full breakdown at a glance.
  function renderPath3Derived(s){
    var soldEl = document.getElementById('calc-path3-sold-count');
    if (!soldEl) return;
    var sold = Math.max(0, s.numProperties - s.propertiesRetained);
    soldEl.textContent = sold + ' propert' + (sold === 1 ? 'y' : 'ies');
  }

  // The frame's labels outside the result blocks (PR 4f): the toggle, the
  // frame line under it (the shared binder writes it: which view is
  // showing, and what Real means next to Nominal) and the chart's title.
  // (The note under the old scenario chips went with them on 2026-10-11;
  // the two-scenario block states its own frame, renderPriceCases.)
  var baselineCtl = null;
  function renderFrameUI(){
    var real = isReal();
    if (baselineCtl) baselineCtl.renderFrame();
    document.querySelectorAll('.calc-frame-btn').forEach(function(b){
      var on = b.dataset.mode === state.displayMode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var cf = document.getElementById('calc-chart-frame');
    var basisTxt = chartBasis === 'held' ? 'held, before tax' : 'if sold that year, after tax';
    if (cf) cf.textContent = '(' + basisTxt + '; ' + (real ? 'real, today\u2019s $' : 'nominal, future $') + ')';
  }

  function bindDisplayMode(){
    document.querySelectorAll('.calc-frame-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        if (btn.dataset.mode === state.displayMode) return;
        state.displayMode = btn.dataset.mode;
        // Rebuild the chart so its axis fits the new values, as the zoom
        // toggle does.
        if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
        rerender();
      });
    });
    // "Change it" beside the frame line is bound by the shared binder.
  }

  function renderSpecificCallout(s){
    var el = document.getElementById('calc-specific-callout');
    if (!el) return;
    var isTypical = s.stateCode === 'OTHER';
    var stateName = isTypical ? 'a typical state' : s.stateCode;
    var stateRate = STATE_CAPGAIN[s.stateCode] !== undefined ? STATE_CAPGAIN[s.stateCode] : STATE_CAPGAIN.OTHER;
    var brktLabel = s.federalBracketPct + '% federal bracket';
    var statePrompt = isTypical
      ? ' <strong>Pick your actual state above for an accurate calculation</strong> &mdash; state cap-gains rates vary from 0% (TX, FL, NV, WA, TN) to 13.3% (CA), and the rental sale\u2019s tax leakage moves materially with this input.'
      : '';
    var pathSpecific = '';
    if (s.path === 2) pathSpecific = ' Your HELOC rate, CLTV, and qualification depend on your specific lender &mdash; the ' + s.helocRatePct + '% rate above is representative, not a quote.';
    if (s.path === 1 || s.path === 4) pathSpecific = ' The depreciation recapture and capital gains math above assumes a single transaction; consult a CPA before acting.';

    el.innerHTML =
      '<strong>Where this gets specific to you:</strong> Tax math is based on ' + stateName +
      ' (' + stateRate.toFixed(1) + '% state capital-gains rate) and ' + brktLabel + '.' +
      statePrompt +
      pathSpecific +
      ' This calculator is decision framing, not personalized financial, tax, or legal advice.';
  }

  // Held while carried inputs are applied at load (PR 8), so the first
  // render, below, is the only one and the chart still waits for its tab.
  var holdRender = false;
  function rerender(){
    if (holdRender) return;
    applyScenarioDefault();
    var results = computeAll(state);
    renderFrameUI();
    renderPathDescription();
    renderHeadline(results, state);
    renderComparison(results, state);
    renderPathDetail(results, state);
    renderLedger(results, state);
    renderGrid(state);
    renderPath3Derived(state);
    renderPriceCases(state);
    renderChart(state);
    renderChartLegend();  // re-render so Stay tooltip stays accurate as multiple/inputs shift
    renderSpecificCallout(state);
  }

  // ─── Slider/control binding ───
  function bindSlider(id, key, formatter, parser, post){
    var slider = document.getElementById(id);
    var valEl = document.getElementById('val-' + id.replace('calc-', ''));
    if (!slider) return;
    function updateLabel(){ if (valEl) valEl.textContent = formatter(state[key]); }
    slider.addEventListener('input', function(){
      state[key] = parser ? parser(slider.value) : Number(slider.value);
      if (post) post();
      updateLabel();
      rerender();
    });
    updateLabel();
  }

  function bindSelect(id, key, post){
    var sel = document.getElementById(id);
    if (!sel) return;
    sel.addEventListener('change', function(){
      var v = sel.value;
      state[key] = isNaN(Number(v)) ? v : Number(v);
      if (post) post();
      rerender();
    });
  }

  function updatePerPropertyHint(){
    // Property value and, since PR 4d, the existing mortgage are per property.
    document.querySelectorAll('.calc-perprop-hint').forEach(function(hint){
      hint.style.display = state.path === 3 ? 'inline' : 'none';
    });
  }

  function bindPathToggle(){
    document.querySelectorAll('.calc-path-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        state.path = Number(btn.dataset.path);
        document.querySelectorAll('.calc-path-btn').forEach(function(b){
          b.classList.toggle('active', Number(b.dataset.path) === state.path);
        });
        // Show path-specific input groups
        document.querySelectorAll('.calc-path-specific').forEach(function(grp){
          grp.style.display = grp.dataset.forPath.split(',').indexOf(String(state.path)) >= 0 ? '' : 'none';
        });
        updatePerPropertyHint();  // "(per property)" only when Path 3 is active
        rerender();
      });
    });
  }

  // The shared Baseline assumptions (PR 4f; design §7, rulings M1, P5):
  // home appreciation (lcs.homeApprNominal, NOMINAL since PR 4a) and the
  // deflator for the Real view (lcs.inflation) are bound by
  // shared/real-estate-baseline.js, the binder Bitcoin vs. Real Estate uses
  // too, so the two pages can't disagree about either. Typed appreciation
  // updates the calculator at once and is committed to the sitewide store
  // on 'change' (a value equal to a preset selects that preset); a store
  // change, from this page, the other page or another tab, re-renders.
  // The notice shows a pre-4a real value's conversion until the reader next
  // changes appreciation.
  function bindBaseline(){
    var MA = window.ModelingAssumptions;
    if (!MA || !window.RealEstateBaseline) return;
    baselineCtl = window.RealEstateBaseline.bind({
      prefix: 'rp',
      displayMode: function(){ return state.displayMode; },
      onInput: function(dim, v){
        if (dim !== 'homeApprNominal') return;
        state.appreciationPct = v;
        rerender();
      },
      onChange: function(dim){
        if (dim === 'homeApprNominal' || dim === '*') state.appreciationPct = MA.get('homeApprNominal').value;
        rerender();
      }
    });
    state.appreciationPct = MA.get('homeApprNominal').value;
  }

  // The pair's shared inputs (PR 8; rulings P3, P9): a link from Bitcoin
  // vs. Real Estate (its series strip or "Run this on the other side")
  // carries them under that page's URL names, shared/real-estate-carry.js
  // reads them, and they are applied here through the page's own controls,
  // as if the reader had set them. A value a control doesn't offer is
  // ignored (a custom tax regime: this page has none); a slider takes the
  // nearest value it allows. The module also rewrites this page's links to
  // the other side, and keeps the carried params in the address bar current.
  function bindCarry(){
    var C = window.RealEstateCarry;
    if (!C) return;
    function fire(el, ev){ el.dispatchEvent(new Event(ev, { bubbles: true })); }
    function slider(id, v){
      var el = document.getElementById(id);
      if (!el) return;
      el.value = String(Math.min(Number(el.max), Math.max(Number(el.min), v)));
      fire(el, 'input');
    }
    function select(id, v){
      var el = document.getElementById(id);
      if (!el || !Array.prototype.some.call(el.options, function(o){ return o.value === String(v); })) return;
      el.value = String(v);
      fire(el, 'change');
    }
    function click(sel){ var b = document.querySelector(sel); if (b) b.click(); }
    C.register({
      writeUrl: true,
      scenarioPicked: function(){ return scenarioPicked; },
      read: function(){
        return { horizon: state.holdingYears, happr: state.appreciationPct, sell: state.sellCostPct, btctx: state.btcTxPct,
                 pscenario: state.btcScenario, displaymode: state.displayMode, tax: state.taxRegime,
                 bracket: state.federalBracketPct, state: state.stateCode };
      },
      apply: function(v){
        holdRender = true;
        try {
          if (v.horizon !== undefined) slider('calc-holding-years', Math.round(v.horizon));
          if (v.sell !== undefined) slider('calc-sell-cost', v.sell);
          if (v.btctx !== undefined) slider('calc-btc-tx', v.btctx);
          if (v.tax !== undefined) select('calc-tax-regime', v.tax);
          if (v.bracket !== undefined) select('calc-bracket', v.bracket);
          if (v.state !== undefined) select('calc-state', v.state);
          // A carried scenario is the sender's pick (DEFAULTS_POLICY R7).
          if (['floor', 'stay', 'trend', 'upper'].indexOf(v.pscenario) !== -1) { scenarioPicked = true; selectScenario(v.pscenario); }
          if (v.displaymode !== undefined) click('.calc-frame-btn[data-mode="' + v.displaymode + '"]');
          if (v.happr !== undefined) {
            var ap = document.getElementById('rpHomeAppreciation');
            if (ap) { ap.value = v.happr + '%'; fire(ap, 'change'); }
          }
        } finally { holdRender = false; }
      },
      legacyNote: function(msg){ if (baselineCtl && baselineCtl.setLegacyNote) baselineCtl.setLegacyNote(msg); }
    });
  }

  function bindPortfolioSliders(){
    // Portfolio composition sliders — must sum to 100
    var keys = ['strc', 'sata', 'lend', 'spot'];
    keys.forEach(function(k){
      var sld = document.getElementById('calc-port-' + k);
      var val = document.getElementById('val-port-' + k);
      if (!sld) return;
      sld.addEventListener('input', function(){
        state.portfolio[k] = Number(sld.value);
        if (val) val.textContent = state.portfolio[k] + '%';
        // Auto-balance: don't enforce sum-to-100, just show total
        var total = keys.reduce(function(s, key){ return s + state.portfolio[key]; }, 0);
        var tEl = document.getElementById('calc-port-total');
        if (tEl) {
          tEl.textContent = total + '%';
          tEl.style.color = total === 100 ? 'var(--green-text)' : '#e07a6d';
        }
        rerender();
      });
    });
  }

  function initCalc(){
    if (!document.getElementById('calc-headline')) return;

    // Initialize all sliders/selects
    bindSlider('calc-property-value', 'propertyValue',
      function(v){ return fmtMoneyFull(v); });
    bindSlider('calc-net-yield', 'netRentalYield',
      function(v){ return v.toFixed(1) + '%'; });
    bindSlider('calc-holding-years', 'holdingYears',
      function(v){ return v + ' yrs'; });
    bindSlider('calc-adjusted-basis', 'adjustedBasisPct',
      function(v){ return v + '%'; });
    bindSlider('calc-years-held', 'yearsAlreadyHeld',
      function(v){ return v + ' yrs'; });
    // PR 4b (M6): selling costs and the bitcoin purchase cost.
    bindSlider('calc-sell-cost', 'sellCostPct',
      function(v){ return parseFloat(v.toFixed(2)) + '%'; });
    bindSlider('calc-btc-tx', 'btcTxPct',
      function(v){ return parseFloat(v.toFixed(2)) + '%'; });
    // Their defaults come from RealEstateModel.PAIR_DEFAULTS via `state`;
    // put the thumbs there too, so a refresh edits one place.
    ['calc-sell-cost', 'calc-btc-tx'].forEach(function(id, i){
      var el = document.getElementById(id);
      if (el) el.value = String(i === 0 ? state.sellCostPct : state.btcTxPct);
    });
    bindSelect('calc-state', 'stateCode');
    bindSelect('calc-bracket', 'federalBracketPct');
    bindSelect('calc-tax-regime', 'taxRegime');   // PR 5b

    // Path 2 sliders
    bindSlider('calc-heloc-ltv', 'helocLtv',
      function(v){ return v + '%'; });
    bindSlider('calc-heloc-rate', 'helocRatePct',
      function(v){ return v.toFixed(1) + '%'; });
    // The existing mortgage (PR 4d, rulings M8): now on every path, so its
    // three inputs sit with the property facts. Thumbs from RENTAL_DEFAULTS.
    bindSlider('calc-existing-mortgage', 'existingMortgage',
      function(v){ return fmtMoneyFull(v); });
    bindSlider('calc-mortgage-rate', 'mortgageRatePct',
      function(v){ return parseFloat(v.toFixed(2)) + '%'; });
    bindSlider('calc-mortgage-years', 'mortgageYearsLeft',
      function(v){ return v + ' yrs'; });
    [['calc-existing-mortgage', 'existingMortgage'], ['calc-mortgage-rate', 'mortgageRatePct'], ['calc-mortgage-years', 'mortgageYearsLeft']].forEach(function(p){
      var el = document.getElementById(p[0]);
      if (el) el.value = String(state[p[1]]);
    });

    // Path 3 sliders — coupled: numProperties drives propertiesRetained's max,
    // and we clamp propertiesRetained if numProperties is dragged below it.
    bindSlider('calc-num-properties', 'numProperties',
      function(v){ return v + ' propert' + (v === 1 ? 'y' : 'ies'); },
      null,
      function(){
        var retainedSlider = document.getElementById('calc-properties-retained');
        if (!retainedSlider) return;
        var newMax = state.numProperties - 1;
        retainedSlider.max = String(newMax);
        if (state.propertiesRetained > newMax) {
          state.propertiesRetained = newMax;
          retainedSlider.value = String(newMax);
          var lbl = document.getElementById('val-properties-retained');
          if (lbl) lbl.textContent = newMax + ' retained';
        }
      });
    bindSlider('calc-properties-retained', 'propertiesRetained',
      function(v){ return v + ' retained'; });

    bindPortfolioSliders();
    bindPathToggle();
    bindPriceCases();
    bindZoomToggle();
    bindBasisToggle();   // PR 6b
    bindBaseline();
    bindDisplayMode();
    bindCarry();

    // Initial: show path-4 group, hide others
    document.querySelectorAll('.calc-path-specific').forEach(function(grp){
      grp.style.display = grp.dataset.forPath.split(',').indexOf(String(state.path)) >= 0 ? '' : 'none';
    });

    // Render everything EXCEPT the chart. The chart waits for the
    // calculator tab to activate (STYLE_GUIDE §6.14 — Chart.js charts
    // initialized inside a display:none container suffer stale layout
    // cache). The headline / table / block / detail / callout all
    // render fine in the hidden tab.
    applyScenarioDefault();
    var results = computeAll(state);
    renderFrameUI();
    renderPathDescription();
    renderHeadline(results, state);
    renderComparison(results, state);
    renderPathDetail(results, state);
    renderLedger(results, state);
    renderGrid(state);
    renderPath3Derived(state);
    renderPriceCases(state);
    renderSpecificCallout(state);
    renderChartLegend();  // static legend markup; toggle handlers persist
    updatePerPropertyHint();  // initial visibility (default path is 4, so hidden)

    // Hook into tab activation: build / refresh the chart only when the
    // calculator tab becomes visible.
    window.addEventListener('bvrp:tab-activated', function(e){
      if (e.detail && e.detail.tabId === 'calculator') {
        // Defer one frame so the panel's display:block has taken effect
        // and the canvas has real dimensions before Chart.js measures it.
        setTimeout(function(){ renderChart(state); }, 16);
      }
    });

    // Edge case: page loaded with #calculator in URL — calculator tab
    // is already active on initial render. Detect that and build the
    // chart immediately (one tick out, after layout settles).
    var calcPanel = document.getElementById('panel-calculator');
    if (calcPanel && calcPanel.classList.contains('active')) {
      setTimeout(function(){ renderChart(state); }, 16);
    }

    // The shared power-law-data module updates window.TODAY_PRICE in place
    // once fetchTodayPrice resolves (live spot, with PL_DATA fallback).
    // Subscribed so the block (its lead, titles and Trend half) agrees with
    // the ETI card on today's multiple. Until the reader picks, the live
    // price can also move the default (R2), which moves every figure: then
    // everything re-renders, the chart only if its tab is showing.
    if (typeof fetchTodayPrice === 'function') {
      fetchTodayPrice(function(){
        var before = state.btcScenario;
        applyScenarioDefault();
        if (state.btcScenario === before) { renderPriceCases(state); renderChartLegend(); return; }
        var r = computeAll(state);
        renderHeadline(r, state); renderComparison(r, state); renderPathDetail(r, state);
        renderLedger(r, state); renderGrid(state); renderPriceCases(state); renderChartLegend(); renderSpecificCallout(state);
        var panel = document.getElementById('panel-calculator');
        if (panel && panel.classList.contains('active')) renderChart(state);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCalc);
  } else {
    initCalc();
  }
})();

// ─── Tab navigation ───────────────────────────────────────────────────
// Four-tab structure (Reality / Bitcoin Case / Four Paths / Calculator)
// adopted to break the page's sustained argument into cognitively-grouped
// chunks. Mirrors the BvRE convention: data-tab on buttons, panel-{id}
// on the panels, hash-based deep linking.
//
// Calculator state and entry-timing indicator state persist across tab
// switches (their state lives in their respective IIFEs above; the tab
// JS only toggles visibility classes).

(function bvrpTabs(){
  'use strict';

  var TAB_IDS = ['reality', 'bitcoin', 'paths', 'calculator'];

  function activateTab(tabId){
    if (TAB_IDS.indexOf(tabId) === -1) tabId = 'reality';
    document.querySelectorAll('.tab-btn').forEach(function(b){
      b.classList.toggle('active', b.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach(function(p){
      var match = p.id === 'panel-' + tabId;
      p.classList.toggle('active', match);
      p.classList.toggle('js-hidden', !match);
    });
    // Scroll the tab nav into view if user clicked something deep on the page
    // to make the tab change feel grounded. Skip on initial load.
    if (document.readyState === 'complete') {
      var nav = document.querySelector('.tab-nav');
      if (nav) {
        var rect = nav.getBoundingClientRect();
        if (rect.top < 0 || rect.top > window.innerHeight) {
          nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
    // Notify any per-panel initializers that this tab is now visible.
    // Consumed by the calculator IIFE to lazy-init Chart.js (avoids the
    // hidden-tab layout-cache bug — STYLE_GUIDE §6.14).
    window.dispatchEvent(new CustomEvent('bvrp:tab-activated', {
      detail: { tabId: tabId }
    }));
  }

  function initTabFromHash(){
    var hash = (window.location.hash || '').replace(/^#/, '');
    if (TAB_IDS.indexOf(hash) !== -1) {
      activateTab(hash);
    }
    // else: default to Reality (already active in initial HTML)
  }

  function init(){
    document.querySelectorAll('.tab-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        var tabId = btn.dataset.tab;
        activateTab(tabId);
        // Update URL hash without scrolling
        if (history.replaceState) {
          history.replaceState(null, '', '#' + tabId);
        }
      });
    });
    window.addEventListener('hashchange', initTabFromHash);
    initTabFromHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
