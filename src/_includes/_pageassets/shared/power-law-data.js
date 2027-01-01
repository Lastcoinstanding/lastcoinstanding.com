/* ============================================================
   Power Law data — canonical PL_DATA + constants + plPrice helper
   ============================================================
   Single source of truth for the historical price series and
   Power Law channel coefficients used across the site.

   Coefficients are Mežinskis / Porkopolis Economics canonical
   values (a = 1.6e-17, b = 5.77). Floor at 0.42× trend, upper
   band at 3× trend.

   CADENCE — PL_DATA is NOT a monthly series (corrected 2026-08-10;
   the long-standing "monthly samples" note was wrong — see DATA_AUDIT
   "PL_DATA sample cadence"). It is 492 samples on a fixed ~12-day
   grid: 480 of the 491 intervals are exactly 12 days, from day 592
   (2010-08-18) to the present. Only the trailing handful of points
   are appended one-per-month by the refresh (MONTHLY_REFRESH_CHECKLIST
   §1), so the last few gaps are ~18–36 days. Consequence for
   consumers: measure durations/streaks in ELAPSED TIME (day-spans →
   months), never by counting samples — a 72-sample below-trend run is
   ~28 months, not 72. (/what-daily-conviction-bought and
   /discount-or-premium already do this; the dashboard's streak tile
   does too.)

   Consumed by: /the-power-law (Channel + log-log charts),
   /bitcoin-vs-real-estate (BvRE projection mode),
   /the-bitcoin-retirement (forward projection),
   /disciplined-rebalancing (channel viz + Math chart).

   Promoted to /shared/ on 2026-05-08 — the 4th-page trigger
   documented in DATA_AUDIT_addendum_phase4.md (rec #1) was met
   when /disciplined-rebalancing landed.

   These declarations are at file scope; concatenated into the
   page's single <script> tag, they become script-level globals
   that consumer IIFEs read via closure. Strict mode is NOT used
   so consumer files that previously redeclared (since removed)
   would have been compatible during the migration.
============================================================ */

// ═══════ POWER LAW CONSTANTS ═══════
var PL_A = 1.6e-17, PL_B = 5.77, PL_FLOOR = 0.42, PL_CEIL = 3.0;
var GENESIS_TS = 1230940800; // Jan 3, 2009 UTC in seconds

function plPrice(days){ return PL_A * Math.pow(days, PL_B); }

// ═══════ SHARED CHANNEL-POSITION VOCABULARY (Stage 2H) ═══════
// One graduated label for "where in the channel", consumed everywhere a position is
// described so the slider readout and the prose can never disagree. `pos` is the
// log-space channel position (0 = floor at 0.42×trend, 1 = upper band at 3×trend).
// Boundaries verified against the ×-trend ranges: ≤0.60× near floor, 0.60–0.85× below
// trend, 0.85–1.20× at trend, 1.20–2.00× above trend, 2.00–2.70× high, ≥2.70× upper band.
// Sub-floor positions (pos < 0) are graded honestly by ×-trend rather than clamped to
// "near the floor": price has historically sat below the 0.42× floor (low ~0.196× in 2010),
// and today's ~0.40× is "just below the floor". The at/above-floor bands are unchanged, so
// the other trilogy pages inherit only the additive sub-floor grading.
function positionLabel(pos){
  if (pos < 0) {
    var r = PL_FLOOR * Math.exp(pos * (Math.log(PL_CEIL) - Math.log(PL_FLOOR)));
    if (r < 0.30) return 'far below the floor';
    if (r < 0.40) return 'below the floor';
    return 'just below the floor';
  }
  if (pos < 0.18) return 'near the floor';
  if (pos < 0.36) return 'below trend';
  if (pos < 0.53) return 'at trend';
  if (pos < 0.79) return 'above trend';
  if (pos < 0.95) return 'high in the channel';
  return 'near or above the upper band';
}

// The same label, from a ×-trend multiple rather than a channel position. The
// ribbon and the "Today's bitcoin price" readouts all hold a multiple, so this
// is the one transform they share (2026-09-23: retired the older "Floor → Trend
// zone" wording on the Power Law, BvSM and Retirement readouts, which sat beside
// the ribbon's word for the same price and disagreed with it).
function positionLabelForMultiple(mult){
  if (!(mult > 0)) return '\u2014';
  var lo = Math.log(PL_FLOOR), hi = Math.log(PL_CEIL);
  return positionLabel((Math.log(mult) - lo) / (hi - lo));
}

