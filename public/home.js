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
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
