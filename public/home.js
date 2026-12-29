(function () {
  const deck = document.querySelector('.hero__deck');
  if (!deck) return;
  const cards = Array.from(deck.querySelectorAll('.hero__tcard'));
  if (cards.length === 0) return;

  let activeIndex = 0;
  function activate(index) {
    activeIndex = index;
    deck.classList.add('has-active');
    cards.forEach((card, i) => card.classList.toggle('is-active', i === index));
  }

  cards.forEach((card, index) => {
    card.addEventListener('pointerenter', () => activate(index));
    card.addEventListener('focus', () => activate(index));
  });
  deck.addEventListener('pointerleave', () => activate(0));
  deck.addEventListener('focusout', (event) => {
    if (!deck.contains(event.relatedTarget)) activate(0);
  });

  activate(0);
})();