// \u2550\u2550\u2550\u2550\u2550\u2550\u2550 CHANNEL BAR RANGE (2026-11-21) \u2550\u2550\u2550\u2550\u2550\u2550\u2550
// The Dashboard's hero bar and the Rundown's mini-bar draw the same thing: a
// channel position on a track, in the log-space units above (0 = floor, 1 =
// upper band). Each page fixed its own drawn range, so a position outside it
// was pinned to the end of the track while the multiple printed beside it was
// exact. On 2026-11-21 the Dashboard (range floor \u2192 upper band) drew 0.37\u00d7 on
// top of the 0.42\u00d7 floor, and the Rundown (from just below the floor) would
// have done the same under ~0.36\u00d7.
// The DECISION is shared here so the two cannot draw one price in two places;
// the drawing stays on each page (SITE_GUIDE \u00a755). The default range is the
// Rundown's, a little below the floor (-0.08, about 0.36\u00d7) to the upper band,
// and it widens so the position always sits at least CHANNEL_BAR_PAD inside
// either end. Nothing is clamped while the multiple is shown exactly.
var CHANNEL_BAR_LO = -0.08, CHANNEL_BAR_HI = 1.0, CHANNEL_BAR_PAD = 0.045;
function channelBarRange(pos){
  var lo = CHANNEL_BAR_LO, hi = CHANNEL_BAR_HI;
  if (typeof pos === 'number' && isFinite(pos)) {
    lo = Math.min(lo, pos - CHANNEL_BAR_PAD);
    hi = Math.max(hi, pos + CHANNEL_BAR_PAD);
  }
  return { lo: lo, hi: hi };
}
// Where on the track (0 = left end, 1 = right end) a channel position falls.
function channelBarFrac(pos, range){
  var f = (pos - range.lo) / (range.hi - range.lo);
  return Math.max(0, Math.min(1, f));
}

