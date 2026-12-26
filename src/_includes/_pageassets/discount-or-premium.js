/* =============================================================
   Discount, or Premium? — page script

   One two-sided lens: where is bitcoin right now relative to its
   long-run Power Law trend (a discount below 1×, a premium above),
   and what does RETURNING to trend imply for annualised return?

   The editorial spine is symmetry. The same arithmetic runs both
   directions with no branching: below trend it produces an elevated
   implied CAGR, above trend a depressed or negative one. It would
   have said harsh things at every past top, and the backtest section
   shows exactly that — computed from the model, not asserted.

   Reads PL_A/PL_B/PL_FLOOR + GENESIS_TS + plPrice + TODAY_DAYS/
   TODAY_PRICE + fetchTodayPrice + todayPriceIsLive/todayPriceNote
   from shared/power-law-data.js. NO new constants and no new data
   dependency: every figure is the canonical trend re-expressed in
   CAGR terms, recomputed live on each load.

   Guardrails enforced here (design doc §5) — these are structural,
   not cosmetic:
     • The implied CAGR is never written without the at-trend baseline
       and the never-reverts line, which live in the same render pass.
     • "discount" only when m < 1, "premium" only when m > 1; between
       0.95× and 1.05× the copy says "roughly at trend" and the delta
       row reads ~0 rather than manufacturing drama at the boundary.
     • The at-the-floor line renders only while m <= PL_FLOOR*1.05 and
       removes itself when the state changes.
     • Fallback prices are labelled with their date ("as of Sep 12"), never
       "live" (dated 2026-09-29; it read "latest monthly data" before).
   ============================================================= */
