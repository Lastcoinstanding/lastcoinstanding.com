/* ═══════ BORROW, SELL OR WAIT: THE SAME CHOICE FROM EVERY MONTH SINCE 2014 ═══════
   Added 2026-12-20 (JM: "Sell, Borrow or Wait" folded into this page's tab
   III rather than a page of its own; claude/SELL_BORROW_WAIT_SCOPING_2026-12-20).

   The tab's scenarios are paths drawn in advance. This replays the reader's
   inputs on bitcoin's daily closes (shared/btc-daily-history.js), started on
   the first of every month from January 2014 whose horizon has run its
   course. Everything is per bitcoin of stack and scaled to the reader's stack
   at the end, so the need is the same SHARE of the stack's value at every
   start (loan ÷ stack value today).

   Per start, with p0 the start's close and c = basisRatio × p0 the cost basis
   of every coin (the reader's cost basis against today's price, carried to
   each start), net(p) = p − tax × max(0, p − c) is what one bitcoin brings in
   after capital gains tax:
     Sell    sells share × p0 ÷ net(p0) on day 0.
     Borrow  borrows share × p0. Each month (every 30.4375 days) it pays the
             month's interest by selling bitcoin at that day's close, so its
             cost is counted in bitcoin like the others'. Every day, if the
             loan is at or above the liquidation LTV of the stack's value, the
             lender sells enough bitcoin to repay the whole loan, and it ends.
             At the horizon it sells enough to repay what is left.
     Wait    sells on the first day the close is at or above the reader's
             multiple of the Power Law trend, or on the deadline (never past
             the horizon), enough to net the need grown at the reader's rate.
   Not modelled, and said under the chart: margin calls and top-ups, lender
   fees, the cost of waiting in a life, short-term gains rates.
   The day count for the trend is the age at the close, as daily-closes.js. */
