/* =============================================================
   Bitcoin's lows — page script (2026-11-28; rebuilt 2026-11-30 around
   the findings, JM's review)

   Everything is computed here at load from the stored daily closes
   (shared/btc-daily-history.js) plus the days after them, read live
   (shared/daily-closes.js), by the shared engine (shared/lows-windows.js:
   what a window's low is, the windows, the fit, the walk-forward entry
   test, the line as it stood each year). The trend and floor come from
   shared/power-law-data.js. Nothing is typed except the definitional
   constants below and Fred Krueger's four-asset figures, which are his
   and are labelled as his.

   The headline readout and the sections below the explorer use the
   default window, one calendar year from January (Fred Krueger's, and
   the one most readers will grasp). The explorer recomputes for any
   window: calendar or blocks, length, start.

   Position-dependent sentences are enumerated (STYLE_GUIDE §12); no
   colour changes with distance to the line (SITE_GUIDE §50).

   URL: ?window=18m|100k… and ?start=N (months, or tenths of a block
   window) are written on a change and omitted at the default.
   Console: [yl-qa] on every load, a fixture on the STORED closes only
   (they never change); window.ylQA() returns the computed state.
   QA shim: ?ylclose=<price> pins the latest close (read, never written;
   the source line says so).
   ============================================================= */