// ═══════ PRICE DATA ═══════
// [days_since_genesis, price_usd] pairs on the ~12-day grid described in the
// header (trailing points are monthly appends). The last pair is the freshest.
var PL_DATA = [[592.0,0.07],[604.0,0.07],[616.0,0.06],[628.0,0.06],[640.0,0.06],[652.0,0.11],[664.0,0.19],[676.0,0.32],[688.0,0.29],[700.0,0.26],[712.0,0.25],[724.0,0.27],[736.0,0.32],[748.0,0.38],[760.0,0.92],[772.0,1.08],[784.0,1.0],[796.0,0.88],[808.0,0.79],[820.0,0.8],[832.0,0.98],[844.0,1.78],[856.0,3.91],[868.0,6.98],[880.0,9.67],[892.0,23.66],[904.0,17.58],[916.0,16.1],[928.0,14.54],[940.0,14.58],[952.0,9.93],[964.0,11.3],[976.0,8.27],[988.0,5.02],[1000.0,4.94],[1012.0,4.16],[1024.0,3.32],[1036.0,3.22],[1048.0,2.6],[1060.0,2.64],[1072.0,3.12],[1084.0,3.98],[1096.0,5.37],[1108.0,7.04],[1120.0,5.7],[1132.0,5.84],[1144.0,4.5],[1156.0,4.81],[1168.0,5.44],[1180.0,4.77],[1192.0,4.8],[1204.0,5.24],[1216.0,5.18],[1228.0,5.05],[1240.0,5.15],[1252.0,5.56],[1264.0,6.56],[1276.0,6.71],[1288.0,7.85],[1300.0,8.8],[1312.0,11.23],[1324.0,14.48],[1336.0,10.91],[1348.0,11.24],[1360.0,12.28],[1372.0,12.97],[1384.0,11.98],[1396.0,10.93],[1408.0,10.95],[1420.0,12.32],[1432.0,13.09],[1444.0,13.63],[1456.0,13.65],[1468.0,13.99],[1480.0,17.13],[1492.0,21.0],[1504.0,27.2],[1516.0,31.2],[1528.0,45.6],[1540.0,70.25],[1552.0,131.0],[1564.0,68.1],[1576.0,128.5],[1588.0,112.69],[1600.0,122.7],[1612.0,122.42],[1624.0,99.98],[1636.0,104.0],[1648.0,76.49],[1660.0,89.39],[1672.0,104.62],[1684.0,109.35],[1696.0,113.28],[1708.0,117.61],[1720.0,127.12],[1732.0,126.25],[1744.0,127.59],[1756.0,195.33],[1768.0,252.59],[1780.0,475.0],[1792.0,1133.95],[1804.0,876.88],[1816.0,659.99],[1828.0,828.74],[1840.0,817.15],[1852.0,785.6],[1864.0,687.37],[1876.0,579.5],[1888.0,670.7],[1900.0,624.71],[1912.0,490.0],[1924.0,369.0],[1936.0,488.52],[1948.0,436.75],[1960.0,449.12],[1972.0,581.0],[1984.0,648.81],[1996.0,590.96],[2008.0,645.35],[2020.0,624.07],[2032.0,593.68],[2044.0,588.98],[2056.0,518.82],[2068.0,476.36],[2080.0,476.92],[2092.0,410.19],[2104.0,334.06],[2116.0,389.44],[2128.0,337.79],[2140.0,420.19],[2152.0,374.58],[2164.0,375.05],[2176.0,312.26],[2188.0,311.0],[2200.0,269.68],[2212.0,233.71],[2224.0,226.71],[2236.0,234.5],[2248.0,253.5],[2260.0,294.9],[2272.0,245.0],[2284.0,260.52],[2296.0,222.64],[2308.0,225.62],[2320.0,240.95],[2332.0,237.76],[2344.0,222.88],[2356.0,249.98],[2368.0,248.57],[2380.0,284.92],[2392.0,277.97],[2404.0,281.12],[2416.0,261.43],[2428.0,225.11],[2440.0,244.21],[2452.0,230.16],[2464.0,237.77],[2476.0,252.47],[2488.0,286.69],[2500.0,387.02],[2512.0,325.9],[2524.0,362.58],[2536.0,433.39],[2548.0,455.5],[2560.0,429.26],[2572.0,385.49],[2584.0,376.6],[2596.0,378.02],[2608.0,419.25],[2620.0,405.69],[2632.0,407.96],[2644.0,413.74],[2656.0,422.63],[2668.0,451.92],[2680.0,449.37],[2692.0,453.08],[2704.0,511.3],[2716.0,577.95],[2728.0,592.81],[2740.0,681.98],[2752.0,661.32],[2764.0,655.54],[2776.0,584.98],[2788.0,577.24],[2800.0,572.0],[2812.0,608.99],[2824.0,606.79],[2836.0,614.46],[2848.0,628.89],[2860.0,726.6],[2872.0,700.38],[2884.0,737.07],[2896.0,766.48],[2908.0,791.03],[2920.0,964.84],[2932.0,805.52],[2944.0,883.59],[2956.0,1011.08],[2968.0,1054.55],[2980.0,1224.98],[2992.0,1240.72],[3004.0,961.81],[3016.0,1193.73],[3028.0,1201.2],[3040.0,1354.8],[3052.0,1692.88],[3064.0,2421.49],[3076.0,2699.12],[3088.0,2629.76],[3100.0,2541.69],[3112.0,2310.93],[3124.0,2748.36],[3136.0,2856.52],[3148.0,4375.8],[3160.0,4376.66],[3172.0,4330.87],[3184.0,3600.92],[3196.0,4308.33],[3208.0,5691.69],[3220.0,5769.89],[3232.0,7468.44],[3244.0,8242.81],[3256.0,10912.87],[3268.0,16408.15],[3280.0,15677.99],[3292.0,16192.91],[3304.0,11506.51],[3316.0,10204.0],[3328.0,8895.72],[3340.0,9699.76],[3352.0,9324.5],[3364.0,8909.95],[3376.0,6827.54],[3388.0,7895.25],[3400.0,8870.14],[3412.0,9369.16],[3424.0,8242.07],[3436.0,7489.66],[3448.0,6553.0],[3460.0,6157.04],[3472.0,6628.59],[3484.0,7371.11],[3496.0,8171.49],[3508.0,6227.85],[3520.0,6525.96],[3532.0,7359.19],[3544.0,6497.37],[3556.0,6628.66],[3568.0,6581.07],[3580.0,6493.89],[3592.0,6361.3],[3604.0,5658.73],[3616.0,3828.45],[3628.0,3588.44],[3640.0,3899.83],[3652.0,3931.31],[3664.0,3682.48],[3676.0,3576.3],[3688.0,3394.76],[3700.0,3926.53],[3712.0,3814.58],[3724.0,3936.5],[3736.0,4048.51],[3748.0,5268.71],[3760.0,5309.28],[3772.0,5390.16],[3784.0,7992.69],[3796.0,8744.42],[3808.0,7998.29],[3820.0,9281.7],[3832.0,10578.72],[3844.0,11389.1],[3856.0,9875.17],[3868.0,11465.67],[3880.0,10317.6],[3892.0,9577.99],[3904.0,10159.32],[3916.0,9683.38],[3928.0,8147.69],[3940.0,8076.78],[3952.0,9433.35],[3964.0,9037.12],[3976.0,7286.35],[3988.0,7192.85],[4000.0,6879.54],[4012.0,7301.07],[4024.0,7817.92],[4036.0,8722.26],[4048.0,9314.56],[4060.0,10368.53],[4072.0,8785.52],[4084.0,7931.94],[4096.0,6189.85],[4108.0,6809.11],[4120.0,6871.95],[4132.0,7699.27],[4144.0,9821.8],[4156.0,9510.67],[4168.0,10204.23],[4180.0,9473.5],[4192.0,9240.85],[4204.0,9256.23],[4216.0,9214.66],[4228.0,11343.88],[4240.0,11573.11],[4252.0,11763.93],[4264.0,10159.62],[4276.0,10943.89],[4288.0,10840.8],[4300.0,11376.61],[4312.0,12944.52],[4324.0,14155.59],[4336.0,16725.15],[4348.0,17732.42],[4360.0,18247.76],[4372.0,23824.99],[4384.0,33000.78],[4396.0,36828.52],[4408.0,30419.17],[4420.0,46364.3],[4432.0,56001.2],[4444.0,48448.91],[4456.0,56872.38],[4468.0,55783.71],[4480.0,58102.58],[4492.0,53808.8],[4504.0,57213.33],[4516.0,46736.58],[4528.0,38445.29],[4540.0,33450.19],[4552.0,35592.35],[4564.0,33856.86],[4576.0,32814.61],[4588.0,37318.14],[4600.0,44634.13],[4612.0,46734.65],[4624.0,47155.87],[4636.0,46059.12],[4648.0,42815.56],[4660.0,55343.76],[4672.0,61971.59],[4684.0,61731.29],[4696.0,64838.81],[4708.0,57578.22],[4720.0,49380.43],[4732.0,46173.51],[4744.0,46408.87],[4756.0,41849.0],[4768.0,35071.43],[4780.0,37092.4],[4792.0,44536.2],[4804.0,37704.56],[4816.0,38741.04],[4828.0,42905.06],[4840.0,46611.26],[4852.0,40388.78],[4864.0,39770.04],[4876.0,31003.93],[4888.0,30278.94],[4900.0,29681.76],[4912.0,22550.79],[4924.0,20702.23],[4936.0,21582.6],[4948.0,23154.09],[4960.0,22981.77],[4972.0,24314.89],[4984.0,20233.32],[4996.0,19280.08],[5008.0,19542.2],[5020.0,19314.69],[5032.0,19383.33],[5044.0,20101.27],[5056.0,20920.33],[5068.0,16683.22],[5080.0,17170.62],[5092.0,17206.87],[5104.0,16838.1],[5116.0,16826.41],[5128.0,21145.18],[5140.0,23755.85],[5152.0,21638.55],[5164.0,24185.67],[5176.0,22410.62],[5188.0,26975.39],[5200.0,28033.06],[5212.0,30234.98],[5224.0,27590.55],[5236.0,29535.38],[5248.0,27398.27],[5260.0,27744.66],[5272.0,25852.82],[5284.0,29903.73],[5296.0,30774.87],[5308.0,30240.28],[5320.0,29316.12],[5332.0,29565.82],[5344.0,26123.41],[5356.0,25869.09],[5368.0,26536.02],[5380.0,26212.82],[5392.0,27937.18],[5404.0,29682.6],[5416.0,35440.51],[5428.0,36497.35],[5440.0,37800.94],[5452.0,43298.7],[5464.0,42262.62],[5476.0,42249.69],[5488.0,42843.98],[5500.0,40068.49],[5512.0,42653.29],[5524.0,51685.35],[5536.0,61172.49],[5548.0,71489.22],[5560.0,67226.33],[5572.0,67857.42],[5584.0,61280.51],[5596.0,63832.72],[5608.0,60805.78],[5620.0,67942.23],[5632.0,70553.24],[5644.0,66636.85],[5656.0,60315.67],[5668.0,57743.11],[5680.0,67597.26],[5692.0,60676.68],[5704.0,57523.47],[5716.0,59466.82],[5728.0,54857.17],[5740.0,63213.19],[5752.0,60639.47],[5764.0,66048.56],[5776.0,67018.78],[5788.0,75926.31],[5800.0,92369.46],[5812.0,97273.62],[5824.0,101467.53],[5836.0,99300.12],[5848.0,102253.31],[5860.0,104408.89],[5872.0,104743.97],[5884.0,95752.0],[5896.0,96274.79],[5908.0,86745.52],[5920.0,86867.58],[5932.0,82531.15],[5944.0,85283.27],[5956.0,93970.77],[5968.0,96818.39],[5980.0,106424.76],[5992.0,104027.67],[6004.0,108688.52],[6016.0,105380.3],[6028.0,108243.13],[6040.0,119276.85],[6052.0,117925.55],[6064.0,119295.42],[6076.0,116866.95],[6088.0,111737.55],[6100.0,115402.4],[6112.0,109688.85],[6124.0,121684.39],[6136.0,108448.06],[6148.0,110601.99],[6160.0,94399.23],[6172.0,90517.55],[6184.0,90643.57],[6196.0,88337.41],[6208.0,88735.0],[6220.0,95333.81],[6232.0,86570.94],[6244.0,70520.32],[6256.0,66427.8],[6268.0,68775.78],[6280.0,71218.64],[6292.0,68779.41],[6304.0,71949.58],[6340.0,79277.8],[6371.0,64377.58],[6400.0,61928.0],[6418.0,62997.0],[6449.0,78557.8],[6461.0,77218.58],[6479.0,83553.85],[6510.0,77434.75],[6514.0,80405.29],[6526.0,64816.79],[6538.0,59315.85],[6550.0,46884.03],[6556.0,43982.33],[6562.0,47976.41],[6571.0,49315.76]];

