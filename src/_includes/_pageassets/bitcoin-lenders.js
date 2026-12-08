/* ───────────────────────────────────────────────
   BORROWING AGAINST BITCOIN: THE LENDERS — PAGE JS

   The cards are rendered at build time from src/_data/lenders.json. This
   script adds the three things that need a live price or a reader's input:

   1. Trigger prices. Every card with published LTV lines gets its sentence
      recomputed from the live bitcoin price:
        trigger price = price × L_open ÷ L_threshold
        drawdown      = 1 − L_open ÷ L_threshold
      The same arithmetic as BAS's loan-health calculator (liqPrice = loan ÷
      (stack × threshold)), so the two pages cannot disagree. Lenders with no
      published maximum opening LTV (ltv.reference) are quoted at a 50% loan.
   2. The reader's own LTV. One control switches every card from the lender's
      maximum loan to a loan-to-value the reader sets. Above a lender's
      maximum the card says so and keeps the lender's own figure.
   3. Filters. Chips are AND-ed; the state select hides cards whose published
      list excludes the state and marks cards whose lender publishes no list
      (never inferred). Hidden groups collapse; an empty result says so.
   4. The detail dialog. Each card's <details class="ln-more"> holds terms,
      custody, where, track record and sources; it expands in place without
      JS. With JS the summary opens #lnDialog instead, filled with a clone of
      the whole card (so the trigger sentence is the live one), in larger
      type, and pushes #lender-<id> so the detail is linkable and Back closes
      it. A page load with that hash opens the dialog after first render.

   5. The fall chart (#how-far). One row per lender, pre-rendered at each
      lender's largest loan and redrawn in place for the loan (the same state
      as 2, mirrored), a fall in price the reader sets and interest added to
      the loan. A row opens its card's dialog. `fall=<n>` and `grow=<n>` are
      written to the URL only when moved off their defaults (30, 0).

   Price: TODAY_PRICE (the latest PL_DATA sample) seeds the page, then
   fetchTodayPrice() (shared/power-law-data.js) replaces it with the live
   spot and the label says which it is. URL: `ltv=<n>` is written only when
   the reader moves the control (never on load, never at the default), and
   read on load so a shared link reproduces the view. Filters are not in the
   URL by design: a filtered link would read as a shortlist.
   ─────────────────────────────────────────────── */