(function () {
  if (typeof LowsWindows === 'undefined' || typeof plPrice !== 'function') return;
  var LW = LowsWindows;

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  var DEFAULT = { kind: 'cal', len: 12, off: 0 };
  var CAL_LENS = [6, 12, 18, 24, 30, 36, 42, 48];
  var BLK_LENS = []; for (var b = 10000; b <= 210000; b += 10000) BLK_LENS.push(b);
  var NEAR = 0.05;              // within 5% of the line reads "about on it"
  var FEW = 6;                  // fewer completed windows than this: flagged
  var AHEAD = 10;               // years carried forward
  var WIN_TABLE = [{ kind: 'cal', len: 12 }, { kind: 'cal', len: 18 }, { kind: 'cal', len: 24 }, { kind: 'blk', len: 50000 }, { kind: 'blk', len: 100000 }];
  // Fred Krueger's chart of 29 November 2026 (intraday lows). His, labelled as his.
  var ASSETS = [
    { name: 'Bitcoin', rise: 37.18, r2: 98.70, btc: true, dy: 0 },
    { name: 'QQQ', rise: 14.14, r2: 93.64, dy: 0 },
    { name: 'S&P 500', rise: 8.34, r2: 84.25, dy: -16 },   // label above: gold sits just below it
    { name: 'Gold', rise: 7.69, r2: 83.31, dy: 16 }
  ];

  // Regression fixture on the STORED closes (2010-12-29 to their end),
  // which never change: a failure means the data or the engine changed.
  var FIXTURE = { b: 5.8284729447, r2: 0.9884331365, line2027: 107198.8141, atDays: 1235, at365: 932, up365: 1, b24: 5.654719, r2_24: 0.9992224, b100k: 5.685329, hist2016b: 6.028741, back2018: '2019-05-11', backN: 13 };

  function $(id) { return document.getElementById(id); }
  function setText(id, t) { var e = $(id); if (e) e.textContent = t; }
  function setHtml(id, h) { var e = $(id); if (e) e.innerHTML = h; }
  function css(n, f) { var v = getComputedStyle(document.documentElement).getPropertyValue(n); return (v && v.trim()) || f; }
  function dt(iso) { return new Date(iso + 'T00:00:00Z'); }
  function mdy(iso) { var d = dt(iso); return MONTHS_LONG[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  function mdyShort(iso) { var d = dt(iso); return MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  function my(iso) { var d = dt(iso); return MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function usd(v) {
    if (!isFinite(v)) return '—';
    if (v >= 1e6) return '$' + (v / 1e6).toFixed(2) + ' million';
    if (v >= 1000) return '$' + Math.round(v).toLocaleString('en-US');
    if (v >= 100) return '$' + Math.round(v);
    return '$' + v.toFixed(2);
  }
  function usdCell(v) { return v >= 1000 ? '$' + Math.round(v).toLocaleString('en-US') : '$' + v.toFixed(2); }
  function pct(v) { return Math.round(Math.abs(v) * 100) + '%'; }
  function pct1(v) { return (v * 100).toFixed(1) + '%'; }
  function signedPct(v) { var r = Math.round(v * 100); return (r > 0 ? '+' : r < 0 ? '−' : '±') + Math.abs(r) + '%'; }
  function bigPct(v) { return (v >= 0 ? '+' : '−') + Math.round(Math.abs(v) * 100).toLocaleString('en-US') + '%'; }
  function word(n) { return n < WORDS.length ? WORDS[n] : String(n); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function n0(v) { return Math.round(v).toLocaleString('en-US'); }

  // ── window labels ──
  function lenLabel(spec) {
    if (spec.kind === 'blk') return n0(spec.len) + ' blocks';
    if (spec.len % 12 === 0) return spec.len === 12 ? '1 year' : spec.len / 12 + ' years';
    return spec.len + ' months';
  }
  function lenShort(spec) { return spec.kind === 'blk' ? spec.len / 1000 + 'k blocks' : spec.len % 12 ? spec.len + ' months' : (spec.len === 12 ? '1 year' : spec.len / 12 + ' years'); }
  function offLabel(spec) {
    if (spec.kind === 'cal') return MONTHS_LONG[spec.off % 12] + (spec.off >= 12 ? ' ' + (2011 + Math.floor(spec.off / 12)) : '');
    return spec.off ? 'block ' + n0(spec.off) + ' + multiples' : 'block 0 + multiples';
  }
  function winLabel(w, spec) {
    if (spec.kind === 'cal') {
      if (spec.len === 12 && spec.off === 0) return w.start.slice(0, 4);
      return my(w.start) + '–' + my(LW.addMonths(w.end, -1));
    }
    return 'blocks ' + n0(w.start) + '–' + n0(w.end - 1);
  }
  function specKey(s) { return s.kind + ':' + s.len + ':' + s.off; }
  function isDefault(s) { return specKey(s) === specKey(DEFAULT); }

  // ── state ──
  var S = { rows: LW.series([]), status: 'loading', provider: '', spec: { kind: DEFAULT.kind, len: DEFAULT.len, off: DEFAULT.off }, showTrend: false, showHighs: false };
  var QA_CLOSE = (function () { var m = /[?&]ylclose=([0-9.]+)/.exec(location.search); var v = m ? +m[1] : NaN; return v > 0 ? v : null; })();
  function floorAt(d) { return PL_FLOOR * plPrice(d); }

  // ── the default window: headline, entry test, line ahead, line history ──
  var D = null, X = null;
  function computeDefault() {
    var A = LW.analyse(S.rows, DEFAULT), E = LW.entryTest(S.rows, DEFAULT, floorAt), Hh = LW.lineHistory(S.rows, DEFAULT);
    var from = S.rows.filter(function (r) { return r.iso >= LW.CAL_FROM; });
    var out = { A: A, E: E, hist: Hh, all: LW.fit(from), allN: from.length }; out.back = backToTrend(A);
    var sb = 0, sm = 0; from.forEach(function (r) { if (r.close < A.F.at(r.day)) sb++; else if (r.close <= plPrice(r.day)) sm++; });
    out.split = { below: sb / from.length, between: sm / from.length, above: 1 - (sb + sm) / from.length };
    return out;
  }
  function stat(a, pred) { return a && a.length ? LW.share(a, pred) : NaN; }
  function entryOpen(E) {
    var ep = E.episodes[E.episodes.length - 1], last = S.rows[S.rows.length - 1];
    return ep && ep.to === last.iso ? ep : null;
  }

  function sourceText() {
    var last = S.rows[S.rows.length - 1];
    if (S.status === 'qa') return 'QA: the latest close is pinned by ?ylclose and is not a market price.';
    if (S.status === 'loading') return 'Reading the latest daily closes&hellip; Until they load, the figures run through the stored record, ' + mdy(BTC_DAILY_HISTORY.through) + '.';
    if (S.status === 'live') return last.iso > BTC_DAILY_HISTORY.through ? 'Daily closes through ' + mdy(last.iso) + ', UTC; the days since ' + mdy(BTC_DAILY_HISTORY.through) + ' read from ' + S.provider + ' when this page loaded.' : 'Daily closes through ' + mdy(last.iso) + ', UTC, the latest completed day, checked against ' + S.provider + ' when this page loaded.';
    return 'The latest daily closes did not load; the figures run through the stored record, ' + mdy(last.iso) + '.';
  }

  function renderHeadline() {
    var A = D.A;
    setText('ylR2', pct1(A.F.r2));
    setText('ylR2Label', 'of the variation in the yearly lows explained by one line, over ' + A.n + ' years');
    setText('ylRise', pct(A.today.rise));
  }

  // Where bitcoin is now: after the main chart, once the line has been shown.
  function renderNow() {
    var A = D.A, E = D.E, last = A.last, t = A.today, F = A.F;
    var v = 'On ' + mdy(last.iso) + ', bitcoin closed at <strong>' + usd(last.close) + '</strong>.';
    if (A.cur && A.cur.low.close >= last.close / 1.05 && A.cur.low.iso !== last.iso) v += ' That is within ' + pct(last.close / A.cur.low.close - 1) + ' of its lowest close this year, ' + usd(A.cur.low.close) + ' on ' + mdy(A.cur.low.iso) + '.';
    else if (A.cur && A.cur.low.iso === last.iso) v += ' That is its lowest close this year.';
    var pastD = A.W.done.map(function (w) { return w.low.close / F.at(w.low.day) - 1; });
    var nBelow = pastD.filter(function (d) { return d < 0; }).length;
    v += ' The yearly-lows line, where a typical year&rsquo;s low has landed, stands at ' + usd(t.line) + ' that day, ';
    if (t.d < -NEAR) {
      v += 'so bitcoin sits <strong>' + pct(t.d) + ' below it</strong>.';
      if (A.cur && A.cur.d < Math.min.apply(null, pastD)) v += ' This year&rsquo;s low is further below the line than any year&rsquo;s since ' + A.W.done[0].start.slice(0, 4) + ': being under it is normal (' + nBelow + ' of ' + A.n + ' years&rsquo; lows were), being this far under it is not.';
      else v += ' Being under it is normal: ' + nBelow + ' of ' + A.n + ' years&rsquo; lows came in below it.';
    } else if (t.d <= NEAR) v += 'so bitcoin sits about on it (' + signedPct(t.d) + ').';
    else v += 'so bitcoin sits <strong>' + pct(t.d) + ' above it</strong>; ' + (A.n - nBelow) + ' of ' + A.n + ' years&rsquo; lows came in above it.';
    if (E) {
      var a1 = E.at[365], up = LW.share(a1, function (g) { return g > 0; }), open = entryOpen(E);
      v += ' Since ' + mdy(E.from) + ', it has closed at or below the line on ' + n0(E.atDays) + ' days, in ' + word(E.episodes.length) + ' stretches. ' +
        (up === 1 ? 'Every one of those days with a year since was followed by a higher price a year later' : Math.round(up * 100) + '% of those days with a year since were followed by a higher price a year later') +
        ', by a median of ' + bigPct(LW.median(a1)) + '.';
      if (open && LW.ageOfIso(last.iso) - LW.ageOfIso(open.from) < 365) v += ' The current stretch began on ' + mdy(open.from) + ' and has not yet run a year, so the record hasn&rsquo;t tested it.';
      else if (open) v += ' The current stretch began on ' + mdy(open.from) + '.';
    }
    setHtml('ylVerdict', v);
    setHtml('ylSource', sourceText());
  }

  // ── from each low back to the trend ──
  function backToTrend(A) {
    var idx = {}; S.rows.forEach(function (r, i) { idx[r.iso] = i; });
    return A.W.done.concat(A.W.cur ? [A.W.cur] : []).map(function (w) {
      var lo = w.low, m = lo.close / plPrice(lo.day), o = { w: w, low: lo, m: m, cur: w === A.W.cur };
      if (m >= 1) { o.above = true; return o; }
      for (var j = idx[lo.iso] + 1; j < S.rows.length; j++) {
        var r = S.rows[j];
        if (r.close >= plPrice(r.day)) { o.back = r; o.days = r.day - lo.day; o.gain = r.close / lo.close - 1; o.ann = o.days >= 365 ? Math.pow(1 + o.gain, 365.25 / o.days) - 1 : null; return o; }
      }
      return o;
    });
  }
  function took(days) { return days < 61 ? Math.round(days) + ' days' : days < 730 ? Math.round(days / 30.44) + ' months' : (days / 365.25).toFixed(1) + ' years'; }
  function renderBack() {
    var B = D.back, last = S.rows[S.rows.length - 1];
    setHtml('ylBackBody', B.map(function (b) {
      var y = b.w.start.slice(0, 4) + (b.cur ? ' so far' : '');
      var head = '<td>' + y + '</td><td class="num">' + usdCell(b.low.close) + ' <span class="yl-dim yl-sm-hide">' + mdyShort(b.low.iso).replace(/, \d{4}$/, '') + '</span></td><td class="num yl-sm-hide">' + b.m.toFixed(2) + '&times;</td>';
      if (b.above) return '<tr>' + head + '<td class="yl-wrap" colspan="4"><span class="yl-dim">Already above the trend</span></td></tr>';
      if (!b.back) return '<tr class="is-on">' + head + '<td class="yl-wrap" colspan="4"><span class="yl-dim">Not yet: the trend is at ' + usdCell(plPrice(last.day)) + ', ' + n0((plPrice(last.day) / last.close - 1) * 100) + '% above the latest close</span></td></tr>';
      return '<tr>' + head + '<td class="num yl-sm-hide">' + my(b.back.iso) + '</td><td class="num">' + took(b.days) + '</td><td class="num"><strong>' + bigPct(b.gain) + '</strong></td><td class="num">' + (b.ann != null ? bigPct(b.ann) : '<span class="yl-dim" title="Under a year: not annualised">&mdash;</span>') + '</td></tr>';
    }).join(''));
    var below = B.filter(function (b) { return !b.above; }), done = below.filter(function (b) { return b.back; }), open = below.filter(function (b) { return !b.back; });
    var g = done.map(function (b) { return b.gain; }), dys = done.map(function (b) { return b.days; }), an = done.filter(function (b) { return b.ann != null; }).map(function (b) { return b.ann; });
    var t = 'Of the ' + below.length + ' yearly lows that fell below the trend, <strong>' + (open.length ? done.length + ' climbed back to it' : 'every one climbed back to it') + '</strong>, in ' + took(Math.min.apply(null, dys)) + ' to ' + took(Math.max.apply(null, dys)) + '. The gain from the low to the trend ran from ' + bigPct(Math.min.apply(null, g)) + ' to ' + bigPct(Math.max.apply(null, g)) + '.';
    if (an.length) t += ' Where the climb took a year or more, it paid ' + bigPct(Math.min.apply(null, an)) + ' to ' + bigPct(Math.max.apply(null, an)) + ' a year, several times the lows line&rsquo;s own rise of ' + pct(D.A.today.rise) + '.';
    if (open.length) { var o = open[open.length - 1]; t += ' ' + (o.cur ? 'This year&rsquo;s low' : o.w.start.slice(0, 4) + '&rsquo;s low') + ' (' + usd(o.low.close) + ', ' + mdy(o.low.iso) + ') hasn&rsquo;t made it back yet: the trend is ' + n0((plPrice(last.day) / last.close - 1) * 100) + '% above the latest close.'; }
    t += ' The trend has not been a ceiling either: in every cycle so far, price went on past it, though by less each time.';
    setHtml('ylBackRead', t);
  }

  // ── the explorer ──
  function renderFitRead() {
    var A = X, sp = S.spec, done = A.W.done, el = $('ylFitRead');
    if (!A.F) { el.innerHTML = '<li>Too few completed windows to fit a line. Choose a shorter window.</li>'; $('ylFew').hidden = true; return; }
    var first = done[0], lastW = done[done.length - 1];
    var worstW = done.reduce(function (m, w) { var d = w.low.close / A.F.at(w.low.day) - 1; return Math.abs(d) > Math.abs(m.d) ? { w: w, d: d } : m; }, { w: null, d: 0 });
    function li(k, v) { return '<li><span class="yl-fact-k">' + k + '</span><span class="yl-fact-v">' + v + '</span></li>'; }
    var h = li('Windows', '<strong>' + A.n + '</strong> of ' + lenLabel(sp) + ', ' + my(first.first.iso) + ' to ' + my(lastW.lastRow.iso)) +
      li('Fit (R&sup2;)', '<strong>' + pct1(A.F.r2) + '</strong>, slope ' + A.F.b.toFixed(2)) +
      li('Line&rsquo;s rise, next year', '<strong>' + pct(A.today.rise) + '</strong>') +
      li('Furthest miss', pct(worstW.d) + (worstW.d < 0 ? ' below' : ' above') + ' (' + winLabel(worstW.w, sp) + ')');
    if (A.cur) h += li('Window in progress', usd(A.cur.low.close) + ' on ' + mdyShort(A.cur.low.iso) + ', ' + (Math.abs(A.cur.d) <= NEAR ? 'about on the line' : pct(A.cur.d) + (A.cur.d < 0 ? ' below the line' : ' above the line')));
    el.innerHTML = h;
    var few = $('ylFew');
    if (A.n < FEW) { few.hidden = false; few.textContent = 'Only ' + word(A.n) + ' completed windows. With this few points, a high R² says little: almost any line fits three or four.'; }
    else few.hidden = true;
  }

  // the back-to-trend reading for any low (cached by date)
  var backCache = {};
  function backOf(lo) {
    if (backCache[lo.iso]) return backCache[lo.iso];
    var m = lo.close / plPrice(lo.day), o = { m: m };
    if (m >= 1) o.above = true;
    else {
      var i = S.rows.indexOf(lo);
      for (var j = i + 1; j < S.rows.length; j++) { var r = S.rows[j]; if (r.close >= plPrice(r.day)) { o.back = r; o.days = r.day - lo.day; o.gain = r.close / lo.close - 1; o.ann = o.days >= 365 ? Math.pow(1 + o.gain, 365.25 / o.days) - 1 : null; break; } }
    }
    return (backCache[lo.iso] = o);
  }

  // ── charts ──
  var charts = {};
  function logYearTicks(axis) {
    var w = Math.max(240, (axis.chart.width || 800) - 70), minGap = 44 / w;
    var lmin = Math.log(axis.min), span = Math.log(axis.max) - lmin, kept = [], lastP = Infinity;
    var y0 = +LW.isoOfAge(axis.min).slice(0, 4), y1 = +LW.isoOfAge(axis.max).slice(0, 4);
    for (var y = y1; y >= y0; y--) {
      var a = LW.ageOfIso(y + '-01-01');
      if (a < axis.min || a > axis.max) continue;
      var p = (Math.log(a) - lmin) / span;
      if (lastP - p >= minGap) { kept.push({ value: a }); lastP = p; }
    }
    axis.ticks = kept.reverse();
  }
  function yearLabel(v) { return LW.isoOfAge(v).slice(0, 4); }
  function priceTick(v) {
    var l = Math.log10(v);
    if (Math.abs(l - Math.round(l)) > 1e-6) return '';
    if (v >= 1e6) return '$' + Math.round(v / 1e6) + 'M';
    if (v >= 1e3) return '$' + Math.round(v / 1e3) + 'k';
    if (v >= 1) return '$' + Math.round(v);
    return '$' + v.toFixed(1);
  }
  function decDown(v) { return Math.pow(10, Math.floor(Math.log10(v))); }
  function decUp(v) { return Math.pow(10, Math.ceil(Math.log10(v))); }
  function baseOpts(yTitle) {
    var grid = css('--yl-grid', 'rgba(255,255,255,.05)'), muted = css('--text-muted', '#877e6f'), dim = css('--text-dim', '#908880');
    return {
      responsive: true, maintainAspectRatio: false, animation: false,
      interaction: { mode: 'nearest', intersect: true },
      plugins: {
        legend: { position: 'top', align: 'start', labels: { color: dim, font: { family: 'Inter', size: 11 }, usePointStyle: true, boxWidth: 22, padding: 12,
          filter: function (it, data) { return !data.datasets[it.datasetIndex].hideInLegend; } } },
        tooltip: { backgroundColor: css('--yl-tip-bg', 'rgba(20,17,13,.95)'), borderColor: css('--yl-tip-border', 'rgba(224,148,34,.3)'), borderWidth: 1,
          titleColor: css('--text-bright', '#f2eee8'), bodyColor: css('--text', '#d8d2ca'), padding: 10 }
      },
      scales: {
        x: { type: 'logarithmic', afterBuildTicks: logYearTicks, ticks: { color: muted, font: { size: 11 }, callback: yearLabel, autoSkip: false, maxRotation: 0 }, grid: { color: grid },
             title: { display: true, text: 'Bitcoin’s age (log scale), marked at each January 1', color: muted, font: { size: 10 } } },
        y: { type: 'logarithmic', ticks: { color: muted, font: { size: 11 }, callback: priceTick }, grid: { color: grid },
             title: { display: true, text: yTitle, color: muted, font: { size: 10 } } }
      }
    };
  }
  function linePts(fn, x0, x1) { var out = []; for (var a = x0; a < x1; a *= 1.012) out.push({ x: a, y: fn(a) }); out.push({ x: x1, y: fn(x1) }); return out; }
  function pulsePlugin(getXY, live) {
    return { id: 'ylPulse', afterRender: function (chart) {
      var el = $('ylPulse'), p = getXY(); if (!el || !p) return;
      var x = chart.scales.x.getPixelForValue(p.x), y = chart.scales.y.getPixelForValue(p.y);
      if (!isFinite(x) || !isFinite(y)) return;
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.classList.add('is-visible'); el.classList.toggle('is-static', !live());
    } };
  }

  function renderMain() {
    var cv = $('ylLinesChart'); if (!cv || typeof Chart === 'undefined') return;
    var A = X, sp = S.spec, last = A.last, done = A.W.done;
    var x0 = (done.length ? done[0].first.day : LW.ageOfIso(LW.CAL_FROM)) - 45, x1 = last.day + 120;
    var lows = done.map(function (w) { return { x: w.low.day, y: w.low.close, w: w }; });
    var ds = [{ label: 'Lowest close of each window', data: lows, type: 'scatter', backgroundColor: css('--yl-btc', '#F7931A'), borderColor: css('--yl-btc', '#F7931A'), pointRadius: lows.length > 30 ? 3 : 4.5, pointHoverRadius: 6.5, order: 1, tip: 'low', pointStyle: 'circle' }];
    if (A.cur) ds.push({ label: 'Window in progress, so far', data: [{ x: A.cur.low.day, y: A.cur.low.close, w: A.cur.w, cur: true }], type: 'scatter', backgroundColor: 'transparent', borderColor: css('--yl-ytd', '#F7931A'), borderWidth: 2, pointRadius: 6.5, pointHoverRadius: 8, order: 0, tip: 'low', pointStyle: 'circle' });
    if (A.F) ds.push({ label: 'The line through the lows', data: linePts(A.F.at, x0, x1), type: 'line', borderColor: css('--yl-line', '#f2c46b'), borderWidth: 1.8, borderDash: [7, 4], pointRadius: 0, order: 3, pointStyle: 'line' });
    if (S.showHighs && A.FH) {
      ds.push({ label: 'Highest close of each window', data: done.map(function (w) { return { x: w.high.day, y: w.high.close, w: w, hi: true }; }), type: 'scatter', backgroundColor: 'transparent', borderColor: css('--yl-high', 'rgba(242,238,232,.6)'), borderWidth: 1.4, pointRadius: 4, pointHoverRadius: 6, order: 2, tip: 'high', pointStyle: 'rectRot' });
      ds.push({ label: 'The line through the highs', data: linePts(A.FH.at, x0, x1), type: 'line', borderColor: css('--yl-high', 'rgba(242,238,232,.6)'), borderWidth: 1, borderDash: [2, 4], pointRadius: 0, order: 4, pointStyle: 'line' });
    }
    if (S.showTrend) {
      ds.push({ label: 'Power Law trend', data: linePts(plPrice, x0, x1), type: 'line', borderColor: css('--yl-trend', 'rgba(224,148,34,.55)'), borderWidth: 1, pointRadius: 0, order: 5, pointStyle: 'line' });
      ds.push({ label: 'Floor (0.42× trend)', data: linePts(floorAt, x0, x1), type: 'line', borderColor: css('--yl-floor', 'rgba(192,96,58,.8)'), borderWidth: 1, borderDash: [2, 3], pointRadius: 0, order: 6, pointStyle: 'line' });
    }
    ds.push({ label: 'Latest close', data: [{ x: last.day, y: last.close, latest: true }], type: 'scatter', pointRadius: 0, pointHoverRadius: 6, pointHitRadius: 12, hideInLegend: true, tip: 'latest' });
    var opt = baseOpts('Daily close, USD (log scale)');
    opt.scales.x.min = x0; opt.scales.x.max = x1;
    var lo = done.length ? Math.min.apply(null, done.map(function (w) { return w.low.close; })) : 0.2;
    var hi = Math.max(S.showHighs && done.length ? Math.max.apply(null, done.map(function (w) { return w.high.close; })) : 0, A.F ? A.F.at(x1) : 0, last.close, S.showTrend ? plPrice(x1) : 0);
    opt.scales.y.min = decDown(lo * 0.8); opt.scales.y.max = decUp(hi * 1.2);
    opt.plugins.tooltip.filter = function (it) { return !!it.dataset.tip; };
    opt.plugins.tooltip.callbacks = {
      title: function (it) { var p = it[0].raw; return p.latest ? 'Latest close' : (p.cur ? 'In progress: ' : '') + winLabel(p.w, sp); },
      label: function (it) {
        var p = it.raw;
        if (p.latest) { var l = A.F ? A.F.at(last.day) : NaN; return [usd(last.close) + ' on ' + mdyShort(last.iso)].concat(A.F ? ['The line that day ' + usd(l) + ' (' + signedPct(last.close / l - 1) + ')'] : []); }
        var r = p.hi ? p.w.high : p.w.low, F = p.hi ? A.FH : A.F;
        var out = [(p.hi ? 'Highest close ' : 'Lowest close ') + usd(r.close) + ' on ' + mdyShort(r.iso)];
        if (F) out.push('Its line that day ' + usd(F.at(r.day)) + ' (' + signedPct(r.close / F.at(r.day) - 1) + ')');
        if (!p.hi) {
          var bt = backOf(r);
          if (bt && bt.above) out.push('Already above the Power Law trend');
          else if (bt && bt.back) out.push('Back at the trend ' + mdyShort(bt.back.iso) + ', ' + took(bt.days) + ' later: ' + bigPct(bt.gain) + (bt.ann != null ? ' (' + bigPct(bt.ann) + ' a year)' : ''));
          else if (bt) out.push('Not yet back at the trend');
        }
        return out;
      }
    };
    if (charts.main) charts.main.destroy();
    charts.main = new Chart(cv, { type: 'scatter', data: { datasets: ds }, options: opt,
      plugins: [pulsePlugin(function () { return { x: last.day, y: last.close }; }, function () { return S.status === 'live'; })] });
    setText('ylMainTitle', 'Bitcoin’s lows against its age: windows of ' + lenLabel(sp));
  }

  function renderAhead() {
    var A = D.A, F = A.F, last = A.last, done = A.W.done; if (!F) return;
    var y0 = +last.iso.slice(0, 4) + 1, rows = [], prev = null;
    for (var y = y0; y <= y0 + AHEAD; y++) {
      var d = LW.ageOfIso(y + '-01-01'), v = F.at(d);
      rows.push({ y: y, d: d, v: v, rise: prev ? v / prev - 1 : F.at(d) / F.at(LW.ageOfIso((y - 1) + '-01-01')) - 1 }); prev = v;
    }
    setHtml('ylAheadBody', rows.map(function (r) { return '<tr><td>' + r.y + '</td><td class="num"><strong>' + usdCell(r.v) + '</strong></td><td class="num">' + signedPct(r.rise) + '</td><td class="num">' + usdCell(plPrice(r.d)) + '</td></tr>'; }).join(''));
    var first = rows[0], lastR = rows[rows.length - 1], cagr = Math.pow(lastR.v / first.v, 1 / (lastR.y - first.y)) - 1;
    var ratio = first.v / plPrice(first.d);
    setHtml('ylAheadTrend', 'The lows line is the conservative case. It is fitted to the lowest close of each year, and runs at about ' + ratio.toFixed(2) + '&times; the Power Law trend, the line through all of bitcoin&rsquo;s prices (R&sup2; ' + pct1(D.all.r2) + '). On January 1, ' + first.y + ', the trend stands at ' + usd(plPrice(first.d)) + ' to the lows line&rsquo;s ' + usd(first.v) + '; ten years on, ' + usd(plPrice(lastR.d)) + ' to ' + usd(lastR.v) + '. Since 2011, bitcoin has closed below the lows line on ' + pct(D.split.below) + ' of days, between the two lines on ' + pct(D.split.between) + ', and above the trend on ' + pct(D.split.above) + '.');
    var t = A.today;
    setHtml('ylAheadRead', 'A price that did no better than the lows line would rise <strong>' + pct(t.rise) + '</strong> over the next year, and <strong>' + pct(cagr) + ' a year</strong> on average from January 1, ' + first.y +
      ' to January 1, ' + lastR.y + ', when the line reaches ' + usd(lastR.v) + '. Its yearly rise falls from ' + pct(t.rise) + ' over the year ahead to ' + pct(lastR.rise) + ' in the year to January 1, ' + lastR.y + '. On ' + mdy(last.iso) + ', bitcoin closed ' +
      (Math.abs(t.d) <= NEAR ? 'about on the line.' : pct(t.d) + (t.d < 0 ? ' below the line.' : ' above the line.')));
    var cv = $('ylAheadChart'); if (!cv || typeof Chart === 'undefined') return;
    var x0 = done[0].first.day - 45, x1 = lastR.d + 60;
    var ds = [
      { label: 'Lowest close of each year', data: done.map(function (w) { return { x: w.low.day, y: w.low.close, w: w }; }), type: 'scatter', backgroundColor: css('--yl-btc', '#F7931A'), borderColor: css('--yl-btc', '#F7931A'), pointRadius: 4, pointHoverRadius: 6, order: 1, tip: 'low', pointStyle: 'circle' },
      { label: 'The yearly-lows line', data: linePts(F.at, x0, last.day), type: 'line', borderColor: css('--yl-line', '#f2c46b'), borderWidth: 1.8, borderDash: [7, 4], pointRadius: 0, order: 3, pointStyle: 'line' },
      { label: 'Carried forward', data: linePts(F.at, last.day, x1), type: 'line', borderColor: css('--yl-line', '#f2c46b'), borderWidth: 1.2, borderDash: [2, 4], pointRadius: 0, order: 3, pointStyle: 'line' },
      { label: 'Power Law trend', data: linePts(plPrice, x0, x1), type: 'line', borderColor: css('--yl-trend', 'rgba(224,148,34,.55)'), borderWidth: 1.2, pointRadius: 0, order: 4, pointStyle: 'line' },
      { label: 'Its value each January 1', data: rows.map(function (r) { return { x: r.d, y: r.v, r: r }; }), type: 'scatter', backgroundColor: 'transparent', borderColor: css('--yl-line', '#f2c46b'), borderWidth: 1.6, pointRadius: 4, pointHoverRadius: 6, order: 2, tip: 'ahead', pointStyle: 'circle' },
      { label: 'Latest close', data: [{ x: last.day, y: last.close }], type: 'scatter', backgroundColor: css('--yl-btc', '#F7931A'), borderColor: css('--text-bright', '#f2eee8'), borderWidth: 1.5, pointRadius: 5, pointHoverRadius: 7, order: 0, tip: 'latest', pointStyle: 'circle' }
    ];
    if (A.cur) ds.splice(1, 0, { label: 'This year so far', data: [{ x: A.cur.low.day, y: A.cur.low.close, w: A.cur.w, cur: true }], type: 'scatter', backgroundColor: 'transparent', borderColor: css('--yl-ytd', '#F7931A'), borderWidth: 2, pointRadius: 6, pointHoverRadius: 7.5, order: 0, tip: 'low', pointStyle: 'circle' });
    var opt = baseOpts('Daily close, USD (log scale)');
    opt.scales.x.min = x0; opt.scales.x.max = x1;
    opt.scales.y.min = decDown(done[0].low.close * 0.8); opt.scales.y.max = decUp(plPrice(lastR.d) * 1.3);
    opt.plugins.tooltip.filter = function (it) { return !!it.dataset.tip; };
    opt.plugins.tooltip.callbacks = {
      title: function (it) { var p = it[0].raw, k = it[0].dataset.tip; return k === 'ahead' ? 'January 1, ' + p.r.y : k === 'latest' ? 'Latest close' : (p.cur ? 'So far: ' : '') + p.w.start.slice(0, 4); },
      label: function (it) {
        var p = it.raw, k = it.dataset.tip;
        if (k === 'ahead') return ['The lows line: ' + usd(p.r.v), signedPct(p.r.rise) + ' over the year before', 'The trend: ' + usd(plPrice(p.r.d))];
        if (k === 'latest') return [usd(last.close) + ' on ' + mdyShort(last.iso)];
        return ['Lowest close ' + usd(p.w.low.close) + ' on ' + mdyShort(p.w.low.iso)];
      }
    };
    if (charts.ahead) charts.ahead.destroy();
    charts.ahead = new Chart(cv, { type: 'scatter', data: { datasets: ds }, options: opt });
  }

  function renderAssets() {
    var cv = $('ylAssetsChart'); if (!cv || typeof Chart === 'undefined' || charts.assets) return;
    var muted = css('--text-muted', '#877e6f'), grid = css('--yl-grid', 'rgba(255,255,255,.05)'), btc = css('--yl-btc', '#F7931A'), other = css('--yl-asset', 'rgba(242,238,232,.55)');
    var labels = { id: 'ylAssetLabels', afterDatasetsDraw: function (chart) {
      var ctx = chart.ctx, meta = chart.getDatasetMeta(0); ctx.save(); ctx.font = '12px Inter, sans-serif'; ctx.textBaseline = 'middle';
      meta.data.forEach(function (pt, i) {
        var a = ASSETS[i], right = pt.x > chart.chartArea.right - 120;
        ctx.fillStyle = a.btc ? btc : css('--text-dim', '#908880'); ctx.textAlign = right ? 'right' : 'left';
        ctx.fillText(a.name + '  ' + a.rise.toFixed(1) + '% · ' + a.r2.toFixed(1) + '%', pt.x + (right ? -12 : 10), pt.y + a.dy);
      });
      ctx.restore();
    } };
    charts.assets = new Chart(cv, { type: 'scatter',
      data: { datasets: [{ data: ASSETS.map(function (a) { return { x: a.r2, y: a.rise }; }), pointRadius: ASSETS.map(function (a) { return a.btc ? 8 : 6; }),
        backgroundColor: ASSETS.map(function (a) { return a.btc ? btc : other; }), borderColor: ASSETS.map(function (a) { return a.btc ? btc : other; }) }] },
      options: { responsive: true, maintainAspectRatio: false, animation: false, layout: { padding: { right: 8, top: 8 } },
        plugins: { legend: { display: false }, tooltip: { backgroundColor: css('--yl-tip-bg', 'rgba(20,17,13,.95)'), borderColor: css('--yl-tip-border', 'rgba(224,148,34,.3)'), borderWidth: 1,
          callbacks: { title: function (it) { return ASSETS[it[0].dataIndex].name; }, label: function (it) { var a = ASSETS[it.dataIndex]; return ['Line’s rise a year: ' + a.rise.toFixed(2) + '%', 'R²: ' + a.r2.toFixed(2) + '%']; } } } },
        scales: {
          x: { type: 'linear', min: 80, max: 100, grid: { color: grid }, ticks: { color: muted, callback: function (v) { return v + '%'; } }, title: { display: true, text: 'How tightly the lows fit their line (R²)', color: muted, font: { size: 10 } } },
          y: { type: 'linear', min: 0, max: 40, grid: { color: grid }, ticks: { color: muted, stepSize: 10, callback: function (v) { return v + '%'; } }, title: { display: true, text: 'The line’s rise a year', color: muted, font: { size: 10 } } }
        } },
      plugins: [labels] });
  }

  // ── tables ──
  function renderWinTable() {
    var rises = [];
    var body = WIN_TABLE.map(function (w) {
      var sp = { kind: w.kind, len: w.len, off: 0 }, A = LW.analyse(S.rows, sp);
      var offs = w.kind === 'cal' ? Array.apply(null, { length: Math.min(w.len, 12) }).map(function (_, i) { return i; }) : Array.apply(null, { length: 10 }).map(function (_, i) { return i * w.len / 10; });
      var r2s = offs.map(function (o) { var B = LW.analyse(S.rows, { kind: w.kind, len: w.len, off: o }); return B.F && B.n >= 3 ? B.F.r2 : NaN; }).filter(isFinite);
      if (A.F) rises.push(A.today.rise);
      var on = specKey(sp) === specKey(S.spec);
      return '<tr' + (on ? ' class="is-on"' : '') + '><td>' + lenShort(sp) + (isDefault(sp) ? ' (default)' : '') + '</td><td class="num">' + A.n + '</td><td class="num">' + (A.F ? A.F.b.toFixed(2) : '—') + '</td><td class="num"><strong>' + (A.F ? pct1(A.F.r2) : '—') +
        '</strong></td><td class="num">' + (A.F ? pct(A.today.rise) : '—') + '</td><td class="num yl-sm-hide">' + pct1(Math.min.apply(null, r2s)) + '–' + pct1(Math.max.apply(null, r2s)) + '</td></tr>';
    }).join('');
    setHtml('ylWinBody', body);
    setHtml('ylWinNote', 'Every row puts the line&rsquo;s rise over the next year between ' + pct(Math.min.apply(null, rises)) + ' and ' + pct(Math.max.apply(null, rises)) + '. &ldquo;R&sup2;, any start&rdquo; is the range over every start month (calendar) or ten evenly spaced starts (blocks).');
  }
  function renderEntry() {
    var E = D.E; if (!E) return;
    var last = S.rows[S.rows.length - 1];
    function cells(a, sm) { var cls = sm ? ' yl-sm-hide' : ''; if (!a.length) return '<td class="num' + cls + '">—</td><td class="num' + cls + '">—</td>'; return '<td class="num' + cls + '">' + Math.round(LW.share(a, function (g) { return g > 0; }) * 100) + '%</td><td class="num' + cls + '">' + bigPct(LW.median(a)) + '</td>'; }
    function row(name, key, days, strong) {
      return '<tr' + (strong ? ' class="is-on"' : '') + '><td>' + (strong ? '<strong>' + name + '</strong>' : name) + '</td><td class="num yl-sm-hide">' + n0(days) + '</td>' + cells(E[key][365]) + cells(E[key][730]) + cells(E[key][1461], true) + '</tr>';
    }
    setHtml('ylEntryBody', row('Any day', 'all', E.days) + row('At or below the lows line', 'at', E.atDays, true) + row('At or below the floor', 'floor', E.floorDays));
    setHtml('ylEntryNote', 'Days from ' + mdy(E.from) + ' to ' + mdy(last.iso) + '. &ldquo;Higher&rdquo; and &ldquo;median&rdquo; count only the days with a price one, two or four years later. The line on each day is the one fitted through the years completed before it.');
    var a1 = E.at[365], a2 = E.at[730], all1 = E.all[365], all2 = E.all[730];
    var m1 = LW.median(all1), m2 = LW.median(all2);
    var beat1 = LW.share(a1, function (g) { return g > m1; }), beat2 = LW.share(a2, function (g) { return g > m2; });
    var up = LW.share(a1, function (g) { return g > 0; }), worst = Math.min.apply(null, a1), lossAll = LW.share(all1, function (g) { return g < 0; });
    setHtml('ylEntryRead', 'Bought on a day at or below the line, bitcoin was higher a year later on ' + (up === 1 ? '<strong>every one</strong> of the ' + n0(a1.length) + ' days' : '<strong>' + Math.round(up * 100) + '%</strong> of the ' + n0(a1.length) + ' days') +
      ' that can be measured, by a median of ' + bigPct(LW.median(a1)) + '; the weakest of them still gained ' + bigPct(worst) + '. A day picked at random gained a median ' + bigPct(m1) + ' and lost money ' + pct(lossAll) + ' of the time. <strong>' + Math.round(beat1 * 100) + '%</strong> of the days at or below the line beat that median day over one year, and <strong>' + Math.round(beat2 * 100) + '%</strong> over two.');
    var eps = E.episodes, open = entryOpen(E);
    var deep = eps.reduce(function (m, e) { return e.deepest < m.deepest ? e : m; }, eps[0]);
    var t = cap(word(eps.length)) + ' stretches hold those days: ' + list(eps.map(function (e) { return e.from === e.to ? mdyShort(e.from) : e === open ? my(e.from) + '–now' : my(e.from) === my(e.to) ? my(e.from) : my(e.from) + '–' + my(e.to); })) + '. ';
    if (open) t += 'The latest began on ' + mdy(open.from) + (open === deep ? ' and reaches further below the line than any before it, ' + pct(open.deepest - 1) + ' at its deepest' : '') + (LW.ageOfIso(last.iso) - LW.ageOfIso(open.from) < 365 ? '; none of its days has a year since, so the record hasn&rsquo;t tested it.' : '.');
    else t += 'The deepest went ' + pct(deep.deepest - 1) + ' below the line, in ' + my(deep.lowIso) + '.';
    setHtml('ylEpisodes', t);
  }
  function renderHiLo() {
    var A = D.A, last = S.rows[S.rows.length - 1];
    var rows = [['Yearly lows', A.n, A.F], ['All daily closes', D.allN, D.all], ['Yearly highs', A.n, A.FH]];
    setHtml('ylHiLoBody', rows.map(function (r, i) { return '<tr' + (i === 0 ? ' class="is-on"' : '') + '><td>' + (i === 0 ? '<strong>' + r[0] + '</strong>' : r[0]) + '</td><td class="num yl-sm-hide">' + n0(r[1]) + '</td><td class="num">' + r[2].b.toFixed(2) + '</td><td class="num"><strong>' + pct1(r[2].r2) + '</strong></td><td class="num">' + pct1(1 - r[2].r2) + '</td></tr>'; }).join(''));
    var ratio = (1 - D.all.r2) / (1 - A.F.r2);
    setHtml('ylHiLoNote', 'The completed years from 2011; every daily close from January 1, 2011 to ' + mdy(last.iso) + '. &ldquo;Unexplained&rdquo; is what the line leaves, 1 &minus; R&sup2;: every daily close leaves about ' + (ratio >= 1.5 ? Math.round(ratio) + ' times' : 'more than') + ' as much as the lows.');
  }
  function renderHist() {
    var Hh = D.hist, A = D.A; if (!Hh.length) return;
    setHtml('ylHistBody', Hh.map(function (h) {
      var y = h.asOf.slice(0, 4), nx = h.next ? signedPct(h.next.d) : (A.cur ? signedPct(A.cur.d) + ' so far' : '—');
      return '<tr><td>' + y + '</td><td class="num yl-sm-hide">2011–' + (+y - 1) + '</td><td class="num"><strong>' + pct1(h.r2) + '</strong></td><td class="num">' + h.b.toFixed(2) + '</td><td class="num">' + pct(h.rise) + '</td><td class="num">' + nx + '</td></tr>';
    }).join(''));
    var r2 = Hh.map(function (h) { return h.r2; }), bs = Hh.map(function (h) { return h.b; });
    setHtml('ylHistRead', 'Through every refit since January 1, ' + Hh[0].asOf.slice(0, 4) + ', R&sup2; has stayed between ' + pct1(Math.min.apply(null, r2)) + ' and ' + pct1(Math.max.apply(null, r2)) + ', and the slope between ' + Math.min.apply(null, bs).toFixed(2) + ' and ' + Math.max.apply(null, bs).toFixed(2) +
      '. The line&rsquo;s rise over the year ahead has slowed from ' + pct(Hh[0].rise) + ' to ' + pct(Hh[Hh.length - 1].rise) + ', as a power law does.');
  }
  function renderHonest() {
    var A = D.A, done = A.W.done, F = A.F;
    var ds = done.map(function (w) { return { y: w.start.slice(0, 4), d: w.low.close / F.at(w.low.day) - 1 }; });
    var lo = ds.reduce(function (m, x) { return x.d < m.d ? x : m; }), hi = ds.reduce(function (m, x) { return x.d > m.d ? x : m; });
    var B = LW.analyse(S.rows, { kind: 'cal', len: 24, off: 0 });
    setHtml('ylHonestMiss', '<strong>Single windows miss widely.</strong> With one-year windows, the lows have landed from ' + pct(lo.d) + ' below the line (' + lo.y + ') to ' + pct(hi.d) + ' above it (' + hi.y + '). Two-year windows hold them closer: within ' + pct(B.F.worst) + '. The line describes where lows tend to land, not where any one will.');
    var E = D.E; if (!E) return;
    var open = entryOpen(E);
    setHtml('ylHonestEp', '<strong>The test rests on a handful of stretches.</strong> Since ' + E.from.slice(0, 4) + ' the days at or below the line fall into ' + word(E.episodes.length) + ' stretches, not ' + n0(E.atDays) + ' separate trials. ' +
      (open ? 'The latest, which began on ' + mdy(open.from) + ', ' + (LW.ageOfIso(S.rows[S.rows.length - 1].iso) - LW.ageOfIso(open.from) < 365 ? 'hasn&rsquo;t yet been tested by the record.' : 'is still open.') : 'None is open now.'));
  }

  // ── controls ──
  function lensFor(kind) { return kind === 'cal' ? CAL_LENS : BLK_LENS; }
  function syncControls() {
    var sp = S.spec, lens = lensFor(sp.kind), li = lens.indexOf(sp.len);
    var len = $('ylLen'), off = $('ylOff');
    len.max = String(lens.length - 1); len.value = String(li < 0 ? 0 : li);
    if (sp.kind === 'cal') { off.max = String(sp.len - 1); off.value = String(sp.off); }
    else { off.max = '9'; off.value = String(Math.round(sp.off / sp.len * 10)); }
    $('ylLenOut').textContent = lenLabel(sp);
    $('ylOffOut').textContent = sp.kind === 'cal' ? MONTHS_LONG[sp.off % 12] + (sp.off >= 12 ? ', ' + (2011 + Math.floor(sp.off / 12)) : '') : (sp.off ? 'offset ' + n0(sp.off) + ' blocks' : 'block 0');
    len.setAttribute('aria-valuetext', lenLabel(sp)); off.setAttribute('aria-valuetext', $('ylOffOut').textContent);
    Array.prototype.forEach.call(document.querySelectorAll('.yl-seg-btn'), function (b) { var on = b.getAttribute('data-kind') === sp.kind; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    $('ylReset').hidden = isDefault(sp);
  }
  function readUrl() {
    var q = location.search, m = /[?&]window=(\d+)(m|k)(?:&|$)/.exec(q), o = /[?&]start=(\d+)(?:&|$)/.exec(q);
    if (!m) return;
    var sp = m[2] === 'm' ? { kind: 'cal', len: +m[1], off: 0 } : { kind: 'blk', len: +m[1] * 1000, off: 0 };
    if (lensFor(sp.kind).indexOf(sp.len) < 0) return;
    if (o) sp.off = sp.kind === 'cal' ? Math.min(+o[1], sp.len - 1) : Math.min(+o[1], 9) * sp.len / 10;
    S.spec = sp;
  }
  function writeUrl() {
    try {
      var u = new URL(location.href), sp = S.spec;
      if (isDefault(sp)) { u.searchParams.delete('window'); u.searchParams.delete('start'); }
      else {
        u.searchParams.set('window', sp.kind === 'cal' ? sp.len + 'm' : sp.len / 1000 + 'k');
        var st = sp.kind === 'cal' ? sp.off : Math.round(sp.off / sp.len * 10);
        if (st) u.searchParams.set('start', String(st)); else u.searchParams.delete('start');
      }
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) { /* history unavailable: the view still changes */ }
  }
  function explorerChanged() { X = LW.analyse(S.rows, S.spec); syncControls(); renderFitRead(); renderMain(); renderWinTable(); writeUrl(); }
  function wire() {
    Array.prototype.forEach.call(document.querySelectorAll('.yl-seg-btn'), function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-kind'); if (k === S.spec.kind) return;
        S.spec = k === 'cal' ? { kind: 'cal', len: 12, off: 0 } : { kind: 'blk', len: 50000, off: 0 };
        explorerChanged();
      });
    });
    $('ylLen').addEventListener('input', function () {
      var lens = lensFor(S.spec.kind), len = lens[+this.value];
      var tenth = S.spec.kind === 'blk' ? Math.round(S.spec.off / S.spec.len * 10) : 0;
      S.spec = { kind: S.spec.kind, len: len, off: S.spec.kind === 'cal' ? Math.min(S.spec.off, len - 1) : tenth * len / 10 };
      explorerChanged();
    });
    $('ylOff').addEventListener('input', function () {
      var v = +this.value; S.spec = { kind: S.spec.kind, len: S.spec.len, off: S.spec.kind === 'cal' ? v : v * S.spec.len / 10 };
      explorerChanged();
    });
    $('ylShowTrend').addEventListener('change', function () { S.showTrend = this.checked; renderMain(); });
    $('ylShowHighs').addEventListener('change', function () { S.showHighs = this.checked; renderMain(); });
    $('ylReset').addEventListener('click', function () { S.spec = { kind: DEFAULT.kind, len: DEFAULT.len, off: DEFAULT.off }; explorerChanged(); });
  }

  function renderAll() {
    backCache = {}; D = computeDefault(); X = LW.analyse(S.rows, S.spec);
    syncControls();
    renderHeadline(); renderFitRead(); renderMain(); renderNow(); renderWinTable(); renderEntry(); renderBack(); renderAhead(); renderAssets(); renderHiLo(); renderHist(); renderHonest();
  }

  // ── QA (stored closes only) ──
  function runQA() {
    var errs = [], rows = LW.series([]);
    function near(a, b, tol, what) { if (!(Math.abs(a - b) <= tol)) errs.push(what + ' ' + a + ' ≠ ' + b); }
    var A = LW.analyse(rows, DEFAULT), E = LW.entryTest(rows, DEFAULT, floorAt), Hh = LW.lineHistory(rows, DEFAULT);
    near(A.F.b, FIXTURE.b, 1e-6, 'slope'); near(A.F.r2, FIXTURE.r2, 1e-6, 'R²');
    near(A.F.at(LW.ageOfIso('2027-01-01')), FIXTURE.line2027, 0.01, 'line on 2027-01-01');
    near(E.atDays, FIXTURE.atDays, 0, 'days at or below the line'); near(E.at[365].length, FIXTURE.at365, 0, 'days with a year since');
    near(LW.share(E.at[365], function (g) { return g > 0; }), FIXTURE.up365, 1e-9, 'share higher a year later');
    var B = LW.analyse(rows, { kind: 'cal', len: 24, off: 0 }), C = LW.analyse(rows, { kind: 'blk', len: 100000, off: 0 });
    near(B.F.b, FIXTURE.b24, 1e-4, '2-year slope'); near(B.F.r2, FIXTURE.r2_24, 1e-5, '2-year R²'); near(C.F.b, FIXTURE.b100k, 1e-4, '100k-block slope');
    near(Hh[0].b, FIXTURE.hist2016b, 1e-4, 'line as of 2016');
    var savedRows = S.rows; S.rows = rows; var BT = backToTrend(A); S.rows = savedRows;
    var bt18 = BT.filter(function (b) { return b.w.start.slice(0, 4) === '2018'; })[0];
    if (!bt18 || !bt18.back || bt18.back.iso !== FIXTURE.back2018) errs.push('2018 back at trend ' + (bt18 && bt18.back && bt18.back.iso) + ' ≠ ' + FIXTURE.back2018);
    near(BT.filter(function (b) { return !b.above && b.back; }).length, FIXTURE.backN, 0, 'lows back at the trend');
    BTC_DAILY_HISTORY.closes.forEach(function (c, i) { if (!(c > 0)) errs.push('close ' + i + ' not positive'); });
    if (errs.length) console.error('[yl-qa] FAIL — ' + errs.join('; '));
    else console.log('[yl-qa] pass — stored closes ' + BTC_DAILY_HISTORY.start + '–' + BTC_DAILY_HISTORY.through + ': yearly fit b=' + A.F.b.toFixed(4) + ' R²=' + A.F.r2.toFixed(5) + ', entry test ' + E.atDays + ' days, 2-year and 100k-block fits, line history intact.');
    return errs;
  }
  window.ylQA = function () {
    var A = D.A, E = D.E;
    return { status: S.status, provider: S.provider, through: S.rows[S.rows.length - 1].iso, spec: S.spec,
      fit: { b: A.F.b, r2: A.F.r2, n: A.n, rise: A.today.rise, today: A.today.d }, explorer: X.F && { b: X.F.b, r2: X.F.r2, n: X.n },
      entry: E && { from: E.from, atDays: E.atDays, at365: E.at[365].length, up365: LW.share(E.at[365], function (g) { return g > 0; }), episodes: E.episodes.length }, qa: runQA() };
  };

  function init() {
    readUrl(); wire(); renderAll(); runQA();
    if (typeof DailyCloses === 'undefined') { S.status = 'stored'; renderAll(); return; }
    DailyCloses.load({ since: BTC_DAILY_HISTORY.through, minRows: 1, maxAgeDays: 3 }, function (res) {
      if (res.status === 'ok') { S.rows = LW.series(res.rows); S.status = 'live'; S.provider = res.provider; }
      else S.status = 'stored';
      if (QA_CLOSE) { var l = S.rows[S.rows.length - 1]; S.rows = S.rows.slice(0, -1).concat([{ iso: l.iso, day: l.day, h: l.h, close: QA_CLOSE }]); S.status = 'qa'; }
      renderAll();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