// ═══════ TODAY ANCHOR + LIVE PRICE (added: live-fetch consolidation) ═══════
// Single source of truth for "today" across every Power Law chart page so
// they can never disagree on screen. TODAY_DAYS is computed at load so the
// trend anchor stays current without a monthly edit. TODAY_PRICE seeds to the
// most recent monthly sample (used for first paint and as the live-fetch
// fallback) and is replaced by the live spot once fetchTodayPrice resolves.
var TODAY_DAYS  = Math.floor((Date.now() / 1000 - GENESIS_TS) / 86400);
var TODAY_PRICE = PL_DATA[PL_DATA.length - 1][1];

// ── Staleness guard (added 2026-07 after a ~3-month PL_DATA gap went unnoticed —
// a user cross-checking the chart caught it, not the system). Console only, never
// user-visible; warns ONCE per load when the latest sample is more than one missed
// monthly refresh + slack (45 days) behind today. The fallback price is only as
// honest as this sample (see the label helpers below and MONTHLY_REFRESH_CHECKLIST §1).
(function(){
  var lastDay = PL_DATA[PL_DATA.length - 1][0];
  var staleDays = TODAY_DAYS - lastDay;
  if (staleDays > 45) {
    var iso = new Date((GENESIS_TS + lastDay * 86400) * 1000).toISOString().slice(0, 10);
    console.warn('[power-law-data] PL_DATA is ' + staleDays + ' days stale (last sample ' + iso + '). Run MONTHLY_REFRESH_CHECKLIST §1.');
  }
})();

