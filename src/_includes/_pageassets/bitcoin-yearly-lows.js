/* =============================================================
   Bitcoin's Yearly Lows — page script (2026-11-28)

   Everything on the page is computed here at load from the shared
   yearly-lows record (shared/yearly-lows.js: what a year's low is, the
   stored 2011 onward table, the fit) and the year in progress, read live
   from daily closes (shared/daily-closes.js, the same instrument as The
   Bitcoin Floor's tripwire). The trend and floor come from
   shared/power-law-data.js. Nothing is typed except the definitional
   constants below; no input is taken and nothing is stored.

   Method (SITE_GUIDE §68):
   - The yearly-lows line: OLS of log10(low) on log10(age in days at the
     close), through the completed years from 2011.
   - The year in progress is drawn against that line, never used to fit
     it, except for the next-year value and the comparison with Fred
     Krueger's chart, which refit with this year's low so far standing in
     for its final low, and say so.
   - Did the line give the next year's low: for each year from 2016, the
     fit through every year before it, read on 1 January (the line's
     lowest point in that year).
   - Multiples of trend: each low ÷ plPrice(age), the site's trend.

   Position-dependent sentences are enumerated (STYLE_GUIDE §12), and no
   colour changes with distance to the line or the floor (SITE_GUIDE §50).

   Console: a [yl-qa] line on every load (fixture on the stored 2011–2025
   table, which never changes); window.ylQA() returns the computed state.
   QA shim: ?ylytd=<price> pins this year's low (read, never written; the
   source line says so).
   ============================================================= */
