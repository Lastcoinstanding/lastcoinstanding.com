/* lenderSelloffView — the December 2026 sell-off record on /bitcoin-lenders,
   formatted at build from src/_data/lenderSelloff.json so no figure is typed
   into the template. Exposes display strings for the day table, the totals,
   the price fall, and the history marks on the fall chart's slider; the
   percentages are computed here from the prices and lines in the data.
   A missing day or a total that doesn't add up fails the build. */
const d = require('./lenderSelloff.json');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const day = (iso) => { const [, m, dd] = iso.split('-').map(Number); return dd + ' ' + MONTHS[m - 1]; };
const int = (x) => Math.round(x).toLocaleString('en-US');
const usd = (x) => '$' + int(x);
const musd = (x) => '$' + (x / 1e6).toFixed(1) + ' million';
const m1 = (x) => '$' + (x / 1e6).toFixed(1) + 'M';   // the table's compact form
const pct = (x) => Math.round(x * 100) + '%';

const sum = (k) => d.days.reduce((a, r) => a + r[k], 0);
if (d.days.length !== 3) throw new Error('lenderSelloff: expected three days');
if (sum('liquidations') !== d.total.liquidations) throw new Error('lenderSelloff: liquidations do not add up');
if (Math.abs(sum('btc') - d.total.btc) > 0.05) throw new Error('lenderSelloff: bitcoin does not add up');
if (Math.abs(sum('repaid') - d.total.repaid) > 5) throw new Error('lenderSelloff: repaid does not add up');

const p = d.price;
const fall = 1 - p.low.low / p.from.close;            // the three-day fall
const monthFall = 1 - p.low.low / p.monthFrom.close;  // from the 4 Nov close
const line = d.market.line;
for (const f of d.falls) if (!(f.pct > 0 && f.pct < 100)) throw new Error('lenderSelloff: bad fall mark');
if (Math.round(fall * 100) !== d.falls[0].pct || Math.round(monthFall * 100) !== d.falls[1].pct) throw new Error('lenderSelloff: the fall marks disagree with the prices');

module.exports = {
  asOf: d.asOf,
  market: d.market,
  linePct: pct(line),
  penaltyPct: (d.market.penalty * 100).toFixed(2) + '%',
  fromClose: usd(p.from.close),
  low: usd(p.low.low),
  monthClose: usd(p.monthFrom.close),
  fallPct: pct(fall),
  monthFallPct: pct(monthFall),
  // the loan-to-value that a fall carries to the line: line x (1 - fall)
  soldFrom: pct(line * (1 - fall)),
  soldFromMonth: pct(line * (1 - monthFall)),
  // where a loan opened at 30% on 4 Nov stood at the low
  thirtyAtLow: pct(0.30 / (1 - monthFall)),
  days: d.days.map((r) => ({
    date: r.date, label: day(r.date), wallets: int(r.wallets), liquidations: int(r.liquidations),
    btc: int(r.btc), repaid: m1(r.repaid), penalty: m1(r.penalty), low: usd(r.low),
  })),
  total: {
    wallets: int(d.total.wallets), liquidations: int(d.total.liquidations), btc: int(d.total.btc),
    repaid: musd(d.total.repaid), seized: musd(d.total.seizedUsd), penalty: musd(d.total.penalty),
    repaidShort: m1(d.total.repaid), penaltyShort: m1(d.total.penalty),
    repeatWallets: int(d.total.repeatWallets), median: usd(d.total.medianWalletUsd),
    under1000: pct(d.total.under1000Share), top1: pct(d.total.top1Share), over1m: int(d.total.over1m),
    badDebt: d.total.badDebt,
  },
  ethereum: { wallets: int(d.ethereum.wallets), btc: int(d.ethereum.btc), repaid: musd(d.ethereum.repaid) },
  others: d.others,
  falls: d.falls,
};
