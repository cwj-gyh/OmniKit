(function () {
  const KEY = 'omnikit:theme';
  const MOTION_KEY = 'omnikit:motion';
  const MODES = ['light', 'dark', 'system'];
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

  function readMotion() {
    try {
      return localStorage.getItem(MOTION_KEY) === 'reduce' ? 'reduce' : 'full';
    } catch {
      return 'full';
    }
  }

  function resolve(mode) {
    if (mode === 'system') return media.matches ? 'dark' : 'light';
    return mode;
  }

  function updateControl(mode) {
    if (typeof window.OmniMenuSync === 'function') window.OmniMenuSync();
    root.dataset.themeMode = mode;
  }

  function apply(mode, silent = false) {
    root.dataset.theme = resolve(mode);
    root.dataset.themeMode = mode;
    updateControl(mode);
    if (!silent) {
      window.dispatchEvent(new CustomEvent('omnikit:theme', { detail: { mode, theme: resolve(mode) } }));
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function setMode(mode) {
    if (!MODES.includes(mode)) return;
    try {
      localStorage.setItem(KEY, mode);
    } catch {
      // ignore unavailable storage
    }
    const commit = () => apply(mode);
    if (typeof document.startViewTransition === 'function' && !prefersReducedMotion() && root.dataset.motion !== 'reduce') {
      const trigger = document.getElementById('site-menu-trigger');
      const rect = trigger
        ? trigger.getBoundingClientRect()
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

  function setMotion(mode) {
    const value = mode === 'reduce' ? 'reduce' : 'full';
    try {
      localStorage.setItem(MOTION_KEY, value);
    } catch {
      // ignore unavailable storage
    }
    if (value === 'reduce') root.dataset.motion = 'reduce';
    else delete root.dataset.motion;
    window.dispatchEvent(new CustomEvent('omnikit:motion', { detail: { mode: value } }));
  }

  root.dataset.theme = resolve(readMode());
  root.dataset.themeMode = readMode();
  if (readMotion() === 'reduce') root.dataset.motion = 'reduce';

  media.addEventListener('change', () => {
    if (readMode() === 'system') apply('system', true);
  });

  document.addEventListener('DOMContentLoaded', () => {
    apply(readMode(), true);
  });

  window.OmniTheme = { get: readMode, set: setMode, cycle, modes: MODES.slice() };
  window.OmniMotion = { get: readMotion, set: setMotion, reduced: () => root.dataset.motion === 'reduce' || prefersReducedMotion() };
})();
