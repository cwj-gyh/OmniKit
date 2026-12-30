(function () {
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = 'omnikit:chartkit:v1';
  const IS_ZH = window.OmniI18n && window.OmniI18n.lang === 'zh';
  const LOCALE = IS_ZH ? 'zh-CN' : 'en-US';
  const FONT = "system-ui, -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif";

  const CHART_TYPES = [
    { key: 'bar', label: '柱状图', icon: '<path d="M5 20V10M12 20V4M19 20v-7"/>' },
    { key: 'horizontal', label: '条形图', icon: '<path d="M4 6h11M4 12h16M4 18h8"/>' },
    { key: 'line', label: '折线图', icon: '<path d="m3 17 5-6 4 3 5-8 4 5"/>' },
    { key: 'pie', label: '饼图', icon: '<path d="M12 3a9 9 0 1 0 9 9h-9Z"/><path d="M12 3v9h9"/>' },
    { key: 'donut', label: '环形图', icon: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>' },
    { key: 'scatter', label: '散点图', icon: '<circle cx="7" cy="15" r="1.6"/><circle cx="11" cy="9" r="1.6"/><circle cx="15" cy="13" r="1.6"/><circle cx="19" cy="6" r="1.6"/><circle cx="6" cy="7" r="1.6"/>' },
    { key: 'radar', label: '雷达图', icon: '<path d="m12 3 8 6-3 10H7L4 9Z"/><path d="m12 8 4 3-1.5 5h-5L8 11Z"/>' },
    { key: 'funnel', label: '漏斗图', icon: '<path d="M4 5h16l-5 6v7l-6 2v-9Z"/>' },
    { key: 'heatmap', label: '热力图', icon: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>' },
  ];
  const TYPE_LABEL = Object.fromEntries(CHART_TYPES.map((t) => [t.key, t.label]));

  const PALETTES = {
    brand: ['#2b46f0', '#f46f2c', '#00a44d', '#f6b000', '#4eaebf', '#e43936', '#7c5cff', '#e85d9a'],
    pastel: ['#6c8cff', '#ff9f6b', '#4fd18b', '#ffd166', '#63c7d6', '#ff7a7a', '#a78bfa', '#f68fc4'],
    ocean: ['#0f4c81', '#1f7ae0', '#37b6e9', '#65d6c4', '#9be3b5', '#3b4a6b', '#5c8df6', '#7a9e9f'],
    sunset: ['#e63946', '#f3722c', '#f8961e', '#f9c74f', '#f9844a', '#c1121f', '#ff7b54', '#ffb703'],
    mono: ['#141414', '#3b3831', '#6e6759', '#8d8574', '#a39b89', '#4eaebf', '#2b46f0', '#7c5cff'],
  };
  const PALETTE_LABEL = { brand: '品牌色', pastel: '柔和色', ocean: '海洋色', sunset: '日落色', mono: '黑白青' };

  const BG_THEMES = {
    paper: { bg: '#fffcf4', fg: '#141414', muted: '#6e6759', grid: 'rgba(20,20,20,0.12)', axis: 'rgba(20,20,20,0.36)', soft: '#f3ecde' },
    white: { bg: '#ffffff', fg: '#141414', muted: '#6e6759', grid: 'rgba(20,20,20,0.11)', axis: 'rgba(20,20,20,0.36)', soft: '#f2f2f2' },
    transparent: { bg: null, fg: '#141414', muted: '#6e6759', grid: 'rgba(20,20,20,0.12)', axis: 'rgba(20,20,20,0.36)', soft: '#f3ecde' },
    dark: { bg: '#141414', fg: '#f4eee1', muted: '#b7ae9c', grid: 'rgba(244,238,225,0.16)', axis: 'rgba(244,238,225,0.42)', soft: '#232326' },
  };

  const SAMPLE_DATA = IS_ZH
    ? {
        headers: ['月份', '访问量', '转化量'],
        rows: [
          ['1月', '120', '48'],
          ['2月', '168', '62'],
          ['3月', '145', '55'],
          ['4月', '210', '88'],
          ['5月', '260', '105'],
          ['6月', '238', '96'],
        ],
      }
    : {
        headers: ['Month', 'Visits', 'Conversions'],
        rows: [
          ['Jan', '120', '48'],
          ['Feb', '168', '62'],
          ['Mar', '145', '55'],
          ['Apr', '210', '88'],
          ['May', '260', '105'],
          ['Jun', '238', '96'],
        ],
      };
  const SAMPLE_TEXT = IS_ZH
    ? { title: '月度数据概览', subtitle: '2026 上半年 · 示例数据', xLabel: '月份', yLabel: '数量' }
    : { title: 'Monthly Overview', subtitle: 'H1 2026 · Sample data', xLabel: 'Month', yLabel: 'Count' };
  const DEFAULT_DATA = SAMPLE_DATA;

  const DEFAULT_CONFIG = {
    type: 'bar',
    title: SAMPLE_TEXT.title,
    subtitle: SAMPLE_TEXT.subtitle,
    xLabel: SAMPLE_TEXT.xLabel,
    yLabel: SAMPLE_TEXT.yLabel,
    legend: true,
    legendPos: 'top',
    grid: true,
    dataLabels: true,
    smooth: false,
    area: false,
    points: true,
    stacked: false,
    sort: 'none',
    decimals: 0,
    prefix: '',
    suffix: '',
    palette: 'brand',
    colors: [...PALETTES.brand],
    background: 'paper',
    width: 960,
    height: 540,
    exportScale: 2,
  };

  let data = clone(DEFAULT_DATA);
  let config = clone(DEFAULT_CONFIG);
  let renderTimer = null;
  let saveTimer = null;
  let toastTimer = null;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function toast(message) {
    const el = $('ck-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 1900);
  }

  function toNum(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    const clean = String(value ?? '').replace(/[,\s¥$%]/g, '');
    const n = Number(clean);
    return Number.isFinite(n) ? n : 0;
  }

  function isNumericValue(value) {
    const text = String(value ?? '').trim();
    return text !== '' && Number.isFinite(Number(text.replace(/[,\s]/g, '')));
  }

  function fmtNum(value) {
    const decimals = Math.max(0, Math.min(4, Number(config.decimals) || 0));
    if (!Number.isFinite(value)) return '—';
    const text = value.toLocaleString(LOCALE, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${config.prefix || ''}${text}${config.suffix || ''}`;
  }

  function fmtTick(value) {
    if (!Number.isFinite(value)) return '';
    const abs = Math.abs(value);
    let text;
    if (IS_ZH) {
      if (abs >= 100000000) text = `${Number((value / 100000000).toFixed(1))}亿`;
      else if (abs >= 10000) text = `${Number((value / 10000).toFixed(1))}万`;
      else {
        const decimals = Number.isInteger(value) ? 0 : 2;
        text = value.toLocaleString(LOCALE, { maximumFractionDigits: decimals });
      }
    } else if (abs >= 1000000000) text = `${Number((value / 1000000000).toFixed(1))}B`;
    else if (abs >= 1000000) text = `${Number((value / 1000000).toFixed(1))}M`;
    else if (abs >= 1000) text = `${Number((value / 1000).toFixed(1))}K`;
    else {
      const decimals = Number.isInteger(value) ? 0 : 2;
      text = value.toLocaleString(LOCALE, { maximumFractionDigits: decimals });
    }
    return text;
  }

  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function truncate(text, max) {
    const str = String(text ?? '');
    return str.length > max ? `${str.slice(0, max - 1)}…` : str;
  }

  function round(n) {
    return Math.round(n * 100) / 100;
  }

  function line(x1, y1, x2, y2, stroke, width = 1, dash = '', opacity = 1) {
    return `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" stroke="${stroke}" stroke-width="${width}"${dash ? ` stroke-dasharray="${dash}"` : ''}${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`;
  }

  function text(x, y, str, attrs = '') {
    return `<text x="${round(x)}" y="${round(y)}" ${attrs}>${esc(str)}</text>`;
  }

  function hexToRgb(hex) {
    const raw = String(hex || '').replace('#', '');
    const full = raw.length === 3 ? raw.split('').map((ch) => ch + ch).join('') : raw;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return [20, 20, 20];
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
  }

  function rgbToHex(rgb) {
    return `#${rgb.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('')}`;
  }

  function mixColor(from, to, t) {
    const a = typeof from === 'string' && from.startsWith('#') ? hexToRgb(from) : [255, 252, 244];
    const b = typeof to === 'string' && to.startsWith('#') ? hexToRgb(to) : [20, 20, 20];
    const p = clamp(t, 0, 1);
    return rgbToHex([a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p]);
  }

  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastText(bg, dark = '#141414', light = '#fff9ec') {
    return luminance(bg) > 0.48 ? dark : light;
  }

  function colorAt(index) {
    const colors = config.colors && config.colors.length ? config.colors : PALETTES.brand;
    return colors[index % colors.length] || '#2b46f0';
  }

  function niceScale(min, max, maxTicks = 5, includeZero = true) {
    if (!Number.isFinite(min) || !Number.isFinite(max)) {
      min = 0;
      max = 1;
    }
    if (includeZero) {
      min = Math.min(0, min);
      max = Math.max(0, max);
    }
    if (min === max) {
      if (includeZero) {
        if (min === 0) max = 1;
        else if (min > 0) min = 0;
        else max = 0;
      } else {
        const delta = Math.abs(min) * 0.1 || 1;
        min -= delta;
        max += delta;
      }
    }
    const range = max - min;
    const rough = range / Math.max(1, maxTicks - 1);
    const mag = 10 ** Math.floor(Math.log10(rough));
    const norm = rough / mag;
    let step;
    if (norm <= 1) step = 1;
    else if (norm <= 2) step = 2;
    else if (norm <= 2.5) step = 2.5;
    else if (norm <= 5) step = 5;
    else step = 10;
    step *= mag;
    let niceMin = includeZero && min >= 0 ? 0 : Math.floor(min / step) * step;
    let niceMax = Math.ceil(max / step) * step;
    if (niceMax <= niceMin) niceMax = niceMin + step;
    const ticks = [];
    const count = Math.round((niceMax - niceMin) / step);
    for (let i = 0; i <= count; i += 1) ticks.push(Number((niceMin + i * step).toFixed(10)));
    return { min: niceMin, max: niceMax, step, ticks };
  }

  function scaleFn(d0, d1, r0, r1) {
    const span = d1 - d0 || 1;
    return (v) => r0 + ((v - d0) / span) * (r1 - r0);
  }

  function sortRowsIfNeeded(cats, series) {
    if (config.sort === 'none') return { cats, series };
    const order = cats.map((_, i) => i);
    const score = (i) => {
      const total = series.reduce((sum, s) => sum + (s.values[i] || 0), 0);
      return total;
    };
    order.sort((a, b) => (config.sort === 'desc' ? score(b) - score(a) : score(a) - score(b)));
    return {
      cats: order.map((i) => cats[i]),
      series: series.map((s) => ({ ...s, values: order.map((i) => s.values[i]) })),
    };
  }

  function rawSeries() {
    const headers = data.headers || [];
    const rows = data.rows || [];
    const cats = rows.map((row) => String(row[0] ?? ''));
    const series = headers.slice(1).map((name, i) => ({
      name: String(name || `系列${i + 1}`),
      values: rows.map((row) => toNum(row[i + 1])),
    }));
    return { cats, series };
  }

  /* ---------- 数据解析 ---------- */
  function parseDelimited(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '').trim();
    const lines = clean.split(/\r?\n/).filter((line) => line.trim() !== '');
    if (lines.length === 0) return null;
    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    const rows = [];
    for (const rawLine of lines) {
      const cells = [];
      let current = '';
      let quoted = false;
      for (let i = 0; i < rawLine.length; i += 1) {
        const ch = rawLine[i];
        if (quoted) {
          if (ch === '"' && rawLine[i + 1] === '"') {
            current += '"';
            i += 1;
          } else if (ch === '"') {
            quoted = false;
          } else {
            current += ch;
          }
        } else if (ch === '"') {
          quoted = true;
        } else if (ch === delimiter) {
          cells.push(current.trim());
          current = '';
        } else {
          current += ch;
        }
      }
      cells.push(current.trim());
      if (cells.some((cell) => cell !== '')) rows.push(cells);
    }
    if (rows.length === 0) return null;
    const width = Math.max(2, ...rows.map((row) => row.length));
    const headers = rows[0].slice();
    while (headers.length < width) headers.push(`系列${headers.length}`);
    const body = rows.slice(1).map((row) => {
      const next = row.slice();
      while (next.length < width) next.push('');
      return next;
    });
    if (body.length === 0) body.push(new Array(width).fill(''));
    return { headers: headers.map((h, i) => String(h || (i === 0 ? '分类' : `系列${i}`))), rows: body };
  }

  function parseInput(text) {
    const raw = String(text || '').replace(/^\uFEFF/, '').trim();
    if (!raw) return null;
    if (raw.startsWith('[') || raw.startsWith('{')) {
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return null;
      }
      if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.headers) && Array.isArray(parsed.rows)) {
        return normalizeData(parsed);
      }
      if (Array.isArray(parsed)) {
        if (parsed.length === 0) return null;
        if (Array.isArray(parsed[0])) {
          const headers = parsed[0].map((h, i) => String(h || `列${i + 1}`));
          const rows = parsed.slice(1).map((row) => headers.map((_, i) => String(row[i] ?? '')));
          if (rows.length === 0) rows.push(headers.map(() => ''));
          return normalizeData({ headers, rows });
        }
        if (typeof parsed[0] === 'object' && parsed[0] !== null) {
          const headers = Object.keys(parsed[0]);
          const rows = parsed.map((entry) => headers.map((key) => String(entry[key] ?? '')));
          return normalizeData({ headers, rows });
        }
      }
      return null;
    }
    return parseDelimited(raw);
  }

  function normalizeData(input) {
    if (!input || !Array.isArray(input.headers)) return null;
    let headers = input.headers.map((h, i) => String(h || (i === 0 ? '分类' : `系列${i}`)));
    if (headers.length < 2) headers.push('系列1');
    if (headers.length > 12) headers = headers.slice(0, 12);
    let rows = Array.isArray(input.rows)
      ? input.rows.map((row) => headers.map((_, i) => String(Array.isArray(row) ? row[i] ?? '' : i === 0 ? row ?? '' : '')))
      : [];
    if (rows.length === 0) rows.push(headers.map(() => ''));
    if (rows.length > 200) rows = rows.slice(0, 200);
    return { headers, rows };
  }

  /* ---------- 渲染 SVG ---------- */
  function getLegendItems(type, cats, series) {
    if (type === 'pie' || type === 'donut') {
      return cats
        .map((label, i) => ({ label: label || `项目 ${i + 1}`, color: colorAt(i), index: i }))
        .filter((_, i) => toNum(data.rows[i]?.[1]) > 0);
    }
    if (type === 'funnel' || type === 'heatmap') return [];
    return series.map((s, i) => ({ label: s.name, color: colorAt(i) }));
  }

  function planLegend(items) {
    if (!config.legend || items.length === 0) return { show: false, pos: config.legendPos, lines: [], height: 0, width: 0 };
    if (config.legendPos === 'right') {
      return {
        show: true,
        pos: 'right',
        lines: [items.map((item) => ({ ...item }))],
        height: items.length * 22,
        width: 150,
      };
    }
    const maxWidth = config.width - 64;
    const lines = [];
    let line = [];
    let lineWidth = 0;
    for (const item of items) {
      const label = truncate(item.label, 14);
      const width = 26 + label.length * 7.4 + 18;
      if (line.length > 0 && lineWidth + width > maxWidth) {
        lines.push(line);
        line = [];
        lineWidth = 0;
      }
      line.push({ ...item, label, width });
      lineWidth += width;
    }
    if (line.length > 0) lines.push(line);
    return { show: true, pos: config.legendPos, lines, height: lines.length * 22, width: 0 };
  }

  function drawLegend(parts, legend, plot, W, H, theme) {
    if (!legend.show) return;
    if (legend.pos === 'right') {
      const x = plot.x + plot.w + 18;
      const items = legend.lines[0] || [];
      items.forEach((item, i) => {
        const y = plot.y + 10 + i * 22;
        parts.push(`<rect x="${x}" y="${y - 8}" width="14" height="10" rx="3" fill="${item.color}"/>`);
        parts.push(text(x + 22, y + 1, truncate(item.label, 12), `font-size="12" fill="${theme.fg}"`));
      });
      return;
    }
    const startY = legend.pos === 'top' ? plot.y - legend.height - 4 : plot.y + plot.h + 22;
    legend.lines.forEach((lineItems, li) => {
      let x = 32;
      const y = startY + li * 22 + 12;
      for (const item of lineItems) {
        parts.push(`<rect x="${round(x)}" y="${round(y - 9)}" width="14" height="10" rx="3" fill="${item.color}"/>`);
        parts.push(text(x + 21, y, item.label, `font-size="12" fill="${theme.fg}"`));
        x += item.width;
      }
    });
  }

  function drawTitle(parts, layout, theme) {
    if (layout.titleY) {
      parts.push(text(32, layout.titleY, truncate(config.title, 40), `font-size="26" font-weight="800" fill="${theme.fg}"`));
    }
    if (layout.subtitleY) {
      parts.push(text(32, layout.subtitleY, truncate(config.subtitle, 60), `font-size="13" fill="${theme.muted}"`));
    }
  }

  function drawXLabels(parts, plot, cats, theme, options = {}) {
    const maxLabels = Math.max(2, Math.floor((options.width || plot.w) / 72));
    const step = Math.max(1, Math.ceil(cats.length / maxLabels));
    const groupW = (options.width || plot.w) / Math.max(1, cats.length);
    cats.forEach((cat, i) => {
      if (i % step !== 0) return;
      const x = (options.startX ?? plot.x) + i * groupW + groupW / 2;
      const y = options.y ?? plot.y + plot.h + 20;
      parts.push(text(x, y, truncate(cat, 10), `font-size="11" fill="${theme.muted}" text-anchor="${options.anchor || 'middle'}"`));
    });
  }

  function drawAxisTitles(parts, plot, W, H, theme) {
    const xLabel = config.xLabel || (config.type === 'scatter' ? data.headers[0] || '' : '');
    const yLabel = config.yLabel;
    if (xLabel) {
      parts.push(text(plot.x + plot.w / 2, plot.y + plot.h + 42, truncate(xLabel, 28), `font-size="12" fill="${theme.muted}" text-anchor="middle"`));
    }
    if (yLabel) {
      const x = 18;
      const y = plot.y + plot.h / 2;
      parts.push(`<text x="${x}" y="${round(y)}" font-size="12" fill="${theme.muted}" text-anchor="middle" transform="rotate(-90 ${x} ${round(y)})">${esc(truncate(yLabel, 28))}</text>`);
    }
  }

  function drawYGridAndAxis(parts, plot, scale, theme) {
    const y = scaleFn(scale.min, scale.max, plot.y + plot.h, plot.y);
    scale.ticks.forEach((tick) => {
      const ty = y(tick);
      if (config.grid) parts.push(line(plot.x, ty, plot.x + plot.w, ty, theme.grid, 1));
      parts.push(text(plot.x - 10, ty + 4, fmtTick(tick), `font-size="11" fill="${theme.muted}" text-anchor="end"`));
    });
    parts.push(line(plot.x, plot.y, plot.x, plot.y + plot.h, theme.axis, 1.5));
    parts.push(line(plot.x, plot.y + plot.h, plot.x + plot.w, plot.y + plot.h, theme.axis, 1.5));
    return y;
  }

  function drawXGridAndAxis(parts, plot, scale, theme) {
    const x = scaleFn(scale.min, scale.max, plot.x, plot.x + plot.w);
    scale.ticks.forEach((tick) => {
      const tx = x(tick);
      if (config.grid) parts.push(line(tx, plot.y, tx, plot.y + plot.h, theme.grid, 1));
      parts.push(text(tx, plot.y + plot.h + 20, fmtTick(tick), `font-size="11" fill="${theme.muted}" text-anchor="middle"`));
    });
    parts.push(line(plot.x, plot.y, plot.x, plot.y + plot.h, theme.axis, 1.5));
    parts.push(line(plot.x, plot.y + plot.h, plot.x + plot.w, plot.y + plot.h, theme.axis, 1.5));
    return x;
  }

  function renderBar(parts, plot, ctx, horizontal) {
    const { theme, cats: rawCats, series: rawSeriesData } = ctx;
    const { cats, series } = sortRowsIfNeeded(rawCats, rawSeriesData);
    if (series.length === 0 || cats.length === 0) return false;
    const stacked = config.stacked && !horizontal && series.every((s) => s.values.every((v) => v >= 0));
    let min = 0;
    let max = 0;
    if (stacked) {
      cats.forEach((_, i) => {
        const total = series.reduce((sum, s) => sum + s.values[i], 0);
        max = Math.max(max, total);
      });
    } else {
      series.forEach((s) => s.values.forEach((v) => {
        min = Math.min(min, v);
        max = Math.max(max, v);
      }));
    }
    const scale = niceScale(min, max, 5, true);

    if (!horizontal) {
      const y = drawYGridAndAxis(parts, plot, scale, theme);
      drawXLabels(parts, plot, cats, theme);
      const groupW = plot.w / cats.length;
      const inner = groupW * 0.72;
      const zeroY = y(0);
      if (stacked) {
        const barW = Math.max(3, inner * 0.72);
        cats.forEach((_, i) => {
          const x = plot.x + i * groupW + (groupW - barW) / 2;
          let acc = 0;
          series.forEach((s, si) => {
            const v = s.values[i];
            if (v <= 0) return;
            const y0 = y(acc);
            acc += v;
            const y1 = y(acc);
            const h = Math.max(1, y0 - y1);
            const fill = colorAt(si);
            parts.push(`<rect x="${round(x)}" y="${round(y1)}" width="${round(barW)}" height="${round(h)}" rx="2.5" fill="${fill}"/>`);
            if (config.dataLabels && h >= 16) {
              parts.push(text(x + barW / 2, y1 + h / 2 + 4, fmtNum(v), `font-size="10" font-weight="700" fill="${contrastText(fill)}" text-anchor="middle"`));
            }
          });
        });
      } else {
        const barW = Math.max(2, (inner / series.length) * 0.84);
        series.forEach((s, si) => {
          const fill = colorAt(si);
          cats.forEach((_, i) => {
            const cx = plot.x + i * groupW + (groupW - inner) / 2 + (inner / series.length) * si + (inner / series.length) / 2;
            const v = s.values[i];
            const yv = y(v);
            const top = Math.min(yv, zeroY);
            const h = Math.max(1, Math.abs(yv - zeroY));
            parts.push(`<rect x="${round(cx - barW / 2)}" y="${round(top)}" width="${round(barW)}" height="${round(h)}" rx="2.5" fill="${fill}"/>`);
            if (config.dataLabels && v !== 0 && Math.abs(zeroY - yv) > 12) {
              const labelY = v >= 0 ? top - 5 : top + h + 12;
              parts.push(text(cx, labelY, fmtNum(v), `font-size="10" font-weight="700" fill="${theme.fg}" text-anchor="middle"`));
            }
          });
        });
      }
      drawAxisTitles(parts, plot, ctx.W, ctx.H, theme);
      return true;
    }

    return false;
  }

  function renderBarHorizontal(parts, plot, ctx) {
    const { theme, cats: rawCats, series: rawSeriesData } = ctx;
    const { cats, series } = sortRowsIfNeeded(rawCats, rawSeriesData);
    if (series.length === 0 || cats.length === 0) return false;
    let min = 0;
    let max = 0;
    series.forEach((s) => s.values.forEach((v) => {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }));
    const scale = niceScale(min, max, 5, true);
    const x = drawXGridAndAxis(parts, plot, scale, theme);
    const zeroX = x(0);
    const groupH = plot.h / cats.length;
    const inner = groupH * 0.72;
    const barH = Math.max(2, (inner / series.length) * 0.82);
    series.forEach((s, si) => {
      const fill = colorAt(si);
      cats.forEach((cat, i) => {
        const cy = plot.y + i * groupH + (groupH - inner) / 2 + (inner / series.length) * si + (inner / series.length) / 2;
        const v = s.values[i];
        const xv = x(v);
        const left = Math.min(xv, zeroX);
        const w = Math.max(1, Math.abs(xv - zeroX));
        parts.push(`<rect x="${round(left)}" y="${round(cy - barH / 2)}" width="${round(w)}" height="${round(barH)}" rx="2.5" fill="${fill}"/>`);
        if (config.dataLabels && v !== 0) {
          const labelX = v >= 0 ? left + w + 6 : left - 6;
          parts.push(text(labelX, cy + 4, fmtNum(v), `font-size="10" font-weight="700" fill="${theme.fg}" text-anchor="${v >= 0 ? 'start' : 'end'}"`));
        }
      });
    });
    cats.forEach((cat, i) => {
      const cy = plot.y + i * groupH + groupH / 2;
      parts.push(text(plot.x - 10, cy + 4, truncate(cat, 10), `font-size="11" fill="${theme.muted}" text-anchor="end"`));
    });
    drawAxisTitles(parts, plot, ctx.W, ctx.H, theme);
    return true;
  }

  function renderLine(parts, plot, ctx) {
    const { theme, cats: rawCats, series: rawSeriesData } = ctx;
    const { cats, series } = sortRowsIfNeeded(rawCats, rawSeriesData);
    if (series.length === 0 || cats.length === 0) return false;
    let min = 0;
    let max = 0;
    series.forEach((s) => s.values.forEach((v) => {
      min = Math.min(min, v);
      max = Math.max(max, v);
    }));
    const scale = niceScale(min, max, 5, true);
    const y = drawYGridAndAxis(parts, plot, scale, theme);
    drawXLabels(parts, plot, cats, theme);
    const n = cats.length;
    const xAt = (i) => (n === 1 ? plot.x + plot.w / 2 : plot.x + (plot.w * i) / (n - 1));
    const baseY = y(scale.min);

    series.forEach((s, si) => {
      const fill = colorAt(si);
      const points = s.values.map((v, i) => ({ x: xAt(i), y: y(v) }));
      if (points.length === 0) return;
      let d = `M ${round(points[0].x)} ${round(points[0].y)}`;
      if (config.smooth && points.length > 2) {
        for (let i = 0; i < points.length - 1; i += 1) {
          const p0 = points[Math.max(0, i - 1)];
          const p1 = points[i];
          const p2 = points[i + 1];
          const p3 = points[Math.min(points.length - 1, i + 2)];
          const c1x = p1.x + (p2.x - p0.x) / 6;
          const c1y = p1.y + (p2.y - p0.y) / 6;
          const c2x = p2.x - (p3.x - p1.x) / 6;
          const c2y = p2.y - (p3.y - p1.y) / 6;
          d += ` C ${round(c1x)} ${round(c1y)} ${round(c2x)} ${round(c2y)} ${round(p2.x)} ${round(p2.y)}`;
        }
      } else {
        for (let i = 1; i < points.length; i += 1) d += ` L ${round(points[i].x)} ${round(points[i].y)}`;
      }
      if (config.area) {
        const areaD = `${d} L ${round(points[points.length - 1].x)} ${round(baseY)} L ${round(points[0].x)} ${round(baseY)} Z`;
        parts.push(`<path d="${areaD}" fill="${fill}" opacity="0.16"/>`);
      }
      parts.push(`<path d="${d}" fill="none" stroke="${fill}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
      if (config.points || config.dataLabels) {
        points.forEach((p, i) => {
          if (config.points) parts.push(`<circle cx="${round(p.x)}" cy="${round(p.y)}" r="3.6" fill="${fill}" stroke="${theme.bg || '#ffffff'}" stroke-width="1.5"/>`);
          if (config.dataLabels) {
            parts.push(text(p.x, p.y - 10, fmtNum(s.values[i]), `font-size="10" font-weight="700" fill="${theme.fg}" text-anchor="middle"`));
          }
        });
      }
    });
    drawAxisTitles(parts, plot, ctx.W, ctx.H, theme);
    return true;
  }

  function renderScatter(parts, plot, ctx) {
    const { theme, cats, series } = ctx;
    if (series.length === 0 || cats.length === 0) return false;
    const xs = cats.map((cat, i) => (isNumericValue(cat) ? toNum(cat) : i + 1));
    const allY = series.flatMap((s) => s.values);
    const scaleX = niceScale(Math.min(...xs), Math.max(...xs), 5, false);
    const scaleY = niceScale(Math.min(...allY), Math.max(...allY), 5, false);
    const x = scaleFn(scaleX.min, scaleX.max, plot.x, plot.x + plot.w);
    const y = scaleFn(scaleY.min, scaleY.max, plot.y + plot.h, plot.y);
    if (config.grid) {
      scaleY.ticks.forEach((tick) => parts.push(line(plot.x, y(tick), plot.x + plot.w, y(tick), theme.grid, 1)));
      scaleX.ticks.forEach((tick) => parts.push(line(x(tick), plot.y, x(tick), plot.y + plot.h, theme.grid, 1)));
    }
    scaleY.ticks.forEach((tick) => parts.push(text(plot.x - 10, y(tick) + 4, fmtTick(tick), `font-size="11" fill="${theme.muted}" text-anchor="end"`)));
    scaleX.ticks.forEach((tick) => parts.push(text(x(tick), plot.y + plot.h + 20, fmtTick(tick), `font-size="11" fill="${theme.muted}" text-anchor="middle"`)));
    parts.push(line(plot.x, plot.y, plot.x, plot.y + plot.h, theme.axis, 1.5));
    parts.push(line(plot.x, plot.y + plot.h, plot.x + plot.w, plot.y + plot.h, theme.axis, 1.5));
    series.forEach((s, si) => {
      const fill = colorAt(si);
      s.values.forEach((v, i) => {
        parts.push(`<circle cx="${round(x(xs[i]))}" cy="${round(y(v))}" r="5" fill="${fill}" opacity="0.88" stroke="${theme.bg || '#ffffff'}" stroke-width="1.5"/>`);
        if (config.dataLabels) {
          parts.push(text(x(xs[i]), y(v) - 10, fmtNum(v), `font-size="10" font-weight="700" fill="${theme.fg}" text-anchor="middle"`));
        }
      });
    });
    drawAxisTitles(parts, plot, ctx.W, ctx.H, theme);
    return true;
  }

  function polar(cx, cy, r, angle) {
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  }

  function piePath(cx, cy, r0, r1, a0, a1) {
    const delta = a1 - a0;
    if (delta >= Math.PI * 2 - 0.0001) {
      const outer = `M ${round(cx)} ${round(cy - r1)} A ${r1} ${r1} 0 1 1 ${round(cx - 0.01)} ${round(cy - r1)} Z`;
      if (r0 <= 0) return outer;
      const inner = ` M ${round(cx)} ${round(cy - r0)} A ${r0} ${r0} 0 1 0 ${round(cx - 0.01)} ${round(cy - r0)} Z`;
      return `${outer}${inner}`;
    }
    const p1 = polar(cx, cy, r1, a0);
    const p2 = polar(cx, cy, r1, a1);
    const large = delta > Math.PI ? 1 : 0;
    if (r0 <= 0) {
      return `M ${round(cx)} ${round(cy)} L ${round(p1.x)} ${round(p1.y)} A ${r1} ${r1} 0 ${large} 1 ${round(p2.x)} ${round(p2.y)} Z`;
    }
    const p3 = polar(cx, cy, r0, a1);
    const p4 = polar(cx, cy, r0, a0);
    return `M ${round(p1.x)} ${round(p1.y)} A ${r1} ${r1} 0 ${large} 1 ${round(p2.x)} ${round(p2.y)} L ${round(p3.x)} ${round(p3.y)} A ${r0} ${r0} 0 ${large} 0 ${round(p4.x)} ${round(p4.y)} Z`;
  }

  function renderPie(parts, plot, ctx, donut) {
    const { theme, cats, series } = ctx;
    const entries = cats
      .map((label, i) => ({ label: label || `项目 ${i + 1}`, value: Math.max(0, series[0]?.values[i] || 0), color: colorAt(i), index: i }))
      .filter((entry) => entry.value > 0);
    if (entries.length === 0) return false;
    const total = entries.reduce((sum, entry) => sum + entry.value, 0);
    const cx = plot.x + plot.w / 2;
    const cy = plot.y + plot.h / 2;
    const r1 = Math.max(20, Math.min(plot.w, plot.h) * 0.44);
    const r0 = donut ? r1 * 0.56 : 0;
    let angle = -Math.PI / 2;
    entries.forEach((entry) => {
      const delta = (entry.value / total) * Math.PI * 2;
      const path = piePath(cx, cy, r0, r1, angle, angle + delta);
      parts.push(`<path d="${path}" fill="${entry.color}" fill-rule="evenodd" stroke="${theme.bg || '#fffcf4'}" stroke-width="2"/>`);
      const mid = angle + delta / 2;
      if (config.dataLabels && delta > 0.28) {
        const rMid = donut ? (r0 + r1) / 2 : r1 * 0.64;
        const pos = polar(cx, cy, rMid, mid);
        parts.push(text(pos.x, pos.y + 4, `${Math.round((entry.value / total) * 100)}%`, `font-size="11" font-weight="800" fill="${contrastText(entry.color)}" text-anchor="middle"`));
      }
      angle += delta;
    });
    if (donut) {
      parts.push(text(cx, cy - 4, '总计', `font-size="11" fill="${theme.muted}" text-anchor="middle"`));
      parts.push(text(cx, cy + 18, fmtTick(total), `font-size="20" font-weight="800" fill="${theme.fg}" text-anchor="middle"`));
    }
    return true;
  }

  function polygonPoints(cx, cy, r, sides, rotation = -Math.PI / 2) {
    return Array.from({ length: sides }, (_, i) => polar(cx, cy, r, rotation + (Math.PI * 2 * i) / sides));
  }

  function renderRadar(parts, plot, ctx) {
    const { theme, cats, series } = ctx;
    const n = cats.length;
    if (n < 3 || series.length === 0) return false;
    const maxVal = Math.max(0, ...series.flatMap((s) => s.values));
    const scale = niceScale(0, maxVal || 1, 5, true);
    const cx = plot.x + plot.w / 2;
    const cy = plot.y + plot.h / 2 + 4;
    const radius = Math.max(24, Math.min(plot.w, plot.h) * 0.39);
    const rings = 4;
    for (let r = 1; r <= rings; r += 1) {
      const pts = polygonPoints(cx, cy, (radius * r) / rings, n).map((p) => `${round(p.x)},${round(p.y)}`).join(' ');
      parts.push(`<polygon points="${pts}" fill="none" stroke="${theme.grid}" stroke-width="1"/>`);
    }
    cats.forEach((cat, i) => {
      const angle = -Math.PI / 2 + (Math.PI * 2 * i) / n;
      const p = polar(cx, cy, radius, angle);
      if (config.grid) parts.push(line(cx, cy, p.x, p.y, theme.grid, 1));
      const labelPos = polar(cx, cy, radius + 20, angle);
      const anchor = Math.abs(labelPos.x - cx) < 8 ? 'middle' : labelPos.x > cx ? 'start' : 'end';
      parts.push(text(labelPos.x, labelPos.y + 4, truncate(cat, 8), `font-size="11" fill="${theme.muted}" text-anchor="${anchor}"`));
    });
    series.forEach((s, si) => {
      const fill = colorAt(si);
      const pts = s.values.map((v, i) => {
        const angle = -Math.PI / 2 + (Math.PI * 2 * i) / n;
        return polar(cx, cy, (Math.max(0, v) / scale.max) * radius, angle);
      });
      const pointsStr = pts.map((p) => `${round(p.x)},${round(p.y)}`).join(' ');
      parts.push(`<polygon points="${pointsStr}" fill="${fill}" fill-opacity="0.18" stroke="${fill}" stroke-width="2.5" stroke-linejoin="round"/>`);
      pts.forEach((p) => parts.push(`<circle cx="${round(p.x)}" cy="${round(p.y)}" r="3.5" fill="${fill}" stroke="${theme.bg || '#fffcf4'}" stroke-width="1.5"/>`));
    });
    return true;
  }

  function renderFunnel(parts, plot, ctx) {
    const { theme, cats, series } = ctx;
    if (cats.length === 0 || series.length === 0) return false;
    const values = series[0].values.map((v) => Math.max(0, v));
    const maxVal = Math.max(...values);
    if (maxVal <= 0) return false;
    const n = values.length;
    const gap = 6;
    const stageH = (plot.h - gap * (n - 1)) / n;
    const maxW = plot.w * 0.76;
    const cx = plot.x + plot.w / 2;
    const first = values[0] || 1;
    values.forEach((v, i) => {
      const topHalf = (v / maxVal) * (maxW / 2);
      const nextVal = i < n - 1 ? values[i + 1] : v * 0.72;
      const bottomHalf = (nextVal / maxVal) * (maxW / 2);
      const y0 = plot.y + i * (stageH + gap);
      const y1 = y0 + stageH;
      const fill = colorAt(i);
      const pts = [
        [cx - topHalf, y0],
        [cx + topHalf, y0],
        [cx + bottomHalf, y1],
        [cx - bottomHalf, y1],
      ];
      parts.push(`<polygon points="${pts.map(([x, y]) => `${round(x)},${round(y)}`).join(' ')}" fill="${fill}" stroke="${theme.bg || '#fffcf4'}" stroke-width="2"/>`);
      const fg = contrastText(fill);
      if (stageH >= 30) {
        parts.push(text(cx, y0 + stageH / 2 - 3, truncate(cats[i], 16), `font-size="13" font-weight="800" fill="${fg}" text-anchor="middle"`));
        parts.push(text(cx, y0 + stageH / 2 + 13, `${fmtNum(v)} · ${Math.round((v / first) * 100)}%`, `font-size="11" font-weight="650" fill="${fg}" text-anchor="middle" opacity="0.86"`));
      } else if (stageH >= 16) {
        parts.push(text(cx, y0 + stageH / 2 + 4, `${truncate(cats[i], 10)} · ${fmtNum(v)}`, `font-size="11" font-weight="700" fill="${fg}" text-anchor="middle"`));
      }
    });
    return true;
  }

  function renderHeatmap(parts, plot, ctx) {
    const { theme, cats, series } = ctx;
    if (cats.length === 0 || series.length === 0) return false;
    const rows = cats.length;
    const cols = series.length;
    const values = series.flatMap((s) => s.values);
    let min = Math.min(...values);
    let max = Math.max(...values);
    if (min === max) max = min + 1;
    const base = colorAt(0);
    const baseFrom = config.background === 'dark' ? '#232326' : theme.soft || '#f3ecde';
    const cellW = plot.w / cols;
    const cellH = plot.h / rows;
    const textThreshold = cellW >= 36 && cellH >= 24;
    series.forEach((s, ci) => {
      cats.forEach((cat, ri) => {
        const v = s.values[ri];
        const t = (v - min) / (max - min);
        const cellColor = mixColor(baseFrom, base, 0.12 + 0.88 * t);
        const x = plot.x + ci * cellW;
        const y = plot.y + ri * cellH;
        parts.push(`<rect x="${round(x + 1.5)}" y="${round(y + 1.5)}" width="${round(Math.max(1, cellW - 3))}" height="${round(Math.max(1, cellH - 3))}" rx="4" fill="${cellColor}"/>`);
        if (config.dataLabels && textThreshold) {
          parts.push(text(x + cellW / 2, y + cellH / 2 + 4, fmtNum(v), `font-size="11" font-weight="700" fill="${contrastText(cellColor)}" text-anchor="middle"`));
        }
      });
    });
    const maxXLabels = Math.max(1, Math.floor(plot.w / 72));
    const step = Math.max(1, Math.ceil(cols / maxXLabels));
    series.forEach((s, ci) => {
      if (ci % step !== 0) return;
      parts.push(text(plot.x + ci * cellW + cellW / 2, plot.y + plot.h + 20, truncate(s.name, 10), `font-size="11" fill="${theme.muted}" text-anchor="middle"`));
    });
    cats.forEach((cat, ri) => {
      parts.push(text(plot.x - 10, plot.y + ri * cellH + cellH / 2 + 4, truncate(cat, 10), `font-size="11" fill="${theme.muted}" text-anchor="end"`));
    });
    if (config.legend) {
      const gid = 'ck-heat-gradient';
      ctx.defs.push(`<linearGradient id="${gid}" x1="0" x2="1"><stop offset="0%" stop-color="${baseFrom}"/><stop offset="100%" stop-color="${base}"/></linearGradient>`);
      const gx = plot.x;
      const gy = plot.y + plot.h + 32;
      parts.push(`<rect x="${round(gx)}" y="${round(gy)}" width="130" height="8" rx="4" fill="url(#${gid})"/>`);
      parts.push(text(gx - 8, gy + 8, fmtTick(min), `font-size="10" fill="${theme.muted}" text-anchor="end"`));
      parts.push(text(gx + 138, gy + 8, fmtTick(max), `font-size="10" fill="${theme.muted}"`));
    }
    return true;
  }

  function buildSvg() {
    const W = clamp(Math.round(Number(config.width) || 960), 320, 2400);
    const H = clamp(Math.round(Number(config.height) || 540), 240, 2400);
    const theme = BG_THEMES[config.background] || BG_THEMES.paper;
    const { cats, series } = rawSeries();
    const legendItems = getLegendItems(config.type, cats, series);
    const legend = planLegend(legendItems);

    let top = 28;
    let titleY = 0;
    let subtitleY = 0;
    if (config.title && String(config.title).trim()) {
      titleY = top + 20;
      top += config.subtitle && String(config.subtitle).trim() ? 42 : 34;
    }
    if (config.subtitle && String(config.subtitle).trim()) {
      subtitleY = top + 12;
      top += 24;
    }
    if (legend.show && legend.pos === 'top') top += legend.height + 10;
    let bottom = 48 + (config.xLabel ? 16 : 0);
    const isHeatmap = config.type === 'heatmap';
    if (isHeatmap && config.legend) bottom += 20;
    let right = 26;
    if (legend.show && legend.pos === 'right') right += legend.width;
    if (legend.show && legend.pos === 'bottom') bottom += legend.height + 12;

    const left = 58;
    const plot = {
      x: left,
      y: top + 4,
      w: Math.max(80, W - left - right),
      h: Math.max(60, H - top - 4 - bottom),
    };

    const layout = { titleY, subtitleY };
    const parts = [];
    const defs = [];
    if (theme.bg) parts.push(`<rect x="0" y="0" width="${W}" height="${H}" fill="${theme.bg}"/>`);
    drawTitle(parts, layout, theme);

    const ctx = { W, H, theme, cats, series, defs };
    let ok = true;
    if (cats.length === 0 || series.length === 0) ok = false;
    else if (config.type === 'bar') {
      ok = renderBar(parts, plot, ctx, false);
    } else if (config.type === 'horizontal') {
      ok = renderBarHorizontal(parts, plot, ctx);
    } else if (config.type === 'line') {
      ok = renderLine(parts, plot, ctx);
    } else if (config.type === 'pie') {
      ok = renderPie(parts, plot, ctx, false);
    } else if (config.type === 'donut') {
      ok = renderPie(parts, plot, ctx, true);
    } else if (config.type === 'scatter') {
      ok = renderScatter(parts, plot, ctx);
    } else if (config.type === 'radar') {
      ok = renderRadar(parts, plot, ctx);
    } else if (config.type === 'funnel') {
      ok = renderFunnel(parts, plot, ctx);
    } else if (config.type === 'heatmap') {
      ok = renderHeatmap(parts, plot, ctx);
    }

    if (!ok) {
      parts.push(text(W / 2, H / 2, '当前数据不足以绘制该图表', `font-size="16" font-weight="700" fill="${theme.muted}" text-anchor="middle"`));
      if (config.type === 'radar') parts.push(text(W / 2, H / 2 + 26, '雷达图至少需要 3 行数据', `font-size="12" fill="${theme.muted}" text-anchor="middle"`));
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(config.title || TYPE_LABEL[config.type] || '图表')}"><style>text{font-family:${FONT};}</style>${parts.join('')}</svg>`;
    }

    drawLegend(parts, legend, plot, W, H, theme);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(config.title || TYPE_LABEL[config.type] || '图表')}"><style>text{font-family:${FONT};}</style>${defs.length ? `<defs>${defs.join('')}</defs>` : ''}${parts.join('')}</svg>`;
  }

  /* ---------- 页面交互 ---------- */
  function renderChart() {
    const svg = buildSvg();
    const wrap = $('ck-svg-wrap');
    wrap.innerHTML = svg;
    $('ck-preview-title').textContent = TYPE_LABEL[config.type] || '图表';
    const rowsCount = (data.rows || []).length;
    const seriesCount = Math.max(0, (data.headers || []).length - 1);
    $('ck-preview-foot').textContent = `${rowsCount} 行 × ${seriesCount} 个系列 · ${config.width}×${config.height}px · PNG ${config.exportScale}x`;
  }

  function scheduleRender(delay = 40) {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderChart, delay);
  }

  function saveState() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, data, config }));
      } catch {
        // ignore
      }
    }, 160);
  }

  function renderTypes() {
    const box = $('ck-types');
    box.innerHTML = CHART_TYPES.map((type) => `
      <button type="button" class="ck-type${type.key === config.type ? ' is-active' : ''}" data-type="${type.key}" role="radio" aria-checked="${type.key === config.type}">
        <svg viewBox="0 0 24 24" aria-hidden="true">${type.icon}</svg>
        <span>${type.label}</span>
      </button>
    `).join('');
  }

  function renderPaletteOptions() {
    const select = $('ck-palette');
    select.innerHTML = Object.entries(PALETTE_LABEL)
      .map(([key, label]) => `<option value="${key}">${label}</option>`)
      .join('');
    select.value = config.palette;
  }

  function renderColorInputs() {
    const box = $('ck-colors');
    const seriesNames = (data.headers || []).slice(1);
    const count = Math.max(1, Math.min(10, seriesNames.length || 1));
    const palette = PALETTES[config.palette] || PALETTES.brand;
    while (config.colors.length < count) config.colors.push(palette[config.colors.length % palette.length]);
    box.innerHTML = Array.from({ length: count }, (_, i) => {
      const value = /^#[0-9a-fA-F]{6}$/.test(config.colors[i] || '') ? config.colors[i] : palette[i % palette.length];
      const label = truncate(seriesNames[i] || `系列 ${i + 1}`, 8);
      return `<label class="ck-color" title="${esc(label)}"><input type="color" data-color-index="${i}" value="${esc(value)}" aria-label="${esc(label)} color"><span>${esc(label)}</span></label>`;
    }).join('');
  }

  function renderTable() {
    const thead = $('ck-thead');
    const tbody = $('ck-tbody');
    const colCount = data.headers.length;
    thead.innerHTML = `<tr>${data.headers.map((header, c) => `
      <th>
        <div class="ck-col-head">
          <input type="text" data-table-header="${c}" value="${esc(header)}" aria-label="第 ${c + 1} 列名称" maxlength="24">
          ${c >= 1 && colCount > 2 ? `<button type="button" class="ck-del-col" data-del-col="${c}" title="删除此列" aria-label="删除第 ${c + 1} 列">×</button>` : ''}
        </div>
      </th>`).join('')}<th></th></tr>`;
    tbody.innerHTML = (data.rows || []).map((row, r) => `<tr>${row.map((cell, c) => `
      <td><input type="${c === 0 ? 'text' : 'text'}" inputmode="${c === 0 ? 'text' : 'decimal'}" data-table-cell="${r},${c}" value="${esc(cell)}" aria-label="第 ${r + 1} 行第 ${c + 1} 列" spellcheck="false"></td>`).join('')}
      <td><button type="button" class="ck-del-row" data-del-row="${r}" title="删除此行" aria-label="删除第 ${r + 1} 行"${data.rows.length <= 1 ? ' disabled' : ''}>×</button></td></tr>`).join('');
    $('ck-table-hint').textContent = config.type === 'scatter' ? '第一列为 X 数值（非数字时按行号）' : '第一列为分类 / X 轴';
  }

  function syncInputs() {
    $('ck-title').value = config.title;
    $('ck-subtitle').value = config.subtitle;
    $('ck-xlabel').value = config.xLabel;
    $('ck-ylabel').value = config.yLabel;
    $('ck-legend').checked = config.legend;
    $('ck-grid').checked = config.grid;
    $('ck-datalabels').checked = config.dataLabels;
    $('ck-smooth').checked = config.smooth;
    $('ck-area').checked = config.area;
    $('ck-points').checked = config.points;
    $('ck-stacked').checked = config.stacked;
    $('ck-legend-pos').value = config.legendPos;
    $('ck-sort').value = config.sort;
    $('ck-decimals').value = String(config.decimals);
    $('ck-prefix').value = config.prefix;
    $('ck-suffix').value = config.suffix;
    $('ck-background').value = config.background;
    $('ck-width').value = String(config.width);
    $('ck-height').value = String(config.height);
    $('ck-export-scale').value = String(config.exportScale);
    const preset = Object.keys({ '960x540': 1, '800x600': 1, '720x720': 1, '540x960': 1 }).includes(`${config.width}x${config.height}`)
      ? `${config.width}x${config.height}`
      : 'custom';
    $('ck-size-preset').value = preset;
    $('ck-palette').value = config.palette;
    syncControlVisibility();
  }

  function syncControlVisibility() {
    const type = config.type;
    document.querySelectorAll('[data-option]').forEach((el) => {
      const options = el.dataset.option.split(',');
      el.hidden = !options.includes(type);
    });
    $('ck-table-hint').textContent = type === 'scatter' ? '第一列为 X 数值（非数字时按行号）' : '第一列为分类 / X 轴';
  }

  function renderAll() {
    renderTypes();
    renderPaletteOptions();
    renderColorInputs();
    renderTable();
    syncInputs();
    renderChart();
  }

  function updateConfig(patch) {
    Object.assign(config, patch);
    syncControlVisibility();
    scheduleRender();
    saveState();
  }

  function loadStored() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      const nextData = normalizeData(parsed.data);
      if (nextData) data = nextData;
      if (parsed.config && typeof parsed.config === 'object') {
        const merged = { ...DEFAULT_CONFIG, ...parsed.config };
        if (!PALETTES[merged.palette]) merged.palette = 'brand';
        if (!BG_THEMES[merged.background]) merged.background = 'paper';
        if (!TYPE_LABEL[merged.type]) merged.type = 'bar';
        merged.colors = Array.isArray(merged.colors) && merged.colors.length ? merged.colors.slice(0, 10) : [...PALETTES[merged.palette]];
        config = merged;
      }
    } catch {
      // ignore storage errors
    }
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function fileBase() {
    const title = String(config.title || 'chart').trim().replace(/[\\/:*?"<>|]+/g, '-').slice(0, 30) || 'chart';
    return `chartkit-${title}`;
  }

  function downloadSvg() {
    const svg = buildSvg();
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${fileBase()}.svg`);
    toast('已下载 SVG');
  }

  function downloadPng() {
    const svg = buildSvg();
    const scale = Number(config.exportScale) || 2;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(config.width * scale);
        canvas.height = Math.round(config.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.drawImage(img, 0, 0, config.width, config.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((png) => {
          if (!png) {
            toast('导出 PNG 失败');
            return;
          }
          downloadBlob(png, `${fileBase()}@${scale}x.png`);
          toast('已下载 PNG');
        }, 'image/png');
      } catch {
        URL.revokeObjectURL(url);
        toast('导出 PNG 失败');
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      toast('导出 PNG 失败');
    };
    img.src = url;
  }

  function exportConfig() {
    const payload = { version: 1, exportedAt: new Date().toISOString(), data, config };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), `${fileBase()}.json`);
    toast('已导出配置');
  }

  function applyImportedData(next) {
    const normalized = normalizeData(next);
    if (!normalized) {
      toast('数据格式不正确');
      return false;
    }
    data = normalized;
    renderTable();
    renderColorInputs();
    scheduleRender();
    saveState();
    return true;
  }

  function bindEvents() {
    $('ck-types').addEventListener('click', (event) => {
      const btn = event.target.closest('.ck-type');
      if (!btn) return;
      config.type = btn.dataset.type;
      renderTypes();
      updateConfig({});
      renderChart();
    });

    $('ck-table').addEventListener('input', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.dataset.tableHeader !== undefined) {
        const c = Number(target.dataset.tableHeader);
        data.headers[c] = target.value;
        if (c >= 1) renderColorInputs();
      } else if (target.dataset.tableCell !== undefined) {
        const [r, c] = target.dataset.tableCell.split(',').map(Number);
        if (!data.rows[r]) return;
        data.rows[r][c] = target.value;
      }
      scheduleRender();
      saveState();
    });

    $('ck-table').addEventListener('click', (event) => {
      const delCol = event.target.closest('[data-del-col]');
      if (delCol) {
        const c = Number(delCol.dataset.delCol);
        if (data.headers.length <= 2) return;
        data.headers.splice(c, 1);
        data.rows.forEach((row) => row.splice(c, 1));
        renderTable();
        renderColorInputs();
        scheduleRender();
        saveState();
        return;
      }
      const delRow = event.target.closest('[data-del-row]');
      if (delRow) {
        if (data.rows.length <= 1) return;
        data.rows.splice(Number(delRow.dataset.delRow), 1);
        renderTable();
        scheduleRender();
        saveState();
      }
    });

    $('ck-add-row').addEventListener('click', () => {
      if (data.rows.length >= 200) {
        toast('最多支持 200 行数据');
        return;
      }
      data.rows.push(data.headers.map(() => ''));
      renderTable();
      scheduleRender();
      saveState();
    });

    $('ck-add-col').addEventListener('click', () => {
      if (data.headers.length >= 12) {
        toast('最多支持 12 列数据');
        return;
      }
      data.headers.push(`系列${data.headers.length}`);
      data.rows.forEach((row) => row.push(''));
      renderTable();
      renderColorInputs();
      scheduleRender();
      saveState();
    });

    $('ck-import-data').addEventListener('click', () => $('ck-data-file').click());
    $('ck-data-file').addEventListener('change', async () => {
      const file = $('ck-data-file').files && $('ck-data-file').files[0];
      $('ck-data-file').value = '';
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        toast('数据文件过大（最多 2MB）');
        return;
      }
      const text = await file.text();
      const parsed = parseInput(text);
      if (!parsed) {
        toast('无法解析这个数据文件');
        return;
      }
      applyImportedData(parsed);
      toast('已导入数据');
    });

    $('ck-bulk-apply').addEventListener('click', () => {
      const parsed = parseInput($('ck-bulk-input').value);
      if (!parsed) {
        toast('无法解析，请检查 CSV / JSON 格式');
        return;
      }
      applyImportedData(parsed);
      $('ck-bulk-input').value = '';
      $('ck-bulk').open = false;
      toast('已替换数据');
    });

    $('ck-title').addEventListener('input', (event) => updateConfig({ title: event.target.value }));
    $('ck-subtitle').addEventListener('input', (event) => updateConfig({ subtitle: event.target.value }));
    $('ck-xlabel').addEventListener('input', (event) => updateConfig({ xLabel: event.target.value }));
    $('ck-ylabel').addEventListener('input', (event) => updateConfig({ yLabel: event.target.value }));
    $('ck-prefix').addEventListener('input', (event) => updateConfig({ prefix: event.target.value }));
    $('ck-suffix').addEventListener('input', (event) => updateConfig({ suffix: event.target.value }));
    $('ck-legend-pos').addEventListener('change', (event) => updateConfig({ legendPos: event.target.value }));
    $('ck-sort').addEventListener('change', (event) => updateConfig({ sort: event.target.value }));
    $('ck-decimals').addEventListener('change', (event) => updateConfig({ decimals: Number(event.target.value) }));
    $('ck-background').addEventListener('change', (event) => updateConfig({ background: event.target.value }));
    $('ck-export-scale').addEventListener('change', (event) => updateConfig({ exportScale: Number(event.target.value) }));
    $('ck-palette').addEventListener('change', (event) => {
      config.palette = event.target.value;
      config.colors = [...(PALETTES[config.palette] || PALETTES.brand)];
      renderColorInputs();
      scheduleRender();
      saveState();
    });
    $('ck-colors').addEventListener('input', (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || input.dataset.colorIndex === undefined) return;
      const index = Number(input.dataset.colorIndex);
      config.colors[index] = input.value;
      scheduleRender();
      saveState();
    });
    [
      ['ck-legend', 'legend'],
      ['ck-grid', 'grid'],
      ['ck-datalabels', 'dataLabels'],
      ['ck-smooth', 'smooth'],
      ['ck-area', 'area'],
      ['ck-points', 'points'],
      ['ck-stacked', 'stacked'],
    ].forEach(([id, key]) => {
      $(id).addEventListener('change', (event) => updateConfig({ [key]: event.target.checked }));
    });

    $('ck-width').addEventListener('input', (event) => {
      const value = clamp(Math.round(Number(event.target.value) || 0), 320, 2400);
      config.width = value;
      const preset = ['960x540', '800x600', '720x720', '540x960'].includes(`${config.width}x${config.height}`)
        ? `${config.width}x${config.height}`
        : 'custom';
      $('ck-size-preset').value = preset;
      scheduleRender();
      saveState();
    });
    $('ck-height').addEventListener('input', (event) => {
      const value = clamp(Math.round(Number(event.target.value) || 0), 240, 2400);
      config.height = value;
      const preset = ['960x540', '800x600', '720x720', '540x960'].includes(`${config.width}x${config.height}`)
        ? `${config.width}x${config.height}`
        : 'custom';
      $('ck-size-preset').value = preset;
      scheduleRender();
      saveState();
    });
    $('ck-size-preset').addEventListener('change', (event) => {
      if (event.target.value === 'custom') return;
      const [w, h] = event.target.value.split('x').map(Number);
      config.width = w;
      config.height = h;
      $('ck-width').value = String(w);
      $('ck-height').value = String(h);
      scheduleRender();
      saveState();
    });

    $('ck-reset').addEventListener('click', () => {
      data = clone(DEFAULT_DATA);
      config = clone(DEFAULT_CONFIG);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
      renderAll();
      toast('已重置为示例数据');
    });
    $('ck-download-png').addEventListener('click', downloadPng);
    $('ck-download-svg').addEventListener('click', downloadSvg);
    $('ck-export-config').addEventListener('click', exportConfig);
    $('ck-import-config').addEventListener('click', () => $('ck-config-file').click());
    $('ck-config-file').addEventListener('change', async () => {
      const file = $('ck-config-file').files && $('ck-config-file').files[0];
      $('ck-config-file').value = '';
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!parsed || typeof parsed !== 'object') throw new Error('bad');
        const nextData = parsed.data ? normalizeData(parsed.data) : null;
        if (nextData) data = nextData;
        if (parsed.config && typeof parsed.config === 'object') {
          config = { ...DEFAULT_CONFIG, ...parsed.config };
          if (!PALETTES[config.palette]) config.palette = 'brand';
          if (!BG_THEMES[config.background]) config.background = 'paper';
          if (!TYPE_LABEL[config.type]) config.type = 'bar';
          config.width = clamp(Math.round(Number(config.width) || 960), 320, 2400);
          config.height = clamp(Math.round(Number(config.height) || 540), 240, 2400);
          config.colors = Array.isArray(config.colors) && config.colors.length ? config.colors.slice(0, 10) : [...PALETTES[config.palette]];
        }
        renderAll();
        saveState();
        toast('已导入配置');
      } catch {
        toast('配置文件格式不正确');
      }
    });
  }

  loadStored();
  bindEvents();
  renderAll();
})();