(function () {
  'use strict';
  var DATA = window.LENDERS || { lenders: [] };
  var byId = {};
  DATA.lenders.forEach(function (l) { byId[l.id] = l; });

  var live     = document.getElementById('lnLive');
  var priceEl  = document.getElementById('lnPrice');
  var srcEl    = document.getElementById('lnPriceSrc');
  var ownWrap  = document.getElementById('lnOwnWrap');
  var ownRange = document.getElementById('lnOwnLtv');
  var ownOut   = document.getElementById('lnOwnLtvOut');
  var radios   = document.querySelectorAll('input[name="lnMode"]');
  var cards    = Array.prototype.slice.call(document.querySelectorAll('.ln-card'));
  if (!live || !cards.length) return;

  var state = { price: null, source: null, mode: 'max', own: 0.35 };

  // ─── formatting ───
  function money(x) { return '$' + (Math.round(x / 100) * 100).toLocaleString('en-US'); } // nearest $100, as the cards quote
  function pct(open, thr) { return '−' + Math.round((1 - open / thr) * 100) + '%'; }
  function pctNum(x) { return Math.round(x * 100) + '%'; }
  function num(attr) { var v = parseFloat(attr); return isFinite(v) && v > 0 ? v : null; }

  // ─── the trigger sentence ───
  // Mirrors the build-time Nunjucks sentence in bitcoin-lenders.njk, with the
  // price filled in. Keep the two in step: same verbs (ltv.callVerb /
  // ltv.liqVerb from the data), same order, same "extra" tail.
  function autoSentence(l, base, label) {
    var ltv = l.ltv, parts = [];
    if (ltv.call) parts.push(ltv.callVerb + ' at <strong>' + money(state.price * base / ltv.call) + '</strong> (' + pct(base, ltv.call) + ')');
    if (ltv.liq)  parts.push(ltv.liqVerb  + ' at <strong>' + money(state.price * base / ltv.liq)  + '</strong> (' + pct(base, ltv.liq)  + ')');
    if (!parts.length) return '';
    return 'At ' + money(state.price) + ', ' + label + ' ' + parts.join(' and ') + '.';
  }

  function renderTrigger(card) {
    var l = byId[card.dataset.id]; if (!l) return;
    var out = document.getElementById('trig-' + l.id); if (!out) return;
    var ltv = l.ltv;
    if (l.trig.mode === 'text') {
      if (!l.trig.live || !state.price) return; // static sentence stays
      var base = ltv.open || ltv.reference || 0.5;
      var t = l.trig.live.replace(/\{price\}/g, money(state.price))
        .replace(/\{px([0-9.]+)\}/g, function (m, k) { return money(state.price * parseFloat(k)); }); // {px0.31} = 31% of today's price
      if (ltv.call) t = t.replace(/\{call\}/g, money(state.price * base / ltv.call)).replace(/\{callPct\}/g, pct(base, ltv.call));
      if (ltv.liq)  t = t.replace(/\{liq\}/g,  money(state.price * base / ltv.liq)).replace(/\{liqPct\}/g,  pct(base, ltv.liq));
      out.innerHTML = t;
      return;
    }
    if (!state.price || !(ltv.call || ltv.liq)) return;
    var html = '';
    if (state.mode === 'own') {
      if (ltv.open && state.own > ltv.open + 1e-9) {
        html = '<span class="ln-above">' + pctNum(state.own) + ' is above ' + l.name + '’s maximum opening LTV of ' + pctNum(ltv.open) + '.</span> ' +
               autoSentence(l, ltv.open, 'a loan at that maximum');
      } else {
        html = autoSentence(l, state.own, 'a loan at ' + pctNum(state.own) + ' LTV');
      }
    } else if (ltv.open) {
      html = autoSentence(l, ltv.open, 'a maximum loan (' + pctNum(ltv.open) + ' LTV)');
    } else {
      html = autoSentence(l, ltv.reference || 0.5, 'a 50% loan (' + l.name + ' doesn’t publish a maximum)');
    }
    if (l.trig.extra) html += ' ' + l.trig.extra;
    out.innerHTML = html;
  }

  // The plain-words line under the control: a what-if in dollars, so a reader
  // without a loan (most readers) can see what the share means.
  var hintEl = document.getElementById('lnOwnHint');
  function renderHint() {
    if (!hintEl) return;
    if (state.mode !== 'own') {
      hintEl.innerHTML = 'Each card shows its lender&rsquo;s own largest loan. To compare lenders on the same loan, pick a share of your bitcoin&rsquo;s value. It&rsquo;s a what-if; no loan needed.';
      return;
    }
    var k = Math.round(state.own * 100);
    hintEl.innerHTML = 'A what-if; no loan needed. At <strong>' + k + '%</strong>, that is $' + (k * 1000).toLocaleString('en-US') +
      ' borrowed against $100,000 of bitcoin. The smaller the share, the further the price can fall before a lender acts; above a lender&rsquo;s maximum, its card says so.';
  }

  function renderAll() {
    if (state.price) {
      priceEl.textContent = money(state.price);
      srcEl.textContent = state.source === 'live' ? '(live)' : (typeof todayPriceAsOf === 'function' ? '(last sample, ' + todayPriceAsOf() + ')' : '');
    }
    live.setAttribute('data-mode', state.mode);
    ownOut.textContent = pctNum(state.own);
    // one state, two representations (the cards' control and the chart's): STYLE_GUIDE §6.35
    ownRange.value = Math.round(state.own * 100);
    radios.forEach(function (r) { r.checked = (r.value === state.mode); });
    renderHint();
    cards.forEach(renderTrigger);
    renderFall();
  }


  // ─── the fall chart (#how-far) ───
  // One row per lender, built at build time for each lender's largest loan
  // (bitcoin-lenders.njk) and redrawn here in place for three inputs: the loan
  // (state.mode / state.own: the cards' own state, mirrored, never a second
  // copy), a fall in price the reader sets, and interest added to the loan.
  // The arithmetic is the cards': drawdown = 1 − L ÷ threshold, with L grown
  // by the interest. A row's status compares the reader's fall with the
  // ROUNDED drawdowns the row prints, so a row never reads "sells −41%" beside
  // a 41% fall it calls safe. The fall and the interest are chart-only: the
  // cards describe a loan on its first day.
  var fallEl = document.getElementById('how-far');
  var F = { fall: 30, grow: 0 };
  var FALL_DEFAULT = 30;
  var fc = null;
  if (fallEl) {
    fc = { chart: document.getElementById('lnFallChart') };
    fc.rows   = Array.prototype.slice.call(fc.chart.querySelectorAll('.fc-row'));
    fc.groups = Array.prototype.slice.call(fc.chart.querySelectorAll('.fc-group'));
    fc.px     = Array.prototype.slice.call(fc.chart.querySelectorAll('.fc-tick em'));
    fc.marks  = Array.prototype.slice.call(fallEl.querySelectorAll('.fc-mark'));
    ['Ctl', 'Ltv', 'Max', 'LoanVal', 'Drop', 'DropVal', 'Grow', 'GrowVal', 'Sum', 'Flag', 'Tip'].forEach(function (k) {
      fc[k.charAt(0).toLowerCase() + k.slice(1)] = document.getElementById('lnFall' + k);
    });
  }

  function fallModel(l) {
    // The loan this row draws: the reader's share, held at the lender's most;
    // or the lender's most; or 50% where it states none (starred).
    var ltv = l.ltv, max = ltv.open || null, s, clamp = false, star = false;
    if (state.mode === 'own') { if (max && state.own > max + 1e-9) { s = max; clamp = true; } else s = state.own; }
    else if (max) s = max;
    else { s = ltv.reference || 0.5; star = true; }
    var e = s * (1 + F.grow / 100);
    var dl = 1 - e / ltv.liq, dc = ltv.call ? 1 - e / ltv.call : null;
    return { s: s, clamp: clamp, star: star, dl: dl, dc: dc, dlR: Math.round(dl * 100), dcR: dc === null ? null : Math.round(dc * 100) };
  }
  function fallStatus(m) {
    if (!F.fall) return '';
    if (F.fall >= m.dlR) return 'sold';
    if (m.dcR !== null && F.fall >= m.dcR) return 'warn';
    return 'none';
  }
  function clampPct(x) { return Math.max(0, Math.min(100, x * 100)); }
  function cap1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function aFall(n, strong) { // "a 31% fall", "an 18% fall", "an 80% fall"
    return (/^(8\d?|11|18)$/.test(String(n)) ? 'an ' : 'a ') + (strong ? '<strong>' + n + '% fall</strong>' : n + '% fall');
  }
  function nameList(a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a.join(''); }

  function drawFallRow(row) {
    var l = byId[row.dataset.id], card = document.getElementById('lender-' + row.dataset.id);
    row.hidden = !!(card && card.hidden);
    row.classList.toggle('fc-off', !!card && card.classList.contains('ln-off'));
    row.classList.toggle('fc-dim', !!card && card.classList.contains('ln-dim'));
    if (!l || !row.hasAttribute('data-bar')) return null;
    var m = fallModel(l);
    var endCalm = clampPct(m.dc === null ? m.dl : m.dc), end = clampPct(m.dl);
    var warn = row.querySelector('.fc-warn');
    row.querySelector('.fc-calm').style.width = endCalm + '%';
    if (warn) { warn.style.left = endCalm + '%'; warn.style.width = Math.max(0, end - endCalm) + '%'; }
    row.querySelector('.fc-cap').style.left = end + '%';
    var at = row.querySelector('[data-at]');
    // the loan drawn is named beside the lender wherever it isn't simply the share the reader set
    at.textContent = (state.mode === 'own' && !m.clamp) ? '' : (m.clamp ? 'most ' : '') + pctNum(m.s) + (m.star ? '*' : '');
    at.classList.toggle('fc-clamp', m.clamp);
    at.title = m.clamp ? pctNum(state.own) + ' is above ' + l.name + '’s largest loan, so its row is drawn at ' + pctNum(m.s)
             : m.star ? l.name + ' states no maximum loan; drawn at ' + pctNum(m.s) : 'The loan drawn, as a share of the bitcoin’s value';
    row.querySelector('[data-nums]').innerHTML = m.dlR <= 0 ? 'past the sale line from the start'
      : (m.dcR === null ? 'no warning' : m.dcR <= 0 ? 'warned from the start' : '<span class="fc-wd">warns </span><b class="w">−' + m.dcR + '%</b>') + ' · <span class="fc-wd">sells </span><b class="s">−' + m.dlR + '%</b>';
    var st = fallStatus(m), sEl = row.querySelector('[data-status]');
    sEl.setAttribute('data-s', st);
    sEl.textContent = st === 'sold' ? (/partly/.test(l.ltv.liqVerb || '') ? 'Part sold' : 'Sold') : st === 'warn' ? 'Warned' : st === 'none' ? 'No action' : '';
    row.setAttribute('aria-label', l.name + ', a loan at ' + pctNum(m.s) + ': ' + (m.dcR === null ? 'no warning' : 'warned after ' + aFall(m.dcR)) + ', sold after ' + aFall(m.dlR) + (st ? '. At ' + aFall(F.fall) + ': ' + sEl.textContent.toLowerCase() : '') + '. Opens the card.');
    return { l: l, m: m, st: st };
  }

  function fallSummary(ms) {
    if (!ms.length) return 'No lender with published lines matches the filters above the cards.';
    var own = state.mode === 'own', n = ms.length;
    var lead = own ? 'Borrow <strong>' + pctNum(state.own) + '</strong> of your bitcoin’s value' : 'At the <strong>largest loan</strong> each lender allows';
    if (F.grow) lead += own ? ', let unpaid interest add <strong>' + F.grow + '%</strong> to it' : ', with <strong>' + F.grow + '%</strong> added by unpaid interest';
    var lo = Math.min.apply(null, ms.map(function (x) { return x.m.dlR; })), hi = Math.max.apply(null, ms.map(function (x) { return x.m.dlR; }));
    function at(v) { return nameList(ms.filter(function (x) { return x.m.dlR === v; }).map(function (x) { return x.l.name; })); }
    var range = lo === hi ? 'Every sale line is ' + aFall(lo) + ' away.'
      : 'The sale lines run from ' + aFall(Math.max(lo, 0), true) + ' (' + at(lo) + ') to ' + aFall(hi, true) + ' (' + at(hi) + ').';
    var clamped = ms.filter(function (x) { return x.m.clamp; }).length;
    var tail = clamped ? ' <span class="ln-above">' + clamped + (clamped === 1 ? ' lender lends less than that and is' : ' lenders lend less than that and are') + ' drawn at the most they allow.</span>' : '';
    if (!F.fall) return lead + (own || F.grow ? ', and no fall set. ' : ', with no fall set. ') + range + tail;
    var sold = ms.filter(function (x) { return x.st === 'sold'; }), warned = ms.filter(function (x) { return x.st === 'warn'; });
    function who(a) { return a.length <= 6 ? ' (' + nameList(a.map(function (x) { return x.l.name; })) + ')' : ''; }
    var s = lead + (own ? ', and ' : ', ') + aFall(F.fall, true) + ' ';
    if (sold.length) s += 'reaches the sale line at <strong>' + sold.length + ' of ' + n + '</strong> lenders' + who(sold) + (warned.length ? ' and the warning line at <strong>' + warned.length + '</strong> more' : '') + '.';
    else if (warned.length) s += 'brings a warning at <strong>' + warned.length + ' of ' + n + '</strong> lenders' + who(warned) + ' and a sale at none.';
    else s += 'reaches no warning or sale line at the ' + n + ' lenders drawn.';
    return s + (sold.length === n ? '' : ' ' + range) + tail;
  }

  function renderFall() {
    if (!fc) return;
    fallEl.setAttribute('data-mode', state.mode);
    fc.chart.classList.add('fc-live');
    fc.chart.classList.toggle('fc-has-fall', F.fall > 0);
    fallEl.classList.toggle('fc-on', F.fall > 0);
    fc.chart.style.setProperty('--f', F.fall + '%');
    fc.ctl.hidden = false;
    // the three controls: values, readouts, the pressed chip, the lit mark
    fc.ltv.value = Math.round(state.own * 100);
    fc.drop.value = F.fall; fc.grow.value = F.grow;
    fc.max.classList.toggle('on', state.mode === 'max');
    fc.max.setAttribute('aria-pressed', state.mode === 'max' ? 'true' : 'false');
    fc.loanVal.textContent = state.mode === 'own' ? pctNum(state.own) : 'each lender’s most';
    fc.dropVal.textContent = F.fall ? F.fall + '%' : 'none';
    fc.growVal.textContent = F.grow ? '+' + F.grow + '%' : 'none';
    fc.drop.setAttribute('aria-valuetext', F.fall ? 'a ' + F.fall + ' percent fall' : 'no fall');
    fc.grow.setAttribute('aria-valuetext', F.grow ? F.grow + ' percent added' : 'none');
    fc.marks.forEach(function (b) { b.classList.toggle('on', parseInt(b.dataset.pct, 10) === F.fall); });
    fc.flag.hidden = !F.fall; fc.flag.textContent = '−' + F.fall + '%';
    fc.px.forEach(function (em) { em.textContent = state.price ? money(state.price * parseFloat(em.getAttribute('data-px'))) : ''; });
    var ms = [];
    fc.rows.forEach(function (row) { var r = drawFallRow(row); if (r && !row.hidden) ms.push(r); });
    fc.groups.forEach(function (g) {
      g.hidden = !fc.rows.some(function (r) { return r.dataset.group === g.dataset.group && !r.hidden; });
    });
    fc.sum.innerHTML = fallSummary(ms);
  }

  // The row's lines in words, with prices, on hover or focus (wide screens;
  // a tap goes straight to the card, which says the same and more).
  function fallTip(row) {
    var l = byId[row.dataset.id]; if (!l || !row.hasAttribute('data-bar')) { fc.tip.hidden = true; return; }
    var m = fallModel(l), ltv = l.ltv, e = m.s * (1 + F.grow / 100);
    function px(thr) { return state.price ? ' (<strong>' + money(state.price * e / thr) + '</strong> on a loan opened at ' + money(state.price) + ')' : ''; }
    var h = '<strong>' + l.name + '</strong>, a loan at ' + pctNum(m.s) + ' of the bitcoin’s value' + (F.grow ? ', grown ' + F.grow + '% by unpaid interest' : '') + '. ';
    if (ltv.call) h += '<span class="w">' + cap1(ltv.callVerb) + '</span> ' + (m.dcR <= 0 ? 'from the start' : 'after ' + aFall(m.dcR) + px(ltv.call)) + ': ' + ltv.callNote + '. ';
    else h += 'No warning: ' + ltv.callNote + '. ';
    h += '<span class="s">' + cap1(ltv.liqVerb) + '</span> ' + (m.dlR <= 0 ? 'from the start' : 'after ' + aFall(m.dlR) + px(ltv.liq)) + ': ' + ltv.liqNote + '.';
    h += '<span class="more">Click for ' + l.name + '’s card.</span>';
    fc.tip.innerHTML = h; fc.tip.hidden = false;
    var cr = fc.chart.getBoundingClientRect(), rr = row.getBoundingClientRect(), th = fc.tip.offsetHeight;
    var below = rr.bottom - cr.top + 6, above = rr.top - cr.top - th - 6;
    fc.tip.style.top = (rr.bottom + th + 12 > window.innerHeight && above > 0 ? above : below) + 'px';
  }

  if (fc) {
    var setMode = function (m) { state.mode = m; renderAll(); writeUrl(); };
    fc.ltv.addEventListener('input', function () { state.own = parseInt(fc.ltv.value, 10) / 100; setMode('own'); });
    fc.max.addEventListener('click', function () { setMode(state.mode === 'max' ? 'own' : 'max'); });
    fc.drop.addEventListener('input', function () { F.fall = parseInt(fc.drop.value, 10) || 0; renderFall(); writeUrl(); });
    fc.grow.addEventListener('input', function () { F.grow = parseInt(fc.grow.value, 10) || 0; renderFall(); writeUrl(); });
    fc.marks.forEach(function (b) {
      b.addEventListener('click', function () { F.fall = parseInt(b.dataset.pct, 10); renderFall(); writeUrl(); });
    });
    fc.rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () { fallTip(row); });
      row.addEventListener('focus', function () { fallTip(row); });
      row.addEventListener('mouseleave', function () { fc.tip.hidden = true; });
      row.addEventListener('blur', function () { fc.tip.hidden = true; });
      row.addEventListener('click', function (e) {
        fc.tip.hidden = true;
        if (canDialog) { e.preventDefault(); openDetail(row.dataset.id, true); } // without <dialog> the link scrolls to the card
      });
    });
  }

  // ─── price ───
  if (typeof TODAY_PRICE !== 'undefined' && TODAY_PRICE > 0) {
    state.price = TODAY_PRICE; state.source = 'fallback';
  }
  if (typeof fetchTodayPrice === 'function') {
    fetchTodayPrice(function (price, source) {
      if (price > 0) { state.price = price; state.source = source; renderAll(); }
    });
  }

  // ─── own-LTV control ───
  // `ltv=<n>` on the URL selects the reader's-own mode at that value (a shared
  // link reproduces the view); nothing is written until the reader moves it.
  var params = new URLSearchParams(window.location.search);
  var urlLtv = parseInt(params.get('ltv'), 10);
  if (urlLtv >= 10 && urlLtv <= 80) {
    state.mode = 'own'; state.own = urlLtv / 100;
    ownRange.value = urlLtv;
    radios.forEach(function (r) { r.checked = (r.value === 'own'); });
  }
  var urlFall = parseInt(params.get('fall'), 10), urlGrow = parseInt(params.get('grow'), 10);
  if (urlFall >= 0 && urlFall <= 90) F.fall = urlFall;
  if (urlGrow >= 0 && urlGrow <= 30) F.grow = urlGrow;
  function writeUrl() {
    var p = new URLSearchParams(window.location.search);
    if (state.mode === 'own') p.set('ltv', Math.round(state.own * 100)); else p.delete('ltv');
    if (F.fall !== FALL_DEFAULT) p.set('fall', F.fall); else p.delete('fall');
    if (F.grow) p.set('grow', F.grow); else p.delete('grow');
    var qs = p.toString();
    history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
  }
  radios.forEach(function (r) {
    r.addEventListener('change', function () { state.mode = r.value; renderAll(); writeUrl(); });
  });
  ownRange.addEventListener('input', function () {
    state.own = parseInt(ownRange.value, 10) / 100;
    if (state.mode !== 'own') { state.mode = 'own'; radios.forEach(function (r) { r.checked = (r.value === 'own'); }); }
    renderAll(); writeUrl();
  });
  ownWrap.addEventListener('click', function () {
    if (state.mode !== 'own') { state.mode = 'own'; radios.forEach(function (r) { r.checked = (r.value === 'own'); }); renderAll(); writeUrl(); }
  });

  // ─── filters ───
  var chips   = Array.prototype.slice.call(document.querySelectorAll('.ln-chip'));
  var stateSel = document.getElementById('lnState');
  var stateLab = stateSel ? stateSel.parentNode : null;
  var countEl = document.getElementById('lnCount');
  var emptyEl = document.getElementById('lnEmpty');
  var groups  = Array.prototype.slice.call(document.querySelectorAll('.ln-group'));
  var active  = {};

  function stateVerdict(card, st) {
    // 'yes' | 'no' | 'unknown' for a chosen US state.
    var type = card.dataset.statesType;
    var list = (card.dataset.statesList || '').split(',').filter(Boolean);
    if (!st) return 'yes';
    if (type === 'all') return 'yes';
    if (type === 'none') return 'no';
    if (type === 'include') return list.indexOf(st) >= 0 ? 'yes' : 'no';
    if (type === 'exclude') return list.indexOf(st) >= 0 ? 'no' : (card.dataset.statesRest === 'unknown' ? 'unknown' : 'yes');
    return 'unknown';
  }

  function applyFilters() {
    var st = stateSel ? stateSel.value : '';
    var shown = 0, off = 0, unk = 0;
    cards.forEach(function (card) {
      var ok = true;
      Object.keys(active).forEach(function (k) {
        if (!active[k]) return;
        var attr = { bitcoinOnly: 'bitcoinOnly', noRehyp: 'noRehyp', holdKey: 'holdKey', noPriceLiq: 'noPriceLiq', under5k: 'under5k' }[k];
        if (attr && card.dataset[attr] !== 'y') ok = false;
      });
      // The state select annotates rather than hides (JM, 2026-09-30): a lender
      // that doesn't serve the reader's state stays on the page, greyed, with a
      // flag saying so; a lender that publishes no list is greyed less, with a
      // flag saying that. Only the chips hide cards.
      var flag = document.getElementById('flag-' + card.dataset.id);
      var v = stateVerdict(card, st);
      card.classList.toggle('ln-off', ok && v === 'no');
      card.classList.toggle('ln-dim', ok && v === 'unknown');
      if (flag) flag.textContent = !ok ? '' : v === 'no' ? 'Not available in ' + st
                                   : v === 'unknown' ? st + ': availability not published by the lender' : '';
      card.hidden = !ok;
      if (ok) { shown++; if (v === 'no') off++; else if (v === 'unknown') unk++; }
    });
    groups.forEach(function (g) {
      var any = g.querySelectorAll('.ln-card:not([hidden])').length > 0;
      g.hidden = !any;
    });
    if (countEl) countEl.textContent = st
      ? (shown - off - unk) + ' of ' + shown + ' available in ' + st + (unk ? ' \u00b7 ' + unk + ' not published' : '') + (off ? ' \u00b7 ' + off + ' not available' : '')
      : shown + ' of ' + cards.length + ' lenders';
    if (emptyEl) emptyEl.hidden = shown > 0;
    if (stateLab) stateLab.classList.toggle('on', !!st);
    renderFall(); // the chart's rows follow the cards: hidden with them, dimmed with them
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      if (f === 'all') {
        active = {};
        chips.forEach(function (c) { c.classList.toggle('on', c.dataset.filter === 'all'); });
        if (stateSel) stateSel.value = '';
      } else {
        active[f] = !active[f];
        chip.classList.toggle('on', !!active[f]);
        var anyOn = Object.keys(active).some(function (k) { return active[k]; }) || (stateSel && stateSel.value);
        chips.forEach(function (c) { if (c.dataset.filter === 'all') c.classList.toggle('on', !anyOn); });
      }
      applyFilters();
    });
  });
  if (stateSel) stateSel.addEventListener('change', function () {
    var anyOn = Object.keys(active).some(function (k) { return active[k]; }) || stateSel.value;
    chips.forEach(function (c) { if (c.dataset.filter === 'all') c.classList.toggle('on', !anyOn); });
    applyFilters();
  });

  // ─── QA hook (?qa): the arithmetic every card uses, exposed for the harness ───
  if (/[?&]qa\b/.test(window.location.search)) {
    window.lendersQA = {
      state: state,
      trigger: function (price, open, thr) { return price * open / thr; },
      drawdown: function (open, thr) { return 1 - open / thr; },
      fall: function () {
        return { F: F, mode: state.mode, own: state.own, summary: fc ? fc.sum.textContent : null,
          rows: fc ? fc.rows.map(function (r) {
            var l = byId[r.dataset.id], bar = r.hasAttribute('data-bar'), m = bar ? fallModel(l) : null;
            return { id: r.dataset.id, bar: bar, hidden: !!r.hidden, s: m && m.s, clamp: m && m.clamp, dc: m && m.dcR, dl: m && m.dlR,
              status: bar ? r.querySelector('[data-status]').getAttribute('data-s') : null, nums: bar ? r.querySelector('[data-nums]').textContent : null,
              calm: bar ? r.querySelector('.fc-calm').style.width : null, cap: bar ? r.querySelector('.fc-cap').style.left : null };
          }) : [] };
      },
      cards: function () {
        return cards.map(function (c) { return { id: c.dataset.id, hidden: !!c.hidden, dim: c.classList.contains('ln-dim'), off: c.classList.contains('ln-off'), flag: (document.getElementById('flag-' + c.dataset.id) || {}).textContent, trig: (document.getElementById('trig-' + c.dataset.id) || {}).textContent }; });
      }
    };
  }

  // ─── the detail dialog ───
  var dialog = document.getElementById('lnDialog');
  var dBody  = document.getElementById('lnDialogBody');
  var dCrumb = document.getElementById('lnDialogCrumb');
  var dClose = document.getElementById('lnDialogClose');
  var canDialog = !!(dialog && typeof dialog.showModal === 'function');
  if (canDialog) document.body.classList.add('ln-js');

  function groupTitle(card) {
    var g = card.closest('.ln-group');
    var h = g && g.querySelector('.ln-grp');
    return h ? h.textContent : '';
  }
  // Did THIS page push the #lender- entry? Only then may closing use
  // history.back(); after a deep-link load there is no earlier entry on this
  // page and Back would leave it (Claude Code's preview finding, 2026-09-30).
  var pushedHash = false;
  function openDetail(id, pushHash) {
    var card = document.getElementById('lender-' + id);
    if (!card || !canDialog) return;
    var clone = card.cloneNode(true);
    clone.removeAttribute('id'); clone.classList.remove('ln-card', 'ln-dim', 'ln-off'); clone.hidden = false;
    dBody.classList.toggle('ln-off', card.classList.contains('ln-off')); // the state flag keeps its colour in the dialog
    dBody.classList.toggle('ln-dim', card.classList.contains('ln-dim'));
    // ids must stay unique: the live trigger/state nodes keep theirs on the card
    clone.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    var more = clone.querySelector('.ln-more'); if (more) more.open = true;
    dBody.innerHTML = '';
    while (clone.firstChild) dBody.appendChild(clone.firstChild); // the card's parts become the dialog grid's children
    // "How this loan works" reads first, full width, above the two columns
    var how = dBody.querySelector('.ln-how'), trig = dBody.querySelector('.ln-trig');
    if (how && trig && trig.parentNode === dBody) dBody.insertBefore(how, trig.nextSibling);
    // "Regulators, courts and incidents" reads last, full width, below the two columns (its lines are long)
    var rec = dBody.querySelector('.ln-recblock');
    if (rec) dBody.appendChild(rec);
    dCrumb.textContent = groupTitle(card);
    dialog.dataset.id = id;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    if (pushHash && location.hash !== '#lender-' + id) {
      history.pushState({ lender: id }, '', location.pathname + location.search + '#lender-' + id);
      pushedHash = true;
    }
  }
  function closeDetail(viaHistory) {
    if (!dialog || !dialog.open) return;
    dialog.close();
    if (viaHistory) { pushedHash = false; return; }
    if (/^#lender-/.test(location.hash)) {
      if (pushedHash) history.back();                                   // popstate finishes the job
      else history.replaceState(null, '', location.pathname + location.search); // a deep link: stay here
    }
    pushedHash = false;
  }
  if (canDialog) {
    cards.forEach(function (card) {
      var more = card.querySelector('.ln-more');
      if (!more) return;
      more.querySelector('.ln-more-btn').addEventListener('click', function (e) {
        e.preventDefault(); openDetail(card.dataset.id, true);
      });
    });
    dClose.addEventListener('click', function () { closeDetail(false); });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeDetail(false); }); // backdrop
    dialog.addEventListener('cancel', function (e) { e.preventDefault(); closeDetail(false); });   // Escape
    window.addEventListener('popstate', function () {
      var m = location.hash.match(/^#lender-([a-z0-9-]+)$/);
      if (m) openDetail(m[1], false);
      else { closeDetail(true); writeUrl(); } // the earlier entry predates any slider move: re-write ltv= to match the page
    });
    // trigger sentences re-render into the card; keep an open dialog in step
    var _renderAll = renderAll;
    renderAll = function () { _renderAll(); if (dialog.open && dialog.dataset.id) openDetail(dialog.dataset.id, false); };
  }

  renderAll();
  applyFilters();
  var m0 = canDialog && location.hash.match(/^#lender-([a-z0-9-]+)$/);
  if (m0) { history.replaceState({ lender: m0[1] }, '', location.href); openDetail(m0[1], false); }
})();

