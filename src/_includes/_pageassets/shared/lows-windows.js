/* =============================================================
   Bitcoin's lows by window: the engine (2026-11-30; SITE_GUIDE §68.2;
   DATA_AUDIT YL-1 to YL-3)

   The decisions this module owns (SITE_GUIDE §55: the module owns the
   decision, the page owns the wording):

   - A window's low is its LOWEST DAILY CLOSE (UTC), dated to the first
     day it occurred. Not the intraday low: a day's trading low is exposed
     to bad ticks (Coinbase's candles show $0.06 on 15 April 2017), and a
     close is the instrument The Bitcoin Floor's tripwire reads.
   - Windows are either CALENDAR (a length in months, from 1 January 2011
     plus an offset in months) or BLOCKS (a length in blocks, starting at
     multiples of the length plus an offset). A day belongs to the block
     window that holds the block height at its close (00:00 UTC the next
     day). A window counts only if it starts on or after 29 December 2010
     (block 100,000), so the price record covers all of it; that is
     within days of 2011, where the site's modern era begins.
   - Windows never overlap. A rolling window would count one low many
     times and inflate the fit; the offset answers "does the start
     matter?" instead.
   - The fit: least squares of log10(low) on log10(age in days at the
     close), through the COMPLETED windows only. The window in progress
     is drawn against the line, never used to set it.
   - Ages are at the CLOSE: days since the genesis block + 1 (as
     DailyCloses rows), so a close meets its own day's line.
   - The entry test is walk-forward: on each day, the line is the fit
     through the windows completed before that day, and the test starts
     once MIN_FIT windows have completed.

   Data: BTC_DAILY_HISTORY (shared/btc-daily-history.js, generated) plus
   the days after it, read live by the page.
   ============================================================= */