(function () {
  if (typeof PL_DATA === 'undefined' || typeof plPrice !== 'function') return;
  if (!window.ReversionDurations) return;   // shared/reversion-durations.js must load first
  if (!window.ReturnWindow) return;         // shared/return-window.js must load first
  var RW = window.ReturnWindow;

  // ── Palette (shared conventions) ──
  var AMBER = '#e09422', BLUE = '#6db3d4', MUTED = '#877e6f', MUTED_LINE = '#7a7367', DIM = '#9a9080';

  // ── Horizon bounds: 6 months – 5 years, in whole months ──
  var MIN_M = 6, MAX_M = 60, YEAR_D = 365.25;

  // ── Near-trend dead-band: no "discount"/"premium" language inside it ──
  // Read from the shared module since the duration scan was extracted, so the
  // word this page prints and the band that scan hides inside cannot diverge.
  var NEAR_LO = window.ReversionDurations.NEAR_LO, NEAR_HI = window.ReversionDurations.NEAR_HI;

  var state = { months: 36 };
  var livePrice = null, liveSource = 'seed';

  // Optional holdings (BTC). Privacy fence (design doc §9 Phase 2): this value
  // lives HERE and nowhere else — never written to the URL, sessionStorage,
  // localStorage, or any network request. syncUrl() below only ever writes ?y=.
  var holdings = 0;
  var MAX_BTC = 21000000;

  /* ?mult= — SHAREABLE POSITIONS (JM, 2026-09-05).

     Wait-or-Deploy and How Much Cash already take `?pos=` because they have a
     position SLIDER to preset. This page has no such control: its position is
     whatever the market is doing. So the shareable form here is `?mult=`, a
     hypothetical multiple of trend, and it works by substituting the price the
     whole page reads from.

     THREE FENCES, because overriding the live price is exactly the thing the
     labelling canon exists to prevent:
       1. READ-ONLY. Nothing writes ?mult= back into the URL. It is a link you
          are given, never a state the page talks you into; dragging the
          horizon slider still writes ?y= and leaves ?mult= untouched.
       2. NEVER LABELLED LIVE. `hypothetical` suppresses the live dot and the
          live wording everywhere they appear, and the status strip states the
          substitution outright with a route back to today.
       3. EXPLORATION, NOT RECOMMENDATION. A position is not an argument; the
          page's verdict language is unchanged and no copy branches on the
          fact that the multiple was supplied rather than observed. */
  var hypoMult = null;   // set once, from the URL, before first render
  function hypothetical() { return hypoMult != null; }
  function price() {
    if (hypoMult != null) return hypoMult * plPrice(TODAY_DAYS);
    return livePrice != null ? livePrice : TODAY_PRICE;
  }
  function trendToday() { return plPrice(TODAY_DAYS); }
  function multiple() { return price() / trendToday(); }

  // Core arithmetic. Both use the same shape — the only difference is the
  // denominator: today's PRICE for the reversion case, today's TREND for the
  // baseline. That symmetry is why no branching is needed for premiums.
  function revCAGR(y) { return Math.pow(plPrice(TODAY_DAYS + YEAR_D * y) / price(), 1 / y) - 1; }
  function trendCAGR(y) { return Math.pow(plPrice(TODAY_DAYS + YEAR_D * y) / trendToday(), 1 / y) - 1; }

  // ── Format helpers ──
  function pct0(v) { return Math.round(v * 100) + '%'; }
  function signPct0(v) { var r = Math.round(v * 100); return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r) + '%'; }
  function money(v) {
    if (v >= 1e6) return '$' + (v / 1e6).toFixed(2) + 'M';
    if (v >= 1e3) return '$' + Math.round(v / 1e3) + 'K';
    return '$' + Math.round(v).toLocaleString();
  }
  function moneyFull(v) { return '$' + Math.round(v).toLocaleString(); }
  function fmtHorizon(months) {
    if (months < 12) return months + ' months';
    var y = months / 12;
    return (months % 12 === 0) ? y + (y === 1 ? ' year' : ' years') : y.toFixed(1) + ' years';
  }

  // ── Two-sided vocabulary. The ONLY place discount/premium words are
  //    chosen, so the boundary rule cannot drift between call sites. ──
  function stance(m) {
    if (m < NEAR_LO) return 'discount';
    if (m > NEAR_HI) return 'premium';
    return 'at-trend';
  }

  // ════════ THE EMBLEM — live status strip ════════
  function renderStatus() {
    var p = price(), t = trendToday(), m = multiple(), s = stance(m);

    var elPrice = document.getElementById('dpPrice');
    var elTrend = document.getElementById('dpTrend');
    var elMult = document.getElementById('dpMult');
    var elMultSub = document.getElementById('dpMultSub');
    var elPriceSub = document.getElementById('dpPriceSub');
    var elMeta = document.getElementById('dpStatusMeta');

    if (elPrice) elPrice.textContent = moneyFull(p);
    if (elTrend) elTrend.textContent = moneyFull(t);
    if (elMult) elMult.textContent = m.toFixed(2) + '×';

    if (elPriceSub) {
      elPriceSub.textContent = hypothetical() ? 'A position you supplied — not the market price today.'
        : todayPriceIsLive(liveSource)
        ? 'Live spot price.'
        : 'Price as of ' + lastSampleDateShort() + ' — the live price did not load.';
    }

    if (elMultSub) {
      /* "Bitcoin IS TRADING at…" is a claim about the market, and under a
         supplied ?mult= it would be false — the whole point of the fence.
         The subject changes to the position itself; the arithmetic does not. */
      // "a 80% premium" — an 8 or an 11 takes "an". Pre-existing, and more
      // visible now that a supplied position can land on any multiple.
      function art(n) { var d = String(Math.round(n * 100)); return (d[0] === '8' || d.slice(0, 2) === '11') ? 'an' : 'a'; }
      var subj = hypothetical() ? 'This position is ' : 'Bitcoin is trading at ';
      if (s === 'discount') {
        elMultSub.innerHTML = subj + art(1 - m) + ' <strong>' + pct0(1 - m) + ' discount</strong> to its long-run trend.';
      } else if (s === 'premium') {
        elMultSub.innerHTML = subj + art(m - 1) + ' <strong>' + pct0(m - 1) + ' premium</strong> to its long-run trend.';
      } else {
        elMultSub.innerHTML = (hypothetical() ? 'This position is' : 'Bitcoin is') +
          ' <strong>roughly at trend</strong> — neither a meaningful discount nor a premium.';
      }
    }

    // Per-coin dollar gap beneath the multiple verdict. No holdings needed.
    // Hidden inside the near-trend dead band — same 0.95–1.05× boundary as the
    // verdict. gap = |trend − price|; its provenance is the price's (live/fallback).
    var elGap = document.getElementById('dpGapLine');
    if (elGap) {
      if (s === 'at-trend') {
        elGap.hidden = true;
      } else {
        var gap = Math.abs(t - p);
        elGap.innerHTML = 'That’s ≈ <strong>' + moneyFull(gap) + '</strong> per coin '
          + (p < t ? 'below' : 'above') + ' what the trend puts bitcoin at today.';
        elGap.hidden = false;
      }
    }

    if (elMeta) {
      elMeta.textContent = (hypothetical() ? 'Hypothetical: ' : todayPriceIsLive(liveSource) ? 'Live: ' : 'As of ' + lastSampleDateShort() + ': ')
        + moneyFull(p) + ' · ' + m.toFixed(2) + '× trend · recomputed every page load.';
    }

    // Live pulse dot — honesty guardrail, not decoration: shown ONLY when the
    // fetch actually resolved to a live spot price, hidden on the monthly-data
    // fallback so the pulse can never imply liveness it doesn't have.
    var liveDot = document.getElementById('dpLiveDot');
    // The pulse means LIVE. A supplied position is never live, whatever the
    // fetch did, so the dot is suppressed before the fetch is even consulted.
    if (liveDot) liveDot.hidden = hypothetical() || !todayPriceIsLive(liveSource);

    // The hypothetical banner — stated, with the route back to the real read.
    var hypoNote = document.getElementById('dpHypoNote');
    if (hypoNote) {
      hypoNote.hidden = !hypothetical();
      if (hypothetical()) hypoNote.innerHTML =
        'You are reading this page at a <strong>supplied</strong> position of <strong>' + m.toFixed(2) +
        '&times; trend</strong>, not at today&rsquo;s market price. Every figure below follows from that ' +
        'substitution. <a href="/discount-or-premium">See today&rsquo;s actual reading &rarr;</a>';
    }

    // At-the-floor honesty line — conditional, self-removing.
    var floorNote = document.getElementById('dpFloorNote');
    if (floorNote) {
      floorNote.hidden = !(m <= PL_FLOOR * 1.05);
      // Same fence as the stance line: the shipped wording asserts that bitcoin
      // is CURRENTLY at the bottom of the channel, which a supplied position
      // must not claim. Only the subject changes.
      var fl = floorNote.querySelector('.dp-floor-subj');
      if (fl) fl.textContent = hypothetical() ? 'This position sits' : 'Bitcoin is currently';
      // Below-floor state (STYLE_GUIDE §12): "at the bottom" is false once the
      // position is under the floor line itself.
      var wh = floorNote.querySelector('.dp-floor-where');
      if (wh) wh.textContent = (m < PL_FLOOR * 0.99) ? 'below the floor of its historical channel' : 'at the bottom of its historical channel';
    }
  }

  // ════════ THE INTERACTIVE ════════
  function renderCalc() {
    var y = state.months / 12, m = multiple(), s = stance(m);
    var rev = revCAGR(y), tr = trendCAGR(y), delta = rev - tr;

    var elH = document.getElementById('dpHorizonReadout');
    if (elH) elH.innerHTML = 'Reverting to trend over <strong>' + fmtHorizon(state.months) + '</strong>';

    /* STYLE_GUIDE §10.3.1 — annualise only a year or more; below that report
       the TOTAL move over the window. The slider still runs from six months,
       deliberately: the fix is the RENDERING RULE, not a raised floor, so a
       ?y= link a reader has already shared keeps landing where it landed.
       What changes is what the card says at those horizons. Before this, at a
       floor-adjacent position the six-month setting printed ~411% a year —
       correct arithmetic, and a figure that reads as a forecast the moment it
       leaves the page in a screenshot. */
    /* The DECISION comes from shared/return-window.js so this page, the
       Dashboard and the Rundown cannot drift on it; the WORDING stays here,
       because each page says it in its own voice. That split is the point of
       the extraction — the Dashboard's near-miss came from a call site
       deciding for itself, not from a call site phrasing for itself. */
    var subYear = !RW.mayAnnualise(state.months);
    var revTotal = RW.read(state.months, price()).total / 100;
    var trTotal = RW.read(state.months, trendToday()).total / 100;

    var elCap = document.getElementById('dpRevCap');
    var elRev = document.getElementById('dpRevNum');
    var elRevSub = document.getElementById('dpRevSub');
    var elTr = document.getElementById('dpTrendNum');
    var elTrSub = document.getElementById('dpTrendSub');
    if (elCap) elCap.textContent = subYear ? 'Implied return if it reverts by ' + horizonDateLabel() : 'Implied CAGR if it reverts';
    if (elRev) elRev.textContent = subYear ? signPct0(revTotal) : signPct0(rev);
    if (elTr) elTr.textContent = subYear ? signPct0(trTotal) : signPct0(tr);
    if (elRevSub) elRevSub.textContent = subYear
      ? 'in total over ' + fmtHorizon(state.months) + ', if price returns to trend by ' + horizonDateLabel() + ' — not an annual rate'
      : 'per year, if price returns to trend by ' + horizonDateLabel();
    if (elTrSub) elTrSub.textContent = subYear
      ? 'in total over the same window for someone who bought AT trend — the trend’s own growth, not annualized'
      : 'per year for someone who bought AT trend — the trend’s own growth, annualized from today to ' + horizonDateLabel() + '. This rate declines as the horizon extends.';

    // Per-holdings dollar lines — shown only when a stack is entered; the empty
    // state leaves both cards exactly as before. Values are algebraically the
    // same ratios the CAGRs above are built from, so they can't disagree (the
    // self-consistency gate, design doc §9 Phase 2, verifies this). Their $
    // provenance is the live/fallback price they derive from.
    var elRevMoney = document.getElementById('dpRevMoney');
    var elTrMoney = document.getElementById('dpTrendMoney');
    if (holdings > 0) {
      var hzTrend = plPrice(TODAY_DAYS + YEAR_D * y); // trend price at the horizon
      var stackToday = holdings * price();
      var stackAtTrend = holdings * hzTrend;                 // reverts to trend
      var stackNeverChanges = holdings * m * hzTrend;        // multiple held fixed
      if (elRevMoney) {
        elRevMoney.innerHTML = 'Your stack: <strong>' + moneyFull(stackToday) + '</strong> today &rarr; <strong>'
          + moneyFull(stackAtTrend) + '</strong> at trend on ' + horizonDateLabel() + '.';
        elRevMoney.hidden = false;
      }
      if (elTrMoney) {
        elTrMoney.innerHTML = '&rarr; <strong>' + moneyFull(stackNeverChanges)
          + '</strong> if the multiple never changes.';
        elTrMoney.hidden = false;
      }
    } else {
      if (elRevMoney) { elRevMoney.hidden = true; elRevMoney.textContent = ''; }
      if (elTrMoney) { elTrMoney.hidden = true; elTrMoney.textContent = ''; }
    }

    // Uplift (below trend) / drag (above trend) — same subtraction both ways.
    var elDelta = document.getElementById('dpDelta');
    if (elDelta) {
      var cls = 'dp-delta ', txt;
      if (s === 'at-trend' || Math.abs(delta) < 0.015) {
        cls += 'dp-delta-flat';
        txt = 'Price is roughly at trend, so reversion adds <strong>almost nothing</strong> either way — the two figures above are essentially the same number.';
      } else if (delta > 0) {
        cls += 'dp-delta-up';
        // §10.3.1 again: the gap between the two cards must be expressed on
        // the same basis the cards are, or the three numbers do not reconcile.
        txt = subYear
          ? 'The discount is worth an <strong>additional ' + signPct0(revTotal - trTotal) + ' in total</strong> over the at-trend baseline for your chosen window — this is what makes buying below trend buying at a <strong>discount</strong>.'
          : 'The discount is worth an <strong>additional uplift of ' + signPct0(delta) + '/yr</strong> over the at-trend baseline for your chosen horizon — this is what makes buying below trend buying at a <strong>discount</strong>.';
      } else {
        cls += 'dp-delta-down';
        txt = subYear
          ? 'The premium is a <strong>drag of ' + signPct0(revTotal - trTotal) + ' in total</strong> against the at-trend baseline — reverting from a premium means ending below where the trend’s own growth would have put you, over your chosen window.'
          : 'The premium is a <strong>drag of ' + signPct0(delta) + '/yr</strong> against the at-trend baseline — reverting from a premium means a lower CAGR than the trend’s own, over your chosen horizon.';
      }
      elDelta.className = cls;
      elDelta.innerHTML = txt;
    }

    // The never-reverts case — permanent UI. Uses the trend slope at the SAME
    // horizon so the reader is comparing like with like.
    var elNever = document.getElementById('dpNever');
    if (elNever) {
      elNever.innerHTML = '<span class="dp-never-tag">And if it never reverts</span> '
        + 'If the multiple simply stays where it is, you earn the trend’s own slope — '
        /* §10.3.1 (2026-09-23): below a year this sentence annualised too,
           two paragraphs after the chart caption tells the reader that below
           a year the page reports a total instead of a rate. Same basis as
           the cards and the uplift line above. */
        + (subYear
            ? 'about <strong>' + signPct0(trTotal) + ' in total</strong> over this window, a pace that itself slows as bitcoin matures (see below). '
            : 'about <strong>' + signPct0(tr) + '/yr</strong> annualized over this horizon, a rate that itself declines as bitcoin matures (see below). ')
        + 'That is the assumption-free case. '
        /* Enumerated by state (2026-11-21). "The floor has held for the length
           of the record" went false in November 2026, when price fell below it;
           the record is dated instead, and under the floor the sentence says the
           position is already there. */
        + (m < PL_FLOOR
            ? 'The multiple can also <em>fall further</em>. This position is already below the ' + PL_FLOOR.toFixed(2)
              + '× floor, which through October 2026 price went beneath only briefly; '
              + '<a href="/the-bitcoin-floor#the-tripwire">The Bitcoin Floor</a> reports the test for a break of the floor, which was met on 19 December 2026.'
            : 'The multiple can also <em>fall further</em>: through October 2026 price went beneath the ' + PL_FLOOR.toFixed(2)
              + '× floor only briefly, which is evidence, not a guarantee.');
    }

    updateChart();
    syncUrl();
  }

  function horizonDateLabel() {
    var d = new Date((GENESIS_TS + (TODAY_DAYS + YEAR_D * state.months / 12) * 86400) * 1000);
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  // The reversion path's name — the date it assumes reversion completes by.
  // Recomputed wherever it appears (legend + tooltip) so it tracks the slider.
  function glideLabel() { return 'If it reverts by ' + horizonDateLabel(); }

  // ════════ CHART — two views (design doc §9 Phase 3) ════════
  // Rate view: implied CAGR vs horizon (Phase 1/2 behaviour, unchanged). Price
  // view: price on a log axis over the whole channel, with the glide path the
  // slider implies. The Chart.js instance is rebuilt on toggle; the slider state
  // is shared across both views. `view` is NOT URL-persisted (default Rate).
  var chart = null;
  var view = 'rate';                      // 'rate' | 'price'
  var PULSE = '#F7931A', RED = '#c0392b'; // live-price accent + floor/low red
  /* The rate view is a chart OF ANNUALISED RATES, so §10.3.1 binds its domain
     as much as it binds the cards: a curve running down to six months puts a
     ~411% point on a public axis, and a data point is published the same way
     a sentence is. The curve therefore starts at twelve months.

     The SLIDER still runs from six — it is not a raised floor, and below a
     year the readout switches to a total return. The chart says so rather
     than silently cropping, because a reader who drags into the sub-year
     region needs to know why the line does not follow them. */
  var ANN_MIN_M = RW.MIN_MONTHS;   // the shared floor, so chart and readout cannot disagree
  function curves() {
    var rev = [], tr = [], mo;
    for (mo = ANN_MIN_M; mo <= MAX_M; mo++) {
      var y = mo / 12;
      rev.push({ x: y, y: revCAGR(y) * 100 });
      tr.push({ x: y, y: trendCAGR(y) * 100 });
    }
    return { rev: rev, tr: tr };
  }
  function markerPlugin() {
    return {
      id: 'dpMarker',
      afterDatasetsDraw: function (c) {
        var y = state.months / 12;
        var xS = c.scales.x, yS = c.scales.y, ctx = c.ctx;
        var px = xS.getPixelForValue(y), py = yS.getPixelForValue(revCAGR(y) * 100);
        if (!isFinite(px) || !isFinite(py)) return;
        ctx.save();
        ctx.beginPath(); ctx.moveTo(px, c.chartArea.top); ctx.lineTo(px, c.chartArea.bottom);
        ctx.strokeStyle = 'rgba(242,238,232,0.25)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = AMBER; ctx.fill();
        ctx.strokeStyle = '#0a0908'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
      }
    };
  }
  function buildRateChart() {
    var el = document.getElementById('dpChart');
    if (!el || typeof Chart === 'undefined') return;
    var c = curves();
    chart = new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        datasets: [
          { label: 'Implied CAGR if it reverts to trend', data: c.rev, borderColor: AMBER, backgroundColor: AMBER, borderWidth: 2.2, pointRadius: 0, tension: 0.25, fill: false },
          { label: 'At-trend implied CAGR (never reverts)', data: c.tr, borderColor: BLUE, backgroundColor: BLUE, borderWidth: 1.8, borderDash: [5, 4], pointRadius: 0, tension: 0.25, fill: false }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, parsing: false, animation: { duration: 0 },
        interaction: { intersect: false, mode: 'index' },
        layout: { padding: { top: 14, right: 10 } },
        scales: {
          x: {
            type: 'linear', min: ANN_MIN_M / 12, max: MAX_M / 12,
            title: { display: true, text: 'Years to revert to trend', color: MUTED, font: { family: 'Inter, sans-serif', size: 11 } },
            grid: { color: 'rgba(224,148,34,0.05)' },
            ticks: { color: MUTED, font: { family: 'Inter, sans-serif', size: 11 }, callback: function (v) { return v + 'y'; } }
          },
          y: {
            grid: { color: 'rgba(224,148,34,0.06)' },
            ticks: { color: MUTED, font: { family: 'Inter, sans-serif', size: 11 }, callback: function (v) { return Math.round(v) + '%'; } }
          }
        },
        plugins: {
          legend: { display: true, position: 'top', labels: { color: DIM, font: { size: 10 }, usePointStyle: true, pointStyle: 'line', boxWidth: 22, padding: 9 } },
          tooltip: {
            backgroundColor: 'rgba(20,17,13,0.95)', borderColor: 'rgba(224,148,34,0.30)', borderWidth: 1,
            titleColor: '#ece4d6', bodyColor: '#ccc6b8', padding: 10,
            callbacks: {
              title: function (it) { return it.length ? 'Reverting over ' + it[0].parsed.x.toFixed(1) + ' years' : ''; },
              label: function (it) { return it.dataset.label + ': ' + Math.round(it.parsed.y) + '%/yr'; },
              // The trend price at the hovered horizon (always), and the stack's
              // value at trend then (only when a stack is entered). $ provenance
              // is the live/fallback spot the reversion figures derive from.
              afterBody: function (items) {
                if (!items || !items.length) return '';
                var tp = plPrice(TODAY_DAYS + YEAR_D * items[0].parsed.x);
                var lines = ['Trend price then: ' + moneyFull(tp)];
                if (holdings > 0) lines.push('Your stack at trend: ' + moneyFull(holdings * tp));
                return lines;
              }
            }
          }
        }
      },
      plugins: [markerPlugin()]
    });
  }
  function updateRateChart() {
    var c = curves();
    chart.data.datasets[0].data = c.rev;
    chart.data.datasets[1].data = c.tr;
    chart.update('none');
  }

  // ---- PRICE VIEW ----
  // Canonical cycle lows (same anchors as the backtest) and the days where price
  // later regained trend (≈May 2017 / May 2019 / Mar 2024) — subtle highlights.
  var LOW_MARKERS = [{ d: 2202, p: 180 }, { d: 3633, p: 3183 }, { d: 5070, p: 15476 }];
  var REGAIN_DAYS = [3062, 3784, 5548];

  function dayToDate(d) {
    return new Date((GENESIS_TS + d * 86400) * 1000)
      .toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  function priceTick(v) {
    if (v >= 1e6) return '$' + (v / 1e6) + 'M';
    if (v >= 1e3) return '$' + (v / 1e3) + 'K';
    return '$' + v;
  }
  // Static channel series over the full record + 5 years, so every slider horizon
  // fits without a rescale. x = days since genesis; y = USD (log axis).
  function priceStatic() {
    var minD = PL_DATA[0][0], maxD = TODAY_DAYS + YEAR_D * 5, i;
    var hist = [];
    for (i = 0; i < PL_DATA.length; i++) hist.push({ x: PL_DATA[i][0], y: PL_DATA[i][1] });
    var trend = [], floor = [], ceil = [], N = 160;
    for (i = 0; i <= N; i++) {
      var d = minD + (maxD - minD) * i / N;
      trend.push({ x: d, y: plPrice(d) });
      floor.push({ x: d, y: PL_FLOOR * plPrice(d) });
      ceil.push({ x: d, y: PL_CEIL * plPrice(d) });
    }
    var lows = LOW_MARKERS.map(function (o) { return { x: o.d, y: o.p }; });
    var regains = REGAIN_DAYS.map(function (d) { return { x: d, y: plPrice(d) }; });
    return { hist: hist, trend: trend, floor: floor, ceil: ceil, lows: lows, regains: regains, minD: minD, maxD: maxD };
  }
  // Dynamic paths that track the slider. A straight line between two points on a
  // log y-axis IS straight in log space, so two points each suffice.
  function pricePaths() {
    var hd = TODAY_DAYS + YEAR_D * state.months / 12;
    return {
      dot: [{ x: TODAY_DAYS, y: price() }],
      glide: samplePath(glideAt, TODAY_DAYS, hd),   // constant-CAGR (straight in log)
      never: samplePath(neverAt, TODAY_DAYS, hd)    // constant-multiple (parallel to trend)
    };
  }
  function dotColor() { return (!hypothetical() && todayPriceIsLive(liveSource)) ? PULSE : MUTED; }

  // ---- Date-anchored crosshair (shared by Full history + Your window) ----
  // One source of truth: priceSeriesAt / horizonSeriesAt compute every series' value
  // at a date. The HTML tooltip rows, their colour chips, and the on-canvas marker
  // dots all read from it, so they can never disagree. hoverDayPlugin resolves the
  // pointer x → a day (ahead of the tooltip's own handling) and forces a re-render so
  // the crosshair tracks smoothly; it draws the guide line + dots ONLY while hovering
  // ($hoverDay != null), so camera exports — taken with no hover — stay clean.
  var hoverDayPlugin = {
    id: 'dpHoverDay',
    beforeEvent: function (chart, args) {
      var e = args.event;
      if (e.type === 'mousemove') {
        var ca = chart.chartArea;
        var nd = (e.x >= ca.left && e.x <= ca.right) ? chart.scales.x.getValueForPixel(e.x) : null;
        if (nd !== chart.$hoverDay) { chart.$hoverDay = nd; args.changed = true; }
      } else if (e.type === 'mouseout') {
        if (chart.$hoverDay != null) { chart.$hoverDay = null; args.changed = true; }
      }
    },
    afterDatasetsDraw: function (chart) {
      var d = chart.$hoverDay;
      if (d == null) return;
      var xS = chart.scales.x, yS = chart.scales.y, ctx = chart.ctx, ca = chart.chartArea;
      var px = xS.getPixelForValue(d);
      if (!isFinite(px) || px < ca.left || px > ca.right) return;
      var series = (yS.type === 'logarithmic') ? priceSeriesAt(d) : horizonSeriesAt(d);
      ctx.save();
      ctx.beginPath(); ctx.moveTo(px, ca.top); ctx.lineTo(px, ca.bottom);
      ctx.strokeStyle = 'rgba(242,238,232,0.16)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke();
      ctx.setLineDash([]);
      for (var i = 0; i < series.length; i++) {
        var s = series[i];
        if (!s.line) continue;
        var py = yS.getPixelForValue(s.value);
        if (!isFinite(py) || py < ca.top - 1 || py > ca.bottom + 1) continue;
        ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = s.color; ctx.fill();
        ctx.strokeStyle = '#0a0908'; ctx.lineWidth = 1; ctx.stroke();
      }
      ctx.restore();
    }
  };

  // Nearest PL_DATA sample to day d (~12-day grid; the "Price (history)" row/dot).
  function nearestSample(d) {
    var best = PL_DATA[0], bd = Math.abs(PL_DATA[0][0] - d);
    for (var i = 1; i < PL_DATA.length; i++) { var dd = Math.abs(PL_DATA[i][0] - d); if (dd < bd) { bd = dd; best = PL_DATA[i]; } }
    return best[1];
  }
  // Glide value at day d — straight in LOG space between (today, price) and
  // (today + y, trend at horizon), exactly how the glide is drawn on the log axis.
  function glideAt(d) {
    var d0 = TODAY_DAYS, d1 = TODAY_DAYS + YEAR_D * state.months / 12, p0 = price(), p1 = plPrice(d1);
    if (d <= d0) return p0;
    if (d >= d1) return p1;
    var f = (d - d0) / (d1 - d0);
    return Math.exp(Math.log(p0) + (Math.log(p1) - Math.log(p0)) * f);
  }
  // Never-reverts value at day d: the multiple held constant × trend at that date.
  function neverAt(d) { return multiple() * plPrice(d); }
  // Sample a path fn(day) at monthly steps across [d0, d1] (endpoint included). This
  // is what makes the dashed paths correct on a log axis: the constant-CAGR reversion
  // (glideAt) renders straight, the constant-multiple never-reverts (neverAt) renders
  // parallel to the trend's curve — instead of both being 2-point straight segments.
  function samplePath(fn, d0, d1) {
    var pts = [], step = YEAR_D / 12, d;
    for (d = d0; d < d1 - 1e-6; d += step) pts.push({ x: d, y: fn(d) });
    pts.push({ x: d1, y: fn(d1) });
    return pts;
  }

  // Series present at date d, in fixed row order. Each entry: label, value, colour
  // (chip + dot), dashed (chip/line style), line (has a plotted line → gets a dot).
  // `line:false` rows (Your stack at trend) get a row + chip but no dot — there is
  // no stack line on the chart. Colours are the readable form of each series' hue.
  function priceSeriesAt(d) {
    var lastD = PL_DATA[PL_DATA.length - 1][0], t = plPrice(d), d1 = TODAY_DAYS + YEAR_D * state.months / 12, out = [];
    if (d <= lastD) out.push({ label: 'Price (history)', value: nearestSample(d), color: MUTED, dashed: false, line: true });
    out.push({ label: 'Trend', value: t, color: AMBER, dashed: false, line: true });
    out.push({ label: '0.42× floor', value: PL_FLOOR * t, color: 'rgba(192,57,43,0.9)', dashed: true, line: true });
    out.push({ label: '3.0× upper band', value: PL_CEIL * t, color: 'rgba(224,148,34,0.55)', dashed: true, line: true });
    if (d >= TODAY_DAYS && d <= d1) {
      out.push({ label: glideLabel(), value: glideAt(d), color: AMBER, dashed: true, line: true });
      out.push({ label: 'If it never reverts', value: multiple() * t, color: 'rgba(109,179,212,0.85)', dashed: true, line: true });
      if (holdings > 0) out.push({ label: 'Your stack at trend', value: holdings * t, color: AMBER, dashed: false, line: false });
    }
    return out;
  }
  function horizonSeriesAt(d) {
    var t = plPrice(d), out = [
      { label: glideLabel(), value: glideAt(d), color: AMBER, dashed: true, line: true },
      { label: 'If it never reverts', value: multiple() * t, color: 'rgba(109,179,212,0.85)', dashed: true, line: true },
      { label: 'Trend', value: t, color: AMBER, dashed: false, line: true }
    ];
    if (holdings > 0) out.push({ label: 'Your stack at trend', value: holdings * t, color: AMBER, dashed: false, line: false });
    return out;
  }

  // ---- External (HTML) tooltip with a colour chip per row ----
  function dpTooltipEl(chart) {
    var parent = chart.canvas.parentNode, el = parent.querySelector('.dp-tt');
    if (!el) { el = document.createElement('div'); el.className = 'dp-tt'; parent.appendChild(el); }
    return el;
  }
  function hideDpTooltip() {
    var els = document.querySelectorAll('.dp-chart-block .dp-tt');
    for (var i = 0; i < els.length; i++) els[i].style.opacity = '0';
  }
  function positionDpTooltip(el, chart) {
    var px = chart.scales.x.getPixelForValue(chart.$hoverDay), ca = chart.chartArea, tt = chart.tooltip;
    var w = el.offsetWidth, hgt = el.offsetHeight, cw = chart.width;
    var x = px + 16;                        // right of the guide by default…
    if (x + w > ca.right) x = px - 16 - w;  // …flip left if it would run past the plot
    if (x < ca.left) x = ca.left + 2;
    if (x + w > cw) x = cw - w - 2;
    if (x < 0) x = 2;
    var cy = (tt && isFinite(tt.caretY)) ? tt.caretY : (ca.top + ca.bottom) / 2;
    var y = Math.max(ca.top, Math.min(cy - hgt / 2, ca.bottom - hgt));
    el.style.left = Math.round(x) + 'px';
    el.style.top = Math.round(y) + 'px';
  }
  function htmlTooltip(view) {
    return {
      enabled: false,
      external: function (context) {
        var chart = context.chart, tt = context.tooltip, el = dpTooltipEl(chart);
        if (!tt || tt.opacity === 0 || chart.$hoverDay == null) { el.style.opacity = '0'; return; }
        var d = chart.$hoverDay, series = (view === 'horizon') ? horizonSeriesAt(d) : priceSeriesAt(d);
        var html = '<div class="dp-tt-title">' + dayToDate(d) + '</div>';
        for (var i = 0; i < series.length; i++) {
          var s = series[i];
          html += '<div class="dp-tt-row"><span class="dp-tt-chip" style="border-top-style:' + (s.dashed ? 'dashed' : 'solid')
            + ';border-top-color:' + s.color + '"></span><span class="dp-tt-label">' + s.label
            + '</span><span class="dp-tt-val">' + moneyFull(s.value) + '</span></div>';
        }
        el.innerHTML = html;
        positionDpTooltip(el, chart);
        el.style.opacity = '1';
      }
    };
  }

  // "illustrative" tag drawn ALONG the reversion path (~78% to its end) and offset
  // perpendicular so it never touches the line or collides with the endpoint $ label.
  function fillPill(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); return; }
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath(); ctx.fill();
  }
  // Draw text with a subtle dark backing pill (house tooltip fill at ~85%) so the
  // label stays legible when a line passes beneath it — in exports too, since it's
  // drawn on the canvas in afterDatasetsDraw. Assumes ctx.font/align/baseline are
  // set; uses the current ctx.fillStyle as the text colour.
  function drawChipText(ctx, text, x, y, align, baseline, fontPx) {
    var w = ctx.measureText(text).width, pad = 3.5;
    var left = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    var top = baseline === 'top' ? y : baseline === 'bottom' ? y - fontPx : y - fontPx / 2;
    var textColor = ctx.fillStyle;
    ctx.fillStyle = 'rgba(20,17,13,0.85)';
    fillPill(ctx, left - pad, top - pad + 1, w + pad * 2, fontPx + pad * 2 - 2, 3);
    ctx.fillStyle = textColor;
    ctx.fillText(text, x, y);
  }
  // "illustrative" tag ~78% along the reversion path (15–25% before the end),
  // offset perpendicular onto the path's OPEN side: below when the path rises to
  // trend (multiple < 1) and above when it descends (multiple > 1), so it always
  // points at its own line. Backed by a chip; clamped to the chart area.
  function drawIllustrativeAlong(c, sx, sy, ex, ey) {
    if (!(isFinite(sx) && isFinite(sy) && isFinite(ex) && isFinite(ey))) return;
    var ctx = c.ctx, ca = c.chartArea, f = 0.78;
    var ax = sx + (ex - sx) * f, ay = sy + (ey - sy) * f;
    var dx = ex - sx, dy = ey - sy, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var wantDown = multiple() < 1;                 // below a rising path, above a descending one
    if (wantDown ? (ny < 0) : (ny > 0)) { nx = -nx; ny = -ny; }
    var off = 14, tx = ax + nx * off, ty = ay + ny * off, baseline = wantDown ? 'top' : 'bottom';
    ctx.save();
    ctx.font = '600 10px "Inter", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = baseline;
    var w = ctx.measureText('illustrative').width;
    tx = Math.max(ca.left + w / 2 + 4, Math.min(tx, ca.right - w / 2 - 4));
    ty = wantDown ? Math.max(ca.top + 4, Math.min(ty, ca.bottom - 14))
                  : Math.max(ca.top + 14, Math.min(ty, ca.bottom - 4));
    ctx.fillStyle = 'rgba(224,148,34,0.95)';
    drawChipText(ctx, 'illustrative', tx, ty, 'center', baseline, 10);
    ctx.restore();
  }

  // Custom legend labels: Chart.js's default generateLabels reads the POINT style
  // under usePointStyle, which has no borderDash — so dashes were lost and every
  // marker rendered solid. Read each line dataset's own borderColor/borderDash so
  // the legend shows the real line style. Skips _noLegend datasets; the reversion
  // path's label is dynamic (tracks the slider) via the _glide flag.
  function lineLegendLabels(chart) {
    var ds = chart.data.datasets, out = [];
    for (var i = 0; i < ds.length; i++) {
      if (ds[i]._noLegend) continue;
      out.push({
        text: ds[i]._glide ? glideLabel() : ds[i].label,
        // fontColor is what the default generator supplies from labels.color; the
        // custom generator must set it too or the text renders dark-on-dark. Match
        // the Rate view legend exactly (labels.color: DIM).
        fontColor: DIM,
        strokeStyle: ds[i].borderColor,
        fillStyle: ds[i].borderColor,
        lineWidth: ds[i].borderWidth || 1,
        lineDash: ds[i].borderDash || [],
        lineCap: 'butt',
        pointStyle: 'line',
        hidden: !chart.isDatasetVisible(i),
        datasetIndex: i
      });
    }
    return out;
  }

  // "illustrative" tag drawn alongside the reversion path (not at its endpoint), so
  // it can't collide with anything anchored at the terminal point.
  function priceAnnoPlugin() {
    return {
      id: 'dpPriceAnno',
      afterDatasetsDraw: function (c) {
        var d0 = TODAY_DAYS, d1 = TODAY_DAYS + YEAR_D * state.months / 12;
        var xS = c.scales.x, yS = c.scales.y;
        drawIllustrativeAlong(c, xS.getPixelForValue(d0), yS.getPixelForValue(price()),
          xS.getPixelForValue(d1), yS.getPixelForValue(plPrice(d1)));
      }
    };
  }

  function buildPriceChart() {
    var el = document.getElementById('dpChart');
    if (!el || typeof Chart === 'undefined') return;
    var s = priceStatic(), pp = pricePaths();
    chart = new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        // Array order = draw order (index 0 at the back). Highlight markers, the
        // two paths, and the current-position dot sit on top of the channel lines.
        datasets: [
          { label: 'Price history', data: s.hist, borderColor: MUTED_LINE, borderWidth: 1, pointRadius: 0, tension: 0, fill: false },
          { label: '3.0× upper band', data: s.ceil, borderColor: 'rgba(224,148,34,0.28)', borderWidth: 1, borderDash: [3, 4], pointRadius: 0, tension: 0, fill: false },
          { label: '0.42× floor — historical', data: s.floor, borderColor: 'rgba(192,57,43,0.55)', borderWidth: 1.2, borderDash: [6, 4], pointRadius: 0, tension: 0, fill: false },
          { label: 'Trend', data: s.trend, borderColor: AMBER, borderWidth: 2, pointRadius: 0, tension: 0, fill: false },
          { label: 'Regained trend', data: s.regains, showLine: false, pointRadius: 3, borderColor: BLUE, backgroundColor: 'rgba(109,179,212,0.55)', _noLegend: true },
          { label: 'Cycle low', data: s.lows, showLine: false, pointRadius: 3, borderColor: RED, backgroundColor: 'rgba(192,57,43,0.6)', _noLegend: true },
          { label: 'If it never reverts', data: pp.never, borderColor: 'rgba(109,179,212,0.55)', borderWidth: 1.5, borderDash: [4, 4], pointRadius: 0, tension: 0, fill: false },
          { label: glideLabel(), _glide: true, data: pp.glide, borderColor: AMBER, borderWidth: 2, borderDash: [6, 4], pointRadius: 0, tension: 0, fill: false },
          { label: 'Bitcoin now', data: pp.dot, showLine: false, pointRadius: 5, borderColor: '#0a0908', borderWidth: 1.5, backgroundColor: dotColor(), _noLegend: true }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, parsing: false, animation: { duration: 0 },
        interaction: { intersect: false, mode: 'nearest', axis: 'x' },
        layout: { padding: { top: 14, right: 10 } },
        scales: {
          x: {
            type: 'linear', min: s.minD, max: s.maxD,
            grid: { color: 'rgba(224,148,34,0.05)' },
            ticks: { color: MUTED, maxTicksLimit: 9, autoSkip: true, font: { family: 'Inter, sans-serif', size: 11 },
              callback: function (v) { return new Date((GENESIS_TS + v * 86400) * 1000).getUTCFullYear(); } }
          },
          y: {
            type: 'logarithmic',
            grid: { color: 'rgba(224,148,34,0.06)' },
            ticks: { color: MUTED, font: { family: 'Inter, sans-serif', size: 11 },
              callback: function (v) { var l = Math.log(v) / Math.LN10; if (Math.abs(l - Math.round(l)) > 0.01) return ''; return priceTick(v); } }
          }
        },
        plugins: {
          legend: { display: true, position: 'top',
            labels: { color: DIM, font: { size: 10 }, usePointStyle: true, pointStyle: 'line', boxWidth: 22, padding: 8,
              generateLabels: lineLegendLabels } },
          tooltip: htmlTooltip('price')
        }
      },
      plugins: [priceAnnoPlugin(), hoverDayPlugin]
    });
  }
  function updatePriceChart() {
    var pp = pricePaths();
    chart.data.datasets[6].data = pp.never;
    chart.data.datasets[7].data = pp.glide;
    chart.data.datasets[8].data = pp.dot;
    chart.data.datasets[8].backgroundColor = dotColor();
    chart.update('none');
  }

  // ---- HORIZON VIEW ----
  // Just the chosen window (today → today + y) on a LINEAR y-axis, drawn to scale
  // so the trend / glide / never-reverts gap is visible. Everything re-renders as
  // the slider moves the right edge.
  function horizonData() {
    var d0 = TODAY_DAYS, d1 = TODAY_DAYS + YEAR_D * state.months / 12, p0 = price();
    var Td1 = plPrice(d1), nv = multiple() * Td1;
    var trend = samplePath(plPrice, d0, d1);
    var glide = samplePath(glideAt, d0, d1);   // constant-CAGR → straight in log
    var never = samplePath(neverAt, d0, d1);   // constant-multiple → parallel to the trend
    // Fit the log y-range tightly to the window's own values (start price → top
    // endpoint) so the window fills the plot instead of starting a decade below.
    var lo = p0, hi = p0, arrs = [trend, glide, never], a, i;
    for (a = 0; a < arrs.length; a++) for (i = 0; i < arrs[a].length; i++) { var v = arrs[a][i].y; if (v < lo) lo = v; if (v > hi) hi = v; }
    return {
      d0: d0, d1: d1, Td1: Td1, nv: nv, lo: lo, hi: hi,
      trend: trend, glide: glide, never: never,
      dot: [{ x: d0, y: p0 }],
      trendEnd: [{ x: d1, y: Td1 }],
      neverEnd: [{ x: d1, y: nv }]
    };
  }
  // On-canvas annotations: the "illustrative" tag on the glide, plus a $ label at
  // each endpoint (trend/glide endpoint and the never-reverts endpoint).
  function horizonAnnoPlugin() {
    return {
      id: 'dpHorizonAnno',
      afterDatasetsDraw: function (c) {
        var h = horizonData(), xS = c.scales.x, yS = c.scales.y, ctx = c.ctx, ca = c.chartArea;
        var ex = xS.getPixelForValue(h.d1);
        var tY = yS.getPixelForValue(h.Td1), nY = yS.getPixelForValue(h.nv);
        if (!isFinite(ex) || !isFinite(tY)) return;
        // Side choice, away from the lines that pass between the two endpoints: the
        // higher endpoint's $ sits above it, the lower one's below. Flips with the
        // sign of the premium; the chip covers any residual line the side can't dodge.
        var trendUpper = h.Td1 >= h.nv;
        ctx.save();
        ctx.font = '600 11px "Inter", sans-serif';
        ctx.textAlign = 'right';
        var tBase = trendUpper ? 'bottom' : 'top';
        var tYc = trendUpper ? Math.max(tY - 4, ca.top + 12) : Math.min(tY + 4, ca.bottom - 6);
        ctx.textBaseline = tBase;
        ctx.fillStyle = 'rgba(224,148,34,0.95)';
        drawChipText(ctx, moneyFull(h.Td1), ex - 6, tYc, 'right', tBase, 11);
        // Never-reverts endpoint $ (blue) — only when it reads clear of the trend $
        if (isFinite(nY) && Math.abs(nY - tY) > 14) {
          var nBase = trendUpper ? 'top' : 'bottom';
          var nYc = trendUpper ? Math.min(nY + 4, ca.bottom - 6) : Math.max(nY - 4, ca.top + 12);
          ctx.textBaseline = nBase;
          ctx.fillStyle = 'rgba(109,179,212,0.95)';
          drawChipText(ctx, moneyFull(h.nv), ex - 6, nYc, 'right', nBase, 11);
        }
        ctx.restore();
        // "illustrative" alongside the path (~78% along), offset perpendicular, so it
        // no longer collides with the endpoint $ label at the terminal point.
        drawIllustrativeAlong(c, xS.getPixelForValue(h.d0), yS.getPixelForValue(price()), ex, tY);
      }
    };
  }
  function buildHorizonChart() {
    var el = document.getElementById('dpChart');
    if (!el || typeof Chart === 'undefined') return;
    var h = horizonData();
    chart = new Chart(el.getContext('2d'), {
      type: 'line',
      data: {
        datasets: [
          { label: 'Trend', data: h.trend, borderColor: AMBER, borderWidth: 2, pointRadius: 0, tension: 0, fill: false },
          { label: 'If it never reverts', data: h.never, borderColor: 'rgba(109,179,212,0.55)', borderWidth: 1.5, borderDash: [4, 4], pointRadius: 0, tension: 0, fill: false },
          { label: glideLabel(), _glide: true, data: h.glide, borderColor: AMBER, borderWidth: 2, borderDash: [6, 4], pointRadius: 0, tension: 0, fill: false },
          { label: 'Bitcoin now', data: h.dot, showLine: false, pointRadius: 5, borderColor: '#0a0908', borderWidth: 1.5, backgroundColor: dotColor(), _noLegend: true },
          { label: 'Trend endpoint', data: h.trendEnd, showLine: false, pointRadius: 4, borderColor: '#0a0908', borderWidth: 1.2, backgroundColor: AMBER, _noLegend: true },
          { label: 'Never-reverts endpoint', data: h.neverEnd, showLine: false, pointRadius: 4, borderColor: '#0a0908', borderWidth: 1.2, backgroundColor: BLUE, _noLegend: true }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, parsing: false, animation: { duration: 0 },
        interaction: { intersect: false, mode: 'nearest', axis: 'x' },
        layout: { padding: { top: 14, right: 10 } },
        scales: {
          x: {
            type: 'linear', min: h.d0, max: h.d1,
            grid: { color: 'rgba(224,148,34,0.05)' },
            ticks: { color: MUTED, maxTicksLimit: 6, autoSkip: true, font: { family: 'Inter, sans-serif', size: 11 },
              callback: function (v) { return dayToDate(v); } }
          },
          y: {
            type: 'logarithmic',
            min: h.lo / 1.12, max: h.hi * 1.12,
            grid: { color: 'rgba(224,148,34,0.06)' },
            ticks: { color: MUTED, maxTicksLimit: 7, font: { family: 'Inter, sans-serif', size: 11 }, callback: function (v) { return money(v); } }
          }
        },
        plugins: {
          legend: { display: true, position: 'top',
            labels: { color: DIM, font: { size: 10 }, usePointStyle: true, pointStyle: 'line', boxWidth: 22, padding: 8,
              generateLabels: lineLegendLabels } },
          tooltip: htmlTooltip('horizon')
        }
      },
      plugins: [horizonAnnoPlugin(), hoverDayPlugin]
    });
  }
  function updateHorizonChart() {
    var h = horizonData();
    chart.options.scales.x.max = h.d1;
    chart.options.scales.y.min = h.lo / 1.12;
    chart.options.scales.y.max = h.hi * 1.12;
    chart.data.datasets[0].data = h.trend;
    chart.data.datasets[1].data = h.never;
    chart.data.datasets[2].data = h.glide;
    chart.data.datasets[3].data = h.dot;
    chart.data.datasets[3].backgroundColor = dotColor();
    chart.data.datasets[4].data = h.trendEnd;
    chart.data.datasets[5].data = h.neverEnd;
    chart.update('none');
  }

  // ---- View dispatch ----
  function buildChart() {
    if (view === 'price') buildPriceChart();
    else if (view === 'horizon') buildHorizonChart();
    else buildRateChart();
  }
  function updateChart() {
    if (!chart) { buildChart(); return; }
    if (view === 'price') updatePriceChart();
    else if (view === 'horizon') updateHorizonChart();
    else updateRateChart();
  }
  var VIEW_META = {
    rate: { cap: 'dpCaptionRate', title: 'Implied CAGR if bitcoin reverts to trend, by horizon', file: 'bitcoin-implied-reversion-cagr.png' },
    price: { cap: 'dpCaptionPrice', title: 'Bitcoin full price history in the Power Law channel, with the reversion path', file: 'bitcoin-full-history-channel.png' },
    horizon: { cap: 'dpCaptionHorizon', title: 'Your chosen window — trend, reversion path, and the never-reverts case', file: 'bitcoin-reversion-window.png' }
  };
  function setView(v) {
    if (!VIEW_META[v] || v === view) return;
    view = v;
    var btns = document.querySelectorAll('.dp-view-btn');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-view') === v;
      btns[i].classList.toggle('is-active', on);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    for (var k in VIEW_META) {
      if (!VIEW_META.hasOwnProperty(k)) continue;
      var cap = document.getElementById(VIEW_META[k].cap);
      if (cap) cap.hidden = (k !== v);
    }
    // Keep the chart-copy export self-labelled to the active view.
    var host = document.querySelector('.dp-chart-block');
    if (host) {
      host.setAttribute('data-chart-title', VIEW_META[v].title);
      host.setAttribute('data-chart-filename', VIEW_META[v].file);
    }
    hideDpTooltip(); // don't let a Full-history/Your-window tooltip linger into another view
    if (chart) { chart.destroy(); chart = null; }
    buildChart();
  }

  // ════════ THE HONESTY BACKTEST ════════
  // Cyclical-top anchors are the site's already-published canonical set
  // (days_since_genesis + market price), reused verbatim from
  // bitcoin-vs-the-stock-market.js so the two pages can never disagree on
  // what a top was worth. Multiples and CAGRs are COMPUTED from those
  // anchors here — nothing in this table is asserted.
  var TOPS = [
    { d: 1792, p: 1147, lbl: 'Dec 2013 top' },
    { d: 3270, p: 19500, lbl: 'Dec 2017 top' },
    { d: 4694, p: 69000, lbl: 'Nov 2021 top' },
    { d: 6121, p: 126200, lbl: 'Oct 2025 ATH' }
  ];
  // Cyclical-low anchors — the site's canonical troughs, the same set Bull &
  // Bear Cycles uses, so the two pages can never disagree on what a low was
  // worth. Computed here, not asserted, exactly like the tops.
  var LOWS = [
    { d: 2202, p: 180, lbl: 'Jan 2015 low' },
    { d: 3633, p: 3183, lbl: 'Dec 2018 low' },
    { d: 5070, p: 15476, lbl: 'Nov 2022 low' }
  ];
  var BT_YEARS = [1, 2, 3];

  function backtestRow(d, p, label, isToday) {
    var m = p / plPrice(d);
    var cells = BT_YEARS.map(function (y) {
      var v = Math.pow(plPrice(d + YEAR_D * y) / p, 1 / y) - 1;
      var cls = v < 0 ? 'dp-neg' : 'dp-pos';
      return '<td class="' + cls + '">' + signPct0(v) + '</td>';
    }).join('');
    return '<tr' + (isToday ? ' class="dp-today-row"' : '') + '>'
      + '<td>' + label + '</td>'
      + '<td>' + m.toFixed(2) + '×</td>'
      + cells + '</tr>';
  }

  function renderBacktest() {
    var body = document.getElementById('dpBacktestBody');
    if (!body) return;
    // Render order: four tops, a subtle group separator, three lows, then Today.
    var html = TOPS.map(function (t) { return backtestRow(t.d, t.p, t.lbl, false); }).join('');
    html += '<tr class="dp-group-sep"><td colspan="5"></td></tr>';
    html += LOWS.map(function (t) { return backtestRow(t.d, t.p, t.lbl, false); }).join('');
    html += backtestRow(TODAY_DAYS, price(), 'Today', true);
    body.innerHTML = html;
  }

  // ════════ WHY CAGR FALLS — trend slope by era ════════
  function renderSlope() {
    var wrap = document.getElementById('dpSlopeGrid');
    if (!wrap) return;
    var startYear = new Date((GENESIS_TS + TODAY_DAYS * 86400) * 1000).getUTCFullYear();
    var eras = [[startYear, startYear + 4], [startYear + 4, startYear + 8], [startYear + 8, startYear + 12]];
    wrap.innerHTML = eras.map(function (e) {
      var d0 = yearToDays(e[0]), d1 = yearToDays(e[1]);
      var g = Math.pow(plPrice(d1) / plPrice(d0), 1 / ((d1 - d0) / YEAR_D)) - 1;
      return '<div class="dp-slope-card"><div class="dp-slope-era">' + e[0] + '–' + e[1]
        + '</div><div class="dp-slope-num">' + pct0(g) + '</div></div>';
    }).join('');
  }
  function yearToDays(y) {
    return Math.floor((Date.UTC(y, 6, 23) / 1000 - GENESIS_TS) / 86400);
  }

  // ════════ DURATION RECORD — "How long has it taken before?" (design doc §9 Phase 4) ════════
  // The historical time-to-trend, conditioned on today's multiple. NEVER a forecast:
  // it reports what stretches at (discount) or beyond (premium) today's depth actually
  // took to get back to trend. Two-sided; recomputed whenever the multiple moves.
  // EXTRACTED 2026-09-01 (Rundown v2, JM ruling 3) to
  // shared/reversion-durations.js, so this page and The Rundown's R2 snack read
  // ONE copy of the scan and cannot drift. The local names below are thin
  // delegations; every call site on this page is unchanged and the arithmetic is
  // byte-for-byte what it was.
  var RD = window.ReversionDurations;
  var YEARS_MO = RD.YEARS_MO;
  function sampleMult(i) { return RD.sampleMult(i); }
  function scanDurations() { return RD.scan(multiple()); }


  // Shared since 2026-09-05: one precision rule for reversion durations across
  // this page, the Dashboard and the Rundown, with the sub-month guard that
  // originated here. Computation is untouched; only the printed string rounds.
  function fmtMo(v) { return RD.fmtMonths(v); }
  function durDate(d) { return new Date((GENESIS_TS + d * 86400) * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }); }
  var durationLogged = false;

  // Stack marker labels that would overlap horizontally onto a lower row, so
  // fastest/median/longest never collide (median + longest can sit close).
  function layoutMarkRows(marks) {
    var els = [].slice.call(marks.children);
    els.forEach(function (el) { el.classList.remove('is-row1', 'is-row2'); });
    els.sort(function (a, b) { return a.querySelector('.dp-dur-mark-lbl').getBoundingClientRect().left - b.querySelector('.dp-dur-mark-lbl').getBoundingClientRect().left; });
    var rowRight = [];
    els.forEach(function (el) {
      var r = el.querySelector('.dp-dur-mark-lbl').getBoundingClientRect(), row = 0;
      while (row < rowRight.length && r.left <= rowRight[row] + 6) row++;
      rowRight[row] = r.right;
      if (row === 1) el.classList.add('is-row1');
      else if (row >= 2) el.classList.add('is-row2');
    });
  }

  function renderDuration() {
    var rec = scanDurations();
    var sec = document.getElementById('dpDuration'), marks = document.getElementById('dpDurMarks'), scap = document.getElementById('dpDurSliderCap');
    var bases = document.getElementById('dpDurBases');
    var hidden = rec.state === 'hidden';
    if (sec) sec.hidden = hidden;
    if (marks) marks.hidden = hidden;
    if (scap) scap.hidden = hidden;
    if (bases) bases.hidden = hidden;
    if (hidden) { if (marks) marks.innerHTML = ''; return; }

    /* THE TWO BASES (JM ruling, 2026-09-04). Both come out of the scan already
       — `episodes` grouped by the 100-day rule, and the sample statistics — so
       this is a rendering addition and not new computation. The episode row
       leads because its count says how much has actually happened; the sample
       count is an order of magnitude larger for the same record, which is what
       made "65 completed" misleading on the Dashboard.

       EPISODE STATS ARE HOISTED HERE (JM ruling, 2026-09-07) because three
       things now read them — the episode row, the slider markers and the
       slider caption — and computing them once is what stops those three
       disagreeing. They previously lived inside the row's own closure, which
       is why the markers and the caption were left reading `rec.median` /
       `rec.max`: the SAMPLE basis. At 0.51× that published "median ~9 months"
       on the slider directly above a row reading "6 episodes · median 8
       months". Same record, two numbers, no label saying which was which.
       The rule now: the sample basis appears in its own labelled row and
       nowhere else. */
    /* Since 2026-10-11 the figures come from the shared module
       (RD.episodeStats, DEFAULTS_POLICY R4), which the forward calculators'
       two-scenario block reads too; the arithmetic moved there unchanged.
       The N<3 rule, counted in episodes — the same rule the row applies and the
       same one The Rundown applies. Below three, a median is a statistic with
       the honesty removed, so the figures get named instead (`thin`). */
    var epStats = RD.episodeStats(rec);
    var epClosed = epStats.closed, epN = epStats.n, epMin = epStats.min, epMax = epStats.max,
        epMed = epStats.median, epThin = epStats.thin;

    (function () {
      function figs(min, med, max) {
        return 'fastest <strong>' + fmtMo(min) + '</strong> &middot; median <strong>' + fmtMo(med) +
               '</strong> &middot; slowest <strong>' + fmtMo(max) + '</strong>';
      }
      var epNEl = document.getElementById('dpDurEpN'), epF = document.getElementById('dpDurEpFigs');
      var saN = document.getElementById('dpDurSaN'), saF = document.getElementById('dpDurSaFigs');
      if (epN) {
        if (epNEl) epNEl.textContent = epN + (epN === 1 ? ' episode' : ' episodes');
        if (epF) epF.innerHTML = epThin
          // The N<3 rule: below three independent episodes, name them.
          ? 'too few for a median &mdash; ' + epClosed.map(function (m) { return '<strong>' + fmtMo(m) + '</strong>'; }).join(' and ')
          : figs(epMin, epMed, epMax);
      } else {
        if (epNEl) epNEl.textContent = 'none completed';
        if (epF) epF.textContent = 'every episode at this depth is still open';
      }
      if (saN) saN.textContent = rec.nCompleted + (rec.nCompleted === 1 ? ' sample' : ' samples');
      if (saF) saF.innerHTML = figs(rec.min, rec.median, rec.max);
    })();

    if (window.console && console.log) {
      console.log('[dp-duration] band=' + rec.band.toFixed(2) + '× state=' + rec.state
        + ' samples=' + rec.nSamples + ' completed=' + rec.nCompleted + ' ongoing=' + (rec.hasOngoing ? 1 : 0)
        + ' min=' + rec.min.toFixed(1) + ' median=' + rec.median.toFixed(1) + ' max=' + rec.max.toFixed(1)
        + ' episodes=' + rec.episodes.length + ' closed=' + epN
        + (epN ? ' epMedian=' + epMed.toFixed(1) + ' epMax=' + epMax.toFixed(1) : '')
        + (rec.widened ? ' (band widened)' : ''));
    }
    durationLogged = true;

    var bandTxt = rec.band.toFixed(2) + '×';
    var side = rec.state === 'discount' ? 'at or below' : 'at or above';
    var backTo = rec.state === 'discount' ? 'back to trend' : 'back down to trend';

    // ── Slider markers: fastest / median / longest, each with a visible label ──
    // Values in range map to the 6–60mo track; a value below the floor (or above
    // the range) pins to the track edge with an off-scale glyph. Overlapping labels
    // stack onto a second row.
    // EPISODE BASIS (JM, 2026-09-07), matching the caption below and the row
    // beneath it. Under the N<3 rule there is no median to mark, so each episode
    // gets its own marker instead of one being averaged into existence.
    if (marks) {
      marks.innerHTML = '';
      var markSet = !epN ? []
        : epThin ? epClosed.map(function (m, i) { return { mo: m, key: epN === 1 ? 'the one episode' : (i === 0 ? 'faster' : 'slower') }; })
                 : [{ mo: epMin, key: 'fastest' }, { mo: epMed, key: 'median' }, { mo: epMax, key: 'longest' }];
      markSet.forEach(function (d) {
        var below = d.mo < MIN_M, above = d.mo > MAX_M;
        var frac = below ? 0 : above ? 1 : (d.mo - MIN_M) / (MAX_M - MIN_M);
        var glyph = below ? '◂' : above ? '▸' : '';
        var note = below ? ' — quicker than this slider’s floor' : above ? ' — longer than this slider’s range' : '';
        var el = document.createElement('span');
        el.className = 'dp-dur-mark' + (below ? ' is-offscale is-left' : above ? ' is-offscale is-right' : '');
        if (below) { el.style.left = '0'; el.style.transform = 'none'; }
        else if (above) { el.style.left = 'auto'; el.style.right = '0'; el.style.transform = 'none'; }
        else { el.style.left = 'calc(10px + ' + frac + ' * (100% - 20px))'; }
        el.innerHTML = '<span class="dp-dur-mark-tick">' + glyph + '</span><span class="dp-dur-mark-lbl">' + d.key + '</span>';
        el.setAttribute('title', d.key + ': ~' + fmtMo(d.mo) + note);
        el.setAttribute('aria-label', d.key + ': about ' + fmtMo(d.mo) + note);
        marks.appendChild(el);
      });
      layoutMarkRows(marks);
    }

    // ── Slider caption ──
    // EPISODE BASIS (JM, 2026-09-07): it reads from the episode row so it agrees
    // with the row directly beneath it. The reach clause is computed rather than
    // asserted — the longest EPISODE can exceed the longest sample, because an
    // episode is measured from its start and a sample from any point inside it,
    // so a hardcoded "inside the left half" is a claim that can go false.
    if (scap) {
      var s;
      if (!epN) {
        s = 'No episode ' + side + ' <strong>' + bandTxt + ' trend</strong> has returned ' + backTo +
            ' yet, so the record has no completed duration to report from here.';
      } else {
        var half = MIN_M + (MAX_M - MIN_M) / 2;
        if (epThin) {
          /* Thin: the durations are already named in the sentence, so the reach
             is a sentence of its own — a second em-dash clause collides with the
             "too few to read a median from" one — and the off-scale note is
             dropped, because a value the reader can already see does not need
             announcing a second time. The marker's own tooltip carries it. */
          var oneEp = epN === 1;
          var reachThin = epMax <= half ? (oneEp ? 'It sits' : 'Both sit') + ' inside this slider&rsquo;s left half.'
                        : epMax <= MAX_M ? (oneEp ? 'It sits' : 'Both sit') + ' inside this slider&rsquo;s range.'
                        : (oneEp ? 'It runs' : 'The longer of the two runs') + ' past the end of this slider.';
          s = 'In the record, ' + (oneEp ? 'the one episode' : 'the two episodes') + ' ' + side +
              ' <strong>' + bandTxt + ' trend</strong> took ' +
              epClosed.map(function (m) { return '<strong>~' + fmtMo(m) + '</strong>'; }).join(' and ') +
              ' to get ' + backTo + ' &mdash; too few to read a median from, so they are named rather than ' +
              'averaged. ' + reachThin;
        } else {
          var reach = epMax <= half ? ' &mdash; all inside this slider&rsquo;s left half.'
                    : epMax <= MAX_M ? ' &mdash; all inside this slider&rsquo;s range.'
                    : ' &mdash; the longest runs past the end of this slider.';
          s = 'In the record, episodes ' + side + ' <strong>' + bandTxt + ' trend</strong> took a median of <strong>~'
            + fmtMo(epMed) + '</strong> to get ' + backTo + ', and at most <strong>~' + fmtMo(epMax)
            + '</strong>' + reach;
          if (epMin < MIN_M) s += ' The fastest, ~' + fmtMo(epMin) + ', was quicker than the slider&rsquo;s floor.';
        }
      }
      scap.innerHTML = s;
    }

    // ── Strip: one bar per episode on a 2010→now calendar axis ──
    var sub = document.getElementById('dpDurSub');
    if (sub) sub.innerHTML = 'Every episode the record spent ' + side + ' today&rsquo;s multiple ('
      + bandTxt + ' trend), and how long until price was ' + backTo + '.';

    var track = document.getElementById('dpDurTrack');
    if (track) {
      var minD = PL_DATA[0][0], maxD = TODAY_DAYS, span = maxD - minD, html = '', yr;
      var y0 = new Date((GENESIS_TS + minD * 86400) * 1000).getUTCFullYear() + 1;
      var y1 = new Date((GENESIS_TS + maxD * 86400) * 1000).getUTCFullYear();
      for (yr = y0; yr <= y1; yr++) {
        if ((yr - y0) % 4 !== 0) continue;
        var yd = Math.floor((Date.UTC(yr, 0, 1) / 1000 - GENESIS_TS) / 86400), yl = (yd - minD) / span * 100;
        if (yl < 0 || yl > 100) continue;
        html += '<span class="dp-dur-year" style="left:' + yl.toFixed(1) + '%">' + yr + '</span>';
      }
      rec.episodes.forEach(function (e) {
        var endD = e.regainD != null ? e.regainD : maxD;
        var left = (e.entryD - minD) / span * 100, width = Math.max((endD - e.entryD) / span * 100, e.ongoing ? 2.4 : 1.4);
        if (e.ongoing && left + width > 100) left = 100 - width; // keep the open bar within the axis (ends at today)
        var soFar = e.months < 1 ? RD.fmtMonths(e.months) : '~' + RD.fmtMonths(e.months);
        var lab = e.ongoing ? 'ongoing' : RD.fmtMonthsShort(e.months);
        var tip = e.ongoing ? (durDate(e.entryD) + ' → ongoing (' + soFar + ' so far)')
          : (durDate(e.entryD) + ' → ' + durDate(e.regainD) + ' (' + RD.fmtMonthsShort(e.months) + ')');
        html += '<span class="dp-dur-bar' + (e.ongoing ? ' is-ongoing' : '') + '" style="left:' + left.toFixed(1)
          + '%;width:' + width.toFixed(1) + '%" title="' + tip + '"><span class="dp-dur-bar-lab">' + lab + '</span></span>';
      });
      track.innerHTML = html;
    }

    // ── Strip caption (house voice) ──
    var cap = document.getElementById('dpDurCap');
    if (cap) {
      var longYear = rec.longestEp ? new Date((GENESIS_TS + rec.longestEp.entryD * 86400) * 1000).getUTCFullYear() : null;
      cap.innerHTML = 'Samples are ~12 days apart, so entry and regain snap to the nearest sample. A handful of episodes is a <strong>record, not a distribution</strong>'
        + (longYear ? ' &mdash; and there is no clean shortening trend: the longest wait began in <strong>' + longYear + '</strong>, not at the start.' : '.');
    }
  }

  // ════════ URL STATE (?y=<horizon-years>) ════════
  // Shipped default, snapshotted at init before readUrl() mutates `state`.
  var URL_DEFAULTS = null;
  // No URL write during the initial render (renderCalc → syncUrl, init → renderAll → renderCalc).
  var _suppressUrlWrite = true;
  function yParam(months) {
    var y = months / 12;
    return (months % 12 === 0) ? String(y) : y.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  }
  function syncUrl() {
    if (_suppressUrlWrite) return;
    if (!window.history || !window.history.replaceState) return;
    if (!URL_DEFAULTS) return;
    // Read the live query string and carry location.hash through. The old form
    // ('?y=' + v) discarded every foreign param and the fragment on each write.
    var p = new URLSearchParams(window.location.search);
    var v = yParam(state.months);
    if (v === yParam(URL_DEFAULTS.months)) p.delete('y'); else p.set('y', v);
    var qs = p.toString();
    try { window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash); } catch (e) { /* file:// or blocked */ }
  }
  function readUrl() {
    // ?mult= — clamped to the channel the page actually draws, so a link
    // cannot put the reader somewhere the chart has no axis for.
    var mm = /[?&]mult=([0-9.]+)/.exec(window.location.search);
    if (mm) {
      var mv = parseFloat(mm[1]);
      if (isFinite(mv) && mv >= PL_FLOOR * 0.5 && mv <= PL_CEIL) hypoMult = mv;
    }
    var m = /[?&]y=([0-9.]+)/.exec(window.location.search);
    if (!m) return;
    var y = parseFloat(m[1]);
    if (!isFinite(y)) return;
    var months = Math.round(y * 12);
    if (months >= MIN_M && months <= MAX_M) state.months = months;
  }

  // ════════ WIRING ════════
  function renderAll() { renderStatus(); renderCalc(); renderBacktest(); renderDuration(); }

  function wire() {
    var sl = document.getElementById('dpSlider');
    if (sl) {
      sl.value = state.months;
      sl.addEventListener('input', function () {
        state.months = parseInt(this.value, 10);
        renderCalc();
      });
    }
    // Holdings input. Clamp to [0, MAX_BTC], accept any decimals. The value is
    // held only in the `holdings` closure variable — never persisted or sent.
    var stackInput = document.getElementById('dpStack');
    if (stackInput) {
      stackInput.addEventListener('input', function () {
        var v = parseFloat(this.value);
        if (!isFinite(v) || v < 0) v = 0;
        if (v > MAX_BTC) { v = MAX_BTC; this.value = MAX_BTC; }
        holdings = v;
        renderCalc();
      });
    }
    // Rate / Price segmented toggle. Rebuilds the chart; slider state is shared.
    var viewBtns = document.querySelectorAll('.dp-view-btn');
    for (var i = 0; i < viewBtns.length; i++) {
      viewBtns[i].addEventListener('click', function () { setView(this.getAttribute('data-view')); });
    }
  }

  function init() {
    URL_DEFAULTS = JSON.parse(JSON.stringify(state));
    readUrl();
    wire();
    buildChart();
    renderSlope();
    renderAll();
    // Initial render is done; from here a user change may write the URL.
    _suppressUrlWrite = false;
    if (typeof fetchTodayPrice === 'function') {
      fetchTodayPrice(function (p, source) {
        livePrice = p; liveSource = source;
        renderAll();
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
