/* =============================================================
   Yearly lows: each calendar year's lowest daily close, 2011 onward
   (2026-11-28; SITE_GUIDE §68; DATA_AUDIT YL-1, YL-2)

   The decision this module owns (SITE_GUIDE §55: the module owns the
   decision, the page owns the wording):
   - A year's low is its LOWEST DAILY CLOSE (UTC), dated to the first day
     it occurred. Not the intraday low: a day's trading low is exposed to
     bad ticks (Coinbase's candles show $0.06 on 15 April 2017), and a
     close is the instrument The Bitcoin Floor's tripwire reads.
   - Sources, one per era, each the longest continuous daily record then:
     2011 Blockchain.com's daily market price (Bitstamp opened in August
     2011); 2012–2015 Bitstamp; 2016 on Coinbase (its daily record starts
     in July 2015). Where two overlap, their yearly lows agree within 4%
     (the widest, 2012: Blockchain.com $4.38, Bitstamp $4.23).
   - The fit: least squares of log10(low) on log10(age in days at the
     close), through the COMPLETED years from 2011 (MODERN_FROM, as on The
     Floor; 2010's record starts in July and sits in the genesis era).
     The year in progress is drawn against the line, never used to set it,
     except where a page states that it is (the next-year value).
   - Ages are at the CLOSE: days since the genesis block + 1, the same
     convention as DailyCloses rows, so a close meets its own day's line.

   The year in progress is read live (DailyCloses: Coinbase, then Kraken).
   If neither answers, YEARLY_LOWS_STORED is used, and pages must say so
   and give its date. Completed years past the table are derived live too,
   so the page stays right in January before the table is refreshed
   (MONTHLY_REFRESH_CHECKLIST §11 item 9 adds them by hand each January).

   Rows: [year, date of the lowest close, lowest close, first close of the
   year (the 1 January close), source]. A year's lowest close can never be
   above its first close; yearlyLowsQA() asserts it.
   ============================================================= */
var YEARLY_LOWS = [
  [2011, '2011-01-01', 0.30, 0.30, 'blockchain'],
  [2012, '2012-02-18', 4.23, 5.00, 'bitstamp'],
  [2013, '2013-01-02', 13.09, 13.22, 'bitstamp'],
  [2014, '2014-12-30', 311.07, 754.90, 'bitstamp'],
  [2015, '2015-01-14', 171.41, 313.81, 'bitstamp'],
  [2016, '2016-01-15', 357.53, 435.66, 'coinbase'],
  [2017, '2017-01-11', 795.77, 992.95, 'coinbase'],
  [2018, '2018-12-15', 3183.00, 13480.01, 'coinbase'],
  [2019, '2019-02-07', 3359.00, 3826.10, 'coinbase'],
  [2020, '2020-03-12', 4857.10, 7174.33, 'coinbase'],
  [2021, '2021-01-01', 29412.84, 29412.84, 'coinbase'],
  [2022, '2022-11-21', 15760.14, 47733.43, 'coinbase'],
  [2023, '2023-01-01', 16611.58, 16611.58, 'coinbase'],
  [2024, '2024-01-22', 39524.27, 44220.78, 'coinbase'],
  [2025, '2025-04-08', 76251.64, 94383.59, 'coinbase']
];

// The year in progress as last read from Coinbase daily closes. Used ONLY
// when the live closes do not load; every page that shows it labels it
// stored and gives `throughIso`.
var YEARLY_LOWS_STORED = {
  year: 2026, iso: '2026-06-30', low: 58523.93, first: 88738.34,
  throughIso: '2026-11-27', lastClose: 59858.49, src: 'coinbase'
};

