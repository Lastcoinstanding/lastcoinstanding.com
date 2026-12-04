/* lenderRecord — each /bitcoin-lenders card's "Regulators, courts and
   incidents" line (JM's ruling 2026-12-03; the first search and its sources:
   claude/LENDER_CONDUCT_NotebookLM_2026-12-03.md in the project).
   Source of truth: each card's `record` array and `recordSearched` date in
   lenders.json. An item is { date: "YYYY-MM" or "YYYY-MM-DD", type, text,
   sources: [{ name, url }] }, where type names who says so:
     regulator  a regulator's order, settlement or finding
     court      a court's judgment or penalty
     lender     the lender's own notice, incident report or filing
     press      a named outlet's report (documents, data or on-the-record quotes)
     lawsuit    a suit filed and not decided; the text gives its status
   Only what touches the loan, its collateral or customers' access to assets
   the lender holds. Left out: reviews, unverified claims, liquidations at the
   published line, company-wide matters (data breaches, investor suits,
   other products). Procedure: MONTHLY_REFRESH_CHECKLIST §7.6 (quarterly).
   Exposes byLender { <card id>: { items (newest first, each with `label`
   "Feb 2026" and `kind` "Regulator"), searched, searchedLabel } }.
   The build fails on an unknown type, a bad date, an item without a source
   or a card without a search date, rather than rendering an unsourced line. */
const lenders = require('./lenders.json');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const KINDS = { regulator: 'Regulator', court: 'Court', lender: 'Lender', press: 'Press', lawsuit: 'Lawsuit' };

function monthLabel(iso) { const [y, m] = iso.split('-').map(Number); return MONTHS[m - 1] + ' ' + y; }
function dayLabel(iso) { const [y, m, d] = iso.split('-').map(Number); return d + ' ' + MONTHS[m - 1] + ' ' + y; }

const byLender = {};
for (const l of lenders.lenders) {
  const where = 'lenderRecord: ' + l.id + ': ';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(l.recordSearched || '')) throw new Error(where + 'recordSearched must be YYYY-MM-DD');
  if (!Array.isArray(l.record)) throw new Error(where + 'record must be an array (empty when nothing was found)');
  const items = l.record.map((r, i) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])(-\d{2})?$/.test(r.date || '')) throw new Error(where + 'bad date ' + r.date);
    if (!KINDS[r.type]) throw new Error(where + 'unknown type ' + r.type + ' (one of ' + Object.keys(KINDS).join(', ') + ')');
    if (!r.text) throw new Error(where + 'item ' + r.date + ' has no text');
    if (!Array.isArray(r.sources) || !r.sources.length ||
        r.sources.some((s) => !s || !s.name || !/^https?:\/\//.test(s.url || ''))) {
      throw new Error(where + 'item ' + r.date + ' needs sources [{name, url}]');
    }
    return Object.assign({}, r, { label: monthLabel(r.date), kind: KINDS[r.type], _i: i });
  }).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a._i - b._i));
  byLender[l.id] = { items, searched: l.recordSearched, searchedLabel: dayLabel(l.recordSearched) };
}

module.exports = { byLender, kinds: KINDS };
