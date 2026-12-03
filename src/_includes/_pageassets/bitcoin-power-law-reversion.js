/* =============================================================
   Bitcoin Power Law reversion: sooner or higher (2026-12-02, first
   version; JM's idea, recorded in the project handoff
   claude/HANDOFF_2026-12-02_return-to-trend-idea.md)

   One question: from today's price, what does a return to the Power
   Law trend pay, depending on WHEN it happens? The trend keeps rising,
   so from below it a return that comes sooner pays a higher yearly
   rate to a lower price, and one that comes later a lower rate to a
   higher price.

   THE ARITHMETIC is Discount, or Premium?'s, read for every date at
   once. The price at a return date is the trend then, plPrice(day).
   From today's price P the total is T(day)/P - 1, and the yearly rate
   (T(day)/P)^(12/months) - 1 is printed and plotted ONLY for a year
   or more. That decision is ReturnWindow's (shared/return-window.js,
   STYLE_GUIDE §10.3.1, SITE_GUIDE §55.2), the module D-or-P reads, so
   the two pages cannot disagree about which figure is allowed.

   THE TWO PARTS. Every return multiplies two factors: the trend's own
   rise, T(day)/T(now), which grows with the wait but by less each
   year, and the gap closing, T(now)/P, which is the same whenever it
   closes. A sooner return packs the gap into fewer years.

   THE RECORD (from daily closes: shared/btc-daily-history.js plus the
   days since, read live by shared/daily-closes.js, assembled by
   LowsWindows.series exactly as on Bitcoin's Yearly Lows). A stretch
   is a run of closes below the trend; it ends at the first close at
   or above it (the Lows page's "back at the trend" test). Kept: every
   stretch whose lowest close, relative to the trend, was under DEEP;
   a stretch that begins on the stored record's first day is cut off
   by the record and left out. Each climb runs from that lowest close
   to the stretch's end, and its length is placed on today's curve:
   the price and rate the same wait would mean from today. A record,
   not a forecast. Page-local for now; extract it (SITE_GUIDE §55) if
   a second page needs the same decision.

   Position-dependent strings are enumerated (STYLE_GUIDE §12): below
   the floor, at it, below trend, at trend (D-or-P's shared 0.95-1.05
   band, read from ReversionDurations), above trend. Static copy beside
   a live value carries no figure (§10.8).

   URL: ?y=<years> (the return date, D-or-P's encoding) is written on a
   change and omitted at the default. ?mult=<multiple> is READ-ONLY, as
   on D-or-P: a supplied position, never labelled live, with a banner
   and a route back to the real reading.
   Console: [rv-qa] on every load (a fixture on the STORED closes and
   the arithmetic's own identities); window.rvQA() returns the state.
   ============================================================= */