// ═══════ HONEST "TODAY" PRICE LABELS (live-price consolidation, 2026-07; dated 2026-09-29) ═══════
// `source` is 'live' ONLY after fetchTodayPrice resolves against a live public
// price source. The pre-resolve seed AND the 'fallback' path both show the
// latest PL_DATA sample — which must NEVER be labelled "live". One set of
// helpers, consumed by every "today" readout, so the wording can't drift back
// into a dozen hand-rolled variants. Interplay per MONTHLY_REFRESH_CHECKLIST:
// the seed's freshness matters MOST precisely when the fetch fails — a stale
// monthly refresh degrades this fallback path first.
//
// DATED, NOT "latest monthly data" (2026-09-29). The fallback used to read
// "latest monthly data", which a reader took for an old average rather than one
// day's price. It now names the day the price is from, in UTC (the series'
// own clock — the day index counts UTC days from the genesis block), so a US
// reader in the evening is not shown the previous day: "as of Sep 12". The
// year is added only when the sample is from an earlier year than today.
var LCS_MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var LCS_MONTHS_LONG = ['January','February','March','April','May','June','July','August','September','October','November','December'];
function lastSampleUtcDate(){ return new Date((GENESIS_TS + PL_DATA[PL_DATA.length - 1][0] * 86400) * 1000); }
// "Sep 12" (or "Sep 12, 2025" when the sample is from an earlier year).
function lastSampleDateShort(){
  var d = lastSampleUtcDate();
  var s = LCS_MONTHS_SHORT[d.getUTCMonth()] + ' ' + d.getUTCDate();
  return (d.getUTCFullYear() === new Date().getUTCFullYear()) ? s : (s + ', ' + d.getUTCFullYear());
}
// "September 12, 2026".
function lastSampleDateLong(){
  var d = lastSampleUtcDate();
  return LCS_MONTHS_LONG[d.getUTCMonth()] + ' ' + d.getUTCDate() + ', ' + d.getUTCFullYear();
}
// "as of Sep 12" — the fallback register on its own (the ribbon's suffix).
function todayPriceAsOf(){ return 'as of ' + lastSampleDateShort(); }
function todayPriceIsLive(source){ return source === 'live'; }
// Full caption label: "Today (live)" | "Today (price as of Sep 12)".
function todayPriceLabel(source){ return 'Today (' + (source === 'live' ? 'live' : 'price ' + todayPriceAsOf()) + ')'; }
// Inline provenance note for readouts whose lead-in isn't "Today (…)":
// '' when live, ' (as of Sep 12)' otherwise.
function todayPriceNote(source){ return source === 'live' ? '' : ' (' + todayPriceAsOf() + ')'; }
// Display name of the source that supplied the live price ('Coinbase', …), or
// '' when the price is not live. Set by fetchTodayPrice; see LCS_PRICE_SOURCES.
function todayPriceProviderName(){
  for (var i = 0; i < LCS_PRICE_SOURCES.length; i++) {
    if (LCS_PRICE_SOURCES[i].id === TODAY_PRICE_PROVIDER) return LCS_PRICE_SOURCES[i].name;
  }
  // Providers the site's own /api/price can answer with that the browser
  // never asks directly (Bitstamp sends no CORS header).
  if (TODAY_PRICE_PROVIDER === 'bitstamp') return 'Bitstamp';
  return '';
}

