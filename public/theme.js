(function () {
  const KEY = 'omnikit:theme';
  const MODES = ['light', 'dark', 'system'];
  const LABELS = { light: '浅色', dark: '深色', system: '跟随系统' };
  const ICONS = {
    light:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93 1.41 1.41"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    system:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>',
  };
  const root = document.documentElement;
  const media = window.matchMedia('(prefers-color-scheme: dark)');

  function readMode() {
    try {
      const value = localStorage.getItem(KEY);
      return MODES.includes(value) ? value : 'system';
    } catch {
      return 'system';
    }
  }

  function resolve(mode) {
    if (mode === 'system') return media.matches ? 'dark' : 'light';
    return mode;
  }

  function updateControl(mode) {
    const button = document.getElementById('theme-toggle');
    if (!button) return;
    const icon = button.querySelector('.theme-toggle__icon');
    if (icon && icon.dataset.mode !== mode) {
      icon.innerHTML = ICONS[mode];
      icon.dataset.mode = mode;
    }
    button.title = `主题：${LABELS[mode]}（点击切换）`;
    button.setAttribute('aria-label', `切换主题，当前：${LABELS[mode]}`);
    button.dataset.mode = mode;
  }

  function apply(mode, animate) {
    root.dataset.theme = resolve(mode);
    root.dataset.themeMode = mode;
    updateControl(mode);
    if (animate) {
      const icon = document.querySelector('#theme-toggle .theme-toggle__icon');
      if (icon) {
        icon.classList.remove('is-pop');
        void icon.offsetWidth;
        icon.classList.add('is-pop');
      }
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function setMode(mode, animate = true) {
    if (!MODES.includes(mode)) return;
    try {
      localStorage.setItem(KEY, mode);
    } catch {
      // localStorage 不可用时忽略
    }
    const commit = () => {
      apply(mode, animate);
      window.dispatchEvent(new CustomEvent('omnikit:theme', { detail: { mode, theme: resolve(mode) } }));
    };
    if (animate && typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
      const button = document.getElementById('theme-toggle');
      const rect = button
        ? button.getBoundingClientRect()
        : { left: window.innerWidth - 32, top: 28, width: 0, height: 0 };
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const transition = document.startViewTransition(commit);
      transition.ready
        .then(() => {
          document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 560, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
          );
        })
        .catch(() => {});
      return;
    }
    commit();
  }

  function cycle() {
    const index = MODES.indexOf(readMode());
    setMode(MODES[(index + 1) % MODES.length]);
  }

  apply(readMode(), false);

  media.addEventListener('change', () => {
    if (readMode() === 'system') apply('system', false);
  });

  document.addEventListener('DOMContentLoaded', () => {
    apply(readMode(), false);
    const button = document.getElementById('theme-toggle');
    if (button) button.addEventListener('click', cycle);
  });

  window.OmniTheme = { get: readMode, set: setMode, cycle };
})();