var LowsWindows = (function () {
  var GENESIS_MS = Date.UTC(2009, 0, 3), DAY_MS = 86400000;
  var WINDOWS_FROM = '2010-12-29';   // block 100,000; see above
  var CAL_FROM = '2011-01-01';
  var MIN_FIT = 5;                   // windows before the entry test starts

  function ageOfIso(iso) { return (Date.parse(iso + 'T00:00:00Z') - GENESIS_MS) / DAY_MS + 1; }
  function isoOfAge(age) { return new Date(GENESIS_MS + (age - 1) * DAY_MS).toISOString().slice(0, 10); }
  function addDays(iso, n) { return new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY_MS).toISOString().slice(0, 10); }
  function addMonths(iso, n) {
    var y = +iso.slice(0, 4), m = +iso.slice(5, 7) - 1 + n;
    y += Math.floor(m / 12); m = ((m % 12) + 12) % 12;
    return y + '-' + (m < 9 ? '0' : '') + (m + 1) + '-01';
  }

  // ── block height at 00:00 UTC on a date (monthly anchors, interpolated) ──
  var H = BTC_DAILY_HISTORY, H0 = Date.parse(H.heightsFrom + 'T00:00:00Z');
  var anchorsMs = H.heights.map(function (_, i) { return Date.parse(addMonths(H.heightsFrom, i) + 'T00:00:00Z'); });
  var lastRate = (function () {   // blocks a day over the last twelve months of anchors
    var n = H.heights.length; return (H.heights[n - 1] - H.heights[n - 13]) / ((anchorsMs[n - 1] - anchorsMs[n - 13]) / DAY_MS);
  })();
  function heightAt(iso) {
    var t = Date.parse(iso + 'T00:00:00Z'), n = anchorsMs.length;
    if (t <= H0) return 0;
    if (t >= anchorsMs[n - 1]) return H.heights[n - 1] + lastRate * (t - anchorsMs[n - 1]) / DAY_MS;
    var lo = 0, hi = n - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (anchorsMs[mid] <= t) lo = mid; else hi = mid; }
    return H.heights[lo] + (H.heights[hi] - H.heights[lo]) * (t - anchorsMs[lo]) / (anchorsMs[hi] - anchorsMs[lo]);
  }
  var HEIGHT_EXTRAPOLATED_FROM = addMonths(H.heightsFrom, H.heights.length - 1);

  // ── the daily series: stored history + live rows after it ──
  // live: [{iso, close}] ascending, any overlap with the history ignored.
  function series(live) {
    var rows = [], iso = H.start, i;
    for (i = 0; i < H.closes.length; i++) { rows.push({ iso: iso, close: H.closes[i] }); iso = addDays(iso, 1); }
    (live || []).forEach(function (r) { if (r.iso > H.through && r.close > 0) rows.push({ iso: r.iso, close: r.close }); });
    rows.forEach(function (r) { r.day = ageOfIso(r.iso); r.h = heightAt(addDays(r.iso, 1)); });
    return rows;
  }
  function eraOf(iso) { var e = H.eras[0][1]; H.eras.forEach(function (x) { if (iso >= x[0]) e = x[1]; }); return e; }

  // ── windows ──
  // spec: { kind: 'cal', len: months, off: months } | { kind: 'blk', len: blocks, off: blocks }
  function windows(rows, spec) {
    var last = rows[rows.length - 1], out = [], cur = null, map = {};
    var hMin = heightAt(WINDOWS_FROM);
    rows.forEach(function (r) {
      var k, s, e;
      if (spec.kind === 'cal') {
        var from = addMonths(CAL_FROM, spec.off);
        if (r.iso < from) return;
        var mo = (+r.iso.slice(0, 4) - +from.slice(0, 4)) * 12 + (+r.iso.slice(5, 7) - +from.slice(5, 7));
        k = Math.floor(mo / spec.len); s = addMonths(from, k * spec.len); e = addMonths(from, (k + 1) * spec.len);
      } else {
        k = Math.floor((r.h - spec.off) / spec.len); s = spec.off + k * spec.len; e = s + spec.len;
        if (s < hMin) return;
      }
      var w = map[k];
      if (!w) {
        w = map[k] = { k: k, start: s, end: e, low: r, high: r, first: r, n: 0 };
        out.push(w);
      }
      w.n++;
      if (r.close < w.low.close) w.low = r;
      if (r.close > w.high.close) w.high = r;
      w.lastRow = r;
    });
    out.forEach(function (w) {
      w.complete = spec.kind === 'cal' ? w.end <= addDays(last.iso, 1) : w.end <= last.h;
    });
    var done = out.filter(function (w) { return w.complete; });
    var open = out.filter(function (w) { return !w.complete; });
    if (open.length) cur = open[open.length - 1];
    return { done: done, cur: cur };
  }

  // ── fit: OLS of log10(price) on log10(age) ──
  function fit(pts) {
    var n = pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0, i, X, Y;
    if (n < 2) return null;
    for (i = 0; i < n; i++) { X = Math.log10(pts[i].day); Y = Math.log10(pts[i].close); sx += X; sy += Y; sxx += X * X; sxy += X * Y; }
    var b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n, my = sy / n, ssr = 0, sst = 0, worst = 0;
    for (i = 0; i < n; i++) {
      X = Math.log10(pts[i].day); Y = Math.log10(pts[i].close);
      var res = Y - (a + b * X); ssr += res * res; sst += Math.pow(Y - my, 2);
      if (Math.abs(res) > Math.abs(worst)) worst = res;
    }
    return {
      a: a, b: b, n: n, r2: n > 2 ? 1 - ssr / sst : 1,
      worst: Math.pow(10, worst) - 1,                  // the largest miss, signed (low ÷ line − 1)
      at: function (day) { return Math.pow(10, a + b * Math.log10(day)); },
      rise: function (day, days) { return Math.pow((day + (days || 365.25)) / day, b) - 1; }
    };
  }

  // ── one window choice, analysed ──
  function analyse(rows, spec) {
    var W = windows(rows, spec), lows = W.done.map(function (w) { return w.low; }), highs = W.done.map(function (w) { return w.high; });
    var F = fit(lows), FH = fit(highs), last = rows[rows.length - 1];
    var below = F ? lows.filter(function (r) { return r.close < F.at(r.day); }).length : 0;
    return { spec: spec, W: W, F: F, FH: FH, n: lows.length, below: below, last: last,
             cur: W.cur && F ? { w: W.cur, low: W.cur.low, d: W.cur.low.close / F.at(W.cur.low.day) - 1 } : null,
             today: F ? { line: F.at(last.day), d: last.close / F.at(last.day) - 1, rise: F.rise(last.day) } : null };
  }

  // ── walk-forward entry test ──
  // On each day after MIN_FIT windows have completed: the line through the
  // windows completed before that day. Forward returns at 1, 2 and 4 years.
  function entryTest(rows, spec, floorAt) {
    var W = windows(rows, spec), done = W.done;
    if (done.length < MIN_FIT + 1) return null;
    // the day each window completed: its last row
    var fits = [], i;
    for (i = MIN_FIT; i <= done.length; i++) fits.push({ from: done[i - 1].lastRow.iso, F: fit(done.slice(0, i).map(function (w) { return w.low; })) });
    var startIso = addDays(done[MIN_FIT - 1].lastRow.iso, 1);
    var idx = {}; rows.forEach(function (r, j) { idx[r.iso] = j; });
    var HZ = [365, 730, 1461], out = { from: startIso, horizons: HZ, all: {}, at: {}, floor: {}, days: 0, atDays: 0, floorDays: 0, episodes: [] };
    HZ.forEach(function (h) { out.all[h] = []; out.at[h] = []; out.floor[h] = []; });
    var f = 0, ep = null;
    for (var j = idx[startIso]; j < rows.length; j++) {
      var r = rows[j];
      while (f + 1 < fits.length && r.iso > fits[f + 1].from) f++;
      var line = fits[f].F.at(r.day), isAt = r.close <= line, isFloor = floorAt && r.close <= floorAt(r.day);
      out.days++; if (isAt) out.atDays++; if (isFloor) out.floorDays++;
      if (isAt) {
        var ratio = r.close / line;
        if (ep && (r.day - ep.lastDay) <= 30) { ep.to = r.iso; ep.lastDay = r.day; if (r.close < ep.low) { ep.low = r.close; ep.lowIso = r.iso; } if (ratio < ep.deepest) ep.deepest = ratio; ep.days++; }
        else { ep = { from: r.iso, to: r.iso, lastDay: r.day, low: r.close, lowIso: r.iso, deepest: ratio, days: 1 }; out.episodes.push(ep); }
      }
      HZ.forEach(function (h) {
        var k = j + h; if (k >= rows.length) return;
        var g = rows[k].close / r.close - 1;
        out.all[h].push(g); if (isAt) out.at[h].push(g); if (isFloor) out.floor[h].push(g);
      });
    }
    return out;
  }

  // ── the line as it stood after each window completed ──
  function lineHistory(rows, spec) {
    var W = windows(rows, spec), done = W.done, out = [];
    for (var i = MIN_FIT; i <= done.length; i++) {
      var F = fit(done.slice(0, i).map(function (w) { return w.low; })), endIso = addDays(done[i - 1].lastRow.iso, 1);
      var next = done[i], age = ageOfIso(endIso);
      out.push({ asOf: endIso, n: i, b: F.b, r2: F.r2, rise: F.rise(age), next: next ? { low: next.low, d: next.low.close / F.at(next.low.day) - 1 } : null });
    }
    return out;
  }

  // ── stats helpers ──
  function median(a) { if (!a.length) return NaN; var s = a.slice().sort(function (x, y) { return x - y; }), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function share(a, pred) { return a.length ? a.filter(pred).length / a.length : NaN; }

  return { WINDOWS_FROM: WINDOWS_FROM, CAL_FROM: CAL_FROM, MIN_FIT: MIN_FIT, HEIGHT_EXTRAPOLATED_FROM: HEIGHT_EXTRAPOLATED_FROM,
           ageOfIso: ageOfIso, isoOfAge: isoOfAge, addDays: addDays, addMonths: addMonths, heightAt: heightAt, eraOf: eraOf,
           series: series, windows: windows, fit: fit, analyse: analyse, entryTest: entryTest, lineHistory: lineHistory,
           median: median, share: share };
})();
if (typeof module !== 'undefined') module.exports = LowsWindows;