// ═══════ LIVE PRICE SOURCES (multi-source, 2026-09-29) ═══════
// Until 2026-09-29 the site asked one provider, CoinGecko's keyless
// /simple/price. From 06:42 UTC that day a fault at CoinGecko refused keyless
// requests (HTTP 403 "Request blocked" or 429; a browser sees a CORS failure)
// until CoinGecko fixed it that evening, and meanwhile every page fell back to
// the latest PL_DATA sample. One provider was a single point of failure for
// every "today" on the site, whatever the cause.
//
// The fetch now walks this ordered list and takes the FIRST sane answer. Every
// entry is keyless, sends CORS headers a browser accepts from this origin (each
// was tested from lastcoinstanding.com on 2026-09-29), and quotes BTC in USD:
//   Coinbase      — spot price (data.amount, a string)
//   Kraken        — last trade on XBT/USD (result.<pair>.c[0], a string)
//   mempool.space — its USD price index (USD, a number)
//   CoinGecko     — its multi-exchange average (bitcoin.usd); last because
//                   the keyless tier rate-limits (the 429s behind the 2026-07
//                   mislabel), some ad-block lists carry its host, and it was
//                   the source that failed on 2026-09-29. Working again since.
// Tested and NOT usable from a browser (no CORS header or blocked): Bitstamp,
// CryptoCompare, Bitfinex. Order is reliability first; the sources differ from
// one another by a few hundredths of a percent, well inside any readout's
// rounding. A normal page load makes ONE request (Coinbase), and the
// sessionStorage cache below keeps it to one per 10 minutes per tab.
// FIRST-PARTY PROXY (2026-11-06). The list now starts with the site's own
// /api/price (functions/api/price.js, a Cloudflare Pages Function), which asks
// the same providers server-side, plus Bitstamp, and caches the answer at the
// edge for 30 s. Same-origin, so no ad-block list or CORS rule stands in the
// way, and one upstream request serves every reader in the window. It reports
// which upstream answered, so the provider credited on the page is still the
// real one (providerOf). Where the Function isn't running (a local build
// served statically, or the Function failing) it fails fast and the browser
// walks the direct sources below exactly as before.
var LCS_PRICE_SOURCES = [
  { id: 'site', name: 'Last Coin Standing', url: '/api/price', timeout: 4000,
    pick: function(d){ return d ? d.price : NaN; },
    providerOf: function(d){ return (d && typeof d.provider === 'string') ? d.provider : 'site'; } },
  { id: 'coinbase', name: 'Coinbase',
    url: 'https://api.coinbase.com/v2/prices/BTC-USD/spot',
    pick: function(d){ return (d && d.data && d.data.currency === 'USD') ? parseFloat(d.data.amount) : NaN; } },
  { id: 'kraken', name: 'Kraken',
    url: 'https://api.kraken.com/0/public/Ticker?pair=XBTUSD',
    pick: function(d){
      if (!d || (d.error && d.error.length) || !d.result) return NaN;
      for (var k in d.result) {
        var t = d.result[k];
        if (t && t.c && t.c.length) return parseFloat(t.c[0]);
      }
      return NaN;
    } },
  { id: 'mempool', name: 'mempool.space',
    url: 'https://mempool.space/api/v1/prices',
    pick: function(d){ return d ? d.USD : NaN; } },
  { id: 'coingecko', name: 'CoinGecko',
    url: 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd',
    pick: function(d){ return d && d.bitcoin ? d.bitcoin.usd : NaN; } }
];
// Per-source wait before moving to the next one (a hung request must not hold
// the page on the fallback). Generous enough for a slow mobile connection.
var LCS_PRICE_SOURCE_TIMEOUT_MS = 5000;
// Which source supplied TODAY_PRICE ('coinbase' | 'kraken' | … ; null when the
// price is the seed or the fallback). Read it through todayPriceProviderName().
var TODAY_PRICE_PROVIDER = null;

// Sanity bound: a quote is accepted only if it is a finite positive number
// within 0.1×–10× of the latest PL_DATA sample. That rejects a malformed or
// mis-scaled answer (cents, sats, zero) while leaving room for any real move
// between monthly refreshes — bitcoin has never moved 10× in a month.
function lcsSanePrice(p){
  var ref = PL_DATA[PL_DATA.length - 1][1];
  return typeof p === 'number' && isFinite(p) && p > 0 && p >= ref * 0.1 && p <= ref * 10;
}

