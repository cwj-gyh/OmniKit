(function () {
  const reduceMotion = (window.OmniMotion && window.OmniMotion.reduced()) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function initSplitText() {
    if (reduceMotion) return;
    document.querySelectorAll('[data-split]').forEach((el) => {
      if (el.dataset.splitDone) return;
      const text = el.textContent || '';
      el.textContent = '';
      el.classList.add('split-text');
      [...text].forEach((ch, index) => {
        const span = document.createElement('span');
        span.className = 'split-char';
        span.textContent = ch === ' ' ? '\u00a0' : ch;
        span.style.setProperty('--i', String(index));
        el.appendChild(span);
      });
      el.dataset.splitDone = '1';
    });
  }

  function initMagnetic() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      const strength = Number(el.dataset.magnetic) || 0.2;
      const max = 8;
      let frame = null;
      el.addEventListener('pointermove', (event) => {
        const rect = el.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        const tx = Math.max(-max, Math.min(max, x * strength));
        const ty = Math.max(-max, Math.min(max, y * strength));
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        });
      });
      el.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        el.style.transform = '';
      });
    });
  }

  function initTilt() {
    if (reduceMotion || !finePointer) return;
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const maxTilt = Number(card.dataset.tilt) || 7;
      let frame = null;
      card.addEventListener('pointerenter', () => {
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          card.style.setProperty('--ry', `${((px - 0.5) * maxTilt * 2).toFixed(2)}deg`);
          card.style.setProperty('--rx', `${((0.5 - py) * maxTilt * 2).toFixed(2)}deg`);
        });
      });
      card.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        card.classList.remove('is-tilting');
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  function initDotSpotlight() {
    const layer = document.querySelector('.dots');
    if (!layer) return;
    let frame = null;
    let px = window.innerWidth * 0.5;
    let py = window.innerHeight * 0.32;
    function update() {
      frame = null;
      layer.style.setProperty('--mx', `${px.toFixed(0)}px`);
      layer.style.setProperty('--my', `${py.toFixed(0)}px`);
    }
    window.addEventListener(
      'pointermove',
      (event) => {
        px = event.clientX;
        py = event.clientY;
        if (!frame) frame = requestAnimationFrame(update);
      },
      { passive: true },
    );
  }

  function initReveal() {
    const items = document.querySelectorAll('[data-reveal]');
    if (items.length === 0) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    document.documentElement.classList.add('reveal-ready');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -5% 0px' },
    );
    items.forEach((el) => observer.observe(el));
  }

  function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    let frame = null;
    function update() {
      frame = null;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    window.addEventListener(
      'scroll',
      () => {
        if (!frame) frame = requestAnimationFrame(update);
      },
      { passive: true },
    );
    window.addEventListener('resize', update);
    update();
  }

  function init() {
    initSplitText();
    initReveal();
    initScrollProgress();
    initMagnetic();
    initTilt();
    initDotSpotlight();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
