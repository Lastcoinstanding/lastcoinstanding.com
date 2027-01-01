/* =============================================================
   The STRC Mechanism — page script

   A condition-neutral lens on a bitcoin-backed yield instrument
   against its $100 par: how the monthly rate lever targets par, and
   how to read the price against par in either direction (below par:
   higher effective yield and a priced risk; above par: a yield below
   the stated rate — the mechanism's credibility being paid for). The
   page shows both, computes what it can, and never renders a verdict.

   Data architecture — two freshness classes (design doc §data):
     • LIVE-COMPUTED from bitcoin spot: the three coverage ratios and
       their breakevens, and the bitcoin-reversion overlay. Bitcoin
       spot comes from the shared live-price fetch (fetchTodayPrice /
       todayPriceIsLive, shared/power-law-data.js), the same one every
       chart page uses.
     • DATED CONSTANTS: the single STRC_DATA object below, refreshed on
       MONTHLY_REFRESH_CHECKLIST. Every constant block carries an
       as-of badge; nothing dated is presented as live.

   STRC price is a DATED CONSTANT (last close), reader-adjustable in the
   lens — it is NOT a live quote. Bitcoin spot (the shared live fetch)
   drives coverage and the bitcoin overlay only. The two prices never mix.

   Guardrails (design doc §5, structural not cosmetic):
     • "Estimated:" on every projected figure; no buy zones, no verdicts.
     • The return-to-par figure never renders without its never-returns
       companion, in the same pass.
     • Anything not independently reconciled at build shows a visible
       "verify" badge rather than being presented as settled.
   ============================================================= */