/* ── The change log's card badges and highlights (lenders v2 C, 2026-10-01;
   the fresh-change marker, JM 2026-10-01) ──
   Each card with a logged change carries a hidden badge naming its newest entry
   (data-log-*, rendered at build from lenderLog.json). For FRESH_DAYS after that
   entry, against the reader's clock, the badge shows with a pulsing dot (the
   §6.23 halo) and each line the entry names in `changes` is highlighted, with
   "was …" beside it when the old value is short. Afterwards the badge and the
   highlights go; the dated entry stays in What changed and the card's history.
   Computed in the browser, so a marker can never outlive its news even if the
   site goes a while without a deploy. */
(function(){
  var FRESH_DAYS = 14;
  var WAS_MAX = 40;   // longer old values go in the tooltip only
  var WORD = { rate: 'Rate changed', terms: 'Terms changed', availability: 'Availability changed', launch: 'Launched', added: 'Added', removed: 'Removed', exit: 'Exited', updated: 'Updated' };
  var now = Date.now();
  var fresh = {};   // card id -> {changes, label}

  function mark(root, changes, label) {
    changes.forEach(function (c) {
      var el = root.querySelector('[data-f="' + c.field + '"]');
      if (!el || el.classList.contains('ln-hl')) return;
      el.classList.add('ln-hl');
      el.title = (c.was ? 'Was ' + c.was + ' before ' : 'Changed ') + label;
      // the trigger sentence is re-rendered as the price moves, so it keeps only the class and tooltip
      if (!c.was || c.was.length > WAS_MAX || c.field === 'trig') return;
      var host = c.field === 'rate' ? el.querySelector('b')
               : (c.field === 'open' || c.field === 'call' || c.field === 'liq') ? el.querySelector('.v')
               : el;
      if (!host) return;
      var w = document.createElement('span');
      w.className = 'ln-was';
      w.textContent = 'was ' + c.was;
      host.appendChild(w);
    });
  }

  document.querySelectorAll('.ln-changed[data-log-date]').forEach(function(b){
    var t = Date.parse(b.getAttribute('data-log-date') + 'T00:00:00Z');
    if (!isFinite(t) || (now - t) / 864e5 > FRESH_DAYS || t > now + 864e5) return;
    var label = (b.getAttribute('data-log-label') || '').replace(/ \d{4}$/, '');
    var txt = b.querySelector('.ln-changed-t') || b;
    txt.textContent = (WORD[b.getAttribute('data-log-type')] || 'Changed') + ' ' + label;
    b.title = 'See What changed, above the cards';
    b.hidden = false;
    var card = b.closest('.ln-card');
    var changes = [];
    try { changes = JSON.parse(b.getAttribute('data-log-changes') || '[]'); } catch (e) { changes = []; }
    if (card) { card.classList.add('ln-fresh'); mark(card, changes, label); fresh[card.getAttribute('data-id')] = { changes: changes, label: label }; }
  });

  // A dialog opened from the URL before this ran holds an unmarked clone of its card.
  var dlg = document.getElementById('lnDialog'), body = document.getElementById('lnDialogBody');
  if (dlg && body && dlg.open && fresh[dlg.dataset.id]) mark(body, fresh[dlg.dataset.id].changes, fresh[dlg.dataset.id].label);
})();
