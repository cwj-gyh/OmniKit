(function () {
  const hero = document.querySelector('.hero');
  const stage = document.querySelector('.hero__stage');
  if (!hero || !stage) return;

  const cards = Array.from(stage.querySelectorAll('.hero__showcase'));
  if (cards.length === 0) return;

  const pager = document.querySelector('.hero__pager');
  const pagerButtons = Array.from(document.querySelectorAll('.hero__dot'));
  const pagerLabel = document.getElementById('hero-pager-label');
  const heroOpen = document.getElementById('hero-open');
  const heroOpenLabel = document.getElementById('hero-open-label');
  const toolWord = document.getElementById('hero-tool-word');
  const nowEl = document.getElementById('hero-now');
  const nowNum = document.getElementById('hero-now-num');
  const nowName = document.getElementById('hero-now-name');
  const nowDesc = document.getElementById('hero-now-desc');
  const autoEl = document.querySelector('.hero__auto');

  const TOOLS = [
    { key: 'cliprelay', name: 'ClipRelay', desc: '跨设备剪贴板 · 文本、图片、文件', href: '/cliprelay' },
    { key: 'cmdnotes', name: 'CmdNotes', desc: '命令夹 · 常用命令速查与一键复制', href: '/cmdnotes' },
    { key: 'picpress', name: 'PicPress', desc: '图片压缩 · 调质量、改尺寸、换格式', href: '/picpress' },
    { key: 'devkit', name: 'DevKit', desc: '开发者小工具集 · 8 个小工具', href: '/devkit' },
    { key: 'chartkit', name: 'ChartKit', desc: '图表工坊 · 9 种图表，导出 PNG / SVG', href: '/chartkit' },
    { key: 'genkit', name: 'GenKit', desc: '生成器工具箱 · 二维码、条形码、随机数据、密码', href: '/genkit' },
  ];

  const INTERVAL = 4200;
  const reduceMotion = (window.OmniMotion && window.OmniMotion.reduced()) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let active = 0;
  let paused = false;
  let timer = null;

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function restartClass(el, className) {
    if (!el) return;
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function updateAutoLabel() {
    if (!autoEl) return;
    autoEl.textContent = reduceMotion ? 'LOCAL · 6 TOOLS' : paused ? 'AUTO PLAY · PAUSED' : 'AUTO PLAY · 6 TOOLS';
  }

  function apply(index, animateText = true) {
    active = ((index % TOOLS.length) + TOOLS.length) % TOOLS.length;
    const tool = TOOLS[active];
    cards.forEach((card, i) => card.classList.toggle('is-active', i === active));
    if (animateText && !reduceMotion) {
      restartClass(stage, 'is-switching');
      restartClass(toolWord, 'is-switching');
      restartClass(nowEl, 'is-switching');
    }
    hero.dataset.active = tool.key;
    if (toolWord) toolWord.textContent = tool.name.toUpperCase();
    if (heroOpen) heroOpen.href = tool.href;
    if (heroOpenLabel) heroOpenLabel.textContent = `打开 ${tool.name}`;
    if (nowNum) nowNum.textContent = pad2(active + 1);
    if (nowName) nowName.textContent = tool.name;
    if (nowDesc) nowDesc.textContent = tool.desc;
    pagerButtons.forEach((button, i) => {
      const selected = i === active;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    if (pagerLabel) pagerLabel.textContent = `${pad2(active + 1)} / ${tool.name.toUpperCase()}`;
  }

  function schedule() {
    window.clearTimeout(timer);
    timer = null;
    if (paused || reduceMotion) return;
    timer = window.setTimeout(() => {
      apply(active + 1);
      schedule();
    }, INTERVAL);
  }

  function pause() {
    paused = true;
    window.clearTimeout(timer);
    timer = null;
    updateAutoLabel();
  }

  function resume() {
    paused = false;
    updateAutoLabel();
    schedule();
  }

  pagerButtons.forEach((button) => {
    button.addEventListener('click', () => {
      apply(Number(button.dataset.heroIndex));
      schedule();
    });
  });

  [stage, pager].forEach((region) => {
    if (!region) return;
    region.addEventListener('pointerenter', pause);
    region.addEventListener('pointerleave', resume);
    region.addEventListener('focusin', pause);
    region.addEventListener('focusout', (event) => {
      if (!region.contains(event.relatedTarget)) resume();
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.clearTimeout(timer);
      timer = null;
    } else if (!paused) {
      schedule();
    }
  });

  apply(0, false);
  updateAutoLabel();
  schedule();
})();

(function () {
  const footer = document.querySelector('.screen--outro');
  const svg = footer && footer.querySelector('.tb-outro-svg');
  const stage = footer && footer.querySelector('.tb-footer__stage');
  if (!footer || !svg || !stage) return;

  const reduceMotion = (window.OmniMotion && window.OmniMotion.reduced()) || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const dots = Array.from(svg.querySelectorAll('.tb-svg-dot'));

  function rand(seed) {
    const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return value - Math.floor(value);
  }

  let doneTimer = null;
  function finish() {
    window.clearTimeout(doneTimer);
    doneTimer = null;
    footer.dataset.outroState = 'done';
  }

  function showStatic() {
    footer.classList.remove('is-playing');
    footer.classList.add('is-ready', 'is-static');
    footer.dataset.outroState = 'playing';
    finish();
  }

  function play() {
    if (reduceMotion) {
      showStatic();
      return;
    }
    footer.classList.remove('is-static', 'is-playing');
    footer.classList.add('is-ready');
    void footer.offsetWidth;
    footer.classList.add('is-playing');
    footer.dataset.outroState = 'playing';
    dots.forEach((dot) => dot.getAnimations().forEach((animation) => animation.cancel()));

    const svgRect = svg.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const scale = svgRect.width / 1400 || 1;
    const fallHeight = Math.max(140, svgRect.top - stageRect.top + 170);
    let maxEnd = 0;

    dots.forEach((dot, index) => {
      const radius = Number(dot.getAttribute('r')) || 31;
      const drop = (fallHeight + rand(index + 1) * 130) / scale;
      const drift = ((rand(index + 7) - 0.5) * 150) / scale;
      const duration = 1020 + rand(index + 13) * 380;
      const delay = 260 + index * 58 + rand(index + 19) * 100;
      const bounce1 = Math.max(12, radius * 0.58);
      const bounce2 = bounce1 * 0.3;
      const frames = [
        {
          transform: `translate(${drift.toFixed(1)}px, ${(-drop).toFixed(1)}px) scale(0.35)`,
          opacity: 0,
          offset: 0,
          easing: 'cubic-bezier(0.55, 0.02, 0.9, 0.55)',
        },
        {
          transform: `translate(${(drift * 0.45).toFixed(1)}px, ${(-drop * 0.45).toFixed(1)}px) scale(1)`,
          opacity: 1,
          offset: 0.45,
          easing: 'cubic-bezier(0.4, 0, 0.85, 0.6)',
        },
        {
          transform: 'translate(0px, 0px) scale(1.22, 0.78)',
          opacity: 1,
          offset: 0.63,
          easing: 'cubic-bezier(0.18, 0.8, 0.3, 1)',
        },
        {
          transform: `translate(0px, ${(-bounce1).toFixed(1)}px) scale(0.94, 1.06)`,
          opacity: 1,
          offset: 0.75,
          easing: 'cubic-bezier(0.5, 0, 0.9, 0.55)',
        },
        {
          transform: 'translate(0px, 0px) scale(1.1, 0.9)',
          opacity: 1,
          offset: 0.86,
          easing: 'cubic-bezier(0.18, 0.8, 0.3, 1)',
        },
        {
          transform: `translate(0px, ${(-bounce2).toFixed(1)}px) scale(1, 1)`,
          opacity: 1,
          offset: 0.94,
          easing: 'cubic-bezier(0.5, 0, 0.9, 0.55)',
        },
        {
          transform: 'translate(0px, 0px) scale(1, 1)',
          opacity: 1,
          offset: 1,
        },
      ];
      dot.animate(frames, { duration, delay, easing: 'linear', fill: 'both' });
      maxEnd = Math.max(maxEnd, delay + duration);
    });

    window.clearTimeout(doneTimer);
    doneTimer = window.setTimeout(finish, maxEnd + 80);
  }

  footer.classList.add('is-ready');
  footer.dataset.outroState = 'idle';

  if (reduceMotion || !('IntersectionObserver' in window)) {
    showStatic();
    return;
  }

  let hasPlayed = false;
  let leftAfterPlay = false;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.intersectionRatio >= 0.35) {
          if (!hasPlayed) {
            hasPlayed = true;
            play();
          } else if (leftAfterPlay) {
            leftAfterPlay = false;
            play();
          }
        } else if (entry.intersectionRatio <= 0.05 && hasPlayed) {
          leftAfterPlay = true;
        }
      });
    },
    { threshold: [0, 0.05, 0.35, 0.6] },
  );
  observer.observe(footer);
})();
