/* =============================================================
   Daily closes: completed BTC-USD daily candles (UTC close), live
   (extracted 2026-11-28 from the-bitcoin-floor.js, where the tripwire
   has read them since 2026-11-19; SITE_GUIDE §55.7)

   The decision this module owns: WHICH sources (Coinbase Exchange, then
   Kraken; the first that answers wins), WHAT counts (completed days only:
   the candle still in progress is dropped) and the UTC close as the
   day's price. Each page keeps its own tolerances (how many rows, how
   recent, how far back) and every word it prints.

   Read by The Bitcoin Floor (the tripwire's day count and the open-
   episode note) and Bitcoin's Yearly Lows (the year's lowest close so
   far). Both sources send CORS headers this origin accepts (tested from
   lastcoinstanding.com on 2026-11-19). No storage: requests are made per
   page load and nothing is remembered.

   DailyCloses.load(opts, done)
     opts.since       'YYYY-MM-DD', optional. Without it each source's
                      default window is read, exactly as the Floor always
                      has: the latest 300 days (Coinbase), 720 (Kraken).
                      With it, every completed day from that date: Coinbase
                      in windows of at most 300 days, Kraken in one request
                      whose 720-day window must reach back that far, or
                      that source counts as failed.
     opts.minRows     fewest rows that count as an answer (default 1)
     opts.maxAgeDays  the newest completed close must be at most this many
                      days old (default 3)
     done({ status: 'ok' | 'failed', rows, provider, missing })
       rows      [{ iso, day, close }], oldest first. `day` is bitcoin's
                 age in days at the CLOSE (start + 1 day), so a close is
                 always compared with that day's own line.
       provider  'Coinbase' or 'Kraken' ('' on failure)
       missing   days absent between the first and last row (0 normally)

   Needs GENESIS_TS and lcsFetchJson from shared/power-law-data.js.
   ============================================================= */
var DailyCloses = (function () {
  var DAY = 86400, CB_MAX = 300, TIMEOUT_MS = 6000;

  function isoOfTs(ts) { return new Date(ts * 1000).toISOString().slice(0, 10); }
  function tsOfIso(iso) { return Date.parse(iso + 'T00:00:00Z') / 1000; }

  var SOURCES = [
    { id: 'coinbase', name: 'Coinbase',
      url: 'https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=86400',
      // [start, low, high, open, close, volume], newest first
      rows: function (d) {
        if (!Array.isArray(d)) return null;
        return d.map(function (c) { return [c[0], parseFloat(c[4])]; });
      },
      // At most 300 candles a request: consecutive windows from `since`.
      urls: function (sinceTs, nowTs) {
        if (sinceTs == null) return [this.url];
        var out = [], s = sinceTs;
        while (s <= nowTs) {
          var e = Math.min(s + (CB_MAX - 1) * DAY, nowTs);
          out.push(this.url + '&start=' + isoOfTs(s) + 'T00:00:00Z&end=' + new Date(e * 1000).toISOString().slice(0, 19) + 'Z');
          s += CB_MAX * DAY;
        }
        return out;
      } },
    { id: 'kraken', name: 'Kraken',
      url: 'https://api.kraken.com/0/public/OHLC?pair=XBTUSD&interval=1440',
      // [start, open, high, low, close, vwap, volume, count], oldest first
      rows: function (d) {
        if (!d || (d.error && d.error.length) || !d.result) return null;
        for (var k in d.result) {
          if (k !== 'last' && Array.isArray(d.result[k])) {
            return d.result[k].map(function (c) { return [c[0], parseFloat(c[4])]; });
          }
        }
        return null;
      },
      urls: function (sinceTs) {
        return [sinceTs == null ? this.url : this.url + '&since=' + (sinceTs - DAY)];
      } }
  ];

  // Raw [startTs, close] pairs → completed days, oldest first, de-duplicated.
  function normalise(raw, nowTs, o) {
    if (!raw) return null;
    var seen = {}, rows = [];
    for (var i = 0; i < raw.length; i++) {
      var start = +raw[i][0], close = +raw[i][1];
      if (!isFinite(start) || !isFinite(close) || close <= 0) continue;
      if (o.sinceTs != null && start < o.sinceTs) continue;
      var closeTs = start + DAY;
      if (closeTs > nowTs) continue;                      // still in progress
      if (seen[start]) continue;
      seen[start] = true;
      rows.push({ iso: isoOfTs(start), day: (closeTs - GENESIS_TS) / DAY, close: close, start: start });
    }
    rows.sort(function (a, b) { return a.day - b.day; });
    if (rows.length < o.minRows) return null;
    var newestCloseTs = rows[rows.length - 1].start + DAY;
    if (nowTs - newestCloseTs > o.maxAgeDays * DAY) return null;
    if (o.sinceTs != null && rows[0].start > o.sinceTs) return null;   // does not reach back far enough
    var span = Math.round((rows[rows.length - 1].start - rows[0].start) / DAY) + 1;
    rows.missing = span - rows.length;
    rows.forEach(function (r) { delete r.start; });
    return rows;
  }

  function fetchAll(urls) {
    return Promise.all(urls.map(function (u) { return lcsFetchJson(u, TIMEOUT_MS); }));
  }

  function load(opts, done) {
    opts = opts || {};
    var o = {
      sinceTs: opts.since ? tsOfIso(opts.since) : null,
      minRows: opts.minRows || 1,
      maxAgeDays: opts.maxAgeDays == null ? 3 : opts.maxAgeDays
    };
    if (typeof lcsFetchJson !== 'function' || typeof Promise === 'undefined') { done({ status: 'failed', rows: null, provider: '', missing: 0 }); return; }
    var nowTs = Date.now() / 1000;
    (function tryNext(i) {
      if (i >= SOURCES.length) { done({ status: 'failed', rows: null, provider: '', missing: 0 }); return; }
      var src = SOURCES[i];
      fetchAll(src.urls(o.sinceTs, nowTs)).then(function (bodies) {
        var raw = [], rows = null;
        try {
          for (var k = 0; k < bodies.length; k++) {
            var part = src.rows(bodies[k]);
            if (!part) { raw = null; break; }
            raw = raw.concat(part);
          }
          rows = normalise(raw, nowTs, o);
        } catch (e) { rows = null; }
        if (!rows) { tryNext(i + 1); return; }
        done({ status: 'ok', rows: rows, provider: src.name, missing: rows.missing || 0 });
      }, function () { tryNext(i + 1); });
    })(0);
  }

  return { SOURCES: SOURCES, load: load, normalise: normalise };
})();