(function () {
  if (typeof YearlyLows === 'undefined' || typeof plPrice !== 'function') return;

  var GENESIS_MS = Date.UTC(2009, 0, 3), DAY_MS = 86400000;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  var FIT_FROM = YearlyLows.FIT_FROM;
  var WALK_FROM = 2016;        // first year tested: five years of fit before it
  var NEAR = 0.05;             // within 5% of the line reads "about on it"
  var NEAR_PREV = 1.25;        // a year that opened within 25% of the year before's low
  var BAND = 0.7;              // the reading's split: lows under 0.7x trend, and the rest
  var FRED = { a: 0.002786, b: 6.017, r2: '97.47%', year: 2027, value: '$100,000' };

  // Regression fixture. The stored 2011–2025 table never changes, so none of
  // these move; a failure means the table or the fit changed (SITE_GUIDE §68).
  var FIXTURE = {
    to: 2025, b: 5.8284729447, r2: 0.9884331365, line2027: 107198.8141, medianMult: 0.5517044116,
    walk: { 2016: 524.0485, 2021: 8740.1114, 2025: 51471.3397, 2026: 76837.6994 }
  };

  function $(id) { return document.getElementById(id); }
  function setText(id, t) { var e = $(id); if (e) e.textContent = t; }
  function setHtml(id, h) { var e = $(id); if (e) e.innerHTML = h; }
  function css(n, f) { var v = getComputedStyle(document.documentElement).getPropertyValue(n); return (v && v.trim()) || f; }
  function ageOf(iso) { return YearlyLows.ageOfIso(iso); }
  function isoOfAge(a) { return YearlyLows.isoOfAge(a); }
  function dt(iso) { return new Date(iso + 'T00:00:00Z'); }
  function mdy(iso) { var d = dt(iso); return MONTHS_LONG[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  function md(iso) { var d = dt(iso); return MONTHS_LONG[d.getUTCMonth()] + ' ' + d.getUTCDate(); }
  function mdyShort(iso) { var d = dt(iso); return MONTHS[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear(); }
  function usd(v) {
    if (!isFinite(v)) return '—';
    if (v >= 1000) return '$' + Math.round(v).toLocaleString('en-US');
    if (v >= 100) return '$' + Math.round(v);
    return '$' + v.toFixed(2);
  }
  function usdCell(v) { return v >= 1000 ? '$' + Math.round(v).toLocaleString('en-US') : '$' + v.toFixed(2); }
  function pct(v) { return Math.round(Math.abs(v) * 100) + '%'; }
  function signedPct(v) { var r = Math.round(v * 100); return (r > 0 ? '+' : r < 0 ? '−' : '±') + Math.abs(r) + '%'; }
  function fx(v) { return v.toFixed(2) + '×'; }
  function word(n) { return n < WORDS.length ? WORDS[n] : String(n); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }

  // ── state ──
  var S = { rows: YearlyLows.table(), ytd: null, status: 'loading', provider: '', through: null, last: null, lastIso: null,
            missing: 0, curYear: new Date().getUTCFullYear(), sel: null, picked: false };
  var QA_YTD = (function () { var m = /[?&]ylytd=([0-9.]+)/.exec(location.search); var v = m ? +m[1] : NaN; return v > 0 ? v : null; })();

  // ── the computation ──
  function compute() {
    var rows = S.rows.filter(function (r) { return r.year >= FIT_FROM; });
    var F = YearlyLows.fit(rows);
    var res = rows.map(function (r) {
      var l = F.at(r.day);
      return { year: r.year, iso: r.iso, day: r.day, low: r.low, first: r.first, src: r.src, live: !!r.live, line: l, d: r.low / l - 1, mult: r.low / plPrice(r.day) };
    });
    var y = null, withYtd = null;
    if (S.ytd) {
      var l = F.at(S.ytd.day);
      y = { year: S.ytd.year, iso: S.ytd.iso, day: S.ytd.day, low: S.ytd.low, first: S.ytd.first, line: l, d: S.ytd.low / l - 1, mult: S.ytd.low / plPrice(S.ytd.day) };
      withYtd = YearlyLows.fit(rows.concat([S.ytd]));
    }
    var last = rows[rows.length - 1].year, walk = [];
    for (var Y = WALK_FROM; Y <= (y ? y.year : last); Y++) {
      var prior = rows.filter(function (r) { return r.year < Y; });
      var f = YearlyLows.fit(prior), call = f.at(ageOf(Y + '-01-01'));
      var act = Y <= last ? res.filter(function (r) { return r.year === Y; })[0] : y;
      if (!act) continue;
      walk.push({ year: Y, fit: f, call: call, low: act.low, iso: act.iso, day: act.day, d: act.low / call - 1, ytd: Y > last });
    }
    return { rows: rows, F: F, res: res, ytd: y, withYtd: withYtd, walk: walk, last: last, n: res.length,
             medMult: median(res.map(function (r) { return r.mult; })) };
  }

  // ── readout (enumerated) ──
  function verdict(D) {
    var y = D.ytd, n = D.n;
    var ds = D.res.map(function (r) { return r.d; }), worst = Math.min.apply(null, ds), best = Math.max.apply(null, ds);
    var below = ds.filter(function (d) { return d < 0; }).length, above = n - below;
    var mults = D.res.map(function (r) { return r.mult; }), minMult = Math.min.apply(null, mults);
    var subFloor = D.res.filter(function (r) { return r.mult < PL_FLOOR; }).length;
    var daysIn = S.through ? Math.round((Date.parse(S.through + 'T00:00:00Z') - Date.UTC(y.year, 0, 1)) / DAY_MS) + 1 : 366;
    var lead = (S.through ? 'As of ' + mdy(S.through) + ', ' : '') +
      (daysIn < 60 ? 'with ' + daysIn + ' days of ' + y.year + ' closed, the year&rsquo;s' : y.year + '&rsquo;s') +
      ' lowest daily close is <strong>' + usd(y.low) + '</strong>, on ' + md(y.iso) + '.';
    var pos;
    if (y.d < worst - 1e-9) pos = ' That is <strong>' + pct(y.d) + ' below</strong> the yearly-lows line for that date, further below it than any year&rsquo;s low since ' + FIT_FROM + '.';
    else if (y.d < -NEAR) pos = ' That is <strong>' + pct(y.d) + ' below</strong> the yearly-lows line for that date; ' + below + ' of the ' + n + ' completed years also had their low below the line.';
    else if (y.d <= NEAR) pos = ' That is about on the yearly-lows line for that date (' + signedPct(y.d) + ').';
    else if (y.d > best + 1e-9) pos = ' That is <strong>' + pct(y.d) + ' above</strong> the yearly-lows line for that date, further above it than any year&rsquo;s low since ' + FIT_FROM + '.';
    else pos = ' That is <strong>' + pct(y.d) + ' above</strong> the yearly-lows line for that date; ' + above + ' of the ' + n + ' completed years also had their low above the line.';
    var tr;
    if (y.mult < minMult - 1e-9) tr = ' Against the Power Law trend it sits at <strong>' + fx(y.mult) + '</strong>, ' + (y.mult < PL_FLOOR ? 'below the floor (' + fx(PL_FLOOR) + ') and ' : '') + 'lower than any year&rsquo;s low since ' + FIT_FROM + '.';
    else if (y.mult < PL_FLOOR) tr = ' Against the Power Law trend it sits at <strong>' + fx(y.mult) + '</strong>, below the floor (' + fx(PL_FLOOR) + '), as ' + (subFloor === 1 ? 'one completed year&rsquo;s low also was' : word(subFloor) + ' completed years&rsquo; lows also were') + '.';
    else tr = ' Against the Power Law trend it sits at <strong>' + fx(y.mult) + '</strong>; the median completed year&rsquo;s low sat at ' + fx(D.medMult) + '.';
    return lead + pos + tr;
  }
  function sourceText() {
    var miss = S.missing > 0 ? ' (' + S.missing + ' day' + (S.missing === 1 ? '' : 's') + ' missing from the source)' : '';
    if (S.status === 'qa') return 'QA: this year&rsquo;s low is pinned by ?ylytd and is not a market price.';
    if (S.status === 'loading') return 'Reading this year&rsquo;s daily closes&hellip; Until they load, the figures are the last stored reading, through ' + (S.through ? mdy(S.through) : 'an earlier date') + '.';
    if (S.status === 'stored') return 'The live daily closes did not load; these are the last stored figures, from ' + S.provider + ' daily closes through ' + mdy(S.through) + '.';
    if (S.status === 'live') {
      var t = 'Daily closes from ' + S.provider + ', UTC, through ' + mdy(S.through) + ', read when this page loaded' + miss + '.';
      if (S.ytd && S.last) {
        var rel = S.last / S.ytd.low - 1;
        t += rel < 0.0005 ? ' The latest close is this year&rsquo;s low.' : ' The latest close, ' + usd(S.last) + ', is ' + pct(rel) + ' above this year&rsquo;s low.';
      }
      return t;
    }
    return 'The daily closes did not load, and the stored figures are from an earlier year.';
  }
  function renderReadout(D) {
    setText('ylSlope', D.F.b.toFixed(2));
    setText('ylTrendB', PL_B.toFixed(2));
    setHtml('ylSource', sourceText());
    var y = D.ytd;
    if (!y) {
      ['ylLowNow', 'ylVsLine', 'ylMultNow'].forEach(function (id) { setText(id, '—'); });
      setText('ylLowNowLabel', 'lowest daily close of ' + S.curYear + ' so far');
      setHtml('ylVerdict', S.status === 'loading' ? 'Reading this year&rsquo;s daily closes&hellip;'
        : S.status === 'live' ? 'No daily close has completed in ' + S.curYear + ' yet. The readout fills in after the first, at midnight UTC on January 2.'
        : 'The daily closes for ' + S.curYear + ' did not load, so this year&rsquo;s low can&rsquo;t be shown. The record below runs through ' + D.last + '.');
      return;
    }
    setText('ylLowNow', usd(y.low));
    setText('ylLowNowLabel', 'lowest daily close of ' + y.year + ' so far, ' + md(y.iso));
    setText('ylVsLine', signedPct(y.d));
    setText('ylMultNow', fx(y.mult));
    setHtml('ylVerdict', verdict(D));
  }

  // ── readings under the charts ──
  function renderFitRead(D) {
    var F = D.F, dblL = Math.pow(2, 1 / F.b) - 1, dblT = Math.pow(2, 1 / PL_B) - 1;
    setHtml('ylFitRead', 'Through the ' + D.n + ' completed years from ' + FIT_FROM + ', the line&rsquo;s slope is <strong>' + F.b.toFixed(2) + '</strong>, and it accounts for ' + (F.r2 * 100).toFixed(1) +
      '% of the variation in the lows&rsquo; logarithms (R&sup2;). It doubles each time bitcoin&rsquo;s age grows by ' + (dblL * 100).toFixed(1) + '%; the Power Law trend doubles each time it grows by ' + (dblT * 100).toFixed(1) + '%.');
  }
  function renderStepRead(D) {
    var inB = D.res.filter(function (r) { return r.mult < BAND; }), out = D.res.filter(function (r) { return r.mult >= BAND; });
    var lo = Math.min.apply(null, inB.map(function (r) { return r.mult; })), hi = Math.max.apply(null, inB.map(function (r) { return r.mult; }));
    var p1 = 'In ' + inB.length + ' of the ' + D.n + ' completed years the low sat between ' + fx(lo) + ' and ' + fx(hi) + ' the trend; the median is ' + fx(D.medMult) + '.' +
      (out.length ? ' The other ' + word(out.length) + ' sat higher: ' + list(out.map(function (r) { return r.year + ' at ' + fx(r.mult); })) + '.' : '');
    var db = D.F.b - PL_B, per = Math.pow(2, db) - 1, p2;
    if (Math.abs(per) < 0.01) p2 = 'The line&rsquo;s slope, ' + D.F.b.toFixed(2) + ', matches the trend&rsquo;s ' + PL_B.toFixed(2) + ': across the record the lows have kept pace with the trend, neither gaining on it nor falling behind.';
    else if (Math.abs(per) < 0.1) p2 = 'The line&rsquo;s slope, ' + D.F.b.toFixed(2) + ', is within ' + Math.abs(db).toFixed(2) + ' of the trend&rsquo;s ' + PL_B.toFixed(2) + '. At that difference the lows ' + (db > 0 ? 'gain' : 'lose') + ' about ' + pct(per) +
      ' on the trend each time bitcoin&rsquo;s age doubles, which is small beside the swing of a single year: across the record the lows have kept pace with the trend.';
    else p2 = 'The line&rsquo;s slope, ' + D.F.b.toFixed(2) + ', differs from the trend&rsquo;s ' + PL_B.toFixed(2) + ' by ' + Math.abs(db).toFixed(2) + ': the lows have been ' + (db > 0 ? 'gaining on' : 'falling behind') + ' the trend, by about ' + pct(per) + ' each time bitcoin&rsquo;s age doubles.';
    if (D.withYtd) p2 += ' Counting ' + D.ytd.year + '&rsquo;s low so far, the slope is ' + D.withYtd.b.toFixed(2) + '.';
    var p3 = '';
    var y = D.ytd;
    if (y) {
      var sorted = D.res.slice().sort(function (a, b) { return a.mult - b.mult; });
      if (y.mult < sorted[0].mult - 1e-9) {
        p3 = y.year + '&rsquo;s low so far sits at <strong>' + fx(y.mult) + '</strong> the trend, ' + (y.mult < PL_FLOOR ? 'below the floor and ' : '') + 'lower than any year&rsquo;s low since ' + FIT_FROM +
          '. The lowest before it: ' + list(sorted.slice(0, 2).map(function (r) { return r.year + ' at ' + fx(r.mult); })) + '.';
      } else {
        var rank = sorted.filter(function (r) { return r.mult < y.mult; }).length;
        p3 = y.year + '&rsquo;s low so far sits at <strong>' + fx(y.mult) + '</strong> the trend' + (y.mult < PL_FLOOR ? ', below the floor' : '') + '; ' + (rank === 1 ? 'one completed year&rsquo;s low sat lower.' : word(rank) + ' completed years&rsquo; lows sat lower.');
      }
    }
    setHtml('ylStepRead', '<p class="yl-read">' + p1 + '</p><p class="yl-read">' + p2 + '</p>' + (p3 ? '<p class="yl-read">' + p3 + '</p>' : ''));
  }
  function renderTypical(D) {
    var below = D.res.filter(function (r) { return r.d < 0; }), above = D.res.filter(function (r) { return r.d >= 0; });
    var deep = below.reduce(function (m, r) { return r.d < m.d ? r : m; }, below[0]);
    var deepYears = below.filter(function (r) { return Math.abs(r.d - deep.d) < 0.01; }).map(function (r) { return r.year; });
    var high = above.reduce(function (m, r) { return r.d > m.d ? r : m; }, above[0]);
    var age = S.lastIso ? ageOf(S.lastIso) : D.res[D.res.length - 1].day, onDate = S.lastIso ? mdy(S.lastIso) : null;
    var t = 'In ' + below.length + ' of the ' + D.n + ' completed years the low came in below the line, by as much as ' + pct(deep.d) + ' (' + list(deepYears.map(String)) + '). ' +
      (above.length ? 'In the other ' + word(above.length) + ' it came in above, by as much as ' + pct(high.d) + ' (' + high.year + ').' : '');
    setHtml('ylTypicalRead', t);
    setHtml('ylTwoLines', 'The floor and this line answer different questions. The floor, ' + fx(PL_FLOOR) + ' the trend, is the line price has rarely closed below. The yearly-lows line marks where a year&rsquo;s lowest close has typically landed: ' +
      fx(D.F.at(age) / plPrice(age)) + ' the trend' + (onDate ? ' as of ' + onDate : '') + ', about half again above the floor.');
  }
  function renderTable(D) {
    var body = $('ylTableBody'); if (!body) return;
    var rows = D.res.map(function (r) {
      return '<tr><td>' + r.year + '</td><td class="num"><strong>' + usdCell(r.low) + '</strong></td><td>' + mdyShort(r.iso) + '</td><td class="num yl-sm-hide">' + usdCell(r.line) + '</td><td class="num">' + signedPct(r.d) +
        '</td><td class="num">' + fx(r.mult) + '</td><td class="yl-sm-hide">' + (YearlyLows.SOURCES[r.src] ? YearlyLows.SOURCES[r.src].name : r.src) + (r.live ? ' (read live)' : '') + '</td></tr>';
    });
    if (D.ytd) {
      var y = D.ytd;
      rows.push('<tr class="is-ytd"><td>' + y.year + ' so far</td><td class="num"><strong>' + usdCell(y.low) + '</strong></td><td>' + mdyShort(y.iso) + '</td><td class="num yl-sm-hide">' + usdCell(y.line) + '</td><td class="num">' + signedPct(y.d) +
        '</td><td class="num">' + fx(y.mult) + '</td><td class="yl-sm-hide">' + (S.status === 'live' ? S.provider + ', live' : S.status === 'qa' ? 'QA pin' : S.provider + ', stored') + '</td></tr>');
    }
    body.innerHTML = rows.join('');
  }

  // ── charts ──
  var charts = {};
  function logYearTicks(axis) {
    var w = Math.max(240, (axis.chart.width || 800) - 70), minGap = 44 / w;
    var lmin = Math.log(axis.min), span = Math.log(axis.max) - lmin, kept = [], lastP = Infinity;
    var y0 = +isoOfAge(axis.min).slice(0, 4), y1 = +isoOfAge(axis.max).slice(0, 4);
    for (var y = y1; y >= y0; y--) {
      var a = ageOf(y + '-01-01');
      if (a < axis.min || a > axis.max) continue;
      var p = (Math.log(a) - lmin) / span;
      if (lastP - p >= minGap) { kept.push({ value: a }); lastP = p; }
    }
    axis.ticks = kept.reverse();
  }
  function yearLabel(v) { return isoOfAge(v).slice(0, 4); }
  function priceTick(v) {
    var l = Math.log10(v);
    if (Math.abs(l - Math.round(l)) > 1e-6) return '';
    if (v >= 1e6) return '$' + Math.round(v / 1e6) + 'M';
    if (v >= 1e3) return '$' + Math.round(v / 1e3) + 'k';
    if (v >= 1) return '$' + Math.round(v);
    return '$' + v.toFixed(1);
  }
  function halfDecadeUp(v) { return Math.pow(10, Math.ceil(Math.log10(v) * 2) / 2); }
  function halfDecadeDown(v) { return Math.pow(10, Math.floor(Math.log10(v) * 2) / 2); }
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
             title: { display: true, text: 'Bitcoin’s age (log scale), marked at each 1 January', color: muted, font: { size: 10 } } },
        y: { type: 'logarithmic', ticks: { color: muted, font: { size: 11 }, callback: priceTick }, grid: { color: grid },
             title: { display: true, text: yTitle, color: muted, font: { size: 10 } } }
      }
    };
  }
  function linePts(fn, x0, x1) {
    var out = [];
    for (var a = x0; a < x1; a *= 1.012) out.push({ x: a, y: fn(a) });
    out.push({ x: x1, y: fn(x1) });
    return out;
  }
  function pulsePlugin(getXY, live) {
    return { id: 'ylPulse', afterRender: function (chart) {
      var el = $('ylPulse'), p = getXY(); if (!el || !p) return;
      var x = chart.scales.x.getPixelForValue(p.x), y = chart.scales.y.getPixelForValue(p.y);
      if (!isFinite(x) || !isFinite(y)) return;
      el.style.left = x + 'px'; el.style.top = y + 'px'; el.classList.add('is-visible'); el.classList.toggle('is-static', !live());
    } };
  }
  function lowLines(r, F) {
    var l = F.at(r.day);
    return ['Lowest close ' + usd(r.low) + ' on ' + mdyShort(r.iso), 'The line that day ' + usd(l) + ' (' + signedPct(r.low / l - 1) + ')', fx(r.low / plPrice(r.day)) + ' the Power Law trend'];
  }

  function renderLines(D) {
    var cv = $('ylLinesChart'); if (!cv || typeof Chart === 'undefined') return;
    var endYear = D.ytd ? D.ytd.year : D.last;
    var x0 = ageOf(FIT_FROM + '-01-01') - 45, x1 = ageOf((endYear + 1) + '-01-01') + 20;
    var lows = D.res.map(function (r) { return { x: r.day, y: r.low, r: r }; });
    var ds = [
      { label: 'Lowest close of the year', data: lows, type: 'scatter', backgroundColor: css('--yl-btc', '#F7931A'), borderColor: css('--yl-btc', '#F7931A'), pointRadius: 4.5, pointHoverRadius: 6.5, order: 1, isLow: true, pointStyle: 'circle' },
      { label: 'Yearly-lows line (fit ' + D.F.from + '–' + D.F.to + ')', data: linePts(D.F.at, x0, x1), type: 'line', borderColor: css('--yl-line', '#f2c46b'), borderWidth: 1.8, borderDash: [7, 4], pointRadius: 0, order: 3, pointStyle: 'line' },
      { label: 'Power Law trend', data: linePts(plPrice, x0, x1), type: 'line', borderColor: css('--yl-trend', 'rgba(224,148,34,.55)'), borderWidth: 1, pointRadius: 0, order: 4, pointStyle: 'line' },
      { label: 'Floor (' + fx(PL_FLOOR) + ' trend)', data: linePts(function (a) { return PL_FLOOR * plPrice(a); }, x0, x1), type: 'line', borderColor: css('--yl-floor', 'rgba(192,96,58,.8)'), borderWidth: 1, borderDash: [2, 3], pointRadius: 0, order: 5, pointStyle: 'line' }
    ];
    if (D.ytd) ds.splice(1, 0, { label: D.ytd.year + ' so far', data: [{ x: D.ytd.day, y: D.ytd.low, r: D.ytd, ytd: true }], type: 'scatter', backgroundColor: 'transparent', borderColor: css('--yl-ytd', '#F7931A'), borderWidth: 2, pointRadius: 6.5, pointHoverRadius: 8, order: 0, isLow: true, pointStyle: 'circle' });
    if (S.last && S.lastIso) ds.push({ label: 'Latest close', data: [{ x: ageOf(S.lastIso), y: S.last, latest: true }], type: 'scatter', pointRadius: 0, pointHoverRadius: 6, pointHitRadius: 12, hideInLegend: true, isLow: true });
    var opt = baseOpts('Lowest daily close, USD (log scale)');
    opt.scales.x.min = x0; opt.scales.x.max = x1;
    opt.scales.y.min = halfDecadeDown(D.res[0].low * 0.8);
    opt.scales.y.max = halfDecadeUp(plPrice(x1) * 1.05);
    opt.plugins.tooltip.filter = function (it) { return !!it.dataset.isLow; };
    opt.plugins.tooltip.callbacks = {
      title: function (it) { var p = it[0].raw; return p.latest ? 'Latest close' : p.ytd ? p.r.year + ' so far' : String(p.r.year); },
      label: function (it) {
        var p = it.raw;
        if (p.latest) { var a = ageOf(S.lastIso), l = D.F.at(a); return [usd(S.last) + ' on ' + mdyShort(S.lastIso), 'The line that day ' + usd(l) + ' (' + signedPct(S.last / l - 1) + ')', fx(S.last / plPrice(a)) + ' the Power Law trend']; }
        return lowLines(p.r, D.F);
      }
    };
    if (charts.lines) charts.lines.destroy();
    charts.lines = new Chart(cv, { type: 'scatter', data: { datasets: ds }, options: opt,
      plugins: [pulsePlugin(function () { return S.last && S.lastIso && { x: ageOf(S.lastIso), y: S.last }; }, function () { return S.status === 'live'; })] });
  }

  function renderMult(D) {
    var cv = $('ylMultChart'); if (!cv || typeof Chart === 'undefined') return;
    var items = D.res.map(function (r) { return { label: String(r.year), v: r.mult, r: r, ytd: false }; });
    if (D.ytd) items.push({ label: D.ytd.year + '*', v: D.ytd.mult, r: D.ytd, ytd: true });
    var bar = css('--yl-bar', 'rgba(224,148,34,.42)'), edge = css('--yl-bar-edge', 'rgba(224,148,34,.75)');
    var ds = [
      { type: 'bar', label: 'Lowest close ÷ trend that day', data: items.map(function (i) { return i.v; }),
        backgroundColor: items.map(function (i) { return i.ytd ? 'transparent' : bar; }), borderColor: edge,
        borderWidth: items.map(function (i) { return i.ytd ? 1.6 : 0; }), order: 2 },
      { type: 'line', label: 'Median of the completed years (' + fx(D.medMult) + ')', data: items.map(function () { return D.medMult; }), borderColor: css('--yl-median', 'rgba(242,238,232,.55)'), borderWidth: 1.2, borderDash: [6, 4], pointRadius: 0, order: 1, pointStyle: 'line' },
      { type: 'line', label: 'Floor (' + fx(PL_FLOOR) + ')', data: items.map(function () { return PL_FLOOR; }), borderColor: css('--yl-floor', 'rgba(192,96,58,.8)'), borderWidth: 1.2, borderDash: [2, 3], pointRadius: 0, order: 1, pointStyle: 'line' }
    ];
    var opt = baseOpts('Multiple of the Power Law trend');
    var muted = css('--text-muted', '#877e6f');
    opt.scales.x = { type: 'category', grid: { display: false }, ticks: { color: muted, font: { size: 11 }, autoSkip: false, maxRotation: 0,
      // Narrow: every second (or, on a phone, every third) year, counted back
      // from the latest, so the last bar is always labelled.
      callback: function (v, i) { var w = this.chart.width || 800, step = w < 420 ? 3 : w < 560 ? 2 : 1; return (items.length - 1 - i) % step ? '' : items[i].label; } } };
    opt.scales.y = { type: 'linear', min: 0, max: Math.max(2, Math.ceil(Math.max.apply(null, items.map(function (i) { return i.v; })) * 4) / 4 + 0.25),
      grid: { color: css('--yl-grid', 'rgba(255,255,255,.05)') }, ticks: { color: muted, font: { size: 11 }, stepSize: 0.25, callback: function (v) { return Math.abs(v * 2 - Math.round(v * 2)) < 1e-9 ? v.toFixed(1) + '×' : ''; } },
      title: { display: true, text: 'Multiple of the Power Law trend', color: muted, font: { size: 10 } } };
    opt.interaction = { mode: 'index', intersect: false };
    opt.plugins.tooltip.filter = function (it) { return it.datasetIndex === 0; };
    opt.plugins.tooltip.callbacks = {
      title: function (it) { var i = items[it[0].dataIndex]; return i.ytd ? i.r.year + ' so far' : i.label; },
      label: function (it) { var i = items[it.dataIndex]; return [fx(i.v) + ' the trend', 'Lowest close ' + usd(i.r.low) + ' on ' + mdyShort(i.r.iso)]; }
    };
    if (charts.mult) charts.mult.destroy();
    charts.mult = new Chart(cv, { type: 'bar', data: { labels: items.map(function (i) { return i.label; }), datasets: ds }, options: opt });
    setText('ylMultYtdNote', D.ytd ? '* ' + D.ytd.year + ' so far, outlined: the year is not over.' : '');
  }

  // ── did the line give the next year's low ──
  function walkOf(D, Y) { return D.walk.filter(function (w) { return w.year === Y; })[0] || D.walk[D.walk.length - 1]; }
  function renderChips(D) {
    var box = $('ylYears'); if (!box) return;
    var html = '<span class="yl-years-label">Year:</span>' + D.walk.map(function (w) {
      var on = w.year === S.sel;
      return '<button type="button" class="yl-chip' + (on ? ' is-active' : '') + '" data-year="' + w.year + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + w.year + (w.ytd ? '*' : '') + '</button>';
    }).join('');
    box.innerHTML = html;
  }
  function renderWalk(D) {
    var w = walkOf(D, S.sel), Y = w.year;
    setText('ylWalkTitle', Y + (w.ytd ? ' so far' : '') + ': the line through ' + FIT_FROM + '–' + (Y - 1));
    var tense = w.ytd ? 'is' : 'was';
    var rel = Math.abs(w.d) < 0.005 ? 'on the line' : pct(w.d) + (w.d < 0 ? ' below it' : ' above it');
    setHtml('ylWalkRead', 'Fitted through ' + FIT_FROM + '–' + (Y - 1) + ', the line stood at <strong>' + usd(w.call) + '</strong> on January 1, ' + Y + '. ' + Y + '&rsquo;s lowest close' + (w.ytd ? ' so far' : '') + ' ' + tense +
      ' <strong>' + usd(w.low) + '</strong>, on ' + md(w.iso) + ': ' + rel + '.');
    var cv = $('ylWalkChart'); if (!cv || typeof Chart === 'undefined') return;
    var x0 = ageOf(FIT_FROM + '-01-01') - 45, x1 = ageOf((Y + 1) + '-01-01') + 10, jan = ageOf(Y + '-01-01');
    var used = D.res.filter(function (r) { return r.year < Y; }).map(function (r) { return { x: r.day, y: r.low, r: r }; });
    var ds = [
      { label: 'Years used for the fit', data: used, type: 'scatter', backgroundColor: css('--yl-used', 'rgba(143,179,201,.75)'), borderColor: css('--yl-used', 'rgba(143,179,201,.75)'), pointRadius: 4, pointHoverRadius: 6, order: 2, pointStyle: 'circle', tip: 'used' },
      { label: 'The line through ' + FIT_FROM + '–' + (Y - 1), data: linePts(w.fit.at, x0, x1), type: 'line', borderColor: css('--yl-call', '#8fb3c9'), borderWidth: 1.6, borderDash: [7, 4], pointRadius: 0, order: 3, pointStyle: 'line' },
      { label: 'Its value on January 1, ' + Y, data: [{ x: jan, y: w.call }], type: 'scatter', backgroundColor: 'transparent', borderColor: css('--yl-call', '#8fb3c9'), borderWidth: 2, pointRadius: 7, pointHoverRadius: 8.5, order: 1, pointStyle: 'circle', tip: 'call' },
      { label: Y + '’s lowest close' + (w.ytd ? ' so far' : ''), data: [{ x: w.day, y: w.low }], type: 'scatter', backgroundColor: w.ytd ? 'transparent' : css('--yl-btc', '#F7931A'), borderColor: css('--yl-btc', '#F7931A'), borderWidth: 2, pointRadius: 6, pointHoverRadius: 7.5, order: 0, pointStyle: 'circle', tip: 'actual' }
    ];
    var opt = baseOpts('Lowest daily close, USD (log scale)');
    opt.scales.x.min = x0; opt.scales.x.max = x1;
    opt.scales.y.min = halfDecadeDown(D.res[0].low * 0.8);
    opt.scales.y.max = halfDecadeUp(Math.max(w.call, w.low, w.fit.at(x1)) * 1.1);
    opt.plugins.tooltip.filter = function (it) { return !!it.dataset.tip; };
    opt.plugins.tooltip.callbacks = {
      title: function (it) { var t = it[0].dataset.tip; return t === 'used' ? String(it[0].raw.r.year) : t === 'call' ? 'January 1, ' + Y : Y + (w.ytd ? ' so far' : ''); },
      label: function (it) {
        var t = it.dataset.tip;
        if (t === 'used') return ['Lowest close ' + usd(it.raw.r.low) + ' on ' + mdyShort(it.raw.r.iso)];
        if (t === 'call') return ['The line through ' + FIT_FROM + '–' + (Y - 1) + ': ' + usd(w.call)];
        return ['Lowest close ' + usd(w.low) + ' on ' + mdyShort(w.iso), signedPct(w.d) + ' against the line’s January 1 value'];
      }
    };
    if (charts.walk) charts.walk.destroy();
    charts.walk = new Chart(cv, { type: 'scatter', data: { datasets: ds }, options: opt });
  }
  function renderWalkTable(D) {
    var body = $('ylWalkBody'); if (!body) return;
    body.innerHTML = D.walk.map(function (w) {
      return '<tr' + (w.year === S.sel ? ' class="is-on"' : '') + (w.ytd ? ' data-ytd="1"' : '') + '><td>' + w.year + (w.ytd ? ' so far' : '') + '</td><td class="yl-sm-hide">' + FIT_FROM + '–' + (w.year - 1) + '</td><td class="num">' + usdCell(w.call) +
        '</td><td class="num"><strong>' + usdCell(w.low) + '</strong></td><td class="num">' + signedPct(w.d) + '</td></tr>';
    }).join('');
  }
  function renderWalkSum(D) {
    var C = D.walk.filter(function (w) { return !w.ytd; });
    if (!C.length) { setHtml('ylWalkSum', ''); return; }
    var med = median(C.map(function (w) { return Math.abs(w.d); }));
    var below = C.filter(function (w) { return w.d < 0; }).length;
    var hi = C.reduce(function (m, w) { return w.d > m.d ? w : m; }), lo = C.reduce(function (m, w) { return w.d < m.d ? w : m; });
    var y = D.walk.filter(function (w) { return w.ytd; })[0];
    setHtml('ylWalkSum', 'Across the ' + C.length + ' completed years from ' + WALK_FROM + ', the line missed the year&rsquo;s low by a median of <strong>' + pct(med) + '</strong>. The low came in below it in ' + word(below) + ' and above it in ' + word(C.length - below) +
      '. The widest misses: ' + hi.year + ', ' + pct(hi.d) + ' above, and ' + lo.year + ', ' + pct(lo.d) + ' below.' +
      (y ? ' ' + y.year + ' so far: ' + pct(y.d) + (y.d < 0 ? ' below.' : ' above.') : ''));
  }

  // ── if next year's low lands on the line (conditional, framed as one) ──
  function renderNext(D) {
    var y = D.ytd;
    if (!y) {
      setText('ylNextTitle', 'If next year’s low lands on the line');
      setHtml('ylNext', '<div class="yl-next-item"><p>Once ' + S.curYear + '&rsquo;s first daily close completes, this section gives the line&rsquo;s value for January 1, ' + (S.curYear + 1) + '.</p></div>');
      return;
    }
    var nx = y.year + 1, W = D.withYtd, val = W.at(ageOf(nx + '-01-01')), n = D.n;
    setText('ylNextTitle', 'If ' + nx + '’s low lands on the line');
    var items = [];
    items.push(['The line&rsquo;s value', 'Refitted through every year to date, with ' + y.year + '&rsquo;s lowest close so far (' + usd(y.low) + ') counted as its low, the line stands at <strong>' + usd(val) + '</strong> on January 1, ' + nx +
      '. A lower close before the year ends would lower it.' + (nx === FRED.year ? ' Fred Krueger&rsquo;s chart reads about ' + FRED.value + '.' : '')]);
    var eq = D.res.filter(function (r) { return r.low >= r.first - 1e-9; }), others = D.res.filter(function (r) { return r.low < r.first - 1e-9; });
    var drops = D.res.map(function (r) { return 1 - r.low / r.first; }), od = others.map(function (r) { return 1 - r.low / r.first; });
    var need = '';
    if (S.last && S.lastIso) {
      var rel = val / S.last - 1;
      need = rel > 0 ? ', ' + pct(rel) + ' above the latest close (' + usd(S.last) + ', ' + mdy(S.lastIso) + ')' : ', at or above where it closed on ' + mdy(S.lastIso) + ' (' + usd(S.last) + ')';
    }
    items.push(['What it would take', 'A year&rsquo;s lowest close can&rsquo;t be above its first close. For ' + nx + '&rsquo;s low to land on the line, bitcoin would have to close January 1, ' + nx + ' at ' + usd(val) + ' or more' + need +
      ', and then close no lower all year. In the ' + n + ' completed years, the low matched the year&rsquo;s first close ' + (eq.length === 1 ? 'once' : word(eq.length) + ' times') + ' (' + list(eq.map(function (r) { return String(r.year); })) + '); in the others it came in ' +
      pct(Math.min.apply(null, od)) + ' to ' + pct(Math.max.apply(null, od)) + ' lower. The median across all ' + n + ' is ' + pct(median(drops)) + '.']);
    var all = D.res.concat([y]), near = [];
    for (var k = 1; k < all.length; k++) {
      if (all[k].first <= all[k - 1].low * NEAR_PREV) near.push({ year: all[k].year, rel: all[k].low / all[k - 1].low - 1, ytd: all[k] === y });
    }
    if (near.length) {
      var t = cap(word(near.length)) + ' year' + (near.length === 1 ? '' : 's') + ' opened within 25% of the year before&rsquo;s lowest close. ' +
        (near.length === 1 ? 'Its low, against the year before&rsquo;s: ' : 'Their lows, against the year before&rsquo;s: ') +
        near.map(function (w) { return w.year + (w.ytd ? ' so far' : '') + ', ' + pct(w.rel) + (w.rel < 0 ? ' below' : ' above'); }).join('; ') + '.';
      if (S.last && S.lastIso) {
        var r2 = S.last / y.low - 1;
        t += ' On ' + mdy(S.lastIso) + ', bitcoin closed ' + (r2 < 0.0005 ? 'at ' + y.year + '&rsquo;s low.' : pct(r2) + ' above ' + y.year + '&rsquo;s low.');
      }
      items.push(['Years that opened near a low', t]);
    }
    var atLow = W.at(y.day), total = val / y.low - 1, perYear = W.at(y.day + 365.25) / W.at(y.day) - 1;
    if (y.low < atLow) {
      var share = Math.log(atLow / y.low) / Math.log(val / y.low);
      items.push(['The line&rsquo;s own rise', 'From ' + y.year + '&rsquo;s low to the line&rsquo;s value for January 1, ' + nx + ' is a rise of ' + pct(total) + '. ' +
        (share > 0.55 ? 'Most of it' : share >= 0.45 ? 'About half of it' : 'Less than half of it') + ' is the gap below the line: on ' + md(y.iso) + ' the low sat ' + pct(y.low / atLow - 1) + ' under the refitted line. The rest is that line&rsquo;s own rise from then to January 1, ' +
        pct(val / atLow - 1) + '. At bitcoin&rsquo;s age it rises about ' + pct(perYear) + ' a year.']);
    } else {
      items.push(['The line&rsquo;s own rise', y.year + '&rsquo;s low so far sits above the refitted line, so its value for ' + nx + ' is mostly the line&rsquo;s own rise: about ' + pct(perYear) + ' a year at bitcoin&rsquo;s age.']);
    }
    setHtml('ylNext', items.map(function (i) { return '<div class="yl-next-item"><div class="yl-next-k">' + i[0] + '</div><p>' + i[1] + '</p></div>'; }).join(''));
  }

  // ── Fred Krueger's chart and this one ──
  function renderFred(D) {
    var rows = D.rows.filter(function (r) { return r.year < FRED.year; });
    var y = D.ytd && D.ytd.year < FRED.year ? S.ytd : null;
    var W = YearlyLows.fit(y ? rows.concat([y]) : rows), v = W.at(ageOf(FRED.year + '-01-01'));
    var gainF = Math.pow(2, FRED.b - PL_B) - 1, gainW = Math.pow(2, W.b - PL_B) - 1;
    var through = y ? y.year + '&rsquo;s low so far' : 'the years before ' + FRED.year;
    setHtml('ylFredOne', 'Fitted through ' + through + ', as his is, this page&rsquo;s line gives <strong>' + usd(v) + '</strong> for January 1, ' + FRED.year + '. On the value for ' + FRED.year + ', the two agree.');
    setHtml('ylFredTwo', 'They differ on the slope: ' + FRED.b.toFixed(2) + ' on his chart, ' + W.b.toFixed(2) + ' here' + (y ? ' (' + D.F.b.toFixed(2) + ' through the completed years alone)' : '') +
      '. The slope decides one question: whether the lows are gaining on the trend, whose slope is ' + PL_B.toFixed(2) + '. At ' + FRED.b.toFixed(2) + ' they would gain about ' + pct(gainF) + ' on it each time bitcoin&rsquo;s age doubles; at ' + W.b.toFixed(2) + ', ' +
      (Math.abs(gainW) < 0.01 ? 'less than 1%.' : (gainW > 0 ? 'about ' + pct(gainW) + '.' : 'they would lose about ' + pct(gainW) + '.')));
  }

  // ── URL: ?year= for the year tested (written on a pick only, omitted at the default) ──
  function defaultYear(D) { return D.walk[D.walk.length - 1].year; }
  function readYear(D) {
    var m = /[?&]year=(\d{4})(?:&|$)/.exec(location.search), y = m ? +m[1] : null;
    return y && D.walk.some(function (w) { return w.year === y; }) ? y : null;
  }
  function writeYear(y, D) {
    try {
      var u = new URL(location.href);
      if (y === defaultYear(D)) u.searchParams.delete('year'); else u.searchParams.set('year', String(y));
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) { /* history unavailable: the view still changes */ }
  }

  var D = null;
  function renderAll() {
    D = compute();
    if (!S.picked) S.sel = readYear(D) || defaultYear(D);
    else if (!D.walk.some(function (w) { return w.year === S.sel; })) S.sel = defaultYear(D);
    renderReadout(D); renderFitRead(D); renderLines(D); renderMult(D); renderStepRead(D); renderTypical(D); renderTable(D);
    renderChips(D); renderWalk(D); renderWalkTable(D); renderWalkSum(D); renderNext(D); renderFred(D);
  }

  function wireChips() {
    var box = $('ylYears'); if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.yl-chip') : null; if (!b || !D) return;
      var y = +b.getAttribute('data-year'); if (y === S.sel) return;
      S.sel = y; S.picked = true;
      renderChips(D); renderWalk(D); renderWalkTable(D); writeYear(y, D);
      var nb = box.querySelector('.yl-chip[data-year="' + y + '"]'); if (nb) nb.focus();
    });
  }

  // ── QA ──
  function runQA() {
    var errs = YearlyLows.qa();
    var T = YearlyLows.table().filter(function (r) { return r.year >= FIT_FROM && r.year <= FIXTURE.to; });
    var F = YearlyLows.fit(T);
    function near(a, b, tol, what) { if (!(Math.abs(a - b) <= tol)) errs.push(what + ' ' + a + ' ≠ ' + b); }
    near(F.b, FIXTURE.b, 1e-6, 'slope');
    near(F.r2, FIXTURE.r2, 1e-6, 'R²');
    near(F.at(ageOf('2027-01-01')), FIXTURE.line2027, 0.01, 'line on 2027-01-01');
    near(median(T.map(function (r) { return r.low / plPrice(r.day); })), FIXTURE.medianMult, 1e-6, 'median multiple');
    Object.keys(FIXTURE.walk).forEach(function (Y) {
      var f = YearlyLows.fit(T.filter(function (r) { return r.year < +Y; }));
      near(f.at(ageOf(Y + '-01-01')), FIXTURE.walk[Y], 0.01, 'walk ' + Y);
    });
    if (errs.length) console.error('[yl-qa] FAIL — ' + errs.join('; '));
    else console.log('[yl-qa] pass — fit through ' + FIT_FROM + '–' + FIXTURE.to + ' b=' + F.b.toFixed(4) + ' R²=' + F.r2.toFixed(5) + ', ' + Object.keys(FIXTURE.walk).length + ' walk-forward values, table intact.');
    return errs;
  }
  window.ylQA = function () {
    var d = D || compute();
    return { status: S.status, provider: S.provider, through: S.through, last: S.last, missing: S.missing, ytd: d.ytd,
      fit: { b: d.F.b, r2: d.F.r2, from: d.F.from, to: d.F.to }, withYtd: d.withYtd && { b: d.withYtd.b, r2: d.withYtd.r2 },
      walk: d.walk.map(function (w) { return { year: w.year, call: w.call, low: w.low, d: w.d, ytd: w.ytd }; }), medMult: d.medMult, qa: runQA() };
  };

  function init() {
    var st = YEARLY_LOWS_STORED;
    if (st && st.year === S.curYear) {
      S.ytd = { year: st.year, iso: st.iso, day: ageOf(st.iso), low: st.low, first: st.first, stored: true };
      S.last = st.lastClose; S.lastIso = st.throughIso; S.through = st.throughIso;
      S.provider = YearlyLows.SOURCES[st.src] ? YearlyLows.SOURCES[st.src].name : '';
    }
    wireChips();
    renderAll();
    runQA();
    YearlyLows.load(function (res) {
      S.status = res.status; S.provider = res.provider; S.rows = res.rows; S.ytd = res.ytd;
      S.through = res.through; S.last = res.last; S.lastIso = res.lastIso; S.missing = res.missing || 0;
      if (QA_YTD && S.ytd) { S.ytd = { year: S.ytd.year, iso: S.ytd.iso, day: S.ytd.day, low: QA_YTD, first: Math.max(S.ytd.first, QA_YTD) }; S.status = 'qa'; }
      renderAll();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
