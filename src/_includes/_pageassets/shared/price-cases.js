/* =============================================================
   shared/price-cases.js — bitcoin's price on the forward calculators:
   the two scenarios (DEFAULTS_POLICY_2026-10-11, version B; JM 2026-10-11)

   Requires shared/power-law-data.js (PL_DATA, plPrice, PL_FLOOR, GENESIS_TS,
   TODAY_DAYS) and shared/reversion-durations.js (the record). Pure apart from
   render()/bind(), which fill and wire components/price-cases.njk.
   Exposes window.PriceCases.

   ── THE RULE ──
   R1  Two scenarios, both always on screen:
         stay   "If bitcoin stays 47% below trend": today's multiple of trend
                for the whole plan, so bitcoin grows at the trend's own rate.
         trend  "If bitcoin returns to trend over 3 years": the multiple moves
                in a straight line from today's to 1.0x over 36 months, then
                follows the trend. A plan shorter than 3 years ends part-way
                back. (M3 closed the gap by the horizon end; only the period
                changed, so a 10-year plan's end price is unchanged.)
       Stress tests, not scenarios (R6): floor and upper keep M3's shape, a
       straight line to 0.42x / 2.5x by the plan's end.
   R2  The default is the lower of the two: stay below trend, trend at or
       above it, decided from the price the page uses, until the reader picks.
   R3  Tags describe, never grade: Conservative · Historical pattern ·
       Never sustained (Optimistic for plans shorter than the longest stretch
       above trend on record, where "never sustained" would be false).
   R4  Every record figure comes from ReversionDurations (episode basis).
   R7  URL keys don't change; a link carries a pick, never a default.
   Consumers: the real-estate pages and The Income Question (PR A, the block),
   and the retirement family (PR B): the block on the flagship and Escape
   Velocity, the compact switch (renderSwitch) on Compare and the Stress Test.
   The retirement engine reads multipleAt and REVERT_YEARS for its paths.

   The internal names stay M3's (`stay`, `trend`, `floor`, `upper`) so every
   link and QA vector keeps its meaning; only the words and `trend`'s period
   changed.
   ============================================================= */
