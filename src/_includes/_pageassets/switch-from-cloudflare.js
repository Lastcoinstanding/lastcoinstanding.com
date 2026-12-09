// /switch-from-cloudflare: filter the record by how well each item is supported.
// Without script every card shows. No URL state: nothing here is worth a link.
(function () {
  var chips = document.querySelectorAll('.cf-chip');
  var cards = document.querySelectorAll('#cfGrid .cf-card');
  if (!chips.length || !cards.length) return;
  function show(tier) {
    chips.forEach(function (c) {
      c.setAttribute('aria-pressed', c.getAttribute('data-tier') === tier ? 'true' : 'false');
    });
    cards.forEach(function (card) {
      card.hidden = !(tier === 'all' || card.getAttribute('data-tier') === tier);
    });
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () { show(c.getAttribute('data-tier')); });
  });
})();