// One shared fetch, consumed by every page. It tries each source in order,
// moving on after an error, a non-OK status, an unparseable body, an insane
// value or the per-source timeout. If every source fails it waits ~3s and runs
// the list ONCE more (a network blip at page load resolves into a live value
// more often than not), then falls back to the latest PL_DATA sample — always
// fresh after the monthly refresh — rather than a separately-maintained
// constant that can drift on its own. onResult(price, source, provider) where
// source is 'live' | 'fallback' and provider is a LCS_PRICE_SOURCES id (null on
// fallback). Consumers that only read (price, source) are unaffected.
//
// ═══ sessionStorage cache + in-flight dedupe (Channel Ribbon rider, 2026-07) ═══
// The ribbon (base.njk, every page) made the live-price path a per-PAGEVIEW
// consumer, so a naive site would fetch once per page navigation and, on chart
// pages that ALSO call this from page_scripts, twice per load. Two guards keep
// the network contract polite without touching the retry/fallback/source
// semantics above:
//   1. Cross-page cache (sessionStorage, ~10-min TTL): stores
//      {price,source,ts,provider}. A FRESH 'live' value short-circuits with zero
//      network — so navigating N pages in one tab is one fetch. A cached
//      'fallback' is NEVER short-circuited: it must not mask a later successful
//      live fetch (QA §3), so an expired-or-fallback cache always re-attempts
//      the network. An expired 'live' also refetches.
//   2. Same-page in-flight dedupe (window-scoped queue): the ribbon and a
//      chart page's own call fire near-simultaneously on first load; both would
//      miss the not-yet-written cache and each start a request. The queue lets
//      the first call own the network and fans its result out to every waiting
//      caller — so first load is ONE fetch even with two consumers. It is
//      window-scoped (not a closure var) on purpose: power-law-data.js is
//      double-included on chart pages (site-wide for the ribbon + page_scripts),
//      and a closure var would be reset by the second copy, splitting the queue.
// Cache key + TTL are documented in SITE_GUIDE's live-price section.
var LCS_PRICE_CACHE_KEY = 'lcs.todayPrice';
var LCS_PRICE_TTL_MS = 10 * 60 * 1000; // 10 minutes
var LCS_PRICE_FALLBACK_MEMO_MS = 60 * 1000; // same-page fallback memo, see (1b)

function lcsReadPriceCache(){
  try {
    var raw = sessionStorage.getItem(LCS_PRICE_CACHE_KEY);
    if (!raw) return null;
    var c = JSON.parse(raw);
    if (c && typeof c.price === 'number' && isFinite(c.price) && c.price > 0
          && typeof c.ts === 'number' && (c.source === 'live' || c.source === 'fallback')) {
      return c;
    }
  } catch (e) { /* private mode / disabled storage — behave as uncached */ }
  return null;
}
function lcsWritePriceCache(price, source, provider){
  try {
    sessionStorage.setItem(LCS_PRICE_CACHE_KEY,
      JSON.stringify({ price: price, source: source, ts: Date.now(), provider: provider || null }));
  } catch (e) { /* storage unavailable — cache is a best-effort optimization */ }
}

// GET one source as JSON, aborting after `ms`. Resolves with the parsed body;
// rejects on a network/CORS error, a non-OK status, a bad body or the timeout.
function lcsFetchJson(url, ms){
  var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
  var timer = ctrl ? setTimeout(function(){ ctrl.abort(); }, ms) : null;
  var opts = ctrl ? { cache: 'no-store', signal: ctrl.signal } : { cache: 'no-store' };
  return fetch(url, opts)
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(d){ if (timer) clearTimeout(timer); return d; },
          function(e){ if (timer) clearTimeout(timer); throw e; });
}

