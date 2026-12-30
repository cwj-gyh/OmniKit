(function () {
  const wrap = document.getElementById('help-wrap');
  const btn = document.getElementById('help-btn');
  const popover = document.getElementById('help-popover');
  if (!wrap || !btn || !popover) return;

  function close() {
    if (popover.hidden) return;
    popover.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  function toggle() {
    const open = popover.hidden;
    popover.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  btn.addEventListener('click', (event) => {
    event.stopPropagation();
    toggle();
  });

  document.addEventListener('click', (event) => {
    if (popover.hidden) return;
    if (wrap.contains(event.target)) return;
    close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
})();
