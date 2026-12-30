(function () {
  const mount = document.querySelector('[data-site-menu]');
  if (!mount) return;

  const lang = (window.OmniI18n && window.OmniI18n.lang) === 'zh' ? 'zh' : 'en';
  const TEXT = {
    en: {
      menu: 'Menu',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      appearance: 'Appearance',
      light: 'Light',
      dark: 'Dark',
      system: 'System',
      language: 'Language',
      chinese: 'Chinese',
      chineseBadge: 'ZH',
      settings: 'Settings',
      allTools: 'All tools',
      backHome: 'Back to toolbox',
      reduceMotion: 'Reduce motion',
      resetPrefs: 'Reset preferences',
    },
    zh: {
      menu: '菜单',
      openMenu: '打开菜单',
      closeMenu: '关闭菜单',
      appearance: '外观',
      light: '浅色',
      dark: '深色',
      system: '跟随系统',
      language: '语言',
      chinese: '中文',
      chineseBadge: '中',
      settings: '设置',
      allTools: '全部工具',
      backHome: '返回工具箱',
      reduceMotion: '减少动态效果',
      resetPrefs: '重置偏好',
    },
  }[lang];

  const ICONS = {
    light:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93 1.41 1.41"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    system:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>',
    arrow:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
  };

  const isHome = window.location.pathname === '/' || window.location.pathname === '/index.html';
  const homeHref = isHome ? '#tools' : '/';
  const homeLabel = isHome ? TEXT.allTools : TEXT.backHome;

  mount.innerHTML = `
    <button type="button" class="site-menu__trigger" id="site-menu-trigger" aria-haspopup="dialog" aria-expanded="false" aria-controls="site-menu-panel" aria-label="${TEXT.openMenu}" title="${TEXT.openMenu}">
      <span class="site-menu__bars" aria-hidden="true"><span></span><span></span><span></span></span>
    </button>
    <div class="site-menu__panel" id="site-menu-panel" role="dialog" aria-label="${TEXT.menu}" hidden>
      <div class="site-menu__head">
        <span>${TEXT.menu}</span>
        <span class="site-menu__brand">OMNIKIT</span>
      </div>
      <section class="site-menu__section">
        <div class="site-menu__label">${TEXT.appearance}</div>
        <div class="site-menu__grid site-menu__grid--3" role="group" aria-label="${TEXT.appearance}">
          <button type="button" class="site-menu__choice" data-theme-choice="light">${ICONS.light}<span>${TEXT.light}</span></button>
          <button type="button" class="site-menu__choice" data-theme-choice="dark">${ICONS.dark}<span>${TEXT.dark}</span></button>
          <button type="button" class="site-menu__choice" data-theme-choice="system">${ICONS.system}<span>${TEXT.system}</span></button>
        </div>
      </section>
      <section class="site-menu__section">
        <div class="site-menu__label">${TEXT.language}</div>
        <div class="site-menu__grid site-menu__grid--2" role="group" aria-label="${TEXT.language}">
          <button type="button" class="site-menu__choice" data-lang-choice="en"><span class="site-menu__lang">EN</span><span>English</span></button>
          <button type="button" class="site-menu__choice" data-lang-choice="zh"><span class="site-menu__lang">${TEXT.chineseBadge}</span><span>${TEXT.chinese}</span></button>
        </div>
      </section>
      <section class="site-menu__section site-menu__section--settings">
        <div class="site-menu__label">${TEXT.settings}</div>
        <a class="site-menu__link" href="${homeHref}"><span>${homeLabel}</span>${ICONS.arrow}</a>
        <button type="button" class="site-menu__row" data-motion-toggle role="switch" aria-checked="false">
          <span>${TEXT.reduceMotion}</span>
          <span class="site-menu__switch" aria-hidden="true"><span></span></span>
        </button>
        <button type="button" class="site-menu__link site-menu__link--danger" data-reset-prefs><span>${TEXT.resetPrefs}</span></button>
      </section>
    </div>
  `;

  const trigger = mount.querySelector('#site-menu-trigger');
  const panel = mount.querySelector('#site-menu-panel');
  const themeButtons = Array.from(mount.querySelectorAll('[data-theme-choice]'));
  const langButtons = Array.from(mount.querySelectorAll('[data-lang-choice]'));
  const motionToggle = mount.querySelector('[data-motion-toggle]');
  const resetButton = mount.querySelector('[data-reset-prefs]');

  function close() {
    if (panel.hidden) return;
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-label', TEXT.openMenu);
    trigger.title = TEXT.openMenu;
    mount.classList.remove('is-open');
  }

  function open() {
    if (!panel.hidden) return;
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-label', TEXT.closeMenu);
    trigger.title = TEXT.closeMenu;
    mount.classList.add('is-open');
    sync();
  }

  function sync() {
    const mode = window.OmniTheme ? window.OmniTheme.get() : document.documentElement.dataset.themeMode || 'system';
    themeButtons.forEach((button) => {
      const selected = button.dataset.themeChoice === mode;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    const currentLang = (window.OmniI18n && window.OmniI18n.lang) || 'en';
    langButtons.forEach((button) => {
      const selected = button.dataset.langChoice === currentLang;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    if (motionToggle) {
      const reduced = window.OmniMotion ? window.OmniMotion.get() === 'reduce' : false;
      motionToggle.setAttribute('aria-checked', String(reduced));
      motionToggle.classList.toggle('is-on', reduced);
    }
  }

  window.OmniMenuSync = sync;

  trigger.addEventListener('click', (event) => {
    event.stopPropagation();
    if (panel.hidden) open();
    else close();
  });

  panel.addEventListener('click', (event) => {
    event.stopPropagation();
  });

  document.addEventListener('click', () => {
    close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (!panel.hidden) {
        close();
        trigger.focus();
      }
    }
  });

  themeButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (window.OmniTheme) window.OmniTheme.set(button.dataset.themeChoice);
      sync();
    });
  });

  langButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.langChoice === 'zh' ? 'zh' : 'en';
      const current = (window.OmniI18n && window.OmniI18n.lang) || 'en';
      if (next === current) {
        close();
        return;
      }
      if (window.OmniI18n) window.OmniI18n.set(next);
    });
  });

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      const next = motionToggle.getAttribute('aria-checked') === 'true' ? 'full' : 'reduce';
      if (window.OmniMotion) window.OmniMotion.set(next);
      window.location.reload();
    });
  }

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      try {
        localStorage.removeItem('omnikit:theme');
        localStorage.removeItem('omnikit:lang');
        localStorage.removeItem('omnikit:motion');
      } catch {
        // ignore
      }
      window.location.reload();
    });
  }

  window.addEventListener('omnikit:theme', sync);
  window.addEventListener('omnikit:motion', sync);
  sync();
})();