(function () {
  'use strict';
  if (typeof plPrice !== 'function' || !window.ReversionDurations) return;
  var RD = window.ReversionDurations;

  var REVERT_YEARS = 3;   // DEFAULTS_POLICY "Why 3 years"; revisit if a stretch below trend runs past ~30 months
  var UPPER = 2.5;        // M3's Upper target (a stress test)
  var DEEPER = 0.5;       // the retirement family's stress test below the floor: half today's multiple

  /* THE RETIREMENT FAMILY'S STRESS TEST BELOW THE FLOOR (2026-12-17, JM).
     Above the floor the stress test is a fall to the floor (0.42x) over
     REVERT_YEARS that stays there. Below the floor that path is a rise, and
     from 2026-11-22 it was shown as one ("Rises to the floor and stays"), which
     left the family with no case harsher than `stay`. The stress test below
     the floor is now a fall to DEEPER x today's multiple over the same years,
     held there. The retirement engine reads stressTarget() for its `floor`
     basis; the key and the links don't change (R7).
     The real-estate family's straight line follows the same rule (JM, same
     day): target('floor') is stressTarget(), reached by the plan's end, and
     floorLine() words it. The step at the floor (0.42x from just above, half of it from just below)
     is the rule's, not an accident: above the floor the model's own worst
     case is the test; below it there is none, so the test is a further fall. */
  function stressTarget(m0) { return m0 < PL_FLOOR ? m0 * DEEPER : PL_FLOOR; }
  // The lowest multiple of trend in the series, for the stress test's note.
  var RECORD_LOW = (function () {
    var lo = null;
    for (var i = 0; i < PL_DATA.length; i++) {
      var x = PL_DATA[i][1] / plPrice(PL_DATA[i][0]);
      if (!lo || x < lo.m) lo = { m: x, y: new Date((GENESIS_TS + PL_DATA[i][0] * 86400) * 1000).getUTCFullYear() };
    }
    return lo;
  })();

  // ── The paths ──────────────────────────────────────────────────
  function target(scenario, m0) {
    if (scenario === 'stay') return m0;
    if (scenario === 'floor') return stressTarget(m0);   // 0.42x, or half today's multiple below the floor (2026-12-17)
    if (scenario === 'upper') return UPPER;
    return 1.0;
  }
  // The multiple at a point in the plan. `progress` is the fraction of the
  // plan elapsed (the stress tests' clock, as M3 had it for every scenario);
  // `tYears` the years elapsed (the return's clock). Linear in the multiple.
  function multipleAt(scenario, m0, progress, tYears) {
    var p = scenario === 'trend' ? tYears / REVERT_YEARS : progress;
    p = Math.max(0, Math.min(1, p));
    return m0 + (target(scenario, m0) - m0) * p;
  }

  // ── Where bitcoin is, and the default ──────────────────────────
  function multipleOf(price, days) {
    var d = (days === undefined || days === null) ? (Date.now() / 1000 - GENESIS_TS) / 86400 : days;
    return price / plPrice(d);
  }
  function side(m) { return m < RD.NEAR_LO ? 'below' : m > RD.NEAR_HI ? 'above' : 'near'; }
  function defaultFor(m) { return m < 1 ? 'stay' : 'trend'; }

  // ── The words ──────────────────────────────────────────────────
  function gapPct(m) { return Math.round(Math.abs(1 - m) * 100); }
  function titleStay(m) {
    var g = gapPct(m);
    return g === 0 ? 'If bitcoin stays on trend' : 'If bitcoin stays ' + g + '% ' + (m < 1 ? 'below' : 'above') + ' trend';
  }
  var TITLE_TREND = 'If bitcoin returns to trend over ' + REVERT_YEARS + ' years';
  // Full titles for the block; short names for legends, rows and ledgers.
  function titles(m) {
    return { stay: titleStay(m), trend: TITLE_TREND, floor: floorLine(m).title, upper: 'Peaks at 2.5× trend' };
  }
  // The retirement family's floor stress test (PR B, 2026-10-11) is a
  // different shape from the real-estate pages' (a straight line to 0.42x by
  // the plan's end): it falls to the floor over the same 3 years the return
  // takes and stays there, because a retirement plan runs for decades and a
  // 50-year drift would barely differ from "stays". Its own words, so the two
  // shapes are never called by one name.
  var FLOOR_FALL = {
    chip: 'Falls to the floor (0.42×) and stays',
    title: 'If bitcoin falls to its floor (0.42×) over ' + REVERT_YEARS + ' years and stays there',
    name: 'Falls to the floor and stays'
  };
  /* BELOW THE FLOOR THE FLOOR CASE IS A RISE (2026-11-22, JM ruling on the
     PR #260 question). From 0.36x, "falls to the floor" is a 16% climb, so it
     is neither a fall, a stress test nor the conservative case: holding
     today's multiple (the stay scenario) is lower. Enumerated by state
     (STYLE_GUIDE §12) and kept here, one source for every page's words:
     floorVerb() for the real-estate family's straight line ("Drifts" /
     "Rises"), floorFall() for the retirement family's fall-and-stay, with the
     suffixes and the one-line note the pages print beside it. target('floor')
     is 0.42x in either state. AMENDED 2026-12-17: the retirement family's path
     below the floor is no longer the rise; it is stressTarget() above, and
     floorFall() words it as a stress test again. */
  function belowFloor(m) { return m < PL_FLOOR; }
  /* The real-estate family's straight line, by state (2026-12-17, JM: "apply
     the same update there too"). Above the floor it drifts to 0.42x by the
     plan's end; below the floor it falls to half today's multiple by the
     plan's end (stressTarget), and is a stress test in both states. It
     replaces floorVerb(), whose "Rises to the floor" is no longer a path. */
  function floorLine(m) {
    if (belowFloor(m)) {
      var t = stressTarget(m), tx = t.toFixed(2) + '×';
      return {
        below: true, stress: true, target: t,
        title: 'Falls to half today’s multiple (' + tx + ')',
        name: 'Falls to half today’s multiple',
        phrase: 'falls to half today’s multiple of trend',
        note: 'bitcoin is already below its floor (0.42×), so this path takes its multiple of trend down to half today’s, ' + tx + ', by the plan’s end.' +
          (RECORD_LOW && t < RECORD_LOW.m ? ' No sample in this site’s record is that low; the lowest, in ' + RECORD_LOW.y + ', is ' + RECORD_LOW.m.toFixed(2) + '×.' : ''),
        caveat: 'even <em>Falls to half today’s multiple</em> is a path chosen for the test, not a limit: bitcoin is <a href="/the-bitcoin-floor">already below the model’s lower line</a>, and nothing says it cannot fall further'
      };
    }
    return {
      below: false, stress: true, target: PL_FLOOR,
      title: 'Drifts to the floor (0.42×)', name: 'Drifts to the floor', phrase: 'drifts to the floor',
      note: '0.42× is the channel’s floor, which price went below by 5.1% at most from 2011 to October 2026 (in 2015), and fell far below in the episode that began in November 2026.',
      caveat: 'even <em>Drifts to the floor</em> assumes bitcoin keeps to the model’s lower line, and <a href="/the-bitcoin-floor">its price has closed below that line before</a>'
    };
  }
  // The one-line note pages print beside the straight line when it is picked.
  function floorLineNote(m, lead) {
    var L = floorLine(m);
    return ' ' + (lead || 'A stress test') + ': ' + L.note;
  }
  function floorFall(m) {
    if (belowFloor(m)) {
      // Below the floor the stress test is a further fall (stressTarget, 2026-12-17).
      var t = stressTarget(m), tx = t.toFixed(2) + '×';
      // What that is in dollars: the trend keeps rising while the multiple halves.
      var d = (typeof TODAY_DAYS === 'number') ? TODAY_DAYS : (Date.now() / 1000 - GENESIS_TS) / 86400;
      var chg = Math.round((DEEPER * plPrice(d + REVERT_YEARS * 365.25) / plPrice(d) - 1) * 100);
      var dollars = chg >= 3 ? 'In dollars that is a price about ' + chg + '% higher in ' + REVERT_YEARS + ' years than today, because the trend it is measured against keeps rising.'
        : chg <= -3 ? 'In dollars that is a price about ' + (-chg) + '% lower in ' + REVERT_YEARS + ' years than today.'
        : 'In dollars that is about the same price in ' + REVERT_YEARS + ' years as today, because the trend it is measured against keeps rising.';
      return {
        chip: 'Falls to half today’s multiple (' + tx + ') and stays',
        title: 'If bitcoin falls to half today’s multiple of its trend (' + tx + ') over ' + REVERT_YEARS + ' years and stays there',
        name: 'Falls to half today’s multiple and stays',
        stress: true, below: true, tag: ' (a stress test)', tagShort: ' (stress test)', showing: 'Showing the stress test. ',
        note: 'A stress test: bitcoin is already below its floor (0.42×), so this path takes its multiple of trend down by half again, to ' + tx +
          ', over ' + REVERT_YEARS + ' years and holds it there.' +
          (RECORD_LOW && t < RECORD_LOW.m ? ' No sample in this site’s record is that low; the lowest, in ' + RECORD_LOW.y + ', is ' + RECORD_LOW.m.toFixed(2) + '×.' : '') +
          ' ' + dollars
      };
    }
    return {
      chip: FLOOR_FALL.chip, title: FLOOR_FALL.title, name: FLOOR_FALL.name,
      stress: true, below: false, tag: ' (a stress test)', tagShort: ' (stress test)', showing: 'Showing the stress test. ',
      note: 'A stress test: 0.42× is the channel’s floor, which price went beneath only briefly before November 2026.'
    };
  }
  function names(m) {
    var g = gapPct(m);
    return { stay: g === 0 ? 'Stays on trend' : 'Stays ' + g + '% ' + (m < 1 ? 'below' : 'above') + ' trend',
             trend: 'Returns to trend over ' + REVERT_YEARS + ' years', floor: floorLine(m).name, upper: 'Peaks at 2.5× trend' };
  }
  function tags(m, planMonths) {
    var stay;
    if (m < 1) stay = { cls: 'cons', text: 'Conservative' };
    else {
      var L = RD.longestStretch('above').longest;
      stay = (L && planMonths > L.months) ? { cls: 'never', text: 'Never sustained' } : { cls: 'never', text: 'Optimistic' };
    }
    return { stay: stay, trend: { cls: 'hist', text: 'Historical pattern' } };
  }
  function lead(m, drives) {
    var s = side(m), mx = m.toFixed(2) + '×';
    if (s === 'near') return 'Bitcoin is within 5% of its Power Law trend today (' + mx + '), so the two scenarios land close together. Neither is a forecast. Pick one to drive ' + drives + '.';
    return 'Bitcoin trades <strong>' + gapPct(m) + '% ' + s + '</strong> its Power Law trend today (' + mx + '), and your result depends on whether that ' +
      (s === 'below' ? 'gap closes' : 'premium lasts') + '. Neither scenario is a forecast. Pick one to drive ' + drives + '.';
  }
  // plan: { months, phrase ("all 10 years"), words ("10 years") }
  function notes(m, plan) {
    var s = side(m), mx = m.toFixed(2) + '×', dir = m < 1 ? 'below' : 'above';
    var stay = 'Assumes bitcoin stays at ' + mx + ' its trend for ' + plan.phrase + '.';
    if (s !== 'near') {
      var st = RD.longestStretch(dir), L = st.longest, C = st.current;
      if (C && (!L || C.months > L.months)) stay += ' The current stretch ' + dir + ' trend, ' + RD.fmtMonths(C.months) + ' so far, is the longest on record (since 2010).';
      else if (L) stay += ' The longest stretch ' + dir + ' trend on record (since 2010) is ' + RD.fmtMonths(L.months) + '.';
    }
    var trend = 'Assumes the ' + (m < 1 ? 'gap' : 'premium') + ' closes in a straight line over ' + REVERT_YEARS + ' years, then bitcoin follows its trend.';
    if (s !== 'near') {
      var rec = RD.scan(m), es = RD.episodeStats(rec);
      if (rec.state !== 'hidden' && es.n) {
        var from = (rec.widened ? rec.band : m).toFixed(2) + '× or ' + (m < 1 ? 'lower' : 'higher') +
                   (rec.widened ? ' (the nearest depth with enough history)' : '');
        trend += ' From ' + from + ', bitcoin got back to trend every earlier time' +
          (es.thin ? ': after ' + es.closed.map(RD.fmtMonths).join(' and ') + '.'
                   : ' (' + es.n + ' episodes): after ' + RD.fmtMonths(es.median) + ' at the median, ' + RD.fmtMonths(es.max) + ' at the longest.');
      }
    }
    if (plan.months < REVERT_YEARS * 12) {
      trend += ' By the end of your ' + plan.words + ' it is ' + Math.round(plan.months / (REVERT_YEARS * 12) * 100) + '% of the way back.';
    }
    return { stay: stay, trend: trend };
  }
  function foot(m, plan) {
    if (m >= 1) return 'Above trend I start you on the return to trend: it is the lower of the two, and every earlier stretch above trend has ended.';
    var L = RD.longestStretch('below').longest;
    return 'I start you on the conservative scenario so nothing here depends on a recovery' +
      (L && plan.months > L.months ? ', but over ' + plan.words + ' it asks for something bitcoin has never done.' : '.');
  }

  // ── The block (components/price-cases.njk) ─────────────────────
  // o: { mult, selected ('stay'|'trend'|'floor'|'upper'|a page's own stress
  //      chip|null for custom inputs), plan, drives,
  //      values: { stay: { num, sub }, trend: { num, sub } }, showing (HTML),
  //      stressWord (optional; "stress test" by default),
  //      showingLabel (optional; overrides the Showing label) }
  function q(el, sel) { return el.querySelector(sel); }
  function render(el, o) {
    if (!el) return;
    var m = o.mult, T = titles(m), G = tags(m, o.plan.months), N = notes(m, o.plan);
    q(el, '[data-pc="lead"]').innerHTML = lead(m, o.drives);
    ['stay', 'trend'].forEach(function (k) {
      var h = q(el, '.pc-half[data-scenario="' + k + '"]'), on = o.selected === k, v = (o.values && o.values[k]) || {};
      h.classList.toggle('active', on);
      h.setAttribute('aria-pressed', on ? 'true' : 'false');
      h.classList.toggle('is-muted', k === 'stay' && m >= 1);
      var tag = q(h, '[data-pc="tag"]');
      tag.className = 'pc-tag pc-tag--' + G[k].cls; tag.textContent = G[k].text;
      q(h, '[data-pc="state"]').textContent = on ? '✓ Showing' : 'Show this scenario';
      q(h, '[data-pc="title"]').textContent = T[k];
      q(h, '[data-pc="num"]').innerHTML = v.num === undefined ? '&mdash;' : v.num;
      q(h, '[data-pc="sub"]').innerHTML = v.sub || '';
      q(h, '[data-pc="note"]').textContent = N[k];
    });
    el.querySelectorAll('.pc-chip').forEach(function (c) {
      var on = o.selected === c.getAttribute('data-scenario');
      c.classList.toggle('active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    floorWords(el, '.pc-chip', '.pc-stress-lbl', m);
    q(el, '[data-pc="foot"]').textContent = foot(m, o.plan);
    // Anything picked that is not one of the two scenarios is a stress test
    // (floor, upper, or a page's own chip, such as How Much Bitcoin?'s
    // hostile case). Nothing picked (a page's custom inputs) shows neither
    // half selected; `showingLabel` lets the page name that state.
    var stress = !!o.selected && o.selected !== 'stay' && o.selected !== 'trend';
    // The floor chip is a stress test in either state, in both families
    // (2026-12-17): below the floor it is a fall to half today's multiple.
    q(el, '[data-pc="showingLbl"]').textContent = o.showingLabel ||
      (stress ? 'Showing a ' + (o.stressWord || 'stress test') : 'Showing');
    q(el, '[data-pc="showing"]').innerHTML = o.showing || '';
  }
  // ── The compact switch (components/price-cases-switch.njk; PR B) ──
  // For Compare and the Stress Test, where one figure per scenario would have
  // to speak for two plans or for a crash, so the halves carry no number.
  // o: { mult, selected, plan, other (HTML: the other scenario's answer, so
  //      both stay on screen), stressWord }
  function renderSwitch(el, o) {
    if (!el) return;
    var m = o.mult, T = titles(m), G = tags(m, o.plan.months), N = notes(m, o.plan), s = side(m);
    ['stay', 'trend'].forEach(function (k) {
      var b = q(el, '.pcs-opt[data-scenario="' + k + '"]'); if (!b) return;
      var on = o.selected === k;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-muted', k === 'stay' && m >= 1);
      var tag = q(b, '[data-pcs="tag"]');
      tag.className = 'pcs-tag pcs-tag--' + G[k].cls; tag.textContent = G[k].text;
      q(b, '[data-pcs="title"]').textContent = T[k];
      var nt = q(b, '[data-pcs="note"]'); if (nt) nt.textContent = N[k];
    });
    el.querySelectorAll('.pcs-chip').forEach(function (c) {
      var on = o.selected === c.getAttribute('data-scenario');
      c.classList.toggle('active', on);
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    floorWords(el, '.pcs-chip', '.pcs-stress-lbl', m);
    var ld = q(el, '[data-pcs="lead"]');
    if (ld) ld.innerHTML = s === 'near'
      ? 'Bitcoin is within 5% of its Power Law trend today (' + m.toFixed(2) + '×), so the two scenarios land close together. Neither is a forecast.'
      : 'Bitcoin trades <strong>' + gapPct(m) + '% ' + s + '</strong> its Power Law trend today (' + m.toFixed(2) + '×). Neither scenario is a forecast.';
    var ot = q(el, '[data-pcs="other"]'); if (ot) { ot.innerHTML = o.other || ''; ot.hidden = !o.other; }
    var ft = q(el, '[data-pcs="foot"]'); if (ft) ft.textContent = foot(m, o.plan);
  }

  // The floor chip's words and the stress row's label, by state. The chip's
  // kind is read once from its first text (the retirement family's "... and
  // stays", or the real-estate family's straight line) and kept on the element,
  // as is the row's own label. The row keeps its own label in either state:
  // from 2026-11-22 to 2026-12-17 a "Stress test(s)" row said "Another path" /
  // "Other paths" below the floor, while the chip there was a rise; the chip
  // is a stress test again, so the label is the page's own, restored here for
  // any page that was relabelled before this script ran.
  function floorWords(el, chipSel, lblSel, m) {
    var chips = el.querySelectorAll(chipSel);
    chips.forEach(function (c) {
      if (c.getAttribute('data-scenario') !== 'floor') return;
      if (!c.hasAttribute('data-pc-floor')) c.setAttribute('data-pc-floor', /and stays/.test(c.textContent) ? 'fall' : 'line');
      c.textContent = c.getAttribute('data-pc-floor') === 'fall' ? floorFall(m).chip : titles(m).floor;
    });
    var lbl = q(el, lblSel);
    if (!lbl) return;
    if (!lbl.hasAttribute('data-pc-label')) lbl.setAttribute('data-pc-label', lbl.textContent);
    lbl.textContent = lbl.getAttribute('data-pc-label');
  }

  // Clicks on any option in the block (the two halves and the stress chips).
  // `onPick(scenario)` is the page's: it sets its state and re-renders.
  function bind(el, onPick) {
    if (!el || el._pcBound) return;
    el._pcBound = true;
    el.addEventListener('click', function (e) {
      if (e.target.closest('a, .help-tip')) return;
      var b = e.target.closest('.pc-opt');
      if (!b || !el.contains(b)) return;
      onPick(b.getAttribute('data-scenario'));
    });
  }

  window.PriceCases = {
    REVERT_YEARS: REVERT_YEARS, UPPER: UPPER, FLOOR_FALL: FLOOR_FALL, floorFall: floorFall, floorLine: floorLine, floorLineNote: floorLineNote,
    target: target, multipleAt: multipleAt, stressTarget: stressTarget, DEEPER: DEEPER,
    multipleOf: multipleOf, side: side, defaultFor: defaultFor,
    titles: titles, names: names, tags: tags, lead: lead, notes: notes, foot: foot,
    render: render, renderSwitch: renderSwitch, bind: bind
  };
})();