function fetchTodayPrice(onResult){
  var fallback = PL_DATA[PL_DATA.length - 1][1];

  // (1) Fresh 'live' cache → no network. Fallback caches deliberately fall
  // through so a later live fetch is never masked. A cached value that fails
  // today's sanity bound (a refresh moved the reference) is treated as absent.
  var cached = lcsReadPriceCache();
  if (cached && cached.source === 'live' && (Date.now() - cached.ts) < LCS_PRICE_TTL_MS && lcsSanePrice(cached.price)) {
    TODAY_PRICE = cached.price;
    TODAY_PRICE_PROVIDER = cached.provider || null;
    if (onResult) onResult(cached.price, 'live', TODAY_PRICE_PROVIDER);
    return;
  }

  // (1b) Same-page fallback memo: if this page load already walked every
  // source and fell back less than a minute ago, answer with the fallback
  // again rather than re-walking the list for each lazily-built consumer (the
  // Gallery builds its charts on scroll; each asks for the price). A new page
  // load — or a later call on a long-lived page — tries the network again, so
  // the sessionStorage rule above (a fallback never masks a later live fetch)
  // still holds across pages.
  if (window.__lcsPriceFallbackTs && (Date.now() - window.__lcsPriceFallbackTs) < LCS_PRICE_FALLBACK_MEMO_MS) {
    if (onResult) onResult(fallback, 'fallback', null);
    return;
  }

  // (2) In-flight dedupe: if a request this page-load is already running,
  // queue this caller's callback instead of starting a second request.
  if (window.__lcsPriceQueue) { if (onResult) window.__lcsPriceQueue.push(onResult); return; }
  window.__lcsPriceQueue = onResult ? [onResult] : [];
  // Each waiting caller is called in its own try, so one consumer that throws
  // cannot starve the others (or, as before 2026-09-29, re-enter the fetch).
  function flush(price, source, provider){
    var q = window.__lcsPriceQueue; window.__lcsPriceQueue = null;
    if (q) for (var i = 0; i < q.length; i++) {
      if (q[i]) { try { q[i](price, source, provider); } catch (e) { if (window.console) console.error(e); } }
    }
  }

  // (3) Walk the sources in order; the first sane answer wins.
  function trySource(i, passesLeft){
    if (i >= LCS_PRICE_SOURCES.length) {
      if (passesLeft > 0) { setTimeout(function(){ trySource(0, passesLeft - 1); }, 3000); }
      else {
        TODAY_PRICE_PROVIDER = null;
        window.__lcsPriceFallbackTs = Date.now();
        lcsWritePriceCache(fallback, 'fallback', null);
        flush(fallback, 'fallback', null);
      }
      return;
    }
    var src = LCS_PRICE_SOURCES[i];
    var next = function(){ trySource(i + 1, passesLeft); };
    var p;
    try {
      lcsFetchJson(src.url, src.timeout || LCS_PRICE_SOURCE_TIMEOUT_MS).then(function(d){
        try { p = src.pick(d); } catch (e) { p = NaN; }
        if (lcsSanePrice(p)) {
          var prov = src.id;
          try { if (src.providerOf) prov = src.providerOf(d); } catch (e) { prov = src.id; }
          TODAY_PRICE = p;
          TODAY_PRICE_PROVIDER = prov;
          window.__lcsPriceFallbackTs = null;
          lcsWritePriceCache(p, 'live', prov);
          flush(p, 'live', prov);
        } else { next(); }
      }, next);
    } catch (e) { next(); } // fetch unavailable or threw synchronously
  }
  trySource(0, 1); // one full pass, one retry pass, then the honest fallback
}

// ═══════ YEAR-ALIGNED TIME AXIS TICKS (shared, 2026-08-22) ═══════
// Every chart on this site that plots days-since-genesis on the x-axis labels
// its ticks with a calendar year. Left to Chart.js's own tick placement, the
// values do not land on Jan 1 — so two adjacent ticks routinely fall inside the
// same year and the axis reads "2011 2011" or "2015 2015 2016 2016".
//
// /the-power-law's channel chart already carried a fix for this, but it was
// guarded `if (axis.type !== 'linear') return` — so flipping that chart's own
// time-axis toggle to LOGARITHMIC dropped straight back to the duplicate
// labels. The Bitcoin Floor's channel chart is logarithmic always, and had no
// override at all. Same defect, two pages, one cause.
//
// This places ticks ON Jan 1 of each year in range, striding when the window is
// wide, which makes a duplicate label structurally impossible rather than
// merely unlikely — there is exactly one tick per labelled year. Works on
// linear and logarithmic time axes alike: only the tick VALUES are set here,
// and the scale maps them wherever it likes.
//
// Usage on a Chart.js scale:
//   ticks: { callback: plYearTickLabel },
//   afterBuildTicks: plYearAxisTicks
function plYearTickLabel(v){
  return new Date((GENESIS_TS + v * 86400) * 1000).getUTCFullYear();
}
function plYearAxisTicks(axis){
  if (!axis || !isFinite(axis.min) || !isFinite(axis.max) || axis.max <= axis.min) return;
  var startYear = new Date((GENESIS_TS + axis.min * 86400) * 1000).getUTCFullYear();
  var endYear   = new Date((GENESIS_TS + axis.max * 86400) * 1000).getUTCFullYear();
  var span = endYear - startYear + 1;
  // Stride so a long window does not crowd; a short window labels every year.
  var stride = span > 20 ? 5 : (span > 10 ? 2 : 1);
  var first = Math.ceil(startYear / stride) * stride;
  var ticks = [];
  for (var y = first; y <= endYear; y += stride) {
    var jan1 = (Date.UTC(y, 0, 1) / 1000 - GENESIS_TS) / 86400;
    if (jan1 >= axis.min && jan1 <= axis.max) ticks.push({ value: jan1 });
  }
  // A window narrower than one Jan-1 boundary (deep zoom) would otherwise lose
  // its axis entirely — fall back to the endpoints so the reader keeps a scale.
  if (!ticks.length) ticks = [{ value: axis.min }, { value: axis.max }];
  axis.ticks = ticks;
}