(function () {
  'use strict';
  if (typeof plPrice !== 'function' || typeof TODAY_DAYS !== 'number' || typeof PL_DATA === 'undefined') return;
  if (!window.ReturnWindow || !window.ReversionDurations || typeof LowsWindows === 'undefined') return;
  var RW = window.ReturnWindow, RD = window.ReversionDurations, LW = LowsWindows;

  // ── Definitional constants (may be printed: STYLE_GUIDE §10.8) ──
  var MIN_M = 6, MAX_M = 72, DEFAULT_M = 36;       // the return date: six months to six years, in months
  var FAN_M = [12, 24, 36, 48, 60, 72];             // the faint paths, one a year
  var TABLE_M = [6, 12, 24, 36, 48, 60, 72];        // the table under the trade-off chart
  var DEEP = 0.6;                                   // the record: stretches whose lowest close was under 0.6x the trend
  var PATHS_FROM = '2022-01-01';                    // the paths chart starts here, so the 2022 low and its climb show
  var SHARE_FROM = '2011-01-01', SHARE_RECENT = '2020-01-01';
  var MONTH_D = RW.MONTH_D, YEAR_D = RW.YEAR_D;
  var NEAR_LO = RD.NEAR_LO, NEAR_HI = RD.NEAR_HI;   // the near-trend band, shared with Discount, or Premium?
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

  // Regression fixture on the STORED closes (2010-12-29 to their end), which
  // never change: a failure means the data or this page's record changed.
  var FIXTURE = { n: 6, firstLow: '2011-11-21', low2015: '2015-08-24', back2015: '2017-05-22', days2015: 637,
                  low2022: '2022-11-21', back2022: '2024-03-04', days2022: 469, openLow: '2026-11-20',
                  share2011: 0.42137, share2020: 0.33505 };

  // ── State ──
  var S = { months: DEFAULT_M, livePrice: null, liveSource: 'seed', provider: '',
            rows: LW.series([]), closes: 'loading', closesProvider: '' };
  var hypoMult = null;                         // ?mult=, read once before the first render
  function hypothetical() { return hypoMult != null; }
  var R = null;                                // the record, recomputed when the closes change

  // ── Helpers ──
  function $(id) { return document.getElementById(id); }
  function setText(id, t) { var e = $(id); if (e) e.textContent = t; }
  function setHtml(id, h) { var e = $(id); if (e) e.innerHTML = h; }
  function css(n, f) { var v = getComputedStyle(document.documentElement).getPropertyValue(n); return (v && v.trim()) || f; }
  function dateOfDay(d) { return new Date((GENESIS_TS + d * 86400) * 1000); }
  function monYear(d) { var t = dateOfDay(d); return MONTHS[t.getUTCMonth()] + ' ' + t.getUTCFullYear(); }
  function monYearLong(d) { var t = dateOfDay(d); return MONTHS_LONG[t.getUTCMonth()] + ' ' + t.getUTCFullYear(); }
  function mdyDay(d) { var t = dateOfDay(d); return MONTHS_LONG[t.getUTCMonth()] + ' ' + t.getUTCDate() + ', ' + t.getUTCFullYear(); }
  // The reader's own date, as the Rundown and the Dashboard print it (STYLE_GUIDE §10.9).
  function localToday() { try { return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); } catch (e) { return mdyDay(TODAY_DAYS); } }
  function isoD(iso) { return new Date(iso + 'T00:00:00Z'); }
  function mdy(iso) { var t = isoD(iso); return MONTHS_LONG[t.getUTCMonth()] + ' ' + t.getUTCDate() + ', ' + t.getUTCFullYear(); }
  function my(iso) { var t = isoD(iso); return MONTHS[t.getUTCMonth()] + ' ' + t.getUTCFullYear(); }
  function usd(v) {
    if (!isFinite(v)) return '—';
    if (v >= 100) return '$' + Math.round(v).toLocaleString('en-US');
    return '$' + v.toFixed(2);
  }
  function usdAxis(v) {
    if (v >= 1e6) return '$' + (Math.round(v / 1e5) / 10) + 'M';
    if (v >= 1e3) return '$' + Math.round(v / 1e3) + 'K';
    return '$' + v;
  }
  function pctS(v) { var r = Math.round(v * 100); return (r > 0 ? '+' : r < 0 ? '−' : '±') + Math.abs(r).toLocaleString('en-US') + '%'; }
  function pct(v) { return Math.round(Math.abs(v) * 100) + '%'; }
  function mx(m) { return m.toFixed(2) + '×'; }
  function times(v) { return '×' + v.toFixed(2); }
  function word(n) { return n < WORDS.length ? WORDS[n] : String(n); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // Whole years as years, other waits under two years as months, longer ones in years to one place.
  function horizonWords(months) {
    var y = months / 12;
    if (months % 12 === 0) return y === 1 ? '1 year' : y + ' years';
    if (months < 24) return months === 1 ? '1 month' : months + ' months';
    return y.toFixed(1) + ' years';
  }
  // A climb's length, at the daily record's own precision (as on Bitcoin's Yearly Lows).
  function took(days) { return days < 61 ? Math.round(days) + ' days' : days < 730 ? Math.round(days / MONTH_D) + ' months' : (days / YEAR_D).toFixed(1) + ' years'; }

  // ── Position (STYLE_GUIDE §12) ──
  function stateOf(m) {
    if (m < PL_FLOOR - 1e-9) return 'belowFloor';
    if (m <= PL_FLOOR * 1.01 + 1e-9) return 'atFloor';
    if (m < NEAR_LO) return 'below';
    if (m <= NEAR_HI + 1e-9) return 'at';
    return 'above';
  }
  function side(m) { var s = stateOf(m); return s === 'at' ? 'at' : s === 'above' ? 'above' : 'below'; }

  // ── The arithmetic ──
  function price() {
    if (hypoMult != null) return hypoMult * plPrice(TODAY_DAYS);
    return S.livePrice != null ? S.livePrice : TODAY_PRICE;
  }
  function trendNow() { return plPrice(TODAY_DAYS); }
  function mult() { return price() / trendNow(); }
  // Everything about one return date. The yearly figures are null below a
  // year: ReturnWindow decides, and every caller must handle the null.
  function readAt(months) {
    var p = price(), t0 = trendNow(), m = p / t0, ok = RW.mayAnnualise(months);
    var r = RW.read(months, p), t = RW.read(months, t0);
    return {
      months: months, day: r.day, trend: r.trendPrice,
      total: r.total / 100, ann: ok ? r.annualised / 100 : null,
      stay: m * r.trendPrice, stayTotal: t.total / 100, stayAnn: ok ? t.annualised / 100 : null,
      gap: 1 / m, gapAnn: ok ? Math.pow(1 / m, 12 / months) - 1 : null
    };
  }
  // A constant yearly rate from today's price to the trend at the date: a
  // straight line on a log scale, so two points draw it exactly.
  function pathAt(d, endDay) {
    var p0 = price(), p1 = plPrice(endDay);
    if (d <= TODAY_DAYS) return p0;
    if (d >= endDay) return p1;
    var f = (d - TODAY_DAYS) / (endDay - TODAY_DAYS);
    return Math.exp(Math.log(p0) + (Math.log(p1) - Math.log(p0)) * f);
  }

  // ── The record, from daily closes ──
  function stretches(rows) {
    var out = [], cur = null, i, r, m;
    for (i = 0; i < rows.length; i++) {
      r = rows[i]; m = r.close / plPrice(r.day);
      if (m < 1) {
        if (!cur) cur = { first: i, low: i, lowM: m };
        else if (m < cur.lowM) { cur.low = i; cur.lowM = m; }
      } else if (cur) { cur.back = i; out.push(cur); cur = null; }
    }
    if (cur) { cur.back = -1; out.push(cur); }
    return out;
  }
  function record(rows) {
    var all = stretches(rows).filter(function (s) { return s.first > 0; });   // the first one is cut off by the record
    var deep = all.filter(function (s) { return s.lowM < DEEP; }).map(function (s) {
      var lo = rows[s.low], o = { low: lo, m: s.lowM, start: rows[s.first], open: s.back < 0 };
      if (o.open) { o.days = rows[rows.length - 1].day - lo.day; return o; }
      var b = rows[s.back];
      o.back = b; o.days = b.day - lo.day; o.months = o.days / MONTH_D;
      o.gain = b.close / lo.close - 1;
      o.ann = RW.mayAnnualise(o.months) ? Math.pow(1 + o.gain, YEAR_D / o.days) - 1 : null;
      return o;
    });
    var done = deep.filter(function (o) { return !o.open; });
    var open = deep.filter(function (o) { return o.open; })[0] || null;
    var ended = all.filter(function (s) { return s.back >= 0; }).length;
    return { done: done, open: open, ended: ended, anyOpen: all.length > 0 && all[all.length - 1].back < 0 };
  }
  function shareAbove(rows, fromIso) {
    var n = 0, a = 0, ms = [];
    rows.forEach(function (r) { if (r.iso >= fromIso) { var m = r.close / plPrice(r.day); n++; if (m >= 1) a++; ms.push(m); } });
    ms.sort(function (x, y) { return x - y; });
    var med = !ms.length ? NaN : ms.length % 2 ? ms[(ms.length - 1) / 2] : (ms[ms.length / 2 - 1] + ms[ms.length / 2]) / 2;
    return { share: n ? a / n : NaN, n: n, median: med };
  }

  // ════════ WHERE BITCOIN IS NOW ════════
  function renderStatus() {
    var p = price(), t = trendNow(), m = p / t, st = stateOf(m), live = !hypothetical() && todayPriceIsLive(S.liveSource);
    setText('rvPrice', usd(p));
    setText('rvPriceSub', hypothetical() ? 'A position you supplied, not the market price.'
      : live ? 'Live spot price' + (S.provider ? ', from ' + S.provider : '') + '.'
      : 'Price as of ' + lastSampleDateShort() + ': the live price did not load.');
    setText('rvTrend', usd(t));
    setText('rvTrendSub', 'The Power Law trend on ' + localToday() + '.');
    setText('rvMult', mx(m));
    var sub;
    if (st === 'belowFloor') sub = '<strong>' + pct(1 - m) + ' below</strong> the trend, and under the 0.42× floor.';
    else if (st === 'atFloor') sub = '<strong>' + pct(1 - m) + ' below</strong> the trend, at the 0.42× floor.';
    else if (st === 'below') sub = '<strong>' + pct(1 - m) + ' below</strong> the trend.';
    else if (st === 'at') sub = 'Within 5% of the trend.';
    else sub = '<strong>' + pct(m - 1) + ' above</strong> the trend.';
    setHtml('rvMultSub', sub);
    var dot = $('rvLiveDot'); if (dot) dot.hidden = !live;

    var hn = $('rvHypoNote');
    if (hn) {
      hn.hidden = !hypothetical();
      if (hypothetical()) hn.innerHTML = 'You are reading this page at a <strong>supplied</strong> position of <strong>' + mx(m) +
        ' the trend</strong>, not at the market price. Every forward figure follows from that; the record below is unchanged. ' +
        '<a href="/bitcoin-power-law-reversion">See the reading at today&rsquo;s price &rarr;</a>';
    }

    // The reading under the tiles: dated (STYLE_GUIDE §10.9), enumerated (§12).
    var r1 = readAt(12), subj = hypothetical() ? 'At this position, bitcoin&rsquo;s price' : 'As of ' + localToday() + ', bitcoin&rsquo;s price';
    var v;
    if (side(m) === 'below') {
      v = subj + ' is <strong>' + mx(m) + '</strong> its Power Law trend. Getting back to the trend means rising <strong>' + times(1 / m) +
        '</strong> from here, to a trend that keeps rising while it does: ' + pct(r1.stayTotal) + ' over the next year, and a little less each year after.';
    } else if (side(m) === 'at') {
      v = subj + ' is within 5% of its Power Law trend (' + mx(m) + '), so there is almost no gap to close: from here, a price that stays on the trend rises with it, ' +
        pct(r1.stayTotal) + ' over the next year, and a little less each year after.';
    } else {
      v = subj + ' is <strong>' + mx(m) + '</strong> its Power Law trend. From above, a return to the trend means price rising more slowly than the trend, ' +
        'or falling: the trend rises ' + pct(r1.stayTotal) + ' over the next year.';
    }
    setHtml('rvNow', v);
    var meta = hypothetical() ? 'Hypothetical: ' : live ? 'Live: ' : 'As of ' + lastSampleDateShort() + ': ';
    setText('rvStatusMeta', meta + usd(p) + ' · ' + mx(m) + ' the trend · recomputed on every page load.');
  }

  // ════════ THE EXPLORER ════════
  function renderExplorer() {
    var r = readAt(S.months), m = mult(), sd = side(m), sub = r.ann == null;
    var by = monYear(r.day), hw = horizonWords(S.months);
    setHtml('rvTitle', 'If bitcoin is back at its trend by <em>' + monYearLong(r.day) + '</em>');
    setText('rvSliderOut', by + ' (in ' + hw + ')');
    var sl = $('rvSlider'); if (sl) sl.setAttribute('aria-valuetext', 'Back at the trend by ' + monYearLong(r.day) + ', in ' + hw);

    setText('rvBackCap', 'Back at the trend by ' + by);
    setText('rvBackNum', usd(r.trend));
    setHtml('rvBackSub', sub
      ? pctS(r.total) + ' from today&rsquo;s price over ' + hw + ', in total: not a yearly rate'
      : pctS(r.total) + ' from today&rsquo;s price: <strong>' + pctS(r.ann) + ' a year</strong> over ' + hw);
    setText('rvStayCap', 'If the multiple stays at ' + mx(m));
    setText('rvStayNum', usd(r.stay));
    setHtml('rvStaySub', sub
      ? pctS(r.stayTotal) + ' from today&rsquo;s price over ' + hw + ', in total: the trend&rsquo;s own rise'
      : pctS(r.stayTotal) + ' from today&rsquo;s price: <strong>' + pctS(r.stayAnn) + ' a year</strong>, the trend&rsquo;s own rise');

    var parts;
    if (sd === 'below') {
      parts = sub
        ? 'Two parts make up the ' + pctS(r.total) + ', and they multiply: the trend&rsquo;s own rise over the wait (' + pctS(r.stayTotal) + ') and the gap to the trend closing (' + times(r.gap) + ').'
        : 'Two parts make up the ' + pctS(r.ann) + ' a year, and they compound: the trend&rsquo;s own rise, ' + pctS(r.stayAnn) + ' a year, and the gap to the trend closing, ' + times(r.gap) +
          ' in all, which over ' + hw + ' is ' + pctS(r.gapAnn) + ' a year.';
      parts += ' The gap is the same ' + times(r.gap) + ' whenever it closes. Closed sooner, it is spread over fewer years, so the rate is higher; closed later, the trend has risen further, so the price is higher.';
    } else if (sd === 'at') {
      parts = 'Price is within 5% of its trend, so the two cards are nearly the same: almost all of the return is the trend&rsquo;s own rise, whenever it is measured.';
    } else {
      parts = sub
        ? 'Above the trend, the gap works the other way: closing it multiplies the trend&rsquo;s own rise (' + pctS(r.stayTotal) + ') by ' + times(r.gap) + ', leaving ' + pctS(r.total) + '.'
        : 'Above the trend, the gap works the other way: closing it multiplies the trend&rsquo;s own rise by ' + times(r.gap) + ', spread over ' + hw + ' (' + pctS(r.gapAnn) +
          ' a year), leaving ' + pctS(r.ann) + ' a year. From above, a later return is higher on both counts: the price and the rate.';
    }
    setHtml('rvParts', parts);

    updatePaths(); updateTrade(); renderDates(); syncUrl();
  }

  // ════════ CHARTS ════════
  var charts = {};
  function C() {   // colours, read from the page's tokens (NEW_PAGE_CHECKLIST §1)
    return {
      trend: css('--rv-trend', '#e09422'), path: css('--rv-path', '#e09422'), fan: css('--rv-fan', 'rgba(224,148,34,.32)'),
      stay: css('--rv-stay', '#6db3d4'), stayLine: css('--rv-stay-line', 'rgba(109,179,212,.8)'), floor: css('--rv-floor', 'rgba(192,96,58,.8)'),
      price: css('--rv-price', '#8a8276'), btc: css('--rv-btc', '#F7931A'), muted: css('--text-muted', '#877e6f'), dim: css('--text-dim', '#908880'),
      low: css('--rv-low', 'rgba(208,96,83,.95)'), back: css('--rv-back', '#6db3d4'), past: css('--rv-past', '#f2eee8'),
      grid: css('--rv-grid', 'rgba(255,255,255,.05)'), band: css('--rv-band', 'rgba(255,255,255,.025)'), chip: css('--rv-chip', 'rgba(20,17,13,.85)'),
      bg: css('--bg', '#0a0908'), bright: css('--text-bright', '#f2eee8')
    };
  }
  var FONT = { family: 'Inter, sans-serif', size: 11 };
  function fillPill(ctx, x, y, w, h, r) {
    if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); return; }
    ctx.fillRect(x, y, w, h);
  }
  // Text on a dark pill, so a line passing under it never hides it (D-or-P's idiom).
  function chipText(ctx, text, x, y, align, baseline, px, col, chipCol) {
    ctx.font = '600 ' + px + 'px Inter, sans-serif'; ctx.textAlign = align; ctx.textBaseline = baseline;
    var w = ctx.measureText(text).width, pad = 3.5;
    var left = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    var top = baseline === 'top' ? y : baseline === 'bottom' ? y - px : y - px / 2;
    ctx.fillStyle = chipCol; fillPill(ctx, left - pad, top - pad + 1, w + pad * 2, px + pad * 2 - 2, 3);
    ctx.fillStyle = col; ctx.fillText(text, x, y);
    return { left: left - pad, right: left + w + pad, top: top - pad, bottom: top + px + pad };
  }
  function legendLabels(chart) {
    var ds = chart.data.datasets, out = [], c = C();
    for (var i = 0; i < ds.length; i++) {
      if (ds[i]._noLegend) continue;
      var dot = ds[i].showLine === false;
      out.push({ text: ds[i].label, fontColor: c.dim, strokeStyle: dot ? ds[i].borderColor : ds[i].borderColor, fillStyle: dot ? ds[i].backgroundColor : ds[i].borderColor,
        lineWidth: dot ? 1.5 : (ds[i].borderWidth || 1), lineDash: dot ? [] : (ds[i].borderDash || []), lineCap: 'butt',
        pointStyle: dot ? 'circle' : 'line', hidden: !chart.isDatasetVisible(i), datasetIndex: i });
    }
    return out;
  }
  // The legend sits under the plot on a phone, clear of the copy-image button
  // in the top right corner, in a smaller type.
  function narrow() { return (window.innerWidth || 1024) < 600; }
  function legendOpts(c) {
    var n = narrow();
    return { display: true, position: n ? 'bottom' : 'top',
      labels: { color: c.dim, font: { size: n ? 9 : 10 }, usePointStyle: true, boxWidth: n ? 16 : 22, padding: n ? 7 : 9, generateLabels: legendLabels } };
  }
  function legendOnResize(chart) {
    var want = narrow() ? 'bottom' : 'top', lg = chart.options.plugins.legend;
    if (lg.position !== want) { var o = legendOpts(C()); lg.position = o.position; lg.labels.font = o.labels.font; lg.labels.boxWidth = o.labels.boxWidth; lg.labels.padding = o.labels.padding; }
  }
  // Hover: one x value on the chart, a crosshair and an HTML tooltip drawn from
  // the same rows, so the two can never disagree.
  function hoverPlugin(id, rowsAt, titleAt) {
    return {
      id: id,
      afterEvent: function (chart, args) {
        var e = args.event, ca = chart.chartArea;
        if (e.type === 'mouseout') { if (chart.$hover != null) { chart.$hover = null; args.changed = true; } return; }
        if (e.type !== 'mousemove' && e.type !== 'touchmove' && e.type !== 'touchstart' && e.type !== 'click') return;
        var inside = e.x >= ca.left && e.x <= ca.right && e.y >= ca.top && e.y <= ca.bottom;
        var v = inside ? chart.scales.x.getValueForPixel(e.x) : null;
        if (v !== chart.$hover) { chart.$hover = v; args.changed = true; }
      },
      afterDraw: function (chart) {
        var el = tipEl(chart), v = chart.$hover;
        if (v == null) { el.style.opacity = '0'; return; }
        var rows = rowsAt(v), ctx = chart.ctx, ca = chart.chartArea, px = chart.scales.x.getPixelForValue(v), c = C();
        ctx.save();
        ctx.beginPath(); ctx.moveTo(px, ca.top); ctx.lineTo(px, ca.bottom);
        ctx.strokeStyle = 'rgba(242,238,232,0.18)'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);
        rows.forEach(function (r) {
          if (r.y == null || !r.axis) return;
          var py = chart.scales[r.axis].getPixelForValue(r.y);
          if (!isFinite(py) || py < ca.top - 1 || py > ca.bottom + 1) return;
          ctx.beginPath(); ctx.arc(px, py, 3.2, 0, Math.PI * 2); ctx.fillStyle = r.color; ctx.fill();
          ctx.strokeStyle = c.bg; ctx.lineWidth = 1; ctx.stroke();
        });
        ctx.restore();
        var h = '<div class="rv-tt-title">' + titleAt(v) + '</div>';
        rows.forEach(function (r) {
          h += '<div class="rv-tt-row"><span class="rv-tt-chip" style="border-top-style:' + (r.dashed ? 'dashed' : 'solid') + ';border-top-color:' + r.color + '"></span>' +
               '<span class="rv-tt-label">' + r.label + '</span><span class="rv-tt-val">' + r.text + '</span></div>';
        });
        el.innerHTML = h;
        var w = el.offsetWidth, hh = el.offsetHeight, x = px + 14;
        if (x + w > ca.right) x = px - 14 - w;
        if (x < 2) x = 2;
        var y = Math.max(ca.top, Math.min(ca.top + 8, ca.bottom - hh));
        el.style.left = Math.round(x) + 'px'; el.style.top = Math.round(y) + 'px'; el.style.opacity = '1';
      }
    };
  }
  function tipEl(chart) {
    var parent = chart.canvas.parentNode, el = parent.querySelector('.rv-tt');
    if (!el) { el = document.createElement('div'); el.className = 'rv-tt'; el.setAttribute('aria-hidden', 'true'); parent.appendChild(el); }
    return el;
  }
  function logTicks(axis) {
    var out = [], k, s, steps = [1, 2, 5];
    for (k = Math.floor(Math.log10(axis.min)) - 1; k <= Math.ceil(Math.log10(axis.max)); k++) {
      for (s = 0; s < steps.length; s++) { var v = steps[s] * Math.pow(10, k); if (v >= axis.min && v <= axis.max) out.push({ value: v }); }
    }
    axis.ticks = out;
  }

  // ---- Chart 1: the paths, on a log scale ----
  function pathsData() {
    var p = price(), m = p / trendNow(), fromDay = LW.ageOfIso(PATHS_FROM), endDay = TODAY_DAYS + MAX_M * MONTH_D;
    var hist = [], trend = [], floor = [], stay = [], i, d, N = 220;
    S.rows.forEach(function (r) { if (r.day >= fromDay) hist.push({ x: r.day, y: r.close }); });
    for (i = 0; i <= N; i++) { d = fromDay + (endDay - fromDay) * i / N; trend.push({ x: d, y: plPrice(d) }); floor.push({ x: d, y: PL_FLOOR * plPrice(d) }); }
    for (d = TODAY_DAYS; d < endDay; d += MONTH_D) stay.push({ x: d, y: m * plPrice(d) });
    stay.push({ x: endDay, y: m * plPrice(endDay) });
    var fan = FAN_M.map(function (mo) { var e = TODAY_DAYS + mo * MONTH_D; return [{ x: TODAY_DAYS, y: p }, { x: e, y: plPrice(e) }]; });
    var selDay = TODAY_DAYS + S.months * MONTH_D;
    var marks = { lows: [], backs: [] };
    if (R) {
      R.done.forEach(function (o) {
        if (o.low.day >= fromDay) marks.lows.push({ x: o.low.day, y: o.low.close, o: o });
        if (o.back.day >= fromDay) marks.backs.push({ x: o.back.day, y: o.back.close, o: o });
      });
      if (R.open && R.open.low.day >= fromDay) marks.lows.push({ x: R.open.low.day, y: R.open.low.close, o: R.open });
    }
    var lo = Infinity, hi = 0;
    hist.forEach(function (q) { lo = Math.min(lo, q.y); });
    floor.forEach(function (q) { lo = Math.min(lo, q.y); });
    lo = Math.min(lo, p); hi = Math.max(plPrice(endDay), p, m * plPrice(endDay));
    return { fromDay: fromDay, endDay: endDay, hist: hist, trend: trend, floor: floor, stay: stay, fan: fan, selDay: selDay,
      sel: [{ x: TODAY_DAYS, y: p }, { x: selDay, y: plPrice(selDay) }], dot: [{ x: TODAY_DAYS, y: p }], marks: marks,
      ymin: lo / 1.25, ymax: hi * 1.3 };
  }
  // The daily close nearest a hovered day, or null past the latest one.
  function closeAt(d) {
    var last = S.rows[S.rows.length - 1], best = null, bd = Infinity;
    if (d > last.day + 0.5) return null;
    for (var i = S.rows.length - 1; i >= 0; i--) { var dd = Math.abs(S.rows[i].day - d); if (dd < bd) { bd = dd; best = S.rows[i]; } if (S.rows[i].day < d - 3) break; }
    return best;
  }
  function pathTitleAt(d) { var r = closeAt(d); return r ? mdy(r.iso) + ' (close)' : mdyDay(Math.round(d)); }
  function pathRowsAt(d) {
    var c = C(), out = [], selDay = TODAY_DAYS + S.months * MONTH_D, best = closeAt(d), x = best ? best.day : d, t = plPrice(x);
    if (best) out.push({ label: 'Close', y: best.close, axis: 'y', color: c.price, text: usd(best.close) });
    out.push({ label: 'Trend', y: t, axis: 'y', color: c.trend, text: usd(t) });
    out.push({ label: 'Floor (0.42×)', y: PL_FLOOR * t, axis: 'y', color: c.floor, dashed: true, text: usd(PL_FLOOR * t) });
    if (d > TODAY_DAYS) {
      if (d <= selDay) out.push({ label: 'Back by ' + monYear(selDay), y: pathAt(d, selDay), axis: 'y', color: c.path, dashed: true, text: usd(pathAt(d, selDay)) });
      out.push({ label: 'Multiple unchanged', y: mult() * t, axis: 'y', color: c.stayLine, dashed: true, text: usd(mult() * t) });
    }
    return out;
  }
  function pathsAnno() {
    return {
      id: 'rvPathsAnno',
      afterDatasetsDraw: function (chart) {
        var xS = chart.scales.x, yS = chart.scales.y, ctx = chart.ctx, ca = chart.chartArea, c = C();
        var selDay = TODAY_DAYS + S.months * MONTH_D, ex = xS.getPixelForValue(selDay), ey = yS.getPixelForValue(plPrice(selDay));
        var sx = xS.getPixelForValue(TODAY_DAYS), sy = yS.getPixelForValue(price());
        ctx.save();
        // The chosen date's price, above its endpoint on the trend.
        var label = usd(plPrice(selDay)) + ' · ' + monYear(selDay);
        ctx.font = '600 11px Inter, sans-serif';
        var lw = ctx.measureText(label).width, lx = Math.max(ca.left + lw / 2 + 6, Math.min(ex, ca.right - lw / 2 - 6));
        chipText(ctx, label, lx, Math.max(ca.top + 14, ey - 10), 'center', 'bottom', 11, c.trend, c.chip);
        // "illustrative" alongside the path, three quarters of the way, on its open side.
        var f = 0.62, ax = sx + (ex - sx) * f, ay = sy + (ey - sy) * f, dx = ex - sx, dy = ey - sy, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / len, ny = dx / len, down = price() < plPrice(selDay);
        if (down ? ny < 0 : ny > 0) { nx = -nx; ny = -ny; }
        var tx = ax + nx * 13, ty = ay + ny * 13;
        tx = Math.max(ca.left + 40, Math.min(tx, ca.right - 40)); ty = Math.max(ca.top + 14, Math.min(ty, ca.bottom - 14));
        chipText(ctx, 'illustrative', tx, ty, 'center', down ? 'top' : 'bottom', 10, c.path, c.chip);
        ctx.restore();
      }
    };
  }
  function buildPaths() {
    var el = $('rvPathsChart'); if (!el || typeof Chart === 'undefined') return;
    var c = C(), P = pathsData(), ds = [];
    ds.push({ label: 'Daily close', data: P.hist, borderColor: c.price, backgroundColor: c.price, borderWidth: 1.1, pointRadius: 0, tension: 0 });
    ds.push({ label: 'Floor (0.42× trend)', data: P.floor, borderColor: c.floor, borderWidth: 1.1, borderDash: [5, 4], pointRadius: 0 });
    ds.push({ label: 'Trend', data: P.trend, borderColor: c.trend, borderWidth: 2, pointRadius: 0 });
    ds.push({ label: 'If the multiple never changes', data: P.stay, borderColor: c.stayLine, borderWidth: 1.6, borderDash: [4, 4], pointRadius: 0 });
    P.fan.forEach(function (f, i) { ds.push({ label: 'A return each year', data: f, borderColor: c.fan, borderWidth: 1.1, pointRadius: 0, _noLegend: i > 0, _fan: true }); });
    ds.push({ label: 'Back at the trend by ' + monYear(P.selDay), data: P.sel, borderColor: c.path, borderWidth: 2.2, borderDash: [7, 4], pointRadius: 0, _sel: true });
    ds.push({ label: 'Each year’s end point', data: P.fan.map(function (f) { return f[1]; }), showLine: false, pointRadius: 3, borderColor: c.trend, backgroundColor: c.bg, borderWidth: 1.4, _noLegend: true, _ends: true });
    ds.push({ label: 'Lowest close of a stretch under 0.6× trend', data: P.marks.lows, showLine: false, pointRadius: 4, borderColor: c.bg, borderWidth: 1.2, backgroundColor: c.low, _lows: true });
    ds.push({ label: 'First close back at the trend', data: P.marks.backs, showLine: false, pointRadius: 4, borderColor: c.bg, borderWidth: 1.2, backgroundColor: c.back, _backs: true });
    ds.push({ label: 'Bitcoin now', data: P.dot, showLine: false, pointRadius: 5.5, borderColor: c.bg, borderWidth: 1.5, backgroundColor: dotColor(), _noLegend: true, _dot: true });
    charts.paths = new Chart(el.getContext('2d'), {
      type: 'line', data: { datasets: ds },
      options: {
        responsive: true, maintainAspectRatio: false, parsing: false, normalized: true, animation: false,
        events: ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove'],
        layout: { padding: { top: 6, right: 8 } },
        scales: {
          x: { type: 'linear', min: P.fromDay, max: P.endDay, grid: { color: c.grid },
               ticks: { color: c.muted, font: FONT, callback: plYearTickLabel, maxRotation: 0, autoSkip: true }, afterBuildTicks: plYearAxisTicks },
          y: { type: 'logarithmic', min: P.ymin, max: P.ymax, grid: { color: c.grid }, afterBuildTicks: logTicks,
               ticks: { color: c.muted, font: FONT, callback: usdAxis } }
        },
        plugins: {
          legend: legendOpts(c),
          tooltip: { enabled: false }
        },
        onResize: legendOnResize
      },
      plugins: [pathsAnno(), hoverPlugin('rvPathsHover', pathRowsAt, pathTitleAt)]
    });
  }
  function dotColor() { return (!hypothetical() && todayPriceIsLive(S.liveSource)) ? C().btc : C().muted; }
  function updatePaths() {
    var ch = charts.paths; if (!ch) return;
    var P = pathsData(), ds = ch.data.datasets;
    ds.forEach(function (d) {
      if (d.label === 'Daily close') d.data = P.hist;
      else if (d.label === 'If the multiple never changes') d.data = P.stay;
      else if (d._sel) { d.data = P.sel; d.label = 'Back at the trend by ' + monYear(P.selDay); }
      else if (d._ends) d.data = P.fan.map(function (f) { return f[1]; });
      else if (d._lows) d.data = P.marks.lows;
      else if (d._backs) d.data = P.marks.backs;
      else if (d._dot) { d.data = P.dot; d.backgroundColor = dotColor(); }
    });
    var fi = 0; ds.forEach(function (d) { if (d._fan) d.data = P.fan[fi++]; });
    ch.options.scales.y.min = P.ymin; ch.options.scales.y.max = P.ymax;
    ch.update('none');
  }

  // ---- Chart 2: the trade-off, two panels on one date axis (small multiples, not a dual axis) ----
  function tradeData() {
    var p = price(), m = p / trendNow(), trendP = [], stayP = [], rate = [], stayR = [], mo;
    for (mo = 0; mo <= MAX_M; mo++) {
      var r = RW.read(mo, p), t = RW.read(mo, trendNow());
      trendP.push({ x: mo, y: r.trendPrice }); stayP.push({ x: mo, y: m * r.trendPrice });
      if (RW.mayAnnualise(mo)) { rate.push({ x: mo, y: r.annualised }); stayR.push({ x: mo, y: t.annualised }); }
    }
    var pastP = [], pastR = [];
    if (R) R.done.forEach(function (o) {
      if (o.months > MAX_M) return;
      var rr = RW.read(o.months, p);
      pastP.push({ x: o.months, y: rr.trendPrice, o: o });
      if (rr.annualised_ok) pastR.push({ x: o.months, y: rr.annualised, o: o });
    });
    var rmax = 0; rate.concat(stayR).forEach(function (q) { rmax = Math.max(rmax, q.y); });
    var rmin = 0; rate.concat(stayR).forEach(function (q) { rmin = Math.min(rmin, q.y); });
    return { trendP: trendP, stayP: stayP, rate: rate, stayR: stayR, pastP: pastP, pastR: pastR,
      pmax: niceCeil(Math.max(trendP[trendP.length - 1].y, stayP[stayP.length - 1].y) * 1.04),
      rmax: niceCeil(rmax * 1.04), rmin: rmin < 0 ? -niceCeil(-rmin * 1.1) : 0 };
  }
  // The next round number at or above v (1, 1.5, 2, 2.5, 3, 4, 5, 6, 8 × a power of ten).
  function niceCeil(v) {
    if (!(v > 0)) return 1;
    var k = Math.pow(10, Math.floor(Math.log10(v))), steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (var i = 0; i < steps.length; i++) if (steps[i] * k >= v - 1e-9) return steps[i] * k;
    return 10 * k;
  }
  function tradeRowsAt(v) {
    var c = C(), mo = Math.max(0, Math.min(MAX_M, v)), r = readAt(mo), out = [];
    out.push({ label: 'Back at the trend: price', y: r.trend, axis: 'yP', color: c.trend, text: usd(r.trend) });
    out.push({ label: r.ann != null ? 'From today, a year' : 'From today, in total', y: r.ann != null ? r.ann * 100 : null, axis: 'yR', color: c.trend, text: r.ann != null ? pctS(r.ann) : pctS(r.total) });
    out.push({ label: 'Multiple unchanged: price', y: r.stay, axis: 'yP', color: c.stayLine, dashed: true, text: usd(r.stay) });
    out.push({ label: r.stayAnn != null ? 'Multiple unchanged, a year' : 'Multiple unchanged, in total', y: r.stayAnn != null ? r.stayAnn * 100 : null, axis: 'yR', color: c.stayLine, dashed: true, text: r.stayAnn != null ? pctS(r.stayAnn) : pctS(r.stayTotal) });
    return out;
  }
  function tradeTitle(v) { var mo = Math.max(0, Math.min(MAX_M, v)); return 'Back by ' + monYear(TODAY_DAYS + mo * MONTH_D) + (mo < 0.5 ? ' (now)' : ' (in ' + horizonWords(Math.round(mo)) + ')'); }
  function tradeAnno() {
    return {
      id: 'rvTradeAnno',
      beforeDatasetsDraw: function (chart) {
        var xS = chart.scales.x, yR = chart.scales.yR, ctx = chart.ctx, c = C();
        // Under a year the rate panel is blank on purpose (STYLE_GUIDE §10.3.1), and says why.
        var x0 = xS.getPixelForValue(0), x1 = xS.getPixelForValue(RW.MIN_MONTHS);
        ctx.save(); ctx.fillStyle = c.band; ctx.fillRect(x0, yR.top, x1 - x0, yR.bottom - yR.top);
        ctx.font = '500 10px Inter, sans-serif'; ctx.fillStyle = c.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var mid = (x0 + x1) / 2, yc = (yR.top + yR.bottom) / 2, w = x1 - x0;
        if (w > 70) { ctx.fillText('Under a year:', mid, yc - 7); ctx.fillText('a total, not a rate', mid, yc + 7); }
        else { ctx.save(); ctx.translate(mid, yc); ctx.rotate(-Math.PI / 2); ctx.fillText('under a year: no rate', 0, 0); ctx.restore(); }
        ctx.restore();
      },
      afterDatasetsDraw: function (chart) {
        var xS = chart.scales.x, yP = chart.scales.yP, yR = chart.scales.yR, ctx = chart.ctx, c = C(), ca = chart.chartArea;
        ctx.save();
        // Panel names, inside each panel's top left.
        ctx.font = '600 10px Inter, sans-serif'; ctx.fillStyle = c.dim; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText('A YEAR, FROM TODAY’S PRICE', xS.getPixelForValue(RW.MIN_MONTHS) + 8, yR.top + 6);
        ctx.fillText('THE PRICE WHEN IT GETS BACK', ca.left + 8, yP.top + 6);
        // The date chosen: a line through both panels, and its points.
        var r = readAt(S.months), px = xS.getPixelForValue(S.months);
        ctx.strokeStyle = 'rgba(242,238,232,0.32)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(px, yR.top); ctx.lineTo(px, yR.bottom); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px, yP.top); ctx.lineTo(px, yP.bottom); ctx.stroke(); ctx.setLineDash([]);
        function pt(y, axis, col) { var py = axis.getPixelForValue(y); if (!isFinite(py)) return; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = c.bg; ctx.lineWidth = 1.5; ctx.stroke(); }
        pt(r.trend, yP, c.trend); pt(r.stay, yP, c.stayLine);
        if (r.ann != null) { pt(r.ann * 100, yR, c.trend); pt(r.stayAnn * 100, yR, c.stayLine); }
        // The past climbs: their year, beside the marker, in rows so labels never overlap.
        var D = tradeData(), placed = [];
        function label(list, axis) {
          list.slice().sort(function (a, b) { return a.x - b.x; }).forEach(function (q) {
            var x = xS.getPixelForValue(q.x), y = axis.getPixelForValue(q.y), t = q.o.low.iso.slice(0, 4), row = 0, box;
            ctx.font = '600 10px Inter, sans-serif';
            var w = ctx.measureText(t).width + 7;
            for (;;) {
              var top = y - 12 - row * 15, clash = placed.some(function (b) { return !(x + w / 2 < b.left || x - w / 2 > b.right || top - 14 > b.bottom || top < b.top); });
              if (!clash || row > 3) { box = chipText(ctx, t, x, top, 'center', 'bottom', 10, c.past, c.chip); break; }
              row++;
            }
            placed.push(box);
          });
        }
        label(D.pastP, yP); label(D.pastR, yR);
        ctx.restore();
      }
    };
  }
  function buildTrade() {
    var el = $('rvTradeChart'); if (!el || typeof Chart === 'undefined') return;
    var c = C(), D = tradeData();
    charts.trade = new Chart(el.getContext('2d'), {
      type: 'line',
      data: { datasets: [
        { label: 'Back at the trend', data: D.trendP, yAxisID: 'yP', borderColor: c.trend, backgroundColor: c.trend, borderWidth: 2.2, pointRadius: 0, tension: 0 },
        { label: 'If the multiple never changes', data: D.stayP, yAxisID: 'yP', borderColor: c.stayLine, backgroundColor: c.stayLine, borderWidth: 1.6, borderDash: [4, 4], pointRadius: 0, tension: 0 },
        { label: 'Back at the trend, a year', data: D.rate, yAxisID: 'yR', borderColor: c.trend, borderWidth: 2.2, pointRadius: 0, tension: 0, _noLegend: true },
        { label: 'Multiple unchanged, a year', data: D.stayR, yAxisID: 'yR', borderColor: c.stayLine, borderWidth: 1.6, borderDash: [4, 4], pointRadius: 0, tension: 0, _noLegend: true },
        { label: 'A past climb back, the same length from today', data: D.pastP, yAxisID: 'yP', showLine: false, pointRadius: 4.5, pointHoverRadius: 4.5, backgroundColor: c.past, borderColor: c.bg, borderWidth: 1.5, _past: 'P' },
        { label: 'Past climb, a year', data: D.pastR, yAxisID: 'yR', showLine: false, pointRadius: 4.5, pointHoverRadius: 4.5, backgroundColor: c.past, borderColor: c.bg, borderWidth: 1.5, _past: 'R', _noLegend: true }
      ] },
      options: {
        responsive: true, maintainAspectRatio: false, parsing: false, animation: false,
        events: ['mousemove', 'mouseout', 'click', 'touchstart', 'touchmove'],
        layout: { padding: { top: 4, right: 10 } },
        scales: {
          x: { type: 'linear', min: 0, max: MAX_M, grid: { color: c.grid },
               afterBuildTicks: function (axis) { var t = []; for (var mo = 0; mo <= MAX_M; mo += 12) t.push({ value: mo }); axis.ticks = t; },
               ticks: { color: c.muted, font: FONT, maxRotation: 0, autoSkip: true, callback: function (v) { return v === 0 ? 'Now' : monYear(TODAY_DAYS + v * MONTH_D); } },
               title: { display: true, text: 'Back at the trend by', color: c.muted, font: FONT } },
          // Stacked bottom to top in the order declared: price, a blank spacer, the rate.
          yP: { type: 'linear', position: 'left', stack: 'rv', stackWeight: 1, min: 0, max: D.pmax, grid: { color: c.grid },
                ticks: { color: c.muted, font: FONT, maxTicksLimit: 6, callback: usdAxis } },
          ySp: { type: 'linear', position: 'left', stack: 'rv', stackWeight: 0.13, min: 0, max: 1,
                 grid: { display: false, drawTicks: false }, border: { display: false }, ticks: { display: false } },
          yR: { type: 'linear', position: 'left', stack: 'rv', stackWeight: 1, min: D.rmin, max: D.rmax, grid: { color: c.grid },
                ticks: { color: c.muted, font: FONT, maxTicksLimit: 6, callback: function (v) { return Math.round(v) + '%'; } } }
        },
        plugins: {
          legend: legendOpts(c),
          tooltip: { enabled: false }
        },
        onResize: legendOnResize
      },
      plugins: [tradeAnno(), hoverPlugin('rvTradeHover', tradeRowsAt, tradeTitle)]
    });
  }
  function updateTrade() {
    var ch = charts.trade; if (!ch) return;
    var D = tradeData(), ds = ch.data.datasets;
    ds[0].data = D.trendP; ds[1].data = D.stayP; ds[2].data = D.rate; ds[3].data = D.stayR; ds[4].data = D.pastP; ds[5].data = D.pastR;
    ch.options.scales.yP.max = D.pmax; ch.options.scales.yR.max = D.rmax; ch.options.scales.yR.min = D.rmin;
    ch.update('none');
  }

  // ════════ THE TABLES AND READINGS ════════
  function renderTradeRead() {
    var m = mult(), sd = side(m), a = readAt(12), b = readAt(MAX_M);
    var t;
    if (sd === 'below') {
      t = 'Sooner pays a higher rate to a lower price: back at the trend by ' + monYear(a.day) + ', price would be ' + usd(a.trend) + ', ' + pctS(a.ann) + ' in a year. ' +
          'Later reaches a higher price at a lower rate: by ' + monYear(b.day) + ', ' + usd(b.trend) + ', ' + pctS(b.ann) + ' a year over ' + horizonWords(MAX_M) +
          '. The longer the wait, the closer the rate comes to the trend&rsquo;s own rise (' + pctS(b.stayAnn) + ' a year over the same ' + horizonWords(MAX_M) + '), the dashed line under it.';
    } else if (sd === 'at') {
      t = 'Near the trend the two lines almost meet: by ' + monYear(a.day) + ' the trend is ' + usd(a.trend) + ' (' + pctS(a.ann) + ' in a year), by ' + monYear(b.day) + ' ' + usd(b.trend) +
          ' (' + pctS(b.ann) + ' a year). There is little gap left, so the date changes the price more than the rate.';
    } else {
      t = 'From above the trend there is no trade-off: a later return is higher on both counts. Back at the trend by ' + monYear(a.day) + ', price would be ' + usd(a.trend) + ' (' + pctS(a.ann) +
          ' in a year); by ' + monYear(b.day) + ', ' + usd(b.trend) + ' (' + pctS(b.ann) + ' a year).';
    }
    setHtml('rvTradeRead', t);
  }
  function renderDates() {
    var body = $('rvDatesBody'); if (!body) return;
    body.innerHTML = TABLE_M.map(function (mo) {
      var r = readAt(mo), on = mo === S.months;
      return '<tr' + (on ? ' class="is-on"' : '') + '><td>' + monYear(r.day) + '<span class="rv-sub">in ' + horizonWords(mo) + '</span></td>' +
        '<td class="num"><strong>' + usd(r.trend) + '</strong></td>' +
        '<td class="num">' + pctS(r.total) + '</td>' +
        '<td class="num">' + (r.ann != null ? '<strong>' + pctS(r.ann) + '</strong>' : '<span class="rv-dim" title="Under a year: not annualised">&mdash;</span>') + '</td>' +
        '<td class="num">' + usd(r.stay) + '<span class="rv-sub">' + (r.stayAnn != null ? pctS(r.stayAnn) + ' a year' : pctS(r.stayTotal) + ' in total') + '</span></td></tr>';
    }).join('');
    var r = readAt(S.months);
    setHtml('rvPartsWorked', side(mult()) === 'below'
      ? (r.ann != null
        ? 'At ' + monYear(r.day) + ': the trend&rsquo;s own rise, ' + times(r.trend / trendNow()) + ', times the gap closing, ' + times(r.gap) + ', is ' + times(r.trend / price()) +
          ' in all, the ' + pctS(r.total) + ' in the first card. As yearly rates: ' + pctS(r.stayAnn) + ' and ' + pctS(r.gapAnn) + ' compound to ' + pctS(r.ann) + '.'
        : 'At ' + monYear(r.day) + ': the trend&rsquo;s own rise, ' + times(r.trend / trendNow()) + ', times the gap closing, ' + times(r.gap) + ', is ' + times(r.trend / price()) +
          ' in all, the ' + pctS(r.total) + ' in the first card.')
      : 'At ' + monYear(r.day) + ': the trend&rsquo;s own rise, ' + times(r.trend / trendNow()) + ', times ' + times(r.gap) + ' for the gap, is ' + times(r.trend / price()) + ' in all.');
  }
  function renderRecord() {
    var body = $('rvRecordBody'); if (!body || !R) return;
    var p = price(), last = S.rows[S.rows.length - 1];
    var html = R.done.map(function (o) {
      var rr = RW.read(o.months, p);
      var climb = '<strong>' + pctS(o.gain) + '</strong>' + (o.ann != null ? '<span class="rv-sub">' + pctS(o.ann) + ' a year</span>' : '<span class="rv-sub">in total</span>');
      var same = '<strong>' + usd(rr.trendPrice) + '</strong><span class="rv-sub">by ' + monYear(rr.day) + ', ' + (rr.annualised_ok ? pctS(rr.annualised / 100) + ' a year' : pctS(rr.total / 100) + ' in total') + '</span>';
      return '<tr><td>' + my(o.low.iso) + '<span class="rv-sub">' + mx(o.m) + ' · ' + usd(o.low.close) + '</span></td>' +
        '<td class="num">' + took(o.days) + '<span class="rv-sub">to ' + my(o.back.iso) + '</span></td><td class="num">' + climb + '</td><td class="num">' + same + '</td></tr>';
    }).join('');
    if (R.open) {
      var o = R.open, isLast = o.low.iso === last.iso;
      html += '<tr class="is-on"><td>' + my(o.low.iso) + '<span class="rv-sub">' + mx(o.m) + ' · ' + usd(o.low.close) + '</span></td>' +
        '<td class="rv-wrap" colspan="3"><span class="rv-dim">Not back yet. ' + (isLast
          ? 'The latest close, on ' + mdy(last.iso) + ', is the lowest so far of the stretch below the trend that began in ' + my(o.start.iso) + '.'
          : 'The lowest close so far of the stretch below the trend that began in ' + my(o.start.iso) + '; the latest, ' + usd(last.close) + ' on ' + mdy(last.iso) + ', is ' +
            mx(last.close / plPrice(last.day)) + ' the trend.') + '</span></td></tr>';
    }
    body.innerHTML = html;

    // The reading. Every figure from the record; position words enumerated.
    var D = R.done, n = D.length;
    if (!n) { setHtml('rvRecordRead', 'The record has no completed climb back from under ' + DEEP + '× the trend.'); return; }
    var byDepth = D.slice().sort(function (a, b) { return a.m - b.m; });
    var byDays = D.slice().sort(function (a, b) { return a.days - b.days; });
    var gains = D.map(function (o) { return o.gain; });
    var t = 'Since 2011, bitcoin has fallen under ' + DEEP + '× its trend ' + word(n + (R.open ? 1 : 0)) + ' times. ' +
      (R.open ? 'In the ' + word(n) + ' that have ended, the' : 'Each time, the') + ' climb from the lowest close back to the trend took from ' +
      took(byDays[0].days) + ' (' + byDays[0].low.iso.slice(0, 4) + ') to ' + took(byDays[n - 1].days) + ' (' + byDays[n - 1].low.iso.slice(0, 4) + '), and gained from ' +
      pctS(Math.min.apply(null, gains)) + ' to ' + pctS(Math.max.apply(null, gains)) + '.';
    if (n >= 4) {
      var k = 2, deepest = byDepth.slice(0, k), rest = byDepth.slice(k);
      var deepMin = Math.min.apply(null, deepest.map(function (o) { return o.days; })), restMax = Math.max.apply(null, rest.map(function (o) { return o.days; }));
      t += deepMin > restMax
        ? ' The two deepest lows, ' + deepest.map(function (o) { return o.low.iso.slice(0, 4) + ' (' + mx(o.m) + ')'; }).join(' and ') + ', took the longest.'
        : ' The deepest lows have not always taken the longest.';
    }
    setHtml('rvRecordRead', t);

    var t2 = '';
    if (R.open) {
      var o2 = R.open, deeper = D.filter(function (o) { return o.m < o2.m; });
      t2 = 'The current stretch&rsquo;s lowest close so far, ' + usd(o2.low.close) + ' on ' + mdy(o2.low.iso) + ', is ' + mx(o2.m) + ' the trend';
      t2 += !deeper.length
        ? ': deeper than any low in this record, so the record has no climb back from this depth.'
        : '; ' + word(deeper.length) + ' of the lows in the record went deeper (' + deeper.map(function (o) { return o.low.iso.slice(0, 4) + ', ' + mx(o.m); }).join('; ') + ').';
    }
    var lo = byDays[0], hi = byDays[n - 1], rlo = RW.read(lo.months, p), rhi = RW.read(hi.months, p);
    t2 += (t2 ? ' ' : '') + 'Waits as long as the ones on record would put a return to the trend between ' + monYear(rlo.day) + ' and ' + monYear(rhi.day) + ', at ' +
      usd(rlo.trendPrice) + ' to ' + usd(rhi.trendPrice) + ' a bitcoin.';
    // The same wait now pays less than it did, where a past climb ran a year or more.
    var yrs = D.filter(function (o) { return o.ann != null; });
    if (yrs.length) {
      var lower = yrs.filter(function (o) { var q = RW.read(o.months, p); return q.annualised / 100 < o.ann; });
      if (lower.length === yrs.length) t2 += ' The climbs that took a year or more paid more a year than the same wait would from today&rsquo;s price, mainly because the trend itself rose faster when bitcoin was younger.';
    }
    setHtml('rvRecordRead2', t2);
  }
  function renderShare() {
    var a = shareAbove(S.rows, SHARE_FROM), b = shareAbove(S.rows, SHARE_RECENT);
    var n = R ? R.ended : 0;
    var t = 'Since 2011, bitcoin has closed at or above its trend on <strong>' + pct(a.share) + ' of days</strong>, and the median close sat at ' + mx(a.median) + ' the trend. ' +
      'So a return to the trend is a return to a level price has reached in every cycle so far, not to a peak: each of the ' + n + ' earlier falls below it since then ended with a close back at or above it. ' +
      'Price has been at or above it less often lately, on ' + pct(b.share) + ' of days since 2020, with the spikes above the trend smaller in each cycle (<a href="/bitcoin-spikes">Bitcoin&rsquo;s Spikes</a> measures them).';
    setHtml('rvShare', t);
  }
  function renderNever() {
    var m = mult(), st = stateOf(m), r1 = readAt(12);
    var y6 = plPrice(TODAY_DAYS + MAX_M * MONTH_D) / plPrice(TODAY_DAYS + (MAX_M - 12) * MONTH_D) - 1;
    var t = 'If the multiple never changes, bitcoin&rsquo;s price follows the trend&rsquo;s own rise: ' + pct(r1.stayTotal) + ' over the next year, and less each year after, ' +
      pct(y6) + ' in the sixth. That is the dashed line under every return on the charts above; a return adds the gap closing on top of it.';
    var f;
    if (st === 'belowFloor') f = ' The multiple can also fall further. It is already under the 0.42× floor, the channel&rsquo;s lower edge, which price had gone beneath only briefly before November 2026; if it falls, even the trend&rsquo;s own rise is not reached.';
    else if (st === 'atFloor' || st === 'below') f = ' The multiple can also fall further: price closed under the 0.42× floor, the channel&rsquo;s lower edge, for weeks in late 2026, after going beneath it only briefly before. If it falls, even the trend&rsquo;s own rise is not reached.';
    else f = ' The multiple can also fall: every cycle so far has taken price well below its trend before it came back (the record above), and in late 2026 it closed under the 0.42× floor for weeks.';
    setHtml('rvNever', t + f + ' <a href="/the-bitcoin-floor#the-tripwire">The Bitcoin Floor</a> reports the test that would count as a break of the model.');
  }

  // ════════ URL STATE ════════
  var _suppressUrl = true;
  function yParam(months) { var y = months / 12; return months % 12 === 0 ? String(y) : y.toFixed(2).replace(/0+$/, '').replace(/\.$/, ''); }
  function syncUrl() {
    if (_suppressUrl || !window.history || !history.replaceState) return;
    try {
      var p = new URLSearchParams(location.search);
      if (S.months === DEFAULT_M) p.delete('y'); else p.set('y', yParam(S.months));
      var qs = p.toString();
      history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    } catch (e) { /* history unavailable: the view still changes */ }
  }
  function readUrl() {
    var mm = /[?&]mult=([0-9.]+)/.exec(location.search);
    if (mm) { var mv = parseFloat(mm[1]); if (isFinite(mv) && mv >= PL_FLOOR * 0.5 && mv <= PL_CEIL) hypoMult = mv; }
    var m = /[?&]y=([0-9.]+)/.exec(location.search);
    if (m) { var y = parseFloat(m[1]); if (isFinite(y)) { var mo = Math.round(y * 12); if (mo >= MIN_M && mo <= MAX_M) S.months = mo; } }
  }

  // ════════ QA ════════
  function runQA() {
    var errs = [], rows = LW.series([]), Rq = record(rows);
    function eq(a, b, what) { if (a !== b) errs.push(what + ' ' + a + ' ≠ ' + b); }
    function near(a, b, tol, what) { if (!(Math.abs(a - b) <= tol)) errs.push(what + ' ' + a + ' ≠ ' + b); }
    eq(Rq.done.length, FIXTURE.n, 'completed deep stretches');
    if (Rq.done.length) eq(Rq.done[0].low.iso, FIXTURE.firstLow, 'first deep low');
    var s15 = Rq.done.filter(function (o) { return o.low.iso.slice(0, 4) === '2015'; })[0], s22 = Rq.done.filter(function (o) { return o.low.iso.slice(0, 4) === '2022'; })[0];
    if (!s15) errs.push('no 2015 low'); else { eq(s15.low.iso, FIXTURE.low2015, '2015 low'); eq(s15.back.iso, FIXTURE.back2015, '2015 back'); eq(Math.round(s15.days), FIXTURE.days2015, '2015 days'); }
    if (!s22) errs.push('no 2022 low'); else { eq(s22.low.iso, FIXTURE.low2022, '2022 low'); eq(s22.back.iso, FIXTURE.back2022, '2022 back'); eq(Math.round(s22.days), FIXTURE.days2022, '2022 days'); }
    if (!Rq.open || Rq.open.low.iso !== FIXTURE.openLow) errs.push('open stretch low ' + (Rq.open && Rq.open.low.iso) + ' ≠ ' + FIXTURE.openLow);
    near(shareAbove(rows, SHARE_FROM).share, FIXTURE.share2011, 5e-5, 'share at or above since 2011');
    near(shareAbove(rows, SHARE_RECENT).share, FIXTURE.share2020, 5e-5, 'share at or above since 2020');
    // The arithmetic's own identities, at every month of the slider.
    for (var mo = MIN_M; mo <= MAX_M; mo++) {
      var r = readAt(mo), p = price(), t0 = trendNow();
      near(r.total, r.trend / p - 1, 1e-9, 'total at ' + mo);
      near(r.trend / p, (r.trend / t0) * r.gap, 1e-9, 'two parts at ' + mo);
      if (mo >= 12) {
        near(1 + r.ann, (1 + r.stayAnn) * (1 + r.gapAnn), 1e-9, 'rates compound at ' + mo);
        near(r.ann, Math.pow(plPrice(TODAY_DAYS + mo * MONTH_D) / p, 12 / mo) - 1, 1e-9, 'rate at ' + mo);
      } else if (r.ann !== null || r.stayAnn !== null) errs.push('a rate under a year at ' + mo);
    }
    if (errs.length) console.error('[rv-qa] FAIL — ' + errs.join('; '));
    else console.log('[rv-qa] pass — stored closes ' + BTC_DAILY_HISTORY.start + '–' + BTC_DAILY_HISTORY.through + ': ' + Rq.done.length + ' climbs back from under ' + DEEP +
      '× trend (2015: ' + Math.round(s15.days) + ' days, 2022: ' + Math.round(s22.days) + ' days), open low ' + Rq.open.low.iso + ', share at or above since 2011 ' + shareAbove(rows, SHARE_FROM).share.toFixed(5) +
      '; arithmetic identities hold for every month ' + MIN_M + '–' + MAX_M + '.');
    return errs;
  }
  window.rvQA = function () {
    var r = readAt(S.months);
    return { price: price(), source: hypothetical() ? 'hypothetical' : S.liveSource, provider: S.provider, trend: trendNow(), multiple: mult(), state: stateOf(mult()),
      months: S.months, read: r, closes: S.closes, closesProvider: S.closesProvider, through: S.rows[S.rows.length - 1].iso,
      record: R && { done: R.done.map(function (o) { return { low: o.low.iso, m: +o.m.toFixed(4), back: o.back.iso, days: Math.round(o.days), gain: +o.gain.toFixed(4), ann: o.ann }; }),
        open: R.open && { low: R.open.low.iso, m: +R.open.m.toFixed(4), since: R.open.start.iso } },
      share2011: shareAbove(S.rows, SHARE_FROM), share2020: shareAbove(S.rows, SHARE_RECENT), qa: runQA() };
  };

  // ════════ WIRING ════════
  function renderClosesSource() {
    var last = S.rows[S.rows.length - 1], t;
    if (S.closes === 'loading') t = 'Reading the latest daily closes&hellip; until they load, the record runs through ' + mdy(BTC_DAILY_HISTORY.through) + '.';
    else if (S.closes === 'live') t = 'Daily closes through ' + mdy(last.iso) + ', UTC' + (last.iso > BTC_DAILY_HISTORY.through ? '; the days since ' + mdy(BTC_DAILY_HISTORY.through) + ' read from ' + S.closesProvider + ' when this page loaded.' : '.');
    else t = 'The latest daily closes did not load; the record runs through ' + mdy(last.iso) + '.';
    setHtml('rvClosesSource', t);
  }
  function renderRecordAll() { R = record(S.rows); renderRecord(); renderShare(); renderClosesSource(); updatePaths(); updateTrade(); }
  function renderAll() { renderStatus(); renderExplorer(); renderTradeRead(); renderRecord(); renderNever(); }

  function wire() {
    var sl = $('rvSlider');
    if (sl) {
      sl.min = MIN_M; sl.max = MAX_M; sl.value = S.months;
      sl.addEventListener('input', function () { S.months = parseInt(this.value, 10); renderExplorer(); });
    }
  }
  function init() {
    readUrl(); wire();
    R = record(S.rows);
    renderAll(); renderShare(); renderClosesSource();
    var build = function () { if (!charts.paths) buildPaths(); };
    var build2 = function () { if (!charts.trade) buildTrade(); };
    if (window.lcsWhenNear) { lcsWhenNear('rvPathsChart', build); lcsWhenNear('rvTradeChart', build2); } else { build(); build2(); }
    _suppressUrl = false;
    runQA();
    if (typeof fetchTodayPrice === 'function') {
      fetchTodayPrice(function (p, source) {
        S.livePrice = p; S.liveSource = source; S.provider = todayPriceProviderName();
        renderAll(); updatePaths(); updateTrade();
      });
    }
    if (typeof DailyCloses !== 'undefined') {
      DailyCloses.load({ since: BTC_DAILY_HISTORY.through, minRows: 1, maxAgeDays: 3 }, function (res) {
        if (res.status === 'ok') { S.rows = LW.series(res.rows); S.closes = 'live'; S.closesProvider = res.provider; }
        else S.closes = 'stored';
        renderRecordAll();
      });
    } else { S.closes = 'stored'; renderClosesSource(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