(function () {
  'use strict';
  var H = window.BTC_DAILY_HISTORY;
  if (!H || !H.closes || typeof plPrice !== 'function') return;
  var P = H.closes, DAY = 864e5, M_D = 30.4375;
  var T0 = Date.parse(H.start + 'T00:00:00Z');
  var LAST = P.length - 1;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dateOf(i) { return new Date(T0 + i * DAY); }
  function idxOf(y, m) { return Math.round((Date.UTC(y, m, 1) - T0) / DAY); }
  function ageAt(i) { return (T0 / 1000 + i * 86400 - GENESIS_TS) / 86400 + 1; }
  function trendAt(i) { return plPrice(ageAt(i)); }
  function mon(i) { var d = dateOf(i); return MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function monLong(i) { var d = dateOf(i); return MONL[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function dayLong(i) { var d = dateOf(i); return MONL[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }

  // ─── The engine ───
  function one(i0, a) {
    var iT = i0 + Math.round(a.horizonYears * 365.25);
    var p0 = P[i0], c = a.basisRatio * p0, tx = a.taxRate / 100;
    function net(p) { return p - tx * Math.max(0, p - c); }
    var need = a.share * p0, r = { i0: i0, iT: iT, m0: p0 / trendAt(i0) };
    // Sell
    r.sell = Math.max(0, 1 - need / net(p0));
    r.sellOk = need / net(p0) <= 1;
    // Borrow
    var b = 1, L = need, liq = a.liqThreshold, rate = a.rate / 100, k = 1, nextPay = i0 + Math.round(M_D);
    r.cantOpen = L >= liq * p0;
    r.liqDay = null;
    if (r.cantOpen) { b = 0; r.liqDay = i0; L = 0; }
    for (var i = i0; i <= iT && L > 0; i++) {
      var p = P[i];
      if (L >= liq * b * p) { b -= L / net(p); L = 0; r.liqDay = i; break; }
      if (i === nextPay) { b -= L * rate / 12 / net(p); k++; nextPay = i0 + Math.round(k * M_D); }
      if (b <= 0) { b = 0; L = 0; break; }
    }
    if (L > 0) b -= L / net(P[iT]);
    r.borrow = Math.max(0, b);
    // Wait
    var dl = i0 + Math.round(Math.min(a.waitMonths, a.horizonYears * 12) * M_D), iw = dl;
    r.waitReached = false;
    for (var j = i0; j <= dl; j++) { if (P[j] >= a.waitLevel * trendAt(j)) { iw = j; r.waitReached = true; break; } }
    r.waitDay = iw;
    var needW = need * Math.pow(1 + a.goalGrowth / 100, (iw - i0) / 365.25);
    r.wait = Math.max(0, 1 - needW / net(P[iw]));
    r.waitOk = needW / net(P[iw]) <= 1;
    ['sell', 'borrow', 'wait'].forEach(function (key) { r[key] *= a.stack; });
    // A wait that sells on day 0 IS the sell path, so it isn't a separate
    // contender (otherwise every such start reads as a tie).
    r.waitAtOnce = iw === i0;
    var keys = r.waitAtOnce ? ['borrow', 'sell'] : ['borrow', 'wait', 'sell'];
    var best = Math.max.apply(null, keys.map(function (key) { return r[key]; })), tol = 1e-9 * Math.max(1, a.stack);
    r.most = keys.filter(function (key) { return best - r[key] <= tol; });
    return r;
  }
  function run(a) {
    var out = [];
    for (var y = 2014; ; y++) {
      for (var m = 0; m < 12; m++) {
        var i0 = idxOf(y, m);
        if (i0 + Math.round(a.horizonYears * 365.25) > LAST) return out;
        out.push(one(i0, a));
      }
    }
  }
  function tally(rows) {
    var t = { n: rows.length, borrow: 0, wait: 0, sell: 0, tie: 0, liq: 0, atOnce: 0, atOnceDl: 0, later: 0, deadline: 0 };
    rows.forEach(function (r) {
      if (r.most.length > 1) t.tie++; else t[r.most[0]]++;
      if (r.liqDay !== null) t.liq++;
      if (r.waitAtOnce) { if (r.waitReached) t.atOnce++; else t.atOnceDl++; } else if (r.waitReached) t.later++; else t.deadline++;
    });
    return t;
  }

  // ─── Words, by state (STYLE_GUIDE §12) ───
  function nOf(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function mostWords(t) {
    var parts = [['borrowing', t.borrow], ['waiting', t.wait], ['selling at once', t.sell]]
      .sort(function (x, y) { return y[1] - x[1]; })
      .map(function (x) { return x[0] + ' in ' + x[1]; });
    return parts.slice(0, 2).join(', ') + ' and ' + parts[2] + (t.tie ? ', with ' + nOf(t.tie, 'tie', 'ties') : '');
  }
  function liqWords(t, ofThose) {
    if (ofThose) return t.liq === 0 ? 'None of those loans was liquidated.' : 'The loan was liquidated in ' + t.liq + ' of those.';
    return t.liq === 0 ? 'No loan was liquidated.' : 'The loan was liquidated in ' + t.liq + '.';
  }
  function waitWords(t, lvl) {
    var bits = [];
    if (t.later) bits.push('reached your level (' + lvl + ' trend) and sold in ' + t.later);
    if (t.deadline) bits.push('ran to the deadline in ' + t.deadline);
    if (t.atOnce) bits.push('sold at once in ' + t.atOnce + ', where bitcoin was already at or above your level, so it was the sell path');
    if (t.atOnceDl) bits.push('sold at once in ' + t.atOnceDl + ', because the deadline is today, so it was the sell path');
    if (!bits.length) return '';
    return ' The wait path ' + (bits.length === 1 ? bits[0] : bits.slice(0, -1).join(', ') + ' and ' + bits[bits.length - 1]) + '.';
  }
  function fmtB(v) {
    if (!isFinite(v)) return '—';
    var a = Math.abs(v);
    return (a >= 100 ? v.toFixed(1) : a >= 10 ? v.toFixed(2) : a >= 1 ? v.toFixed(3) : v.toFixed(4)) + ' BTC';
  }
  function esc(s) { return String(s); }

  // ─── The chart (dataviz: validated slots blue / orange / aqua on #0a0908) ───
  var COL = { sell: '#338ced', wait: '#e76624', borrow: '#00a888' };
  var NAME = { borrow: 'Borrow', wait: 'Wait', sell: 'Sell' };
  var SURF = '#0a0908';
  var state = { rows: null, a: null, sel: null, ro: null };

  function draw() {
    var fig = document.getElementById('basReplayFigure');
    if (!fig) return;
    var rows = state.rows, a = state.a;
    if (!rows || !rows.length) { fig.innerHTML = ''; return; }
    var W = Math.max(300, Math.round(fig.clientWidth || 640)), Hh = W < 520 ? 240 : 280;
    var ml = W < 520 ? 44 : 52, mr = W < 520 ? 74 : 86, mt = 24, mb = 30;
    function tick(v) { return v === 0 ? '0' : S >= 100 ? v.toFixed(0) : S >= 10 ? v.toFixed(1) : S >= 1 ? v.toFixed(2) : v.toFixed(3); }
    var n = rows.length, S = a.stack;
    function x(k) { return ml + (n === 1 ? 0.5 : k / (n - 1)) * (W - ml - mr); }
    function y(v) { return mt + (1 - v / S) * (Hh - mt - mb); }
    var svg = '<svg class="bas-replay-svg" viewBox="0 0 ' + W + ' ' + Hh + '" width="' + W + '" height="' + Hh + '" role="img" tabindex="0" aria-label="Bitcoin left at the end of the horizon, for each start month from ' +
      monLong(rows[0].i0) + ' to ' + monLong(rows[n - 1].i0) + ', for the borrow, wait and sell paths. Arrow keys move between starts.">';
    // grid + y ticks
    [0, 0.25, 0.5, 0.75, 1].forEach(function (f) {
      var yy = y(f * S);
      svg += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + yy + '" y2="' + yy + '" class="bas-replay-grid"/>';
      svg += '<text x="' + (ml - 8) + '" y="' + (yy + 4) + '" text-anchor="end" class="bas-replay-tick">' + tick(f * S) + '</text>';
    });
    svg += '<text x="' + ml + '" y="' + (mt - 10) + '" class="bas-replay-tick">BTC left at the end of the horizon</text>';
    // x ticks: Januaries, every other year if crowded
    var years = []; rows.forEach(function (r, k) { var d = dateOf(r.i0); if (d.getUTCMonth() === 0) years.push([k, d.getUTCFullYear()]); });
    var step = years.length > 7 ? 2 : 1;
    years.forEach(function (yv, j) {
      if (j % step) return;
      svg += '<line x1="' + x(yv[0]) + '" x2="' + x(yv[0]) + '" y1="' + (Hh - mb) + '" y2="' + (Hh - mb + 4) + '" class="bas-replay-axis"/>';
      svg += '<text x="' + x(yv[0]) + '" y="' + (Hh - mb + 17) + '" text-anchor="middle" class="bas-replay-tick">' + yv[1] + '</text>';
    });
    svg += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (Hh - mb) + '" y2="' + (Hh - mb) + '" class="bas-replay-axis"/>';
    // HODL reference (the whole stack)
    svg += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + y(S) + '" y2="' + y(S) + '" class="bas-replay-ref"/>';
    // series
    var ends = [];
    ['wait', 'sell', 'borrow'].forEach(function (key) {
      var d = rows.map(function (r, k) { return (k ? 'L' : 'M') + x(k).toFixed(1) + ' ' + y(r[key]).toFixed(1); }).join(' ');
      svg += '<path d="' + d + '" fill="none" stroke="' + COL[key] + '" stroke-width="2" stroke-linejoin="round"/>';
      ends.push({ key: key, y: y(rows[n - 1][key]) });
    });
    // liquidations: open rings on the borrow line
    rows.forEach(function (r, k) {
      if (r.liqDay === null) return;
      svg += '<circle cx="' + x(k) + '" cy="' + y(r.borrow) + '" r="4" fill="' + SURF + '" stroke="' + COL.borrow + '" stroke-width="2"/>';
    });
    // end dots and direct labels, nudged apart
    // A wait that sold at once ends on the sell line: one dot, one label.
    var lastR = rows[n - 1];
    if (Math.abs(lastR.wait - lastR.sell) <= 1e-9 * Math.max(1, S)) ends = ends.filter(function (en) { return en.key !== 'wait'; }).map(function (en) { if (en.key === 'sell') en.label = 'Sell, Wait'; return en; });
    ends.sort(function (p, q) { return p.y - q.y; });
    for (var e = 1; e < ends.length; e++) if (ends[e].y - (ends[e - 1].ly || ends[e - 1].y) < 14) ends[e].ly = (ends[e - 1].ly || ends[e - 1].y) + 14;
    ends.forEach(function (en) {
      svg += '<circle cx="' + x(n - 1) + '" cy="' + en.y + '" r="4" fill="' + COL[en.key] + '" stroke="' + SURF + '" stroke-width="2"/>';
      svg += '<text x="' + (x(n - 1) + 9) + '" y="' + ((en.ly || en.y) + 4) + '" class="bas-replay-label">' + (en.label || NAME[en.key]) + '</text>';
    });
    // hover layer
    svg += '<line class="bas-replay-cross" x1="0" x2="0" y1="' + mt + '" y2="' + (Hh - mb) + '" style="display:none"/>';
    svg += '<rect class="bas-replay-hit" x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (Hh - mt - mb) + '" fill="transparent"/>';
    svg += '</svg><div class="bas-replay-tip" hidden></div>';
    fig.innerHTML = '<div class="bas-replay-legend">' + ['borrow', 'wait', 'sell'].map(function (key) {
      return '<span><i style="background:' + COL[key] + '"></i>' + NAME[key] + '</span>'; }).join('') +
      '<span><i class="bas-replay-legend-ref"></i>Just HODL: the whole stack</span>' +
      '<span><i class="bas-replay-legend-ring" style="border-color:' + COL.borrow + '"></i>Loan liquidated</span></div>' + svg;
    var el = fig.querySelector('svg'), tipEl = fig.querySelector('.bas-replay-tip'), cross = fig.querySelector('.bas-replay-cross');
    function show(k) {
      if (k === null) { tipEl.hidden = true; cross.style.display = 'none'; state.sel = null; return; }
      k = Math.max(0, Math.min(n - 1, k)); state.sel = k;
      var r = rows[k], xx = x(k);
      cross.setAttribute('x1', xx); cross.setAttribute('x2', xx); cross.style.display = '';
      tipEl.innerHTML = '<strong>Start ' + monLong(r.i0) + '</strong><span class="bas-replay-tip-sub">bitcoin at ' + r.m0.toFixed(2) + '&times; trend &middot; to ' + mon(r.iT) + '</span>' +
        '<span><i style="background:' + COL.borrow + '"></i>Borrow: ' + fmtB(r.borrow) + (r.liqDay !== null ? (r.cantOpen ? ' (couldn&rsquo;t open)' : ' (liquidated ' + mon(r.liqDay) + ')') : '') + '</span>' +
        '<span><i style="background:' + COL.wait + '"></i>Wait: ' + fmtB(r.wait) + (r.waitAtOnce ? ' (sold at once: the sell path)' : ' (sold ' + mon(r.waitDay) + (r.waitReached ? ', level reached' : ', deadline') + ')') + '</span>' +
        '<span><i style="background:' + COL.sell + '"></i>Sell: ' + fmtB(r.sell) + '</span>' +
        '<span class="bas-replay-tip-sub">Just HODL: ' + fmtB(a.stack) + '</span>';
      tipEl.hidden = false;
      var fw = fig.clientWidth, tw = tipEl.offsetWidth || 220;
      var left = xx * (el.getBoundingClientRect().width / W) + 12;
      if (left + tw > fw) left = Math.max(0, left - tw - 24);
      tipEl.style.left = left + 'px';
    }
    function at(evt) {
      var rc = el.getBoundingClientRect(), px = (evt.clientX - rc.left) * (W / rc.width);
      return Math.round((px - ml) / (W - ml - mr) * (n - 1));
    }
    el.addEventListener('pointermove', function (evt) { show(at(evt)); });
    el.addEventListener('pointerleave', function () { if (document.activeElement !== el) show(null); });
    el.addEventListener('blur', function () { show(null); });
    el.addEventListener('focus', function () { show(state.sel === null ? n - 1 : state.sel); });
    el.addEventListener('keydown', function (evt) {
      var k = state.sel === null ? n - 1 : state.sel;
      if (evt.key === 'ArrowLeft') k--; else if (evt.key === 'ArrowRight') k++;
      else if (evt.key === 'Home') k = 0; else if (evt.key === 'End') k = n - 1;
      else if (evt.key === 'Escape') { show(null); return; } else return;
      evt.preventDefault(); show(k);
    });
  }

  function render(a) {
    var lead = document.getElementById('basReplayLead'), note = document.getElementById('basReplayNote'), tbl = document.getElementById('basReplayTable');
    if (!lead) return;
    state.a = a; state.sel = null;
    if (!a || !(a.share > 0) || !(a.stack > 0)) {
      state.rows = null; draw();
      lead.textContent = a ? 'Enter a loan amount above to replay it.' : 'Enter a stack, current price and loan amount above to replay the choice.';
      if (note) note.innerHTML = ''; if (tbl) tbl.innerHTML = ''; return;
    }
    var rows = run(a); state.rows = rows;
    if (!rows.length) {
      var maxY = Math.floor((LAST - idxOf(2014, 0)) / 365.25);
      lead.innerHTML = 'A ' + a.horizonYears + '-year horizon from January 2014 would end after ' + dayLong(LAST) + ', the last day in the record, so there is nothing to replay. Set the horizon to ' + maxY + ' years or less.';
      draw(); if (note) note.innerHTML = ''; if (tbl) tbl.innerHTML = ''; return;
    }
    var t = tally(rows), below = a.m0 < 1;
    var side = rows.filter(function (r) { return below ? r.m0 < 1 : r.m0 >= 1; }), ts = tally(side);
    var shareTxt = Math.round(a.share * 1000) / 10 + '%';
    var html = 'From ' + nOf(t.n, 'start', 'starts') + ', ' + monLong(rows[0].i0) + ' to ' + monLong(rows[t.n - 1].i0) + ', with the need at ' + shareTxt +
      ' of the stack&rsquo;s value and a ' + a.horizonYears + '-year horizon, the path that left the most bitcoin was ' + mostWords(t) + '. ' + liqWords(t, '') ;
    if (rows[0].cantOpen) html = 'At ' + shareTxt + ' of the stack&rsquo;s value the loan starts at or above your liquidation LTV (' + Math.round(a.liqThreshold * 100) + '%), so it can&rsquo;t open; the borrow line is zero. ' + html;
    html += waitWords(t, a.waitLevel.toFixed(2) + '&times;');
    if (ts.n && ts.n < t.n) {
      html += ' <strong>In the ' + nOf(ts.n, 'start', 'starts') + ' with bitcoin ' + (below ? 'below' : 'at or above') + ' its trend, as it is today</strong>, the most bitcoin was left by ' + mostWords(ts) + '. ' + liqWords(ts, true);
    } else if (!ts.n) {
      html += ' None of these starts had bitcoin ' + (below ? 'below' : 'at or above') + ' its trend, as it is today.';
    }
    lead.innerHTML = html;
    if (note) note.innerHTML = 'Bitcoin left at the end of each start&rsquo;s horizon, out of your stack of ' + fmtB(a.stack) +
      '. Where the wait path sold at once, its line is the sell line. A liquidation here sells enough bitcoin at that day&rsquo;s close to repay the whole loan, and the loan ends; some lenders sell only part. Daily closes: Bitstamp to 2015, Coinbase from 2016, to ' + dayLong(LAST) + '. Starts a month apart share most of their days, and the ones below trend come from a few long stretches, so these are not ' + t.n +
      ' separate results. Not modelled: margin calls and adding collateral, lender fees, short-term gains rates, and what waiting costs in your life beyond the need&rsquo;s growth. History, not a forecast.';
    if (tbl) {
      var h = '<thead><tr><th>Start</th><th>Against trend</th><th>Borrow</th><th>Wait</th><th>Sell</th><th>Loan</th><th>Wait sold</th></tr></thead><tbody>';
      rows.forEach(function (r) {
        h += '<tr><td>' + mon(r.i0) + '</td><td>' + r.m0.toFixed(2) + '&times;</td><td>' + fmtB(r.borrow) + '</td><td>' + fmtB(r.wait) + '</td><td>' + fmtB(r.sell) + '</td><td>' +
          (r.cantOpen ? 'couldn&rsquo;t open' : r.liqDay !== null ? 'liquidated ' + mon(r.liqDay) : 'repaid ' + mon(r.iT)) + '</td><td>' + mon(r.waitDay) +
          (r.waitDay === r.i0 ? ', at once' : r.waitReached ? ', level' : ', deadline') + '</td></tr>';
      });
      tbl.innerHTML = h + '</tbody>';
    }
    draw();
    var fig = document.getElementById('basReplayFigure');
    if (fig && window.ResizeObserver && !state.ro) {
      var lastW = 0;
      state.ro = new ResizeObserver(function () { var w = fig.clientWidth; if (Math.abs(w - lastW) > 4) { lastW = w; draw(); } });
      state.ro.observe(fig);
    }
  }

  window.BasReplay = { run: run, one: one, tally: tally, render: render, last: function () { return { rows: state.rows, a: state.a }; } };

  // ─── QA (console: basReplayQA()) ───
  window.basReplayQA = function () {
    var out = [], L = state;
    out.push(['replay rendered', !!(L.rows && L.rows.length)]);
    if (L.rows && L.rows.length) {
      var t = tally(L.rows);
      out.push(['counts add up', t.borrow + t.wait + t.sell + t.tie === t.n]);
      out.push(['every path at most the stack, none below zero', L.rows.every(function (r) { return ['sell', 'borrow', 'wait'].every(function (k) { return r[k] >= 0 && r[k] <= L.a.stack + 1e-9; }); })]);
      out.push(['starts are first-of-month, horizon inside the record', L.rows.every(function (r) { return dateOf(r.i0).getUTCDate() === 1 && r.iT <= LAST; })]);
      out.push(['sell = stack × (1 − need ÷ net)', L.rows.every(function (r) {
        var p0 = P[r.i0], c = L.a.basisRatio * p0, net = p0 - L.a.taxRate / 100 * Math.max(0, p0 - c);
        return Math.abs(r.sell - L.a.stack * Math.max(0, 1 - L.a.share * p0 / net)) < 1e-9; })]);
      out.push(['wait sells no later than its deadline', L.rows.every(function (r) { return r.waitDay - r.i0 <= Math.round(Math.min(L.a.waitMonths, L.a.horizonYears * 12) * M_D); })]);
      var lead = (document.getElementById('basReplayLead') || {}).textContent || '';
      out.push(['lead states the count', lead.indexOf(String(t.n)) >= 0]);
      out.push(['chart drawn with three lines', !!document.querySelector('#basReplayFigure svg') && document.querySelectorAll('#basReplayFigure svg path').length === 3]);
      out.push(['table has a row per start', document.querySelectorAll('#basReplayTable tbody tr').length === t.n]);
    }
    var ok = out.every(function (x) { return x[1]; });
    if (window.console) console.table(out.map(function (x) { return { check: x[0], pass: x[1] }; }));
    return { ok: ok, checks: out };
  };
})();