(function () {

  // ═══════════════════════════════════════════════════════════════
  // DATED CONSTANTS — refresh here on MONTHLY_REFRESH_CHECKLIST (STRC block).
  // All figures 8-K-sourced as of `asOf`. See STRC_BELOW_PAR_DESIGN.md.
  // ═══════════════════════════════════════════════════════════════
  var STRC_DATA = {
    asOf: "2026-12-27",       // the 8-K filed 2026-12-28 (period Dec 21–27). Before: the 8-K filed 2026-12-21 (period Dec 14–20); the 8-Ks of Dec 7, 14 and 16 folded in (January rate, $5.0B authorization). Before that: the 8-K filed 2026-11-30 (period Nov 23–29); the weekly 8-Ks of Nov 9, 16 and 23 folded in (December rate, $4.0B authorization, $1.0B moved from the USD Reserve to USD Cash)
    price: 88.32,              // last close; reader-adjustable in the lens
    parAmount: 100.00,
    // From src/_data/preferredRates.json (window.PREFERRED_RATES), the one
    // place the site keeps the rate (2026-09-30); 12.00 is the fallback. A
    // change also appends a row to rateHistory below.
    rateAnnualPct: (window.PREFERRED_RATES && window.PREFERRED_RATES.strc && isFinite(window.PREFERRED_RATES.strc.ratePct)) ? window.PREFERRED_RATES.strc.ratePct : 12.00,   // 12% since Jul 2026; paid semi-monthly ($0.50 × 2) Jul–Oct, daily from Nov 1, 2026
    // Derived: the Q2 10-Q's ~104.6M shares at July 24, 2026, less the
    // 43,836,534 repurchased from July 27 to December 27 (weekly 8-Ks,
    // buybackLog); no STRC was issued in that time. Cross-checks: the Q3 10-Q
    // (filed Nov 2) gives "approximately 83.9 million" outstanding at Oct 25,
    // $8.39B notional (this derivation: 83,908,422); the Q3 release gives
    // 20,980,508 repurchased year to date at Oct 25 = this log to Oct 25
    // including the Jul 20–26 row, exactly.
    sharesOutstanding: 60763466,
    // Not published by Strategy: estimated from Yahoo Finance daily bars,
    // Σ(typical price × volume) ÷ Σ volume, December 2026, 22 sessions
    // (November: $98.17; October: $99.28; September: $98.31; August: $95.45).
    // Daily closes Dec 1–31: $87.06 (Dec 4) to $99.30 (Dec 31). Pulled 2027-01-01.
    priorMonthVWAP: 93.96,
    priorMonthVWAPLabel: "December 2026 VWAP ≈ $93.96, estimated from daily bars",
    rateHistory: [             // 8-K-sourced, one row per month since April 2026 (holds included)
      ["2025-08", 9.00], ["2025-09", 10.00], ["2025-10", 10.25], ["2025-11", 10.50],
      ["2025-12", 10.75], ["2026-01", 11.00], ["2026-02", 11.25], ["2026-03", 11.50],
      ["2026-04", 11.50], ["2026-05", 11.50], ["2026-06", 11.50], ["2026-07", 12.00],
      ["2026-08", 12.00], ["2026-09", 12.00], ["2026-10", 12.00],
      ["2026-11", 12.00],     // 8-K filed 2026-10-16: held for November record dates
      ["2026-12", 12.00],     // 8-K filed 2026-11-16 (announced Nov 15): held for December record dates
      ["2027-01", 12.00]      // 8-K filed 2026-12-16 (announced Dec 15): held for January record dates
    ],
    claimStack: {              // $B: the Q2 10-Q (filed 2026-08-03) and the weekly 8-Ks since
      seniorConvertsB: 6.70,   // $6,713.7M principal at Jun 30; Q3 release (Oct 29): $6,715.4M carrying incl. $39.8M other secured debt, no change; unsecured, ~0.42% avg coupon, 2028–2032, no coverage triggers
      strfSeniorB: 1.284,      // no STRF issued or repurchased since
      strcNotionalB: 6.076     // the Q2 10-Q's $10.46B at July 24 less $4,383.7M of par repurchased to Dec 27 (derived, as sharesOutstanding; the Q3 10-Q's $8.39B at Oct 25 agrees)
    },
    btcHoldings: 855000,       // Dec 27, 2026 (8-K filed Dec 28: none bought or sold Dec 21–27; 8-K filed Dec 21: 1,500 BTC bought Dec 14–20 for $68.3M; 2,500 BTC bought Nov 30–Dec 20; average cost $75,340)
    usdReserveB: 3.64,         // Dec 27 ($3.66B on Dec 20, $13.6M of dividends paid from it Dec 21–27; $3.71B on Nov 29): for preferred dividends and debt interest; $1.0B of it moved to USD Cash on Nov 23 (8-K filed Nov 23); buybacks are funded from USD Cash, MSTR sales or bitcoin sales
    usdCashB: 1.14,            // Dec 27: "USD Cash", the flexible pool set up Aug 24, 2026 ($1.08B on Dec 20, $57.4M of MSTR sale proceeds added Dec 21–27; $810.6M on Nov 29)
    // Annual interest + preferred dividends, from Strategy's Q3 results (8-K
    // filed 2026-10-29): USD Reserve + USD Cash $5.07B ≈ "3.4 years" of
    // dividends and interest → ≈$1.49B a year (DATA_AUDIT BvRP-3; JM
    // 2026-11-05). A bottom-up check at the Oct 25 floats (STRC 12%, STRF 10%,
    // STRK 8%, STRD 10%, STRE, convert interest) also gives ≈$1.49B. Replaced
    // the investor briefing's $1.703B (as of 2026-08-23), which predated
    // ~$2.07B of STRC par retired.
    // 2026-12-26 (JM): derived down to ≈$1.24B. The Q3 figure is at the Oct 25
    // floats; from then to Dec 20 the STRC float fell from 83,908,422 to
    // 63,241,352 shares, $2.067B of par, which at 12% is $0.248B a year less:
    // 1.49 − 0.248 = 1.242. No other series was repurchased or issued in that
    // time (weekly 8-Ks). Our derivation, not a figure Strategy has published;
    // replace it with Strategy's own when the Q4 results give one.
    // 2027-01-01 (monthly review): re-derived at the Dec 27 float, 60,763,466
    // shares: $2.314B of par retired since Oct 25, $0.278B a year less:
    // 1.49 − 0.278 = 1.212.
    annualObligationsB: 1.21,
    buybackLog: [              // append-only, one row per disclosed window (weekly 8-Ks)
      { window: "2026-07-20..26", shares: 288930, usdM: 25.0, avg: 86.52,
        parRetiredM: 28.893, annualDivSavedM: 3.5 },
      // From 2026-07-27 the 8-Ks give shares and dollars; avg = dollars ÷ shares.
      { window: "2026-07-27..08-02", shares: 912143,  usdM: 81.2,  avg: 89.02, parRetiredM: 91.214,  annualDivSavedM: 10.9 },
      { window: "2026-08-03..09",    shares: 1152020, usdM: 108.6, avg: 94.27, parRetiredM: 115.202, annualDivSavedM: 13.8 },
      { window: "2026-08-10..16",    shares: 1388720, usdM: 132.2, avg: 95.20, parRetiredM: 138.872, annualDivSavedM: 16.7 },
      { window: "2026-08-17..23",    shares: 1431212, usdM: 136.4, avg: 95.30, parRetiredM: 143.121, annualDivSavedM: 17.2 },
      { window: "2026-08-24..30",    shares: 1557177, usdM: 151.8, avg: 97.48, parRetiredM: 155.718, annualDivSavedM: 18.7 },
      { window: "2026-08-31..09-07", shares: 1810885, usdM: 176.3, avg: 97.36, parRetiredM: 181.089, annualDivSavedM: 21.7 },
      { window: "2026-09-08..13",    shares: 1420467, usdM: 139.3, avg: 98.07, parRetiredM: 142.047, annualDivSavedM: 17.0 },
      { window: "2026-09-14..20",    shares: 1771238, usdM: 174.0, avg: 98.24, parRetiredM: 177.124, annualDivSavedM: 21.3 },
      { window: "2026-09-21..27",    shares: 1534530, usdM: 151.7, avg: 98.86, parRetiredM: 153.453, annualDivSavedM: 18.4 },
      // The 8-K filed 2026-10-05 splits its week at the quarter end: two rows.
      { window: "2026-09-28..30",    shares: 1033168, usdM: 102.6, avg: 99.31, parRetiredM: 103.317, annualDivSavedM: 12.4 },
      { window: "2026-10-01..04",    shares: 740634,  usdM: 73.7,  avg: 99.51, parRetiredM: 74.063,  annualDivSavedM: 8.9 },
      { window: "2026-10-05..11",    shares: 1932145, usdM: 192.4, avg: 99.58, parRetiredM: 193.215, annualDivSavedM: 23.2 },
      { window: "2026-10-12..18",    shares: 1938780, usdM: 193.1, avg: 99.60, parRetiredM: 193.878, annualDivSavedM: 23.3 },
      { window: "2026-10-19..25",    shares: 2068459, usdM: 204.9, avg: 99.06, parRetiredM: 206.846, annualDivSavedM: 24.8 },
      { window: "2026-10-26..11-01", shares: 2092035, usdM: 208.2, avg: 99.52, parRetiredM: 209.204, annualDivSavedM: 25.1 },
      { window: "2026-11-02..08",    shares: 1887464, usdM: 188.3, avg: 99.76, parRetiredM: 188.746, annualDivSavedM: 22.6 },
      { window: "2026-11-09..15",    shares: 2282510, usdM: 228.1, avg: 99.93, parRetiredM: 228.251, annualDivSavedM: 27.4 },
      { window: "2026-11-16..22",    shares: 2183747, usdM: 211.8, avg: 96.99, parRetiredM: 218.375, annualDivSavedM: 26.2 },
      { window: "2026-11-23..29",    shares: 2316243, usdM: 227.1, avg: 98.05, parRetiredM: 231.624, annualDivSavedM: 27.8 },
      { window: "2026-11-30..12-06", shares: 3033157, usdM: 292.7, avg: 96.50, parRetiredM: 303.316, annualDivSavedM: 36.4 },
      { window: "2026-12-07..13",    shares: 3341810, usdM: 307.2, avg: 91.93, parRetiredM: 334.181, annualDivSavedM: 40.1 },
      { window: "2026-12-14..20",    shares: 3530104, usdM: 328.3, avg: 93.00, parRetiredM: 353.010, annualDivSavedM: 42.4 },
      { window: "2026-12-21..27",    shares: 2477886, usdM: 242.6, avg: 97.91, parRetiredM: 247.789, annualDivSavedM: 29.7 }
    ],
    // Preferred repurchase program raised from $1.0B to $2.0B on 2026-09-08, and to
    // $3.0B in the 8-K filed 2026-10-19, and to $4.0B in the 8-K filed 2026-11-23;
    // and to $5.0B in the 8-K filed 2026-12-14; $965.1M left at Dec 20 (8-K filed 2026-12-21), $722.5M at Dec 27 (8-K filed 2026-12-28).
    // BTC monetization: the page's last attributed figure (July); the 8-Ks for
    // the August sales don't name the program, so they aren't added to it.
    authRemaining: { preferredM: 722.5, preferredCapB: 5.0, mstrB: 1.0, btcMonetizationUsedM: 218.5, btcMonetizationCapB: 1.25 },
    supplyLog: [
      { d: "2026-07-27", t: "Policy", v: "No new STRC issuance below $100 par (stated discipline; also economic necessity below par)" },
      { d: "2026-07-27..12-27", t: "Issuance", v: "No STRC sold under the ATM in any week (weekly 8-Ks); 43.8M shares retired, the float ≈ 60.8M" },
      { d: "2026-09-24", t: "Proposal", v: "Daily record dates for STRC, STRF, STRK and STRD; vote Oct 28, 2026; first daily STRC dividend expected Nov 2 (8-K Sep 25)" },
      { d: "2026-10-15", t: "Dividends", v: "November declared at 12.00% as daily dividends ($1.00 a share in all), payable only if the Oct 28 vote passes; if it fails, the semi-monthly Nov 15 dividend is paid instead (8-K Oct 16)" },
      { d: "2026-10-28", t: "Vote", v: "Daily dividends approved (381.4M for, 2.2M against); STRC's daily record dates start Nov 1, 2026, the others' Jan 1, 2027. November's daily dividends ($1.00 a share in all) replace the Nov 15 one (8-Ks Oct 28, Oct 29)" },
      { d: "2026-11-14", t: "Dividends", v: "December declared at 12.00% as daily dividends ($1.00 a share in all, record dates Dec 1–31, paid the next business day); expected to be return of capital (8-K Nov 16)" },
      { d: "2026-12-15", t: "Dividends", v: "January declared at 12.00% as daily dividends ($1.00 a share in all, record dates Jan 1–31, paid the next business day); expected to be return of capital (8-K Dec 16)" }
    ],
    fuelLog: [                 // dated rows, rendered as the fuel-gauge log
      { d: "2026-05-26..31", t: "BTC sale", v: "32 BTC / $2.5M (avg $77,135) — the “inoculation” sale" },
      { d: "2026-05",        t: "Deleveraging", v: "$1.5B convertible-note cash repurchase ($8.2B → $6.7B)" },
      { d: "2026-06-29",     t: "Framework", v: "Digital Credit Capital Framework 8-K (rate → 12%, semi-monthly, buyback + monetization auths)" },
      { d: "2026-06-29..07-05", t: "BTC sale", v: "3,588 BTC / $216.0M under the BTC Monetization Program" },
      { d: "2026-07-20..26", t: "Buyback", v: "First STRC repurchase (see the bid lever)" },
      { d: "2026-07-27",     t: "Posture", v: "Standing below-par bid; no issuance <$100; hold 12% until sustained par" },
      { d: "2026-07-27..08-09", t: "BTC sale", v: "3,328 BTC / $213.3M, to fund dividends and STRC repurchases (8-Ks Aug 3, Aug 10)" },
      { d: "2026-07-27..08-30", t: "Reserve", v: "MSTR ATM proceeds lift the USD Reserve from $3.75B to $5.10B" },
      { d: "2026-08-24",     t: "Framework", v: "“USD Cash” set up: a flexible pool for bitcoin, buybacks and dividends, beside the USD Reserve" },
      { d: "2026-08-24..30", t: "BTC buy", v: "4,603 BTC / $369.7M from MSTR ATM proceeds (first purchases since the sales)" },
      { d: "2026-09-08",     t: "Buyback auth", v: "Preferred repurchase program doubled, $1.0B → $2.0B" },
      { d: "2026-09-14..27", t: "BTC buy", v: "2,615 BTC / $218.4M (USD Cash, then MSTR sales)" },
      { d: "2026-09-27",     t: "Reserve", v: "USD Reserve $5.02B, USD Cash $1.00B; the reserve paid $22.1M of dividends that week" },
      { d: "2026-09-28..10-04", t: "Reserve", v: "The reserve paid $142.5M of dividends and interest (USD Reserve $4.88B); USD Cash paid $154.1M of STRC repurchases" },
      { d: "2026-10-01..11", t: "BTC buy", v: "584 BTC / $50.2M ($36.7M from MSTR sales, $13.5M from USD Cash)" },
      { d: "2026-10-11",     t: "Reserve", v: "USD Reserve $4.88B, USD Cash $640.5M (from $1.00B on Sep 27, mostly spent buying back STRC)" },
      { d: "2026-10-12..18", t: "BTC buy", v: "267 BTC / $22.1M, from MSTR sales" },
      { d: "2026-10-18",     t: "Buyback auth", v: "Preferred repurchase program raised $2.0B → $3.0B; $1.16B left" },
      { d: "2026-10-18",     t: "Reserve", v: "The reserve paid $45.5M of dividends (USD Reserve $4.83B); USD Cash $447.3M after $193.1M of STRC repurchases" },
      { d: "2026-10-19..25", t: "Reserve", v: "No bitcoin bought or sold, no ATM sales; USD Cash paid $204.9M of STRC repurchases (USD Reserve $4.83B, USD Cash $242.4M)" },
      { d: "2026-10-29",     t: "Q3 results", v: "Strategy: “returned STRC to health”, USD Reserve + USD Cash $5.07B ≈ 3.4 years of dividends and interest; 12.00% held “to support STRC trading near its $100” stated amount; a regular buyer while STRC is below $100 (8-K Oct 29)" },
      { d: "2026-10-26..11-01", t: "Reserve", v: "811 BTC / $65.5M from MSTR sales; the reserve paid $43.4M of dividends (USD Reserve $4.79B); USD Cash $132.7M after $208.2M of STRC repurchases" },
      { d: "2026-11-02..08", t: "Reserve", v: "1,036 BTC / $81.9M from MSTR sales; $188.3M of STRC repurchases from MSTR sales; the reserve paid $21.1M of dividends (USD Reserve $4.77B, USD Cash $146.2M)" },
      { d: "2026-11-09..15", t: "Reserve", v: "485 BTC / $33.4M from MSTR sales; $228.1M of STRC repurchases ($206.3M from MSTR sales, $21.8M from interest earned on cash); the reserve paid $18.9M of dividends (USD Reserve $4.75B, USD Cash $151.2M)" },
      { d: "2026-11-22",     t: "Buyback auth", v: "Preferred repurchase program raised $3.0B → $4.0B; $1.12B left (8-K Nov 23)" },
      { d: "2026-11-22",     t: "Reserve", v: "Board authorizes moving up to $1.0B from the USD Reserve to USD Cash: USD Reserve $3.73B, USD Cash $1.09B after it. 457 BTC / $29.6M from MSTR sales; $211.8M of STRC repurchases ($147.0M MSTR sales, $64.8M USD Cash) (8-K Nov 23)" },
      { d: "2026-11-23..29", t: "Reserve", v: "1,195 BTC / $71.5M ($22.8M MSTR sales, $48.7M USD Cash); USD Cash paid $227.1M of STRC repurchases; the reserve paid $17.1M of dividends (USD Reserve $3.71B, USD Cash $810.6M)" },
      { d: "2026-11-30..12-06", t: "Reserve", v: "500 BTC / $24.1M and $292.7M of STRC repurchases, all from MSTR sales ($319.7M sold); the reserve paid $17.2M of dividends (USD Reserve $3.70B, USD Cash $813.5M)" },
      { d: "2026-12-13",     t: "Buyback auth", v: "Preferred repurchase program raised $4.0B → $5.0B; $1.29B left (8-K Dec 14)" },
      { d: "2026-12-07..13", t: "Reserve", v: "500 BTC / $23.8M and $307.2M of STRC repurchases, all from MSTR sales ($364.9M sold); the reserve paid $15.7M of dividends (USD Reserve $3.68B, USD Cash $847.4M)" },
      { d: "2026-12-14..20", t: "Reserve", v: "1,500 BTC / $68.3M and $328.3M of STRC repurchases, all from MSTR sales ($629.5M sold, $232.9M of it to USD Cash); the reserve paid $14.3M of dividends and $9.0M of convertible interest (USD Reserve $3.66B, USD Cash $1.08B)" },
      { d: "2026-12-21..27", t: "Reserve", v: "No bitcoin bought or sold; $242.6M of STRC repurchases, all from MSTR sales ($300.0M sold, $57.4M of it to USD Cash); the reserve paid $13.6M of dividends (USD Reserve $3.64B, USD Cash $1.14B); $722.5M of the authorization left (8-K Dec 28)" }
    ],
    // Company-modeled, methodology unverified at build (design §5) — carries a verify badge:
    btcBreakevenArrPct: 2.3
  };

  // ── DAILY OFFICIAL CLOSE — the daily freshness class, distinct from STRC_DATA.asOf
  //    (the filing-sourced constants, refreshed monthly). Injected as window.STRC_CLOSE
  //    from the Eleventy data file src/_data/strcClose.json, which the strc-daily-close
  //    GitHub Action refreshes each market day (scripts/update-strc-close.mjs). It
  //    overrides the price seed; the STRC_DATA.price constant remains the fallback if
  //    the data file is ever absent, so the page never renders blank. ──
  var STRC_CLOSE = (typeof window !== 'undefined' && window.STRC_CLOSE) || null;
  if (STRC_CLOSE && typeof STRC_CLOSE.close === 'number' && STRC_CLOSE.close > 0) STRC_DATA.price = STRC_CLOSE.close;
  STRC_DATA.closeAsOf = (STRC_CLOSE && STRC_CLOSE.asOfDate) || null;
  // The hero's last-updated line is set in front matter; its filings date must
  // match STRC_DATA.asOf (MONTHLY_REFRESH_CHECKLIST §7.5).
  (function () { var el = document.getElementById('sbUpdated'); if (el && el.getAttribute('data-filings') !== STRC_DATA.asOf) { console.warn('[strc] last-updated line says filings through ' + el.getAttribute('data-filings') + ' but STRC_DATA.asOf is ' + STRC_DATA.asOf); } })();
  // "2026-08-10" → "Aug 10, 2026" (UTC noon avoids any TZ date-rollover).
  function fmtCloseDate(iso) { try { return new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return iso || 'recent'; } }

  // ── Record-strip anchors (design §E): known points only, drawn as a labeled
  //    schematic ("shape, not tick data"). Never a fabricated tick series. ──
  var RECORD_ANCHORS = [
    { label: "Issuance", date: "Jul 2025", price: 100.00, note: "IPO near par" },
    { label: "ATH",      date: "Jan 13, 2026", price: 100.42, note: "All-time high" },
    { label: "ATL",      date: "Jun 26, 2026", price: 71.25, note: "All-time low, with bitcoin's drawdown" },
    { label: "Oct avg",  date: "Oct 2026", price: 99.28, note: "October's average (estimated): the episode closes" },
    { label: "Today",    date: (STRC_DATA.closeAsOf ? fmtCloseDate(STRC_DATA.closeAsOf) : "recent"), price: STRC_DATA.price, note: "Last close" }
  ];
  var RECORD_EVENTS = [
    { at: 0.03, txt: "9.00% at IPO" },
    { at: 0.42, txt: "ratcheted to 11.50% by Mar" },
    { at: 0.72, txt: "framework +50bps → 12%" },
    { at: 0.88, txt: "first buyback" }
  ];

  // ── Illustrative floor for the "cut" dividend scenario. The absolute floor is
  //    1-month term SOFR; this is a stand-in proxy, labelled illustrative, NOT a
  //    sourced constant. Adjust with the SOFR level at refresh. ──
  var SOFR_FLOOR_PCT = 4.3;

  // 10-year Treasury yield — reused from the parent page (bitcoin-fixed-income
  // PATHS.treasury.yield = 0.043). Refresh alongside the parent on the monthly checklist.
  var TSY_YIELD = 0.043;

  // ── Palette (shared house conventions) ──
  var AMBER = '#e09422', BLUE = '#6db3d4', MUTED = '#877e6f', DIM = '#9a9080', PULSE = '#F7931A';

  // ── Horizon bounds ──
  var MIN_M = 6, MAX_M = 60, YEAR_D = 365.25;

  // ═══════════════════════════════════════════════════════════════
  // DERIVED CONSTANTS + reconciliation (verify-at-build, design §5)
  // ═══════════════════════════════════════════════════════════════
  var PAR = STRC_DATA.parAmount;
  var RATE = STRC_DATA.rateAnnualPct / 100;
  var COUPON = PAR * RATE;                       // $/yr on one $100-par share
  // Single source of truth for STRC notional: shares × par. The filed figure
  // (strcNotionalB) is cross-checked, not inherited, so the two can't silently drift.
  var STRC_NOTIONAL_B = STRC_DATA.sharesOutstanding * PAR / 1e9;
  var NOTIONAL_GAP_B = STRC_DATA.claimStack.strcNotionalB - STRC_NOTIONAL_B;
  var SENIOR = STRC_DATA.claimStack.seniorConvertsB;
  var STRF = STRC_DATA.claimStack.strfSeniorB;

  // STRC's own annual dividend bill, computed float × rate (NOT inherited). This is
  // the load-bearing obligation for this page. The broader "total preferred bill"
  // cannot be built bottom-up from the data on hand (STRK/STRD floats aren't here);
  // it is shown reserve-implied and verify-badged rather than asserted.
  var STRC_BILL_B = STRC_NOTIONAL_B * RATE;
  // The whole bill (all preferred dividends + debt interest): Strategy's own
  // published figure through 2026-12-25; derived from it since 2026-12-26 (see
  // annualObligationsB). (Was reserve-implied, $3.75B ÷ 25 months, before 2026-09-30.)
  var TOTAL_BILL_B = STRC_DATA.annualObligationsB;
  var RESERVE_MONTHS = STRC_DATA.usdReserveB / TOTAL_BILL_B * 12;

  // ── State ──
  var state = { months: 24, never: false, div: 'sustained', ovBtc: false, ovTsy: false, priceOverride: null };
  var btcSpot = null, btcSource = 'seed';

  function strcPrice() { return state.priceOverride != null ? state.priceOverride : STRC_DATA.price; }

  // ═══════════════════════════════════════════════════════════════
  // CORE ARITHMETIC (design §B/§D — worked values are the unit tests)
  // ═══════════════════════════════════════════════════════════════
  function effYield(p) { return COUPON / p; }
  function discountMonths(p) { return (PAR - p) / (PAR * RATE / 12); }

  // Coupon paid per year under each dividend scenario.
  function scenarioCoupon(div) {
    if (div === 'suspended') return 0;
    if (div === 'cut') return PAR * (SOFR_FLOOR_PCT / 100);
    return COUPON;
  }
  // Annualized total return if price returns to par over T years, under `div`.
  // Suspended accrues arrears as an unpaid claim (not cash) — modeled as price-only.
  function returnToPar(p, T, div) {
    var c = scenarioCoupon(div);
    return Math.pow((PAR + c * T) / p, 1 / T) - 1;
  }
  // The never-returns case: you earn the scenario's effective yield (0 if suspended).
  function neverReturn(p, div) { return scenarioCoupon(div) / p; }

  // Demanded-yield ⇄ price (two-way): price = coupon / demandedYield.
  function priceFromYield(y) { return COUPON / y; }
  function yieldFromPrice(p) { return COUPON / p; }

  // Coverage — all live from bitcoin spot ($B pool). Three labelled ratios.
  function coverage(spot) {
    var poolBTC = STRC_DATA.btcHoldings * spot / 1e9;
    var pool = poolBTC + STRC_DATA.usdReserveB;
    return {
      gross: poolBTC / STRC_NOTIONAL_B,
      standalone: (pool - SENIOR - STRF) / STRC_NOTIONAL_B,
      waterfall: pool / (SENIOR + STRF + STRC_NOTIONAL_B)
    };
  }
  // Bitcoin prices at which each ratio = 1.0×. Standalone and waterfall collapse to
  // the same price by construction (both ⇔ pool = senior+STRF+STRC notional).
  function breakevens() {
    return {
      gross: STRC_NOTIONAL_B * 1e9 / STRC_DATA.btcHoldings,
      senior: (STRC_NOTIONAL_B + SENIOR + STRF - STRC_DATA.usdReserveB) * 1e9 / STRC_DATA.btcHoldings
    };
  }

  // Bitcoin reverting to trend — reuse of the shared power-law model, so this page
  // and /discount-or-premium can never disagree on what reversion is worth.
  function btcMultiple() { return (btcSpot != null ? btcSpot : TODAY_PRICE) / plPrice(TODAY_DAYS); }
  function btcRevCAGR(T) { return Math.pow(plPrice(TODAY_DAYS + YEAR_D * T) / (btcSpot != null ? btcSpot : TODAY_PRICE), 1 / T) - 1; }

  // ── Format helpers ──
  function pct1(v) { return (v * 100).toFixed(1) + '%'; }
  function pct2(v) { return (v * 100).toFixed(2) + '%'; }
  function signPct0(v) { var r = Math.round(v * 100); return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r) + '%'; }
  // One-decimal signed percent — for small near-breakeven figures (e.g. the
  // 12-month par-holder total return) that signPct0 would round to a misleading 0%.
  function signPct1(v) { var r = v * 100; var s = r > 0.05 ? '+' : r < -0.05 ? '−' : ''; return s + Math.abs(r).toFixed(1) + '%'; }
  function money2(v) { return '$' + v.toFixed(2); }
  function moneyK(v) { return '$' + Math.round(v).toLocaleString(); }
  function fmtMonths(m) {
    if (m < 12) return m + ' months';
    var y = m / 12;
    return (m % 12 === 0) ? (y + (y === 1 ? ' year' : ' years')) : y.toFixed(1) + ' years';
  }
  function fmtBillions(b) { return '$' + b.toFixed(2) + 'B'; }
  var MONTHS_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function prettyMonth(ym) { var p = ('' + ym).split('-'); return MONTHS_ABBR[parseInt(p[1], 10) - 1] + ' ' + p[0]; }

  // ═══════════════════════════════════════════════════════════════
  // RENDER — live status strip
  // ═══════════════════════════════════════════════════════════════
  function setText(id, t) { var e = document.getElementById(id); if (e) e.textContent = t; }
  function setHTML(id, h) { var e = document.getElementById(id); if (e) e.innerHTML = h; }

  function renderStatus() {
    var p = strcPrice();
    setText('sbPrice', money2(p));
    // Price sub-line — carries the DAILY-close provenance (its own freshness class),
    // and stays honest when the reader overrides the price in the lens.
    if (state.priceOverride != null) {
      setHTML('sbPriceSub', 'A price you&rsquo;re modelling &mdash; the official daily close is <strong>' + money2(STRC_DATA.price) + '</strong>'
        + (STRC_DATA.closeAsOf ? ' as of ' + fmtCloseDate(STRC_DATA.closeAsOf) : '') + '. Reset in the lens.');
    } else {
      setHTML('sbPriceSub', 'Official daily close'
        + (STRC_DATA.closeAsOf ? ' &middot; as of <strong>' + fmtCloseDate(STRC_DATA.closeAsOf) + '</strong>' : '')
        + ' &middot; updated automatically each market day. Adjustable in the lens below.');
    }
    setText('sbCoupon', pct2(RATE) + ' · $' + COUPON.toFixed(0) + '/yr');
    setText('sbYield', pct2(effYield(p)));
    setHTML('sbYieldSub', 'The $' + COUPON.toFixed(0) + ' coupon on a $' + p.toFixed(2)
      + ' price &mdash; <strong>' + pct2(effYield(p)) + '</strong> vs ' + pct2(RATE) + ' at par.');
    setText('sbAsOfBadge', 'as of ' + STRC_DATA.asOf);

    var live = todayPriceIsLive(btcSource);
    var dot = document.getElementById('sbLiveDot');
    if (dot) dot.hidden = !live;
    var spot = (btcSpot != null ? btcSpot : TODAY_PRICE);
    setHTML('sbStatusMeta', (live ? 'Bitcoin spot (live): ' : 'Bitcoin spot (' + todayPriceAsOf() + '): ')
      + moneyK(spot) + ' · STRC at ' + money2(p) + ' is ' + (p < PAR ? 'a ' + Math.round((1 - p / PAR) * 100) + '% discount to par' : p > PAR ? 'a ' + Math.round((p / PAR - 1) * 100) + '% premium to par' : 'at par') + '. Coverage recomputed every load.');
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER — the key-insights box ("the page in three numbers")
  // Bullets 1 & 3 are live; bullet 2 is the static both-ways sentence (in HTML).
  // ═══════════════════════════════════════════════════════════════
  function renderKeyInsights() {
    var p = strcPrice();
    setHTML('sbKi1', '$' + COUPON.toFixed(0) + ' on $' + p.toFixed(2) + ' is <strong>' + pct2(effYield(p))
      + '</strong> &mdash; vs ' + pct2(RATE) + ' at par.');
    var spot = (btcSpot != null ? btcSpot : TODAY_PRICE);
    var c = coverage(spot), be = breakevens();
    setHTML('sbKi3', 'All-claims coverage is <strong>' + c.waterfall.toFixed(2)
      + '&times;</strong> at today&rsquo;s bitcoin &mdash; the one number to watch. It reaches 1.0&times; at about <strong>'
      + moneyK(be.senior) + '</strong>.');
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER — §A the lever board
  // ═══════════════════════════════════════════════════════════════
  function logRows(rows) {
    // rows: [{d, t, v}], newest last in the data → "latest" badge on the last row.
    var out = '';
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], latest = (i === rows.length - 1);
      out += '<div class="sb-log-row' + (latest ? ' is-latest' : '') + '">'
        + '<span class="sb-log-d">' + r.d + '</span>'
        + '<span class="sb-log-body"><span class="sb-log-t">' + r.t + '</span>' + r.v + '</span>'
        + (latest ? '<span class="sb-latest-badge">latest</span>' : '')
        + '</div>';
    }
    return out;
  }

  function renderRateLever() {
    // rateHistory carries holds as well as changes (one row per month since
    // April 2026), so "since" is the first month of the current run at the
    // current rate and "prior changes" counts rows whose rate differs from the
    // row before. Until 2026-10-01 both were read off the last row, which on
    // the live page printed "12.00% since Sep 2026 · 13 prior changes" for a
    // rate held since July after 8 changes.
    var rh = STRC_DATA.rateHistory, latest = rh[rh.length - 1];
    var runStart = rh.length - 1;
    while (runStart > 0 && rh[runStart - 1][1] === latest[1]) runStart--;
    var priorChanges = 0;
    for (var ci = 1; ci < rh.length; ci++) if (rh[ci][1] !== rh[ci - 1][1]) priorChanges++;
    // Visible status carries the latest row so the collapsed 12-row log isn't needed
    // to read "where the rate is now" (progressive disclosure).
    setHTML('sbRateStatus',
      statusField('Current annualized rate', pct2(RATE) + ' <span class="sb-mini">paid daily from Nov 1, 2026 ($1.00 a share in November)</span>')
      + statusField('History', pct2(RATE) + ' since ' + prettyMonth(rh[runStart][0]) + ' · ' + priorChanges + ' prior changes'));

    // Bracket dial: framework-says (from prior-month VWAP) vs board-did vs posture.
    var fw;
    if (STRC_DATA.priorMonthVWAP == null) {
      fw = '<span class="sb-dial-pending">populate at monthly refresh (first refresh: Aug 2026)</span>';
    } else {
      fw = bracketFor(STRC_DATA.priorMonthVWAP) + ' <span class="sb-mini">(' + STRC_DATA.priorMonthVWAPLabel + ')</span>';
    }
    setHTML('sbBracketDial',
      '<div class="sb-dial-cap">The bracket dial <span class="sb-mini">policy formalized Feb 5, 2026</span></div>'
      + '<div class="sb-dial-row"><span class="sb-dial-lbl">Framework says</span><span class="sb-dial-val">' + fw + '</span></div>'
      + '<div class="sb-dial-row"><span class="sb-dial-lbl">Board did</span><span class="sb-dial-val">held 12.00% for every period from August to December (8-Ks Aug 3, Sep 1, Oct 1, Oct 16, Nov 16); the Jun 29 +50bps matched the &lt;$95 bracket</span></div>'
      + '<div class="sb-dial-row"><span class="sb-dial-lbl">Declared posture</span><span class="sb-dial-val">hold at 12% until STRC shows &ldquo;sustained, healthy trading near $100&rdquo; &mdash; Aug 31, 2026</span></div>'
      + '<div class="sb-dial-brackets"><span>&lt;$95 &rarr; +50bps+</span><span>$95&ndash;98.99 &rarr; +25bps+</span><span>$99&ndash;100.99 &rarr; hold ±25</span><span>&ge;$101 &rarr; cut / reissue</span></div>');

    var rows = STRC_DATA.rateHistory.map(function (r, i) {
      var prev = i > 0 ? STRC_DATA.rateHistory[i - 1][1] : null;
      var delta = prev == null ? 'IPO' : (r[1] > prev ? '+' + Math.round((r[1] - prev) * 100) + 'bps' : r[1] < prev ? '−' + Math.round((prev - r[1]) * 100) + 'bps' : 'flat');
      return { d: r[0], t: r[1].toFixed(2) + '%', v: delta };
    });
    setHTML('sbRateLog', logRows(rows));
  }
  function bracketFor(vwap) {
    if (vwap < 95) return 'recommend +50bps or more';
    if (vwap < 99) return 'recommend +25bps';
    if (vwap < 101) return 'hold ±25bps';
    return 'cut ≥25bps and/or reissue';
  }
  function statusField(cap, val) {
    return '<div class="sb-field"><span class="sb-field-cap">' + cap + '</span><span class="sb-field-val">' + val + '</span></div>';
  }

  function renderSupplyLever() {
    setHTML('sbSupplyStatus',
      statusField('Issuance policy', 'No new STRC issued below $100 par')
      + statusField('As of', STRC_DATA.asOf));
    setHTML('sbSupplyLog', logRows(STRC_DATA.supplyLog));
  }

  function renderBidLever() {
    var totShares = 0, totUsd = 0, totPar = 0, totSaved = 0, avgNum = 0;
    STRC_DATA.buybackLog.forEach(function (b) { totShares += b.shares; totUsd += b.usdM; totPar += b.parRetiredM; totSaved += b.annualDivSavedM; avgNum += b.avg * b.shares; });
    // Display the disclosed (8-K) volume-weighted average price; the $/shares
    // computation ($25.0M / 288,930 = $86.53) differs by a rounding cent and is
    // logged as a console reconciliation only, not shown (design §5 discipline).
    var dispAvg = avgNum / totShares;
    var compAvg = totUsd * 1e6 / totShares;
    if (window.console && console.log && Math.abs(dispAvg - compAvg) > 0.005) {
      console.log('[strc] bid avg: disclosed $' + dispAvg.toFixed(2) + ' (shown) vs computed $' + compAvg.toFixed(2) + ' ($/shares) — rounding');
    }
    setHTML('sbBidStatus',
      statusField('Cumulative repurchased', totShares.toLocaleString() + ' shares · $' + totUsd.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'M · avg ' + money2(dispAvg))
      + statusField('Par retired', '$' + totPar.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + 'M → $' + totSaved.toFixed(1) + 'M/yr of dividends eliminated')
      + statusField('Authorization remaining', '~' + (STRC_DATA.authRemaining.preferredM >= 1000 ? '$' + (STRC_DATA.authRemaining.preferredM / 1000).toFixed(2) + 'B' : '$' + STRC_DATA.authRemaining.preferredM.toFixed(0) + 'M') + ' of $' + STRC_DATA.authRemaining.preferredCapB.toFixed(1) + 'B preferred repurchase')
      + statusField('Sibling auths', '$' + STRC_DATA.authRemaining.mstrB.toFixed(1) + 'B MSTR (unused) · $' + STRC_DATA.authRemaining.btcMonetizationCapB.toFixed(2) + 'B BTC monetization ($' + STRC_DATA.authRemaining.btcMonetizationUsedM.toFixed(1) + 'M used)'));
    var rows = STRC_DATA.buybackLog.map(function (b) {
      return { d: b.window, t: b.shares.toLocaleString() + ' shares', v: '$' + b.usdM.toFixed(1) + 'M @ avg ' + money2(b.avg) + ' — $' + b.parRetiredM.toFixed(2) + 'M par retired, ~$' + b.annualDivSavedM.toFixed(1) + 'M/yr saved' };
    });
    setHTML('sbBidLog', logRows(rows));
  }

  function renderFuelLever() {
    setHTML('sbFuelStatus',
      statusField('Constants as of', STRC_DATA.asOf + ' <span class="sb-mini">every figure below is filing-sourced and refreshed monthly (reserve, dividend bill, claim stack, operating cash flow when shown)</span>')
      + statusField('USD reserve', fmtBillions(STRC_DATA.usdReserveB) + ' <span class="sb-mini">≈ ' + RESERVE_MONTHS.toFixed(0) + ' months of all preferred dividends and debt interest; buybacks are funded from USD Cash (' + fmtBillions(STRC_DATA.usdCashB) + '), MSTR sales or bitcoin sales</span>')
      + statusField('STRC dividend bill', fmtBillions(STRC_BILL_B) + '/yr <span class="sb-mini">= ' + STRC_NOTIONAL_B.toFixed(2) + 'B notional × ' + pct2(RATE) + ', computed float × rate</span>')
      + statusField('Total bill', '~' + fmtBillions(TOTAL_BILL_B) + '/yr <span class="sb-mini">all preferred dividends and debt interest; our estimate: the $1.49B implied by Strategy&rsquo;s Q3 results (Oct 29, 2026: $5.07B of USD Reserve and USD Cash &asymp; 3.4 years, at the October 25 floats), less 12% on the $2.31B of STRC par retired from then to December 27</span>')
      + statusField('Senior converts', fmtBillions(SENIOR) + ' <span class="sb-mini">~0.42% avg coupon, 2028–2032, no margin/coverage liquidation triggers</span>')
      + statusField('BTC breakeven ARR', '~' + STRC_DATA.btcBreakevenArrPct.toFixed(1) + '% <span class="sb-verify-badge">verify</span> <span class="sb-mini">company modeling; methodology not independently reproduced</span>'));
    setHTML('sbFuelLog', logRows(STRC_DATA.fuelLog));
  }

  function renderCoverage() {
    var spot = (btcSpot != null ? btcSpot : TODAY_PRICE);
    var c = coverage(spot);
    setText('sbCovGross', c.gross.toFixed(2) + '×');
    setText('sbCovStandalone', c.standalone.toFixed(2) + '×');
    setText('sbCovWaterfall', c.waterfall.toFixed(2) + '×');
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER — §B arithmetic (non-interactive readouts)
  // ═══════════════════════════════════════════════════════════════
  function renderArith() {
    var p = strcPrice();
    setText('sbArithYield', pct2(effYield(p)));
    setHTML('sbArithYieldSub', '<strong>' + pct2(effYield(p)) + '</strong> vs ' + pct2(RATE) + ' at par.');
    var dm = discountMonths(p);
    setText('sbArithMonths', dm > 0 ? '~' + dm.toFixed(1) + ' mo' : (dm < 0 ? '+' + Math.abs(dm).toFixed(1) + ' mo' : '0'));
    setHTML('sbArithMonthsSub', p < PAR
      ? '$' + (PAR - p).toFixed(2) + ' below par is worth about <strong>' + dm.toFixed(1) + ' months</strong> of coupon.'
      : 'At or above par there is no discount to denominate.');
    // A par buyer 12 months on: bought at par, collected a year of coupon, marks to p.
    var parHold12 = (p + COUPON - PAR) / PAR;
    setText('sbArithParHold', signPct1(parHold12));
    // Make the math visible: entry, current mark, coupon collected, total return.
    setHTML('sbArithParHoldSub', 'Bought at $' + PAR.toFixed(0) + ' a year ago, marked at $' + p.toFixed(2)
      + ' today (' + (p >= PAR ? '+' : '−') + '$' + Math.abs(p - PAR).toFixed(2) + '), with ~$' + COUPON.toFixed(0)
      + ' of coupon collected: &asymp; <strong>' + signPct1(parHold12) + '</strong> total return.');
    setHTML('sbArithProse', p < PAR
      ? 'The coupon is real; at this price the mark-to-market has all but consumed a year of it. A buyer at par a year ago who marks to today is at <strong>' + signPct1(parHold12) + '</strong> total return despite collecting the full coupon throughout &mdash; the discount reading and the warning reading, in one number. The price of that year: recovering today&rsquo;s $' + (PAR - p).toFixed(2) + ' mark through coupon alone would take roughly another <strong>' + dm.toFixed(1) + ' months</strong> &mdash; the entry yield at par looked better than it proved.'
      : 'At or above par, the reading flips: the market is accepting a yield below the stated rate &mdash; paying up for the mechanism&rsquo;s credibility &mdash; and a return toward par from here would be a capital loss, which the arithmetic below shows.');
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER — the interactive lens
  // ═══════════════════════════════════════════════════════════════
  var DIV_NOTES = {
    sustained: 'The full ' + STRC_DATA.rateAnnualPct.toFixed(2) + '% coupon holds. This is the base case, not a promise &mdash; the dividend is board discretion.',
    cut: 'Illustrative: the coupon is cut toward its 1-month term SOFR floor (shown here as ~' + SOFR_FLOOR_PCT.toFixed(1) + '%). Cuts are capped per month and barred while cumulative arrears exist.',
    suspended: 'The dividend is suspended (contractually available at any time; arrears accrue, no default). Arrears build as an unpaid claim, not cash. Modeled as price-return only &mdash; the assumption-free never-case is then 0%/yr, with the claim building unseen.'
  };

  function renderLens() {
    var p = strcPrice();
    var never = neverReturn(p, state.div);
    var isNever = state.never;
    var T = state.months / 12;
    var ret = isNever ? never : returnToPar(p, T, state.div);

    setHTML('sbLensReadout', isNever
      ? 'Assuming it <strong>never</strong> returns to par'
      : 'Returning to par over <strong>' + fmtMonths(state.months) + '</strong>');

    setText('sbLensReturn', signPct0(ret));
    setHTML('sbLensReturnSub', isNever
      ? 'per year &mdash; the effective yield under the <strong>' + state.div + '</strong> dividend, with no pull-to-par.'
      : 'per year, if price returns to par by ' + horizonLabel() + ', under the <strong>' + state.div + '</strong> dividend.');

    setText('sbLensNever', signPct0(never));
    setHTML('sbLensNeverSub', state.div === 'suspended'
      ? 'per year: with the dividend suspended and price unchanged, there is no cash return &mdash; arrears accrue as a claim.'
      : 'per year: the effective yield alone, if the multiple to par never closes.');

    setText('sbDivNote', DIV_NOTES[state.div]);
    updateChart();
    renderConverter();
    syncUrl();
  }

  function horizonLabel() {
    // A calendar-agnostic label; the page avoids a hardcoded "today" date.
    return fmtMonths(state.months) + ' from now';
  }

  // ── Chart: estimated return vs horizon, with opt-in overlays ──
  var chart = null;
  function lensCurve() {
    var p = strcPrice(), pts = [];
    for (var mo = MIN_M; mo <= MAX_M; mo++) {
      var T = mo / 12;
      pts.push({ x: T, y: returnToPar(p, T, state.div) * 100 });
    }
    return pts;
  }
  function btcCurve() {
    var pts = [];
    for (var mo = MIN_M; mo <= MAX_M; mo++) {
      var T = mo / 12;
      pts.push({ x: T, y: btcRevCAGR(T) * 100 });
    }
    return pts;
  }
  function tsyCurve() {
    return [{ x: MIN_M / 12, y: 4.3 }, { x: MAX_M / 12, y: 4.3 }];
  }
  function markerPlugin() {
    return {
      id: 'sbMarker',
      afterDatasetsDraw: function (c) {
        if (state.never) return;
        var T = state.months / 12, xS = c.scales.x, yS = c.scales.y, ctx = c.ctx;
        var px = xS.getPixelForValue(T), py = yS.getPixelForValue(returnToPar(strcPrice(), T, state.div) * 100);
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
  function datasets() {
    var ds = [{ label: 'STRC — return to par (' + state.div + ')', data: lensCurve(), borderColor: AMBER, backgroundColor: AMBER, borderWidth: 2.2, pointRadius: 0, tension: 0.2, fill: false }];
    if (state.ovBtc) ds.push({ label: 'Bitcoin reverting to trend', data: btcCurve(), borderColor: PULSE, backgroundColor: PULSE, borderWidth: 1.8, borderDash: [5, 4], pointRadius: 0, tension: 0.2, fill: false });
    if (state.ovTsy) ds.push({ label: '10-year Treasury (~4.3%)', data: tsyCurve(), borderColor: BLUE, backgroundColor: BLUE, borderWidth: 1.6, borderDash: [2, 3], pointRadius: 0, fill: false });
    return ds;
  }
  function buildChart() {
    var el = document.getElementById('sbChart');
    if (!el || typeof Chart === 'undefined') return;
    chart = new Chart(el.getContext('2d'), {
      type: 'line',
      data: { datasets: datasets() },
      options: {
        responsive: true, maintainAspectRatio: false, parsing: false, animation: { duration: 0 },
        interaction: { intersect: false, mode: 'index' },
        layout: { padding: { top: 14, right: 10 } },
        scales: {
          x: {
            type: 'linear', min: MIN_M / 12, max: MAX_M / 12,
            title: { display: true, text: 'Years to return to par', color: MUTED, font: { family: 'Inter, sans-serif', size: 11 } },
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
              title: function (it) { return it.length ? 'Return to par over ' + it[0].parsed.x.toFixed(1) + ' years' : ''; },
              label: function (it) { return 'Estimated: ' + it.dataset.label + ': ' + Math.round(it.parsed.y) + '%/yr'; }
            }
          }
        }
      },
      plugins: [markerPlugin()]
    });
  }
  function updateChart() {
    if (!chart) { buildChart(); return; }
    chart.data.datasets = datasets();
    chart.update('none');
  }

  // ── Demanded-yield ⇄ price converter ──
  var convGuard = false;
  function renderConverter() {
    if (convGuard) return;
    var p = strcPrice();
    var yEl = document.getElementById('sbDemandYield'), pEl = document.getElementById('sbDemandPrice');
    if (yEl && document.activeElement !== yEl) yEl.value = (yieldFromPrice(p) * 100).toFixed(2);
    if (pEl && document.activeElement !== pEl) pEl.value = p.toFixed(2);
    setHTML('sbConvNote', 'At ' + money2(p) + ', the market is demanding <strong>' + pct2(yieldFromPrice(p)) + '</strong>. For reference: 12% demanded &rarr; par; a distressed 35% &rarr; ' + money2(priceFromYield(0.35)) + '. No scenario endorsed.');
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER — §C the sharp-question table (live cells)
  // ═══════════════════════════════════════════════════════════════
  function renderSharp() {
    var p = strcPrice();
    var m = btcMultiple();
    var upToPar = (PAR / p - 1);
    var btc2y = btcRevCAGR(2);
    var tsyPct = (TSY_YIELD * 100).toFixed(1) + '%';
    // Peak-to-trough of the one completed episode, from the record anchors.
    var ath = 0, atl = Infinity;
    RECORD_ANCHORS.forEach(function (a) { if (a.price > ath) ath = a.price; if (a.price < atl) atl = a.price; });
    var ddPct = (atl - ath) / ath;
    var spot = (btcSpot != null ? btcSpot : TODAY_PRICE);
    var cov = coverage(spot);
    document.getElementById('sbColStrc').innerHTML = 'STRC at ' + (p / PAR).toFixed(2) + '× par';
    document.getElementById('sbColBtc').innerHTML = 'Bitcoin at ' + m.toFixed(2) + '× trend';
    document.getElementById('sbColTsy').innerHTML = '10-year Treasury (~' + tsyPct + ')';
    // Column order: Bitcoin | STRC | Treasury — STRC is the subject, in the middle.
    // Each row is [label, bitcoin, strc, treasury].
    var rows = [
      ['&ldquo;Wait for recovery&rdquo; upside',
        'uncapped; ~<a href="/discount-or-premium">' + signPct0(btc2y) + '/yr at a 2-year reversion</a>',
        'capped at par (' + signPct0(upToPar) + ') + coupon',
        'none beyond its ~' + tsyPct + ' yield to maturity'],
      ['Cash flow while waiting',
        'none',
        '~' + pct1(effYield(p)) + ' effective yield <strong>if sustained</strong>',
        '~' + tsyPct + ', contractual'],
      ['After inflation',
        'the appreciation asset itself — the rest of this site&rsquo;s subject',
        '<strong>' + pct1(effYield(p)) + '</strong> nominal — well above official inflation, if sustained',
        '~' + tsyPct + ' nominal, near or below many real-world inflation measures — the <a href="/the-half-life">melting ice cube</a>'],
      ['What recovery requires',
        'bitcoin recovering',
        'the same thing: bitcoin recovering',
        'nothing — independent of bitcoin'],
      ['If bitcoin doesn’t recover',
        'the ' + PL_FLOOR.toFixed(2) + '× floor, which price went beneath only briefly through October 2026 — bitcoin&rsquo;s growth continuing while price sits at the lower bound of the trend',
        'dividend at risk (see the cost accounting); no floor demonstrated ($71.25 low)',
        'unaffected — par at maturity, rate risk only'],
      ['Mark-to-market in a bitcoin drawdown',
        'the drawdown itself',
        'the discount opened as bitcoin fell — <strong>' + signPct0(ddPct) + '</strong> peak-to-trough ($' + ath.toFixed(2) + ' → $' + atl.toFixed(2) + ') in the one completed episode',
        'broadly stable — rate risk only, independent of bitcoin'],
      ['Claim seniority',
        'the asset itself',
        'a preferred claim on a bitcoin treasury — over-collateralized (~' + cov.waterfall.toFixed(1) + '× across all senior claims), with modest, covenant-free debt ahead of it',
        'full faith and credit of the U.S. government']
    ];
    document.getElementById('sbSharpBody').innerHTML = rows.map(function (r) {
      return '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td><td class="sb-col-mid">' + r[2] + '</td><td>' + r[3] + '</td></tr>';
    }).join('');
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER — §D cost accounting
  // ═══════════════════════════════════════════════════════════════
  function renderCost() {
    // Rate lever: each 0.5pp across the float.
    var per50 = STRC_NOTIONAL_B * 0.005 * 1000; // $M/yr
    setHTML('sbRateCost',
      'Each <strong>0.5pp</strong> of rate is about <strong>$' + per50.toFixed(0) + 'M/yr</strong> of additional perpetual obligation across the outstanding float ('
      + STRC_NOTIONAL_B.toFixed(2) + 'B notional) &mdash; the spiral risk from the parent&rsquo;s Risks tab, quantified. '
      + 'And the asymmetry, both ways: rate rises are unlimited and discretionary; rate cuts are capped (~25bps + any SOFR decline per month), floored at term SOFR, and barred while cumulative arrears exist &mdash; holder-friendly stickiness <em>and</em> an issuer-side ratchet, the same fact read twice.');

    // The log's share-weighted average price (one row until 2026-09-30, when
    // this read the last row).
    var logShares = 0, logNum = 0;
    STRC_DATA.buybackLog.forEach(function (r) { logShares += r.shares; logNum += r.avg * r.shares; });
    var b = { avg: logNum / logShares };
    var accretion = COUPON / b.avg;
    setHTML('sbBidCost',
      'Retiring a $100-par share at the log’s average of ' + money2(b.avg) + ' extinguishes a $' + COUPON.toFixed(0) + '/yr perpetual obligation &mdash; about a <strong>' + pct1(accretion) + ' return on the buyback dollar</strong> at that price (the accretion case, the issuer’s framing, credited). '
      + 'And the funding is disclosed to come from outside the preferred &mdash; common-equity issuance, and conditionally bitcoin sales &mdash; so the par defense is paid for elsewhere on the balance sheet. Both are true at once.');

    var be = breakevens();
    document.getElementById('sbBreakevens').innerHTML =
      '<li><strong>Gross BTC &divide; STRC notional</strong> falls to 1.0× at bitcoin &asymp; <strong>' + moneyK(be.gross) + '</strong> &mdash; below this, the treasury doesn’t cover STRC’s own notional even before the senior claims.</li>'
      + '<li><strong>Standalone cushion</strong> and <strong>all-claims coverage</strong> both reach 1.0× at bitcoin &asymp; <strong>' + moneyK(be.senior) + '</strong> &mdash; they cross together by construction (each means the pool equals the senior-and-STRC claims). Below this, the treasury no longer covers all claims senior-and-including STRC at once.</li>';
  }

  // ═══════════════════════════════════════════════════════════════
  // RENDER — §E the record strip (schematic SVG, anchors only)
  // ═══════════════════════════════════════════════════════════════
  function renderRecord() {
    var host = document.getElementById('sbRecordStrip');
    if (!host) return;
    var W = 820, H = 260, padL = 46, padR = 44, padT = 24, padB = 44;
    var lo = 65, hi = 105; // dollar band
    function y(v) { return padT + (hi - v) / (hi - lo) * (H - padT - padB); }
    function x(i) { return padL + i / (RECORD_ANCHORS.length - 1) * (W - padL - padR); }

    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="STRC price against $100 par since issuance — a schematic through issuance, all-time high, all-time low, October 2026 average, and today.">';
    // Par reference line at 100
    svg += '<line x1="' + padL + '" y1="' + y(100) + '" x2="' + (W - padR) + '" y2="' + y(100) + '" stroke="' + AMBER + '" stroke-width="1.2" stroke-dasharray="5 4" opacity="0.6"/>';
    // Label sits between the 2nd and 3rd anchors, where the path is well below par,
    // so it never collides with an anchor's price label (the last one sits near par).
    svg += '<text x="' + ((x(1) + x(2)) / 2).toFixed(1) + '" y="' + (y(100) - 6) + '" fill="' + AMBER + '" font-family="Inter, sans-serif" font-size="11" text-anchor="middle">$100 par</text>';
    // Y gridlines
    [70, 80, 90, 100].forEach(function (g) {
      svg += '<text x="' + (padL - 8) + '" y="' + (y(g) + 4) + '" fill="' + MUTED + '" font-family="Inter, sans-serif" font-size="10" text-anchor="end">$' + g + '</text>';
    });
    // Schematic path through the anchors
    var d = '';
    RECORD_ANCHORS.forEach(function (a, i) { d += (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(a.price).toFixed(1) + ' '; });
    svg += '<path d="' + d + '" fill="none" stroke="' + DIM + '" stroke-width="2"/>';
    // Anchor dots + labels
    RECORD_ANCHORS.forEach(function (a, i) {
      var isToday = (a.label === 'Today');
      svg += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(a.price).toFixed(1) + '" r="4.5" fill="' + (isToday ? PULSE : AMBER) + '" stroke="#0a0908" stroke-width="1.5"/>';
      svg += '<text x="' + x(i).toFixed(1) + '" y="' + (y(a.price) - 12).toFixed(1) + '" fill="#f2eee8" font-family="Inter, sans-serif" font-size="11" font-weight="600" text-anchor="middle">$' + a.price.toFixed(2) + '</text>';
      var ly = H - padB + 16;
      svg += '<text x="' + x(i).toFixed(1) + '" y="' + ly + '" fill="' + DIM + '" font-family="Inter, sans-serif" font-size="10" text-anchor="middle">' + a.label + '</text>';
      svg += '<text x="' + x(i).toFixed(1) + '" y="' + (ly + 13) + '" fill="' + MUTED + '" font-family="Inter, sans-serif" font-size="9" text-anchor="middle">' + a.date + '</text>';
    });
    svg += '</svg>';
    host.innerHTML = svg;
  }

  // ═══════════════════════════════════════════════════════════════
  // URL STATE  (?h=&dv=&ov=&p=)
  // ═══════════════════════════════════════════════════════════════
  // Shipped defaults, snapshotted at init before readUrl() mutates `state`.
  var URL_DEFAULTS = null;
  // No URL write during the initial render (renderLens → syncUrl, and
  // renderPriceDependent → renderLens on init).
  var _suppressUrlWrite = true;
  function syncUrl() {
    if (_suppressUrlWrite) return;
    if (!window.history || !window.history.replaceState) return;
    if (!URL_DEFAULTS) return;
    var D = URL_DEFAULTS;
    // Read the live query string rather than rebuilding from scratch, and carry
    // location.hash through. The old form ('?' + params) dropped BOTH any foreign
    // param and the fragment — so landing on /the-strc-mechanism#sharp, a URL this
    // site publishes in sitemap.xml, silently lost the anchor before the browser
    // could scroll to it.
    var p = new URLSearchParams(window.location.search);
    var h = state.never ? 'never' : (state.months / 12).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    var hDef = D.never ? 'never' : (D.months / 12).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    if (h === hDef) p.delete('h'); else p.set('h', h);
    if (state.div === D.div) p.delete('dv'); else p.set('dv', state.div);
    var ov = [];
    if (state.ovBtc) ov.push('btc');
    if (state.ovTsy) ov.push('tsy');
    if (ov.length) p.set('ov', ov.join(',')); else p.delete('ov');
    if (state.priceOverride != null) p.set('p', state.priceOverride.toFixed(2)); else p.delete('p');
    var qs = p.toString();
    try { window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash); } catch (e) { /* file:// */ }
  }
  function readUrl() {
    var q = window.location.search;
    var mh = /[?&]h=([^&]+)/.exec(q);
    if (mh) {
      if (mh[1] === 'never') state.never = true;
      else { var y = parseFloat(mh[1]); if (isFinite(y)) { var mo = Math.round(y * 12); if (mo >= MIN_M && mo <= MAX_M) state.months = mo; } }
    }
    var md = /[?&]dv=(sustained|cut|suspended)/.exec(q);
    if (md) state.div = md[1];
    var mo2 = /[?&]ov=([^&]+)/.exec(q);
    if (mo2) { state.ovBtc = /btc/.test(mo2[1]); state.ovTsy = /tsy/.test(mo2[1]); }
    var mp = /[?&]p=([0-9.]+)/.exec(q);
    if (mp) { var pv = parseFloat(mp[1]); if (isFinite(pv) && pv > 0 && pv <= 1000) state.priceOverride = pv; }
  }

  // ═══════════════════════════════════════════════════════════════
  // WIRING
  // ═══════════════════════════════════════════════════════════════
  function renderPriceDependent() {
    renderStatus(); renderKeyInsights(); renderArith(); renderLens(); renderSharp(); renderCost();
  }
  function renderCoverageDependent() {
    renderStatus(); renderKeyInsights(); renderCoverage(); renderSharp(); renderCost();
  }
  function renderAllStatic() {
    renderRateLever(); renderSupplyLever(); renderBidLever(); renderFuelLever(); renderRecord();
  }

  function wire() {
    var slider = document.getElementById('sbSlider');
    if (slider) {
      slider.value = state.months;
      slider.addEventListener('input', function () { state.months = parseInt(this.value, 10); if (state.never) { state.never = false; syncNeverBox(); } renderLens(); });
    }
    var neverBox = document.getElementById('sbNever');
    if (neverBox) {
      neverBox.checked = state.never;
      neverBox.addEventListener('change', function () { state.never = this.checked; renderLens(); });
    }
    var priceIn = document.getElementById('sbPriceInput');
    if (priceIn) {
      priceIn.value = strcPrice().toFixed(2);
      priceIn.addEventListener('input', function () {
        var v = parseFloat(this.value);
        state.priceOverride = (isFinite(v) && v > 0) ? v : null;
        renderPriceDependent();
      });
    }
    var divBtns = document.querySelectorAll('.sb-div-btn');
    for (var i = 0; i < divBtns.length; i++) {
      divBtns[i].addEventListener('click', function () {
        state.div = this.getAttribute('data-div');
        for (var j = 0; j < divBtns.length; j++) {
          var on = divBtns[j] === this;
          divBtns[j].classList.toggle('is-active', on);
          divBtns[j].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        renderLens();
      }.bind(divBtns[i]));
    }
    var ovBtc = document.getElementById('sbOvBtc');
    if (ovBtc) { ovBtc.checked = state.ovBtc; ovBtc.addEventListener('change', function () { state.ovBtc = this.checked; updateChart(); syncUrl(); }); }
    var ovTsy = document.getElementById('sbOvTsy');
    if (ovTsy) { ovTsy.checked = state.ovTsy; ovTsy.addEventListener('change', function () { state.ovTsy = this.checked; updateChart(); syncUrl(); }); }

    // Converter — two-way, guarded so setting one doesn't fight the other.
    var yEl = document.getElementById('sbDemandYield'), pEl = document.getElementById('sbDemandPrice');
    if (yEl) yEl.addEventListener('input', function () {
      var y = parseFloat(this.value);
      if (isFinite(y) && y > 0) { convGuard = true; state.priceOverride = priceFromYield(y / 100); renderPriceDependent(); convGuard = false; var pin = document.getElementById('sbPriceInput'); if (pin) pin.value = strcPrice().toFixed(2); var pbox = document.getElementById('sbDemandPrice'); if (pbox && document.activeElement !== pbox) pbox.value = strcPrice().toFixed(2); }
    });
    if (pEl) pEl.addEventListener('input', function () {
      var v = parseFloat(this.value);
      if (isFinite(v) && v > 0) { convGuard = true; state.priceOverride = v; renderPriceDependent(); convGuard = false; var pin = document.getElementById('sbPriceInput'); if (pin) pin.value = strcPrice().toFixed(2); var yin = document.getElementById('sbDemandYield'); if (yin) yin.value = (yieldFromPrice(v) * 100).toFixed(2); }
    });
  }
  function syncNeverBox() { var b = document.getElementById('sbNever'); if (b) b.checked = state.never; }
  function syncDivBtns() {
    var divBtns = document.querySelectorAll('.sb-div-btn');
    for (var j = 0; j < divBtns.length; j++) {
      var on = divBtns[j].getAttribute('data-div') === state.div;
      divBtns[j].classList.toggle('is-active', on);
      divBtns[j].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function init() {
    if (typeof plPrice !== 'function' || typeof PL_DATA === 'undefined') { /* shared module missing */ }
    // Build-time reconciliation notes to the console (honesty, not UI noise).
    if (window.console && console.log) {
      console.log('[strc] notional shares×par=' + STRC_NOTIONAL_B.toFixed(4) + 'B filed=' + STRC_DATA.claimStack.strcNotionalB + 'B gap=$' + (NOTIONAL_GAP_B * 1000).toFixed(1) + 'M');
      console.log('[strc] STRC bill=' + STRC_BILL_B.toFixed(4) + 'B/yr; total (derived)=' + TOTAL_BILL_B.toFixed(3) + 'B/yr; reserve months=' + RESERVE_MONTHS.toFixed(1));
      var be = breakevens();
      console.log('[strc] breakevens: gross=1x@$' + Math.round(be.gross) + '  standalone/waterfall=1x@$' + Math.round(be.senior));
    }
    URL_DEFAULTS = JSON.parse(JSON.stringify(state));
    readUrl();
    wire();
    syncNeverBox();
    syncDivBtns();
    buildChart();
    renderAllStatic();
    renderCoverage();
    renderPriceDependent();
    // Initial render is done; from here a user change may write the URL.
    _suppressUrlWrite = false;
    if (typeof fetchTodayPrice === 'function') {
      fetchTodayPrice(function (p, source) {
        btcSpot = p; btcSource = source;
        renderCoverageDependent();
        updateChart(); // refresh the bitcoin overlay against live spot
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