var YearlyLows = (function () {
  var GENESIS_MS = Date.UTC(2009, 0, 3), DAY_MS = 86400000;
  var FIT_FROM = 2011;

  var SOURCES = {
    blockchain: { name: 'Blockchain.com', what: 'daily market price', url: 'https://www.blockchain.com/explorer/charts/market-price' },
    bitstamp: { name: 'Bitstamp', what: 'daily closes', url: 'https://www.bitstamp.net/markets/btc/usd/' },
    coinbase: { name: 'Coinbase', what: 'daily closes', url: 'https://exchange.coinbase.com/trade/BTC-USD' },
    kraken: { name: 'Kraken', what: 'daily closes', url: 'https://www.kraken.com/prices/bitcoin' }
  };

  function ageOfIso(iso) { return (Date.parse(iso + 'T00:00:00Z') - GENESIS_MS) / DAY_MS + 1; }   // at the close
  function isoOfAge(age) { return new Date(GENESIS_MS + (age - 1) * DAY_MS).toISOString().slice(0, 10); }
  function yearOfIso(iso) { return +iso.slice(0, 4); }

  function row(r) {
    return { year: r[0], iso: r[1], day: ageOfIso(r[1]), low: r[2], first: r[3], src: r[4] };
  }
  function table() { return YEARLY_LOWS.map(row); }

  // OLS of log10(low) on log10(age). Returns the line and its fit.
  function fit(rows) {
    var n = rows.length, sx = 0, sy = 0, sxx = 0, sxy = 0, i, X, Y;
    for (i = 0; i < n; i++) { X = Math.log10(rows[i].day); Y = Math.log10(rows[i].low); sx += X; sy += Y; sxx += X * X; sxy += X * Y; }
    var b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n, my = sy / n, ssr = 0, sst = 0;
    for (i = 0; i < n; i++) { X = Math.log10(rows[i].day); Y = Math.log10(rows[i].low); ssr += Math.pow(Y - (a + b * X), 2); sst += Math.pow(Y - my, 2); }
    return {
      a: a, b: b, r2: 1 - ssr / sst, n: n,
      from: rows[0].year, to: rows[n - 1].year,
      at: function (day) { return Math.pow(10, a + b * Math.log10(day)); }
    };
  }

  // The line a page draws: the completed years from FIT_FROM.
  function fitCompleted(rows) {
    return fit(rows.filter(function (r) { return r.year >= FIT_FROM; }));
  }

  // From completed daily closes, one year's lowest close (first day it
  // occurred) and its first close. Rows must start on 1 January for a full
  // or year-to-date reading.
  function lowOf(rows, year) {
    var best = null, first = null;
    for (var i = 0; i < rows.length; i++) {
      if (+rows[i].iso.slice(0, 4) !== year) continue;
      if (!first) first = rows[i];
      if (!best || rows[i].close < best.close) best = rows[i];
    }
    if (!best) return null;
    return { year: year, iso: best.iso, day: best.day, low: best.close, first: first.close, firstIso: first.iso };
  }

  // Live: read daily closes far enough back to cover the year in progress
  // (and any completed year the table lacks), then hand back
  //   { status, provider, rows (completed, table + live), ytd, through, last, missing }
  // status 'live' | 'stored' (the stored figures, live closes failed) | 'none'
  function load(done) {
    var now = new Date(), curYear = now.getUTCFullYear();
    var base = table(), lastTableYear = base[base.length - 1].year;
    // Read from 1 January of the first year the table lacks; when the table
    // is current, from 1 December of last year, so there is always at least
    // one completed close (the year in progress has none on 1 January).
    var since = lastTableYear >= curYear - 1 ? (curYear - 1) + '-12-01' : (lastTableYear + 1) + '-01-01';
    function fallback() {
      var s = YEARLY_LOWS_STORED, rows = base.slice(), ytd = null;
      if (s && s.year === curYear) {
        ytd = { year: s.year, iso: s.iso, day: ageOfIso(s.iso), low: s.low, first: s.first, stored: true };
      }
      done({ status: ytd ? 'stored' : 'none', provider: SOURCES[s.src] ? SOURCES[s.src].name : '', rows: rows, ytd: ytd,
             through: s.throughIso, last: s.lastClose, lastIso: s.throughIso, missing: 0, curYear: curYear });
    }
    if (typeof DailyCloses === 'undefined') { fallback(); return; }
    DailyCloses.load({ since: since, minRows: 1, maxAgeDays: 3 }, function (res) {
      if (res.status !== 'ok') { fallback(); return; }
      var rows = base.slice(), y;
      for (y = lastTableYear + 1; y < curYear; y++) {
        var full = lowOf(res.rows, y);
        if (full && full.firstIso === y + '-01-01') rows.push({ year: y, iso: full.iso, day: full.day, low: full.low, first: full.first, src: res.provider.toLowerCase(), live: true });
      }
      var cur = lowOf(res.rows, curYear);
      var ytd = cur && cur.firstIso === curYear + '-01-01'
        ? { year: curYear, iso: cur.iso, day: cur.day, low: cur.low, first: cur.first, live: true }
        : null;
      var last = res.rows[res.rows.length - 1];
      done({ status: 'live', provider: res.provider, rows: rows, ytd: ytd, through: last.iso, last: last.close, lastIso: last.iso,
             missing: res.missing, curYear: curYear });
    });
  }

  // Integrity of the stored table (console, every page that loads it).
  function qa() {
    var t = table(), errs = [];
    t.forEach(function (r, i) {
      if (i && r.year !== t[i - 1].year + 1) errs.push('gap before ' + r.year);
      if (yearOfIso(r.iso) !== r.year) errs.push(r.year + ' date ' + r.iso + ' outside its year');
      if (!(r.low > 0 && r.low <= r.first + 1e-9)) errs.push(r.year + ' low above its first close');
      if (!SOURCES[r.src]) errs.push(r.year + ' unknown source ' + r.src);
    });
    var cur = new Date().getUTCFullYear();
    if (t[t.length - 1].year < cur - 1) errs.push('table ends ' + t[t.length - 1].year + '; add ' + (t[t.length - 1].year + 1) + ' (MONTHLY_REFRESH_CHECKLIST §11 item 9)');
    return errs;
  }

  return { FIT_FROM: FIT_FROM, SOURCES: SOURCES, table: table, fit: fit, fitCompleted: fitCompleted, load: load,
           ageOfIso: ageOfIso, isoOfAge: isoOfAge, lowOf: lowOf, qa: qa };
})();
