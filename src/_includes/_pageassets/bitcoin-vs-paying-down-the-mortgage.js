/* ───────────────────────────────────────────────
   BITCOIN VS. PAYING DOWN THE MORTGAGE — PAGE SCRIPT
   The homeowner, step three of the real-estate series. Engine:
   RealEstateModel.paydownProjection / paydownHurdle / hurdleHistory
   (shared/real-estate-model.js). Chart, grid and ledger: the series' shared
   modules. Design and JM's rulings (2026-10-01, all nine as recommended):
   MORTGAGE_PAYDOWN_DESIGN.md.

   URL: the series' carried names (horizon, btctx, pscenario, displaymode,
   tax, bracket, state) go through RealEstateCarry, so the strip's links take
   them to the tenant's and landlord's pages; this page's own inputs are
   bal, mrate, yrsleft, extra, lump, acct, ded. Nothing is written until the
   reader changes something; a value at its default is left out.
   ─────────────────────────────────────────────── */
(function () {
  'use strict';
  var M = window.RealEstateModel;
  if (!M || !M.paydownProjection) return;
  function $(id) { return document.getElementById(id); }

  var DEF = { bal: 240000, mrate: 4.4, yrsleft: 23, extra: 500, lump: 0, horizon: 10,
              btctx: (M.PAIR_DEFAULTS && M.PAIR_DEFAULTS.btcTxPct) || 0.5, pscenario: 'stay', displaymode: 'real',
              tax: 'us', bracket: '24', state: 'OTHER', acct: 'taxable', ded: false };
  // Scenario names: the series' shared words (DEFAULTS_POLICY 2026-10-11;
  // were JM's review of 2026-10-02), which carry today's gap, so they are made
  // per render from today's multiple (scWords).
  var PL_LINK = '<a href="/the-power-law">Power Law</a>';
  function scWords(m) {
    var g = Math.round(Math.abs(1 - m) * 100), dir = m < 1 ? 'below' : 'above';
    return { name: window.PriceCases.names(m), title: window.PriceCases.titles(m),
             phrase: { floor: 'drifts down to its ' + PL_LINK + ' floor', stay: (g === 0 ? 'stays on its ' : 'stays ' + g + '% ' + dir + ' its ') + PL_LINK + ' trend',
                       trend: 'returns to its ' + PL_LINK + ' trend over ' + window.PriceCases.REVERT_YEARS + ' years', upper: 'peaks at 2.5× its ' + PL_LINK + ' trend at the end' } };
  }
  // Today's price, as the engine reads it (live price, else the last Power Law sample).
  function spotNow() {
    if (typeof TODAY_PRICE === 'number' && TODAY_PRICE > 0) return TODAY_PRICE;
    return (typeof PL_DATA !== 'undefined' && PL_DATA.length) ? PL_DATA[PL_DATA.length - 1][1] : null;
  }
  var UPPER_TIP = '<span class="help-tip" tabindex="0">?<span class="tip-content">A peak, not a level: this path ends at a cycle-top multiple of the trend, so an average a year says little about it. Past tops have faded within months. If bitcoin ever reached a level like this, selling some to clear the mortgage would lock in the gain.</span></span>';
  // The scenario: 'stay' | 'trend' (the two scenarios) or 'floor' | 'upper'
  // (the stress tests). Until the reader picks, or a link carries a pick, the
  // default is the lower of the two for today's price (R2, render()). The
  // hurdle's upside line names both scenarios in every regime (the 0.8×
  // switch that named one above it went with the two-scenario rule).
  var st = { scenario: DEF.pscenario, display: DEF.displaymode };
  var picked = false;

  // ─── inputs ───
  var el = { bal: $('mpBal'), mrate: $('mpRate'), yrsleft: $('mpYears'), extra: $('mpExtra'), lump: $('mpLump'),
             horizon: $('mpHorizon'), tx: $('mpTx'), bracket: $('mpBracket'), state: $('mpState'), tax: $('mpTax'),
             acct: $('mpAcct'), ded: $('mpDed') };
  // State options from the shared tax table, so a carried state always has a row.
  (function () {
    var S = M.STATE_CAPGAIN || {}, sel = el.state; if (!sel) return;
    var NAMES = { CA: 'California', NY: 'New York', NJ: 'New Jersey', OR: 'Oregon', MN: 'Minnesota', HI: 'Hawaii', DC: 'District of Columbia',
                  VT: 'Vermont', IA: 'Iowa', WI: 'Wisconsin', MA: 'Massachusetts', IL: 'Illinois', MI: 'Michigan', CO: 'Colorado', GA: 'Georgia',
                  NC: 'North Carolina', PA: 'Pennsylvania', IN: 'Indiana', AZ: 'Arizona', TX: 'Texas', FL: 'Florida', NV: 'Nevada',
                  WA: 'Washington', TN: 'Tennessee', NH: 'New Hampshire', AK: 'Alaska', WY: 'Wyoming', SD: 'South Dakota' };
    var codes = Object.keys(S).filter(function (k) { return k !== 'OTHER'; }).sort(function (a, b) { return (NAMES[a] || a).localeCompare(NAMES[b] || b); });
    sel.innerHTML = '<option value="OTHER">Typical (about 5%)</option>' + codes.map(function (k) {
      return '<option value="' + k + '">' + (NAMES[k] || k) + ' (' + S[k] + '%)</option>'; }).join('');
    sel.value = 'OTHER';
  })();

  function num(s) { var v = parseFloat(String(s).replace(/[$,%\s]/g, '')); return isFinite(v) ? v : NaN; }
  function clamp(v, lo, hi, d) { return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; }
  function grouped(v) { return Math.round(v).toLocaleString('en-US'); }
  function readInputs() {
    return {
      bal: clamp(num(el.bal.value), 0, 5e6, DEF.bal),
      mrate: clamp(num(el.mrate.value), 0, 20, DEF.mrate),
      yrsleft: clamp(Math.round(num(el.yrsleft.value)), 1, 40, DEF.yrsleft),
      extra: clamp(num(el.extra.value), 0, 1e5, DEF.extra),
      lump: clamp(num(el.lump.value), 0, 1e7, DEF.lump),
      horizon: clamp(Math.round(num(el.horizon.value)), 1, 30, DEF.horizon),
      btctx: clamp(num(el.tx.value), 0, 10, DEF.btctx),
      bracket: el.bracket.value, state: el.state.value, tax: el.tax.value, acct: el.acct.value, ded: !!el.ded.checked
    };
  }
  function setInputs(v) {
    if (v.bal !== undefined) el.bal.value = grouped(v.bal);
    if (v.mrate !== undefined) el.mrate.value = v.mrate;
    if (v.yrsleft !== undefined) el.yrsleft.value = v.yrsleft;
    if (v.extra !== undefined) el.extra.value = grouped(v.extra);
    if (v.lump !== undefined) el.lump.value = grouped(v.lump);
    if (v.horizon !== undefined) el.horizon.value = v.horizon;
    if (v.btctx !== undefined) el.tx.value = v.btctx;
    if (v.bracket !== undefined && el.bracket.querySelector('option[value="' + v.bracket + '"]')) el.bracket.value = v.bracket;
    if (v.state !== undefined && el.state.querySelector('option[value="' + v.state + '"]')) el.state.value = v.state;
    if (v.tax !== undefined && el.tax.querySelector('option[value="' + v.tax + '"]')) el.tax.value = v.tax;
    if (v.acct !== undefined && el.acct.querySelector('option[value="' + v.acct + '"]')) el.acct.value = v.acct;
    if (v.ded !== undefined) el.ded.checked = !!v.ded;
    if (['floor', 'stay', 'trend', 'upper'].indexOf(v.pscenario) !== -1) { st.scenario = v.pscenario; picked = true; }   // a carried pick (R7)
    if (v.displaymode) st.display = v.displaymode;
  }

  // ─── formatting ───
  function usd(v) { return (v < 0 ? '−' : '') + '$' + Math.round(Math.abs(v)).toLocaleString('en-US'); }
  function usdK(v) { var a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1e6 ? s + '$' + (a / 1e6).toFixed(2) + 'M' : a >= 1e4 ? s + '$' + Math.round(a / 1e3) + 'K' : usd(v); }
  function pct(x, d) { return (x * 100).toFixed(d === undefined ? 1 : d) + '%'; }
  function pctS(x) { return (x >= 0 ? '' : '−') + Math.abs(x * 100).toFixed(1) + '%'; }
  function monthsText(m) {
    if (m === null) return null;
    var y = Math.floor(m / 12), r = m % 12;
    return (y ? y + (y === 1 ? ' year' : ' years') : '') + (y && r ? ' ' : '') + (r ? r + (r === 1 ? ' month' : ' months') : '');
  }
  function payoffDate(m) {
    var d = new Date(); d.setMonth(d.getMonth() + m);
    return d.toLocaleString('en-US', { month: 'short', year: 'numeric' });
  }

  // ─── inflation (the site's setting) ───
  function inflPct() {
    try { return window.ModelingAssumptions.get('inflation').value; } catch (e) { return 3.5; }
  }
  function defl(t) { return st.display === 'real' ? Math.pow(1 + inflPct() / 100, t) : 1; }

  // ─── the run ───
  function taxProfile(v) {
    return M.bvreTaxProfile({ taxRegime: v.tax, taxBracket: parseFloat(v.bracket), taxState: v.state, btcAccount: v.acct, mortgageDeduction: v.ded, filing: 'mfj' });
  }
  function input(v, over) {
    var i = { balance: v.bal, ratePct: v.mrate, yearsLeft: v.yrsleft, extra: v.extra, lump: v.lump, horizon: v.horizon,
              scenario: st.scenario, tp: taxProfile(v), btcTxPct: v.btctx };
    if (over) for (var k in over) i[k] = over[k];
    return i;
  }

  var lastV = null, lastR = null;
  var chartCtl = window.RealEstateChart ? window.RealEstateChart.bind('mp', function () { render(); }) : null;

  function render() {
    var v = readInputs(); lastV = v;
    var mNow = window.PriceCases.multipleOf(spotNow()), W = scWords(mNow);
    if (!picked) st.scenario = window.PriceCases.defaultFor(mNow);
    var i = input(v), R = M.paydownProjection(i); lastR = R;
    var H = v.horizon, D = defl(H), hasExtra = v.extra > 0 || v.lump > 0;
    var hAfter = hasExtra ? M.paydownHurdle(i) : null, hHeld = hasExtra ? M.paydownHurdle(i, 'held') : null;
    var flat = M.paydownProjection(input(v, { growth: 0 }));
    var cagr = function (s) { return M.effectiveCAGR(s, H); };
    var scDiff = function (s) { return M.paydownProjection(input(v, { scenario: s })).diffIfSold; };

    // Assumptions summary line
    $('mpAssumeHint').textContent = (v.tax === 'none' ? 'no capital-gains tax' : v.bracket + '% bracket, ' + (el.state.options[el.state.selectedIndex] || {}).text) +
      (v.acct === 'advantaged' ? ', tax-advantaged account' : '') + (v.ded ? ', deducting interest' : '') + ' · trading cost ' + v.btctx + '% · ' +
      (st.display === 'real' ? 'real (today’s $)' : 'nominal (future $)');
    $('mpDeflLine').textContent = st.display === 'real'
      ? 'Divided by inflation at ' + inflPct() + '% a year, the site’s setting; ' + usd(100000) + ' in ' + H + ' years is ' + usd(100000 / D) + ' today.'
      : 'Dollars of each future year, before inflation.';

    // The halving what-if, used by the hurdle line and the scenario table.
    var halfG = Math.pow(0.5, 1 / H) - 1, half = M.paydownProjection(input(v, { growth: halfG }));

    // The hurdle
    var hv = $('mpHurdleV'), hs = $('mpHurdleS');
    if (!hasExtra) {
      hv.innerHTML = 'With no extra cash, the two households are the same.';
      hs.innerHTML = 'Enter the extra you have each month, or a lump sum, to compare paying the loan down with holding bitcoin.';
    } else if (hAfter === null) {
      hv.innerHTML = 'Paying down comes out ahead at any growth the search tried.';
      hs.innerHTML = 'Check the inputs: this happens only at extreme values.';
    } else {
      var ded = R.dedRate > 0 ? ' Deducting the interest lowers the loan’s cost after tax to about <strong>' + pct(v.mrate / 100 * (1 - R.dedRate), 2) + '</strong>.' : '';
      hv.innerHTML = 'Your mortgage costs ' + v.mrate + '%. Over ' + H + (H === 1 ? ' year' : ' years') + ', holding bitcoin ends ahead if bitcoin averages more than <strong>' + pct(hAfter) + '</strong> a year.';
      hs.innerHTML = 'That is after the tax on selling the bitcoin at the end' + (v.tax === 'none' || v.acct === 'advantaged' ? ' (none, in your setting)' : '') +
        ' and the ' + v.btctx + '% trading cost. Before tax, held rather than sold: <strong>' + pct(hHeld) + '</strong>.' + ded +
        downside() + upside() + ' The paths and the record are below.';
    }
    // Both plain what-ifs beside the upside paths (claims read 2026-10-03).
    function downside() {
      return ' If bitcoin halves, holding ends ' + aheadBy(half.diffIfSold / D) + '; if it goes nowhere, ' + aheadBy(flat.diffIfSold / D);
    }
    function aheadBy(d) { return Math.abs(d) < 1 ? 'level' : '<strong>' + usd(Math.abs(d)) + '</strong> ' + (d > 0 ? 'ahead' : 'behind'); }
    function upside() {
      var dt = scDiff('trend') / D, ds = scDiff('stay') / D;
      return '. If it ' + W.phrase.stay + ', holding ends ' + aheadBy(ds) + '; if it ' + W.phrase.trend + ', ' + aheadBy(dt) + money() + '.';
    }
    function money() { return st.display === 'real' ? ' (today’s dollars)' : ' (future dollars)'; }


    // The two households
    var e = R.end, ap = R.payoffPay, ah = R.payoffHold, P = R.payment;
    // Cards (JM review 2026-10-02): the rows sum to the net position, the loan
    // owed is neutral on both, the extra paid off ahead of schedule is shown
    // as the pay-down household's gain, and interest paid moved to the ledger
    // (on its own it read as a cost of holding without the gain beside it).
    var aheadOfSchedule = Math.max(0, e.hold.balance - e.pay.balance) / D;
    function card(kind, h, payoff) {
      var pay = kind === 'pay', yrs = H + (H === 1 ? ' year' : ' years');
      var lumpTxt = v.lump > 0 ? ' and ' + usd(v.lump) + ' today' : '';
      var sub = pay
        ? 'Adds ' + usd(v.extra) + ' a month' + lumpTxt + ' to pay down the mortgage faster; the monthly payment becomes ' + usd(P + v.extra) + '. ' +
          (payoff !== null ? 'Paid off in ' + payoffDate(payoff) + ' (' + monthsText(payoff) + '), then ' + usd(P + v.extra) + ' a month into bitcoin.' : 'Still paying it off at the end of ' + yrs + '.')
        : 'Buys ' + usd(v.extra) + ' of bitcoin a month' + lumpTxt + ' and pays the ' + usd(P) + ' mortgage payment on schedule' +
          (payoff !== null ? ' until the loan ends in ' + payoffDate(payoff) + ', then all of it into bitcoin.' : '.');
      var noBtc = h.btcValue < 0.5, cost = h.tax + h.btcValue * v.btctx / 100;
      var cap = 'net position after ' + yrs + (noBtc
        ? ': no bitcoin bought yet, so just the loan still owed'
        : ': the bitcoin, sold after tax, less the loan still owed') + (st.display === 'real' ? ', in today’s dollars' : ', in future dollars');
      var extraOff = pay ? aheadOfSchedule : 0;
      return '<div class="mp-card ' + kind + '"><h3>' + (pay ? 'Pay it down' : 'Hold bitcoin') + '</h3><p class="sub">' + sub + '</p>' +
        '<div class="big">' + usd(h.ifSold / D) + '</div><div class="big-k">' + cap + '</div>' +
        '<dl><dt>Loan still owed</dt><dd>' + (h.balance > 0.5 ? '−' + usd(h.balance / D) : 'paid off') + '</dd>' +
        '<dt>Bitcoin, value</dt><dd>' + usd(h.btcValue / D) + '</dd>' +
        '<dt>Tax and cost on a sale</dt><dd' + (cost > 0.5 ? ' class="neg"' : '') + '>' + (cost > 0.5 ? '−' + usd(cost / D) : '$0') + '</dd>' +
        '<dt class="net">Net position</dt><dd class="net">' + usd(h.ifSold / D) + '</dd></dl>' +
        '<dl class="facts"><dt>Loan paid off ahead of schedule</dt><dd' + (extraOff > 0.5 ? ' class="pos"' : '') + '>' + (extraOff > 0.5 ? '+' : '') + usd(extraOff) + '</dd>' +
        '<dt>Paid for the bitcoin <span class="sumnote">sum, dollars of each year</span></dt><dd>' + usd(h.basis) + '</dd></dl></div>';
    }
    $('mpCards').innerHTML = card('pay', e.pay, ap) + card('hold', e.hold, ah);
    // The sentence under the cards (JM review): the path in prices, not a flat
    // growth rate, since the Power Law's rate slows over time.
    var d = R.diffIfSold / D, mult = M.effectiveCAGR(st.scenario, H);
    // rows[].price is the path's growth factor from today (1 at the start).
    var spot = spotNow(), f1 = R.rows[R.rows.length - 1].price / (R.rows[0].price || 1), yEnd = new Date().getFullYear() + H;
    var priceTxt = spot ? 'its price goes from ' + usdK(spot) + ' today to about ' + usdK(spot * f1) + ' in ' + yEnd : 'its price grows to ' + yEnd;
    $('mpDiff').innerHTML = hasExtra
      ? 'If bitcoin ' + W.phrase[st.scenario] + ', ' + priceTxt +
        (st.scenario === 'upper' ? ', at the peak' : ': about ' + pctS(mult) + ' a year on average' + (st.scenario === 'floor' ? '' : ', the rate slowing as it goes')) + ' (prices before inflation). ' +
        (Math.abs(d) < 1 ? 'The two households end level.' : '<strong class="' + (d > 0 ? 'ahead-hold' : 'ahead-pay') + '">' + (d > 0 ? 'Holding bitcoin' : 'Paying it down') + ' ends ' + usd(Math.abs(d)) + ' ahead</strong>, if sold after tax' + (st.display === 'real' ? ', in today’s dollars.' : ', in future dollars.')) +
        ' Held rather than sold: ' + (R.diffHeld / D >= 0 ? 'holding ahead by ' : 'paying down ahead by ') + usd(Math.abs(R.diffHeld / D)) + '.'
      : '';

    // Each scenario against the hurdle
    var rows = [{ k: 'half', label: 'Bitcoin halves over the ' + H + (H === 1 ? ' year' : ' years'), g: halfG, diff: half.diffIfSold },
                { k: 'flat', label: 'Bitcoin goes nowhere', g: 0, diff: flat.diffIfSold }]
      .concat(['floor', 'stay', 'trend', 'upper'].map(function (s) { return { k: s, label: W.name[s] + (s === 'upper' || s === 'floor' ? ' (stress test)' : ''), g: cagr(s), diff: scDiff(s) }; }));
    $('mpScenSub').innerHTML = 'Each row reruns the whole calculation with a different path for bitcoin’s price: two plain what-ifs, then the two scenarios and two stress tests from the ' + PL_LINK +
      '. The last column is how far holding bitcoin ends ahead of paying down (or behind, in blue), if sold after ' + H + (H === 1 ? ' year' : ' years') + ', after tax' + (st.display === 'real' ? ', in today’s dollars.' : ', in future dollars.');
    $('mpScenTable').innerHTML = '<thead><tr><th>Bitcoin path</th><th>Averages a year</th><th>' + (hAfter !== null ? 'Against the hurdle' : '') + '</th><th>Holding minus paying down</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var dd = r.diff / D;
        return '<tr' + (r.k === st.scenario ? ' class="mine"' : '') + '><td>' + r.label + '</td><td>' + (r.k === 'upper' ? 'n/a' + UPPER_TIP : pctS(r.g)) + '</td><td>' +
          (hAfter !== null ? (r.g > hAfter ? 'above' : 'below') : '') + '</td><td class="' + (dd > 0.5 ? 'pos' : dd < -0.5 ? 'neg' : '') + '">' + (dd > 0 ? '+' : '') + usd(dd) + '</td></tr>';
      }).join('') + '</tbody><caption>If sold after ' + H + (H === 1 ? ' year' : ' years') + ', after tax' + (st.display === 'real' ? ', today’s dollars' : '') + '. The first two rows are plain what-ifs. The other four are drawn from the ' + PL_LINK + ', not forecasts; even <em>Drifts to the floor</em> assumes bitcoin keeps to the model’s lower line, and <a href="/the-bitcoin-floor">its price has closed below that line before</a>.</caption>';

    // Bitcoin's price: the two scenarios (components/price-cases.njk;
    // DEFAULTS_POLICY_2026-10-11, version B). Each half: how far holding
    // bitcoin ends ahead of paying down, or behind, under that scenario.
    function pcVal(d) {
      var frame = st.display === 'real' ? 'in today’s dollars' : 'in future dollars', yrs = H + (H === 1 ? ' year' : ' years');
      if (Math.abs(d) < 1) return { num: 'Level', sub: 'the two households end level after ' + yrs + (hasExtra ? '' : ': there is no extra cash to compare') };
      return { num: usd(Math.abs(d)), sub: (d > 0 ? 'holding bitcoin ahead of paying down' : 'paying down ahead of holding bitcoin') + ', if sold after ' + yrs + ', after tax, ' + frame };
    }
    var pcNote = st.scenario === 'upper' ? ' A stress test, not a forecast: ' + (M.upperRecordText() || 'past cycle peaks were brief') + '.'
               : st.scenario === 'floor' ? ' A stress test: 0.42× is the channel’s floor, which price went below by 5.1% at most from 2011 to October 2026 (in 2015), and has been well below since November 2026.' : '';
    window.PriceCases.render($('pcMp'), {
      mult: mNow, selected: st.scenario, drives: 'the cards, the table, the chart and the ledger below',
      plan: { months: H * 12, phrase: 'all ' + H + (H === 1 ? ' year' : ' years'), words: H + (H === 1 ? ' year' : ' years') },
      values: { stay: pcVal(scDiff('stay') / D), trend: pcVal(scDiff('trend') / D) },
      showing: W.title[st.scenario] + ': ' + priceTxt + ' (prices before inflation).' + pcNote
    });

    // Chart
    var basis = chartCtl ? chartCtl.basis() : 'ifsold', key = basis === 'held' ? 'held' : 'ifSold';
    $('mpChartFrame').textContent = (basis === 'held' ? '(held, before any sale)' : '(if sold that year, after tax)') + (st.display === 'real' ? ', today’s dollars' : '');
    if (window.RealEstateChart) window.RealEstateChart.render('mp', {
      labels: R.rows.map(function (r) { return r.month === 0 ? 'Today' : 'Year ' + r.year; }),
      series: [
        { key: 'pay', label: 'Pay it down', style: 'house', data: R.rows.map(function (r) { return r.pay[key] / defl(r.year); }) },
        { key: 'hold', label: 'Hold bitcoin', style: 'btc', data: R.rows.map(function (r) { return r.hold[key] / defl(r.year); }) },
        { key: 'diff', label: 'Difference (hold − pay down)', style: 'diff', data: R.rows.map(function (r) { return (r.hold[key] - r.pay[key]) / defl(r.year); }) }
      ],
      fmt: usdK
    });

    // The grid
    if (window.RealEstateGrid && hasExtra) {
      var rates = [3, 5, 7].concat([v.mrate]).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
      var hors = [5, 10, 20].concat([H]).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
      var gridScen = ['flat', 'floor', 'stay', 'trend'];
      var gName = function (s) { return s === 'flat' ? 'Goes nowhere' : W.name[s]; };
      window.RealEstateGrid.render($('mpGrid'), {
        axes: [
          { id: 'rate', label: 'Scenario × mortgage rate', rows: { label: 'Scenario', items: gridScen.map(function (s) { return { label: gName(s), v: s }; }) },
            cols: { label: 'Rate', items: rates.map(function (r) { return { label: r + '%', v: r }; }) } },
          { id: 'horizon', label: 'Scenario × years', rows: { label: 'Scenario', items: gridScen.map(function (s) { return { label: gName(s), v: s }; }) },
            cols: { label: 'Years', items: hors.map(function (h) { return { label: h + ' yrs', v: h }; }) } }
        ],
        cell: function (pair, rowV, colV) {
          var over = rowV === 'flat' ? { growth: 0 } : { scenario: rowV };
          if (pair === 'rate') over.ratePct = colV; else over.horizon = colV;
          var hh = pair === 'horizon' ? colV : H;
          return M.paydownProjection(input(v, over)).diffIfSold / defl(hh);
        },
        mine: function (pair) {
          var r = gridScen.indexOf(st.scenario); if (r < 0) return null;
          var c = pair === 'rate' ? rates.indexOf(v.mrate) : hors.indexOf(H);
          return c < 0 ? null : [r, c];
        },
        ahead: ['Holding ahead', 'Paying down ahead'],
        frame: '(holding minus paying down, if sold, after tax' + (st.display === 'real' ? ', today’s dollars' : '') + ')',
        note: 'Every cell is the whole calculation rerun with one or two inputs changed and the rest as you set them. <em>Goes nowhere</em> holds bitcoin’s price flat; the other rows are paths from the ' + PL_LINK + ' (the scenarios above, and the floor stress test). Orange: holding bitcoin ends ahead; blue: paying down does. The outlined cell is yours.'
      });
    } else if ($('mpGrid')) $('mpGrid').innerHTML = '';

    // The ledger
    if (window.Ledger) {
      var cols = function (k) { return [
        { label: 'Year', unit: '', get: function (r) { return r.month === 0 ? 'Today' : 'Year ' + r.year; }, fmt: 'text' },
        { label: 'Loan still owed', unit: '$', get: function (r) { return r[k].balance / defl(r.year); }, fmt: 'usd' },
        // The engine prices bitcoin as a factor of today's price (1 today), so its
        // units are dollars at today's price; ÷ today's price gives bitcoin. Until
        // 2026-10-11 the column showed the dollars (DEFAULTS_POLICY §3, bug 3).
        { label: 'Bitcoin held', unit: '₿', get: function (r) { return r[k].units / spot; }, fmt: 'btc' },
        { label: 'Bitcoin, value', unit: '$', get: function (r) { return r[k].btcValue / defl(r.year); }, fmt: 'usd' },
        { label: 'Paid for it (sum, dollars of each year)', unit: '$', get: function (r) { return r[k].basis; }, fmt: 'usd' },
        { label: 'Interest paid (sum, dollars of each year)', unit: '$', get: function (r) { return r[k].interest; }, fmt: 'usd' },
        { label: 'If sold, after tax, less the loan', unit: '$', get: function (r) { return r[k].ifSold / defl(r.year); }, fmt: 'usd' }
      ]; };
      // The ledger's clarity additions (STYLE_GUIDE §6.49; rolled out from
      // the pair's pilot, 2026-11-25). Sentences are written from
      // RealEstateModel.paydownProjection.
      var payCols = cols('pay'), holdCols = cols('hold'), ded = R.dedRate > 0;
      var HOWC = [null,
        ['The balance after each month\u2019s interest, the scheduled payment and all of the extra cash, at the end of that year.',
         'The balance after each month\u2019s interest and the scheduled payment only, at the end of that year.'],
        ['Any of the lump sum the loan didn\u2019t need, then, once the loan is gone, the whole freed payment each month' + (ded ? ', plus the tax saved on interest' : '') + ': each less the trading cost, at that month\u2019s price.',
         'The lump sum and each month\u2019s extra cash' + (ded ? ', plus the tax saved on interest' : '') + ', less the trading cost, at that month\u2019s price on your scenario.'],
        ['Bitcoin held times the scenario\u2019s price at the end of that year.', 'Bitcoin held times the scenario\u2019s price at the end of that year.'],
        ['The dollars put into bitcoin to date. The tax on a sale is worked out against this.', 'The dollars put into bitcoin to date. The tax on a sale is worked out against this.'],
        ['Each month\u2019s balance times the monthly mortgage rate, added up to date.', 'Each month\u2019s balance times the monthly mortgage rate, added up to date.'],
        ['Bitcoin\u2019s value, less the trading cost and the tax on its gain, less the loan still owed.', 'Bitcoin\u2019s value, less the trading cost and the tax on its gain, less the loan still owed.']];
      HOWC.forEach(function (h, n) { if (h) { payCols[n].how = h[0]; holdCols[n].how = h[1]; } });
      var sold = key !== 'held', bu = (sold ? 'if sold that year, after tax' : 'held, before any sale') + (st.display === 'real' ? ', today\u2019s $' : '');
      var sideCols = [
        payCols[0],
        { label: 'Pay it down', unit: bu, get: function (r) { return r.pay[key] / defl(r.year); }, fmt: 'usd', how: sold ? 'The Pay it down tab\u2019s last column for that year.' : 'Bitcoin\u2019s value minus the loan still owed, before any sale.' },
        { label: 'Hold bitcoin', unit: bu, get: function (r) { return r.hold[key] / defl(r.year); }, fmt: 'usd', how: sold ? 'The Hold bitcoin tab\u2019s last column for that year.' : 'Bitcoin\u2019s value minus the loan still owed, before any sale.' },
        { label: 'Difference', unit: 'holding minus paying down', get: function (r) { return (r.hold[key] - r.pay[key]) / defl(r.year); }, fmt: 'usd', how: 'Hold bitcoin minus Pay it down, in the same row. The chart\u2019s difference line.' },
        { label: 'Ahead', unit: '', fmt: 'text', get: function (r) { var d = r.hold[key] - r.pay[key]; return Math.abs(d) < 0.5 ? 'level' : d > 0 ? 'holding' : 'paying down'; } }];
      var tpI = i.tp || {};
      var IN = [['Loan balance', usd(v.bal)], ['Mortgage rate', v.mrate + '%'], ['Years left on the loan', String(v.yrsleft)], ['Scheduled payment', usd(R.payment) + ' a month'],
        ['Extra cash', usd(v.extra) + ' a month'], ['Lump sum today', usd(v.lump)], ['Years compared', String(H)],
        ['Bitcoin scenario', W.name[st.scenario]], ['Bitcoin today', usd(typeof TODAY_PRICE === 'number' ? TODAY_PRICE : 0)], ['Trading cost on bitcoin', v.btctx + '% each way'],
        ['Tax on a sale', tpI.taxRegime === 'none' ? 'no capital-gains tax' : tpI.taxRegime === 'custom' ? 'your own rates' : 'US rules, married filing jointly, ' + tpI.federalBracketPct + '% bracket, state: ' + (tpI.stateCode === 'OTHER' ? 'other' : tpI.stateCode)],
        ['Mortgage interest', ded ? 'deducted; the tax saved buys bitcoin' : 'not deducted'],
        ['Dollars shown', st.display === 'real' ? 'today\u2019s, at ' + inflPct() + '% inflation' : 'each year\u2019s']];
      if (v.acct && v.acct !== 'taxable') IN.push(['Bitcoin held in', 'a tax-advantaged account']);
      window.Ledger.render($('mpLedger'), {
        inputs: IN.map(function (m) { return { label: m[0], value: m[1] }; }),
        note: 'Year by year, ' + (st.display === 'real' ? 'in today’s dollars (each year divided by inflation to then)' : 'in each year’s dollars') + '. Bitcoin held is in bitcoin, at the scenario’s price path from today’s price.',
        tabs: [{ id: 'pay', label: 'Pay it down', columns: payCols, rows: R.rows }, { id: 'hold', label: 'Hold bitcoin', columns: holdCols, rows: R.rows },
               { id: 'side', label: 'Side by side', columns: sideCols, rows: R.rows }],
        final: { cols: ['Pay it down', 'Hold bitcoin'], rows: [
          { label: 'Bitcoin, value', values: [e.pay.btcValue / D, e.hold.btcValue / D], how: 'Each side\u2019s bitcoin held at the end, times the scenario\u2019s price then.' },
          { label: 'Trading cost on a sale', values: [-e.pay.btcValue * v.btctx / 100 / D, -e.hold.btcValue * v.btctx / 100 / D], how: 'The trading cost rate times the bitcoin\u2019s value.' },
          { label: 'Tax on the gain', values: [-e.pay.tax / D, -e.hold.tax / D], how: 'Under your tax settings, on the sale proceeds minus what was paid for the bitcoin.' },
          { label: 'Loan still owed', values: [-e.pay.balance / D, -e.hold.balance / D], how: 'Each side\u2019s loan balance at the end.' },
          { label: 'If sold, after tax, less the loan', values: [e.pay.ifSold / D, e.hold.ifSold / D], strong: true,
            card: 'The headline above is the difference between these two figures', how: 'Bitcoin\u2019s value minus the trading cost, the tax and the loan.' }
        ] },
        csv: { filename: 'bitcoin-vs-paying-down-the-mortgage.csv', meta: [
          ['Loan balance', v.bal], ['Mortgage rate %', v.mrate], ['Years left', v.yrsleft], ['Extra a month', v.extra], ['Lump sum', v.lump],
          ['Years compared', H], ['Scenario', W.name[st.scenario]], ['Bitcoin today', Math.round(typeof TODAY_PRICE === 'number' ? TODAY_PRICE : 0)],
          ['Dollars', st.display === 'real' ? 'today’s, inflation ' + inflPct() + '%' : 'nominal'], ['Hurdle after tax %', hAfter === null ? '' : (hAfter * 100).toFixed(2)]
        ] }
      });
    }

    renderHistory(hAfter, H);
    writeUrl();
  }

  // ─── the record ───
  function renderHistory(h, H) {
    var t = $('mpHistTable'); if (!t) return;
    if (h === null) { t.innerHTML = ''; $('mpHistRate').textContent = 'the hurdle'; return; }
    $('mpHistRate').textContent = pct(h) + ' a year, your hurdle';
    var lens = [1, 3, 5, 10]; if (lens.indexOf(H) < 0) lens.push(H); lens.sort(function (a, b) { return a - b; });
    var any = null;
    var tipP = '<span class="help-tip" tabindex="0">?<span class="tip-content">Every start month from January 2011 that has a full period of this length after it, each ending at a later month-end close. The periods overlap, so they are not independent tries.</span></span>';
    t.innerHTML = '<thead><tr><th>Length of period</th><th>Periods tested' + tipP + '</th><th>Beat ' + pct(h) + ' a year</th><th>Worst yearly average</th></tr></thead><tbody>' +
      lens.map(function (n) {
        var x = M.hurdleHistory(h, n); if (!x || !x.count) return '<tr><td>' + n + ' years</td><td colspan="3">Too few months in the record</td></tr>';
        any = any || x;
        if (n === 1) {
          $('mpHistWorst1').textContent = 'about ' + Math.round(-x.worst * 100) + '%';
          $('mpHistShort').textContent = 'One-year periods fell short ' + Math.round((1 - x.share) * 100) + '% of the time';
        }
        return '<tr' + (n === H ? ' class="mine"' : '') + '><td>' + n + (n === 1 ? ' year' : ' years') + (n === H ? ' (yours)' : '') + '</td><td>' + x.count + '</td><td>' + Math.round(x.share * 100) + '%</td><td>' + pctS(x.worst) + '</td></tr>';
      }).join('') + '</tbody>';
    if (any) $('mpHistSpan').textContent = any.first.slice(0, 4) + ' to ' + any.last;
    // When the reader's periods began, and at what prices (claims read
    // 2026-10-03): a long record that never failed all starts early.
    var S = typeof BTC_MONTHLY !== 'undefined' ? BTC_MONTHLY : null, k = Math.round(H * 12), el = $('mpHistStarts');
    if (el) {
      if (S && S.length > k) {
        var starts = S.slice(0, S.length - k), lo = Infinity, hi = 0;
        starts.forEach(function (r) { lo = Math.min(lo, r[1]); hi = Math.max(hi, r[1]); });
        var mon = function (ym) { return new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }); };
        var price = function (p) { return p < 1 ? 'under $1' : usd(p); };
        el.textContent = ' The ' + H + '-year' + ' periods all began between ' + mon(starts[0][0]) + ' and ' + mon(starts[starts.length - 1][0]) + ', when bitcoin cost from ' + price(lo) + ' to ' + price(hi) + '.';
      } else el.textContent = '';
    }
  }

  // ─── URL (this page's own names; the carried ones go through RealEstateCarry) ───
  var touched = false;
  function writeUrl() {
    if (!touched || !window.history || !window.history.replaceState) return;
    var v = lastV, p = new URLSearchParams(window.location.search);
    function put(k, x, d) { if (x === d || String(x) === String(d)) p.delete(k); else p.set(k, String(x)); }
    put('bal', Math.round(v.bal), DEF.bal); put('mrate', v.mrate, DEF.mrate); put('yrsleft', v.yrsleft, DEF.yrsleft);
    put('extra', Math.round(v.extra), DEF.extra); put('lump', Math.round(v.lump), DEF.lump);
    put('acct', v.acct, DEF.acct); put('ded', v.ded ? '1' : '0', '0');
    var qs = p.toString(), url = window.location.pathname + (qs ? '?' + qs : '') + window.location.hash;
    if (url !== window.location.pathname + window.location.search + window.location.hash) window.history.replaceState(null, '', url);
  }
  (function readUrl() {
    var p = new URLSearchParams(window.location.search), v = {};
    function n(k) { if (p.has(k)) { var x = parseFloat(p.get(k)); if (isFinite(x)) v[k] = x; } }
    n('bal'); n('mrate'); n('yrsleft'); n('extra'); n('lump');
    if (p.has('acct')) v.acct = p.get('acct');
    if (p.has('ded')) v.ded = p.get('ded') === '1';
    setInputs(v);
  })();

  // ─── wiring ───
  ['bal', 'mrate', 'yrsleft', 'extra', 'lump', 'horizon', 'tx'].forEach(function (k) {
    var x = el[k]; if (!x) return;
    x.addEventListener('change', function () {
      var v = readInputs();
      var map = { bal: 'bal', mrate: 'mrate', yrsleft: 'yrsleft', extra: 'extra', lump: 'lump', horizon: 'horizon', tx: 'btctx' };
      var val = v[map[k]];
      x.value = (k === 'bal' || k === 'extra' || k === 'lump') ? grouped(val) : val;
      touched = true; render();
    });
    x.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') x.blur(); });
  });
  ['bracket', 'state', 'tax', 'acct', 'ded'].forEach(function (k) { el[k].addEventListener('change', function () { touched = true; render(); }); });
  window.PriceCases.bind($('pcMp'), function (k) { st.scenario = k; picked = true; touched = true; render(); });
  document.querySelectorAll('[data-display]').forEach(function (b) {
    b.addEventListener('click', function () {
      st.display = b.getAttribute('data-display');
      document.querySelectorAll('[data-display]').forEach(function (x) { var on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      touched = true; render();
    });
  });
  function syncDisplayButtons() {
    document.querySelectorAll('[data-display]').forEach(function (x) { var on = x.getAttribute('data-display') === st.display; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  if (window.ModelingAssumptions && window.ModelingAssumptions.subscribe) window.ModelingAssumptions.subscribe(function () { render(); });

  if (window.RealEstateCarry) window.RealEstateCarry.register({
    read: function () { var v = lastV || readInputs(); return { horizon: v.horizon, btctx: v.btctx, pscenario: st.scenario, displaymode: st.display, tax: v.tax, bracket: v.bracket, state: v.state }; },
    apply: function (vals) { setInputs(vals); syncDisplayButtons(); },
    writeUrl: true,
    scenarioPicked: function () { return picked; }
  });
  syncDisplayButtons();

  // The live price arrives after first render: the scenarios start from it.
  render();
  if (typeof fetchTodayPrice === 'function') fetchTodayPrice(function (price) { if (price > 0) { window.TODAY_PRICE = price; render(); } });

  // ─── QA (console: mpQA()) ───
  window.mpQA = function () {
    var v = readInputs(), out = [];
    out.push(['ledger: clarity additions', !!(window.Ledger && window.Ledger.check($('mpLedger')))]);
    var z = M.paydownProjection(input(v, { extra: 0, lump: 0, growth: 0.3 }));
    out.push(['no extra cash: households identical', Math.abs(z.diffIfSold) < 1e-6 && Math.abs(z.diffHeld) < 1e-6]);
    var h = M.paydownHurdle(input(v));
    if (h !== null) { var lv = M.paydownProjection(input(v, { growth: h })); out.push(['at the hurdle: level', Math.abs(lv.diffIfSold) < 0.01]); }
    var nt = M.paydownProjection(input(v, { growth: 0, btcTxPct: 0, tp: M.bvreTaxProfile({ taxRegime: 'none' }) }));
    out.push(['no tax, no cost, flat: holding trails by the interest saved', Math.abs(nt.diffIfSold + (nt.end.hold.interest - nt.end.pay.interest)) < 0.01]);
    var ok = out.every(function (x) { return x[1]; });
    if (window.console) console.table(out.map(function (x) { return { check: x[0], pass: x[1] }; }));
    return { ok: ok, checks: out };
  };
})();
