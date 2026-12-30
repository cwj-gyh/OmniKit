(function () {
  const $ = (id) => document.getElementById(id);
  const FONT = "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";

  let toastTimer = null;
  function toast(message) {
    const el = $('gk-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 1900);
  }

  async function copyText(text) {
    if (!text) return false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // fallback below
      }
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }

  async function copyWithToast(text, message = '已复制到剪贴板') {
    if (!text) {
      toast('还没有可复制的内容');
      return;
    }
    const ok = await copyText(text);
    toast(ok ? message : '复制失败，请手动选择复制');
  }

  function randInt(max) {
    if (max <= 0) return 0;
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let value;
    do {
      crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % max;
  }

  function pick(list) {
    return list[randInt(list.length)];
  }

  function randomBytes(length) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return bytes;
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = randInt(i + 1);
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  function pad(value, length = 2) {
    return String(value).padStart(length, '0');
  }

  function clampInt(value, min, max, fallback) {
    const n = Math.round(Number(value));
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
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

  function downloadText(text, filename, type = 'text/csv;charset=utf-8') {
    downloadBlob(new Blob(['\uFEFF', text], { type }), filename);
  }

  function csvEscape(value) {
    const text = String(value ?? '');
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function svgToPng(svgString, width, height, scale, filename) {
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        const ctx = canvas.getContext('2d');
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        canvas.toBlob((png) => {
          if (!png) {
            toast('导出 PNG 失败');
            return;
          }
          downloadBlob(png, filename);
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

  /* ---------- 导航 ---------- */
  const navItems = Array.from(document.querySelectorAll('.gk-nav__item'));
  const panels = Array.from(document.querySelectorAll('.gk-panel'));

  function showTool(name, updateHash = true) {
    let target = name;
    if (!panels.some((panel) => panel.dataset.panel === target)) target = 'qr';
    navItems.forEach((item) => {
      const active = item.dataset.tool === target;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.panel !== target;
    });
    if (updateHash) history.replaceState(null, '', `#${target}`);
  }

  navItems.forEach((item) => {
    item.addEventListener('click', () => showTool(item.dataset.tool));
  });
  window.addEventListener('hashchange', () => showTool(location.hash.slice(1), false));

  function setupDrop(drop, input, onFile) {
    drop.addEventListener('click', () => input.click());
    drop.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        input.click();
      }
    });
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      input.value = '';
      if (file) onFile(file);
    });
    ['dragenter', 'dragover'].forEach((type) => {
      drop.addEventListener(type, (event) => {
        event.preventDefault();
        drop.classList.add('is-dragover');
      });
    });
    drop.addEventListener('dragleave', () => drop.classList.remove('is-dragover'));
    drop.addEventListener('drop', (event) => {
      event.preventDefault();
      drop.classList.remove('is-dragover');
      const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
      if (file) onFile(file);
    });
  }

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('请选择图片文件'));
        return;
      }
      if (file.type && !file.type.startsWith('image/') && !/\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name || '')) {
        reject(new Error('请选择图片文件'));
        return;
      }
      if (file.size > 15 * 1024 * 1024) {
        reject(new Error('图片过大，请选择 15MB 以内的图片'));
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve({ img, url });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('无法读取这张图片'));
      };
      img.src = url;
    });
  }

  function drawToCanvas(img, maxSize = 1600) {
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return { canvas, width: w, height: h };
  }

  async function decodeWithZXing(img) {
    if (!window.ZXing || !window.ZXing.BrowserMultiFormatReader) return null;
    const reader = new window.ZXing.BrowserMultiFormatReader();
    try {
      const result = await reader.decodeFromImageElement(img);
      if (!result) return null;
      return { text: result.getText(), format: String(result.getBarcodeFormat()) };
    } catch {
      return null;
    } finally {
      try {
        reader.reset();
      } catch {
        // ignore
      }
    }
  }

  /* ---------- 01 二维码 ---------- */
  let qrLogoData = null;
  let qrLatestSvg = '';
  let qrLatestPayload = '';

  function qrFieldValue(id) {
    const el = $(id);
    return el ? el.value.trim() : '';
  }

  function escapeWifi(value) {
    return String(value || '').replace(/([\\;,:"])/g, '\\$1');
  }

  function buildQrPayload() {
    const type = $('qr-type').value;
    if (type === 'text') return qrFieldValue('qr-text');
    if (type === 'wifi') {
      const ssid = qrFieldValue('qr-wifi-ssid');
      if (!ssid) return '';
      const enc = $('qr-wifi-enc').value;
      const pass = qrFieldValue('qr-wifi-pass');
      const hidden = $('qr-wifi-hidden').checked ? 'H:true;' : '';
      return `WIFI:T:${enc};S:${escapeWifi(ssid)};${enc === 'nopass' ? '' : `P:${escapeWifi(pass)};`}${hidden};`;
    }
    if (type === 'vcard') {
      const name = qrFieldValue('qr-vcard-name');
      if (!name) return '';
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${name}`];
      const phone = qrFieldValue('qr-vcard-phone');
      if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
      const email = qrFieldValue('qr-vcard-email');
      if (email) lines.push(`EMAIL:${email}`);
      const org = qrFieldValue('qr-vcard-org');
      if (org) lines.push(`ORG:${org}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    if (type === 'email') {
      const to = qrFieldValue('qr-email-to');
      if (!to) return '';
      const params = [];
      const subject = qrFieldValue('qr-email-subject');
      const body = qrFieldValue('qr-email-body');
      if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
      if (body) params.push(`body=${encodeURIComponent(body)}`);
      return `mailto:${to}${params.length ? `?${params.join('&')}` : ''}`;
    }
    if (type === 'sms') {
      const phone = qrFieldValue('qr-sms-phone');
      if (!phone) return '';
      return `SMSTO:${phone}:${qrFieldValue('qr-sms-body')}`;
    }
    return '';
  }

  function renderQr() {
    const preview = $('qr-preview');
    const hint = $('qr-hint');
    const size = clampInt($('qr-size').value, 160, 1000, 420);
    const margin = clampInt($('qr-margin').value, 0, 10, 4);
    const ec = $('qr-ec').value;
    const fg = $('qr-fg').value;
    const bg = $('qr-bg').value;
    $('qr-size-val').textContent = String(size);

    const payload = buildQrPayload();
    qrLatestPayload = payload;
    if (!payload) {
      qrLatestSvg = '';
      preview.innerHTML = '<div class="gk-preview__error">请先填写要生成二维码的内容</div>';
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = '当前类型需要的字段还没有填写完整';
      return;
    }
    if (!window.qrcode) {
      preview.innerHTML = '<div class="gk-preview__error">二维码生成组件未加载</div>';
      return;
    }
    try {
      if (window.qrcode.stringToBytesFuncs && window.qrcode.stringToBytesFuncs['UTF-8']) {
        window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
      }
      const qr = window.qrcode(0, ec);
      qr.addData(payload);
      qr.make();
      const count = qr.getModuleCount();
      const total = count + margin * 2;
      let coeffs = '';
      let d = '';
      for (let r = 0; r < count; r += 1) {
        for (let c = 0; c < count; c += 1) {
          if (qr.isDark(r, c)) d += `M${c + margin} ${r + margin}h1v1h-1z`;
        }
      }
      const logoBlock = qrLogoData
        ? (() => {
            const box = total * 0.24;
            const pos = (total - box) / 2;
            return `<rect x="${pos - box * 0.09}" y="${pos - box * 0.09}" width="${box * 1.18}" height="${box * 1.18}" rx="${box * 0.16}" fill="${bg}"/><image href="${qrLogoData}" x="${pos}" y="${pos}" width="${box}" height="${box}" preserveAspectRatio="xMidYMid meet"/>`;
          })()
        : '';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" role="img" aria-label="QR Code"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${d}" fill="${fg}"/>${logoBlock}</svg>`;
      qrLatestSvg = svg;
      preview.innerHTML = svg;
      hint.className = 'gk-hint gk-hint--ok';
      hint.textContent = `✓ 已生成 · ${count}×${count} 模块 · 容错 ${ec}${qrLogoData && ec !== 'H' ? ' · 含 Logo 建议使用 H 级容错' : ''}`;
    } catch (err) {
      qrLatestSvg = '';
      preview.innerHTML = '<div class="gk-preview__error">内容过长或无法生成二维码，请减少内容后重试</div>';
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = `生成失败：${err.message || '内容过长'}`;
    }
  }

  function syncQrFields() {
    const type = $('qr-type').value;
    document.querySelectorAll('[data-qr-fields]').forEach((el) => {
      el.hidden = el.dataset.qrFields !== type;
    });
  }

  function detectQrType(text) {
    const value = String(text || '').trim();
    if (/^https?:\/\//i.test(value)) return 'LINK';
    if (/^WIFI:/i.test(value)) return 'WIFI';
    if (/^BEGIN:VCARD/i.test(value)) return 'VCARD';
    if (/^mailto:/i.test(value)) return 'EMAIL';
    if (/^SMSTO:/i.test(value)) return 'SMS';
    return 'TEXT';
  }

  function showDecodeResult(prefix, result, kind) {
    const previewWrap = $(`${prefix}-decode-preview`);
    const resultWrap = $(`${prefix}-decode-result`);
    const textEl = $(`${prefix}-decode-text`);
    const typeEl = $(`${prefix}-decode-type`);
    const hint = $(`${prefix}-decode-hint`);
    if (!result) {
      resultWrap.hidden = true;
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = kind === 'qr' ? '未识别到二维码，请换一张清晰、完整的图片' : '未识别到条形码，请换一张清晰、完整的图片';
      return;
    }
    textEl.textContent = result.text;
    if (kind === 'qr') {
      typeEl.textContent = detectQrType(result.text);
    } else {
      const names = {
        '0': 'AZTEC', '1': 'CODABAR', '2': 'CODE 39', '3': 'CODE 93', '4': 'CODE 128', '5': 'DATA MATRIX',
        '6': 'EAN-8', '7': 'EAN-13', '8': 'ITF', '9': 'MAXICODE', '10': 'PDF417', '11': 'QR CODE',
        '12': 'RSS-14', '13': 'RSS EXPANDED', '14': 'UPC-A', '15': 'UPC-E',
      };
      typeEl.textContent = names[result.format] || `FORMAT ${result.format}`;
    }
    resultWrap.hidden = false;
    hint.className = 'gk-hint gk-hint--ok';
    hint.textContent = '✓ 识别成功，点击右侧按钮可复制结果';
    if (previewWrap) previewWrap.hidden = false;
  }

  async function decodeQrImage(file) {
    const previewWrap = $('qr-decode-preview');
    const resultWrap = $('qr-decode-result');
    const hint = $('qr-decode-hint');
    hint.className = 'gk-hint';
    hint.textContent = '正在识别…';
    resultWrap.hidden = true;
    try {
      const { img, url } = await loadImageFromFile(file);
      previewWrap.replaceChildren();
      const thumb = document.createElement('img');
      thumb.src = url;
      thumb.alt = '二维码图片';
      previewWrap.appendChild(thumb);
      previewWrap.hidden = false;
      const { canvas, width, height } = drawToCanvas(img);
      let text = '';
      if (window.jsQR) {
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const data = ctx.getImageData(0, 0, width, height);
        const decoded = window.jsQR(data.data, width, height);
        if (decoded && decoded.data) text = decoded.data;
      }
      if (!text) {
        const fallback = await decodeWithZXing(img);
        if (fallback && fallback.text) text = fallback.text;
      }
      URL.revokeObjectURL(url);
      if (text) {
        showDecodeResult('qr', { text, format: '' }, 'qr');
      } else {
        showDecodeResult('qr', null, 'qr');
      }
    } catch (err) {
      showDecodeResult('qr', null, 'qr');
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = err.message || '图片读取失败';
    }
  }

  /* ---------- 02 条形码 ---------- */
  const BARCODE_SAMPLES = {
    CODE128: 'OMNIKIT-2026',
    EAN13: '6901234567892',
    EAN8: '69012341',
    UPC: '036000291452',
    CODE39: 'OMNIKIT',
  };
  let bcLatestSvg = '';
  let bcLatestValue = '';

  function barcodeCheckDigit(digits, weights) {
    let sum = 0;
    for (let i = 0; i < digits.length; i += 1) sum += Number(digits[i]) * weights[i % weights.length];
    return String((10 - (sum % 10)) % 10);
  }

  function normalizeBarcodeValue(raw, format) {
    let value = String(raw || '').trim();
    if (format === 'CODE39') return value.toUpperCase();
    if (format === 'EAN13') {
      if (/^\d{12}$/.test(value)) value += barcodeCheckDigit(value, [1, 3]);
      return value;
    }
    if (format === 'EAN8') {
      if (/^\d{7}$/.test(value)) value += barcodeCheckDigit(value, [3, 1]);
      return value;
    }
    if (format === 'UPC') {
      if (/^\d{11}$/.test(value)) value += barcodeCheckDigit(value, [3, 1]);
      return value;
    }
    return value;
  }

  function renderBarcode() {
    const preview = $('bc-preview');
    const hint = $('bc-hint');
    const format = $('bc-format').value;
    const raw = $('bc-value').value.trim();
    const formatLabel = { CODE128: 'Code 128', EAN13: 'EAN-13', EAN8: 'EAN-8', UPC: 'UPC-A', CODE39: 'Code 39' }[format] || format;
    if (!raw) {
      bcLatestSvg = '';
      bcLatestValue = '';
      preview.innerHTML = '<div class="gk-preview__error">请输入条码内容</div>';
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = '条码内容不能为空';
      return;
    }
    if (format === 'CODE39' && !/^[0-9A-Z .\-$/+%]+$/.test(raw.toUpperCase())) {
      bcLatestSvg = '';
      bcLatestValue = '';
      preview.innerHTML = '<div class="gk-preview__error">Code 39 仅支持大写字母、数字和部分符号</div>';
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = 'Code 39 仅支持大写字母、数字和 - . 空格 $ / + %';
      return;
    }
    if ((format === 'EAN13' || format === 'EAN8' || format === 'UPC') && !/^\d+$/.test(raw)) {
      bcLatestSvg = '';
      bcLatestValue = '';
      preview.innerHTML = '<div class="gk-preview__error">该格式只支持数字</div>';
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = `${formatLabel} 只支持纯数字`;
      return;
    }
    const value = normalizeBarcodeValue(raw, format);
    if (!window.JsBarcode) {
      preview.innerHTML = '<div class="gk-preview__error">条形码组件未加载</div>';
      return;
    }
    try {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      window.JsBarcode(svg, value, {
        format,
        width: clampInt($('bc-width').value, 1, 5, 2),
        height: clampInt($('bc-height').value, 40, 260, 110),
        margin: clampInt($('bc-margin').value, 0, 40, 12),
        displayValue: $('bc-display').checked,
        fontSize: 14,
        textMargin: 2,
        lineColor: $('bc-color').value,
        background: $('bc-bg').value,
      });
      svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', `${formatLabel} 条形码：${value}`);
      const markup = svg.outerHTML;
      bcLatestSvg = markup;
      bcLatestValue = value;
      preview.innerHTML = markup;
      hint.className = 'gk-hint gk-hint--ok';
      hint.textContent = `✓ 已生成 ${formatLabel}${value !== raw && (format === 'EAN13' || format === 'EAN8' || format === 'UPC') ? '（已自动补全校验位）' : ''}`;
    } catch (err) {
      bcLatestSvg = '';
      bcLatestValue = '';
      preview.innerHTML = `<div class="gk-preview__error">无法生成：${err.message || '输入内容格式不符合该条码要求'}</div>`;
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = `${formatLabel} 输入格式不正确，请检查长度和字符`;
    }
  }

  async function decodeBarcodeImage(file) {
    const previewWrap = $('bc-decode-preview');
    const resultWrap = $('bc-decode-result');
    const hint = $('bc-decode-hint');
    hint.className = 'gk-hint';
    hint.textContent = '正在识别…';
    resultWrap.hidden = true;
    try {
      const { img, url } = await loadImageFromFile(file);
      previewWrap.replaceChildren();
      const thumb = document.createElement('img');
      thumb.src = url;
      thumb.alt = '条形码图片';
      previewWrap.appendChild(thumb);
      previewWrap.hidden = false;
      const result = await decodeWithZXing(img);
      URL.revokeObjectURL(url);
      if (result && result.text) {
        showDecodeResult('bc', result, 'barcode');
      } else {
        showDecodeResult('bc', null, 'barcode');
      }
    } catch (err) {
      showDecodeResult('bc', null, 'barcode');
      hint.className = 'gk-hint gk-hint--error';
      hint.textContent = err.message || '图片读取失败';
    }
  }

  /* ---------- 03 随机数据 ---------- */
  const REGIONS = [
    { name: '北京市', code: '110101', prefix: '11' },
    { name: '天津市', code: '120101', prefix: '12' },
    { name: '河北省', code: '130102', prefix: '13' },
    { name: '山西省', code: '140105', prefix: '14' },
    { name: '内蒙古自治区', code: '150102', prefix: '15' },
    { name: '辽宁省', code: '210102', prefix: '21' },
    { name: '吉林省', code: '220102', prefix: '22' },
    { name: '黑龙江省', code: '230102', prefix: '23' },
    { name: '上海市', code: '310101', prefix: '31' },
    { name: '江苏省', code: '320106', prefix: '32' },
    { name: '浙江省', code: '330106', prefix: '33' },
    { name: '安徽省', code: '340104', prefix: '34' },
    { name: '福建省', code: '350102', prefix: '35' },
    { name: '江西省', code: '360102', prefix: '36' },
    { name: '山东省', code: '370102', prefix: '37' },
    { name: '河南省', code: '410105', prefix: '41' },
    { name: '湖北省', code: '420106', prefix: '42' },
    { name: '湖南省', code: '430104', prefix: '43' },
    { name: '广东省', code: '440106', prefix: '44' },
    { name: '广西壮族自治区', code: '450103', prefix: '45' },
    { name: '海南省', code: '460106', prefix: '46' },
    { name: '重庆市', code: '500103', prefix: '50' },
    { name: '四川省', code: '510107', prefix: '51' },
    { name: '贵州省', code: '520102', prefix: '52' },
    { name: '云南省', code: '530102', prefix: '53' },
    { name: '西藏自治区', code: '540102', prefix: '54' },
    { name: '陕西省', code: '610113', prefix: '61' },
    { name: '甘肃省', code: '620102', prefix: '62' },
    { name: '青海省', code: '630102', prefix: '63' },
    { name: '宁夏回族自治区', code: '640104', prefix: '64' },
    { name: '新疆维吾尔自治区', code: '650102', prefix: '65' },
  ];
  const ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
  const ID_CHECK = '10X98765432';

  let lastIds = [];
  let lastFakes = [];
  let lastFakeLabel = '';

  function idCheckDigit(first17) {
    let sum = 0;
    for (let i = 0; i < 17; i += 1) sum += Number(first17[i]) * ID_WEIGHTS[i];
    return ID_CHECK[sum % 11];
  }

  function parseDateInput(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!match) return null;
    const y = Number(match[1]);
    const m = Number(match[2]);
    const d = Number(match[3]);
    const ms = Date.UTC(y, m - 1, d);
    const check = new Date(ms);
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return null;
    return ms;
  }

  function generateIds() {
    const count = clampInt($('id-count').value, 1, 50, 5);
    $('id-count').value = String(count);
    const start = parseDateInput($('id-birth-start').value);
    const end = parseDateInput($('id-birth-end').value);
    if (start === null || end === null || start > end) {
      toast('出生日期范围不正确');
      return;
    }
    const regionValue = $('id-region').value;
    const gender = $('id-gender').value;
    const out = [];
    for (let i = 0; i < count; i += 1) {
      const region = regionValue === 'random' ? pick(REGIONS) : REGIONS.find((entry) => entry.code === regionValue) || pick(REGIONS);
      const ms = start + randInt(Math.floor((end - start) / 86400000) + 1) * 86400000;
      const date = new Date(ms);
      const birth = `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}`;
      const chosenGender = gender === 'random' ? pick(['male', 'female']) : gender;
      const seq = chosenGender === 'male' ? 1 + 2 * randInt(500) : 2 + 2 * randInt(499);
      const first17 = `${region.code}${birth}${pad(seq, 3)}`;
      out.push(first17 + idCheckDigit(first17));
    }
    lastIds = out;
    $('id-output').textContent = out.join('\n');
    toast(`已生成 ${count} 个测试身份证号`);
  }

  function validateId(raw) {
    const value = String(raw || '').trim().toUpperCase();
    if (!value) return '请输入身份证号';
    if (!/^\d{17}[\dX]$/.test(value)) return '✗ 格式不正确：应为 18 位数字（最后一位可为 X）';
    const birthText = value.slice(6, 14);
    const y = Number(birthText.slice(0, 4));
    const m = Number(birthText.slice(4, 6));
    const d = Number(birthText.slice(6, 8));
    const date = new Date(Date.UTC(y, m - 1, d));
    if (y < 1900 || y > new Date().getUTCFullYear() || date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
      return '✗ 校验失败：出生日期无效';
    }
    const expected = idCheckDigit(value.slice(0, 17));
    if (value[17] !== expected) return `✗ 校验失败：校验位应为 ${expected}，实际为 ${value[17]}`;
    const regionCode = value.slice(0, 6);
    const region = REGIONS.find((entry) => entry.prefix === regionCode.slice(0, 2));
    const gender = Number(value[16]) % 2 === 1 ? '男' : '女';
    return [
      '✓ 校验通过',
      `地区代码：${regionCode}${region ? `（${region.name}）` : ''}`,
      `出生日期：${y}-${pad(m)}-${pad(d)}`,
      `性别：${gender}`,
      `顺序码：${value.slice(14, 17)}`,
      `校验位：${value[17]}`,
    ].join('\n');
  }

  const SURNAMES = '王李张刘陈杨黄赵吴周徐孙马朱胡郭何高林罗郑梁谢宋唐许韩冯邓曹彭曾肖田董袁潘于蒋蔡余杜叶程苏魏吕丁任沈姚卢姜崔钟谭陆汪范金石廖贾夏韦付方白邹孟熊秦邱江尹薛闫段雷侯龙史陶黎贺顾毛郝龚邵万钱严覃武戴莫孔向汤'.split('');
  const GIVEN = '伟芳娜秀英敏静丽强磊军洋勇艳杰娟涛明超秀霞平刚桂英华建国文博思雨欣怡子轩浩然梓涵一诺依诺宇轩晨曦嘉怡诗涵梦瑶俊杰欣妍语桐可馨'.split('');
  const PHONE_PREFIX = ['130', '131', '132', '133', '135', '136', '137', '138', '139', '150', '151', '152', '155', '156', '157', '158', '159', '166', '171', '172', '173', '175', '176', '177', '178', '180', '181', '182', '183', '184', '185', '186', '187', '188', '189', '191', '198', '199'];
  const EMAIL_DOMAINS = ['qq.com', '163.com', '126.com', 'gmail.com', 'outlook.com', 'foxmail.com', 'example.com'];
  const ROADS = ['人民路', '建设路', '中山路', '解放路', '和平路', '文化路', '学府路', '长江路', '黄河路', '迎宾大道', '科技路', '滨江路', '新华路', '朝阳路'];
  const COMMUNITIES = ['阳光花园', '翠湖小区', '金色家园', '锦绣华庭', '幸福里', '未来城', '星河湾', '梧桐公馆', '悦府', '云栖苑'];
  const INDUSTRIES = ['科技', '网络', '信息', '贸易', '文化', '设计', '咨询', '实业', '电子', '供应链'];
  const BRAND_CHARS = '云星创智远达鑫盛恒泰瑞丰华亿嘉诚优选新联'.split('');

  function randomLetters(length) {
    const chars = 'abcdefghijklmnopqrstuvwxyz';
    let out = '';
    for (let i = 0; i < length; i += 1) out += chars[randInt(chars.length)];
    return out;
  }

  function generateFakeList(type, count) {
    const list = [];
    for (let i = 0; i < count; i += 1) {
      if (type === 'name') {
        const name = pick(SURNAMES) + pick(GIVEN) + (randInt(2) === 0 ? pick(GIVEN) : '');
        list.push(name);
      } else if (type === 'phone') {
        list.push(`${pick(PHONE_PREFIX)}${pad(randInt(100000000), 8)}`);
      } else if (type === 'email') {
        const local = `${randomLetters(4 + randInt(4))}${randInt(1000)}`;
        list.push(`${local}@${pick(EMAIL_DOMAINS)}`);
      } else if (type === 'address') {
        const region = pick(REGIONS);
        list.push(`${region.name}${pick(ROADS)}${1 + randInt(500)}号${pick(COMMUNITIES)}${1 + randInt(20)}栋${1 + randInt(18)}0${1 + randInt(4)}室`);
      } else if (type === 'company') {
        const city = pick(REGIONS).name.replace(/[省市自治区壮族回族维吾尔]/g, '');
        list.push(`${city}${pick(BRAND_CHARS)}${pick(BRAND_CHARS)}${pick(INDUSTRIES)}有限公司`);
      }
    }
    return list;
  }

  function generateFake() {
    const type = $('fake-type').value;
    const count = clampInt($('fake-count').value, 1, 100, 10);
    $('fake-count').value = String(count);
    const labels = { name: '姓名', phone: '手机号', email: '邮箱', address: '地址', company: '公司名称' };
    lastFakes = generateFakeList(type, count);
    lastFakeLabel = labels[type] || '数据';
    $('fake-output').textContent = lastFakes.join('\n');
    toast(`已生成 ${count} 条${lastFakeLabel}`);
  }

  /* ---------- 04 密码口令 Token ---------- */
  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const DIGITS = '0123456789';
  const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?/~';
  const AMBIGUOUS = /[0O1lI]/g;
  const WORDS = ('apple amber anchor arrow autumn bamboo beacon berry blossom breeze bridge cactus camera candle canyon cedar cherry cinder citrus cloud cobalt comet copper coral cotton crystal dawn delta desert ember falcon feather field flame forest fossil garden gentle glacier granite harbor harvest hazel honey indigo island ivory jasmine journey jungle kettle lantern lemon linen lotus lunar magnet maple marble meadow melon meteor mint mirror morning nectar nickel noble north oasis ocean olive onyx opal orbit orchard pebble pepper pine planet pocket prism pulse quartz quiet rabbit radish river robin saddle saffron sage sandal satin shadow shell silver solar spark spice spring spruce star stone storm sugar summit sunset tangerine timber topaz trail tulip valley velvet violet walnut willow window winter wizard yellow zen'.split(' '));
  let lastPasswords = [];
  let lastPhrases = [];
  let lastTokens = [];

  function generatePasswords() {
    const length = clampInt($('pwd-length').value, 6, 64, 16);
    const count = clampInt($('pwd-count').value, 1, 50, 5);
    $('pwd-length').value = String(length);
    $('pwd-length-val').textContent = String(length);
    $('pwd-count').value = String(count);
    const clean = (set) => ($('pwd-no-ambiguous').checked ? set.replace(AMBIGUOUS, '') : set);
    const sets = [];
    if ($('pwd-lower').checked) sets.push(clean(LOWER));
    if ($('pwd-upper').checked) sets.push(clean(UPPER));
    if ($('pwd-digits').checked) sets.push(clean(DIGITS));
    if ($('pwd-symbols').checked) sets.push(clean(SYMBOLS));
    const active = sets.filter((set) => set.length > 0);
    if (active.length === 0) {
      toast('请至少勾选一种字符类型');
      return;
    }
    const pool = active.join('');
    const out = [];
    for (let n = 0; n < count; n += 1) {
      const chars = active.map((set) => set[randInt(set.length)]);
      while (chars.length < length) chars.push(pool[randInt(pool.length)]);
      out.push(shuffle(chars).slice(0, length).join(''));
    }
    lastPasswords = out;
    $('pwd-output').textContent = out.join('\n');
    let score = 0;
    if (length >= 10) score += 1;
    if (length >= 16) score += 1;
    if (active.length >= 3) score += 1;
    if (active.length === 4) score += 1;
    const level = score <= 1 ? '弱' : score === 2 ? '中' : score === 3 ? '强' : '很强';
    $('pwd-strength').textContent = `强度：${level}`;
  }

  function generatePhrases() {
    const words = clampInt($('phrase-words').value, 3, 8, 4);
    const count = clampInt($('phrase-count').value, 1, 20, 3);
    $('phrase-words').value = String(words);
    $('phrase-count').value = String(count);
    const sep = $('phrase-sep').value;
    const cap = $('phrase-cap').checked;
    const addNumber = $('phrase-number').checked;
    const out = [];
    for (let n = 0; n < count; n += 1) {
      const picked = [];
      for (let i = 0; i < words; i += 1) {
        let word = pick(WORDS);
        while (picked.includes(word)) word = pick(WORDS);
        if (cap) word = word.charAt(0).toUpperCase() + word.slice(1);
        picked.push(word);
      }
      let phrase = picked.join(sep);
      if (addNumber) phrase += sep + pad(randInt(100), 2);
      out.push(phrase);
    }
    lastPhrases = out;
    $('phrase-output').textContent = out.join('\n');
  }

  function uuidv4() {
    const bytes = randomBytes(16);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  function toBase64Url(bytes) {
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function generateTokens() {
    const type = $('token-type').value;
    const count = clampInt($('token-count').value, 1, 50, 5);
    $('token-count').value = String(count);
    const out = [];
    for (let i = 0; i < count; i += 1) {
      if (type === 'uuid') out.push(uuidv4());
      else if (type === 'hex') {
        out.push(Array.from(randomBytes(16), (b) => b.toString(16).padStart(2, '0')).join(''));
      } else if (type === 'base64') out.push(toBase64Url(randomBytes(24)));
      else out.push(`sk_${toBase64Url(randomBytes(24))}`);
    }
    lastTokens = out;
    $('token-output').textContent = out.join('\n');
  }

  /* ---------- 初始化 ---------- */
  function populateRegions() {
    const select = $('id-region');
    REGIONS.forEach((region) => {
      const option = document.createElement('option');
      option.value = region.code;
      option.textContent = `${region.name} · ${region.code}`;
      select.appendChild(option);
    });
  }

  function bindQr() {
    $('qr-type').addEventListener('change', () => {
      syncQrFields();
      renderQr();
    });
    [
      'qr-text', 'qr-wifi-ssid', 'qr-wifi-pass', 'qr-wifi-enc', 'qr-wifi-hidden',
      'qr-vcard-name', 'qr-vcard-phone', 'qr-vcard-email', 'qr-vcard-org',
      'qr-email-to', 'qr-email-subject', 'qr-email-body', 'qr-sms-phone', 'qr-sms-body',
      'qr-ec', 'qr-size', 'qr-margin', 'qr-fg', 'qr-bg',
    ].forEach((id) => {
      const el = $(id);
      el.addEventListener('input', renderQr);
      el.addEventListener('change', renderQr);
    });
    $('qr-logo-btn').addEventListener('click', () => $('qr-logo').click());
    $('qr-logo').addEventListener('change', () => {
      const file = $('qr-logo').files && $('qr-logo').files[0];
      $('qr-logo').value = '';
      if (!file) return;
      if (file.size > 512 * 1024) {
        toast('Logo 图片请小于 512KB');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        qrLogoData = String(reader.result);
        $('qr-logo-clear').hidden = false;
        renderQr();
      };
      reader.readAsDataURL(file);
    });
    $('qr-logo-clear').addEventListener('click', () => {
      qrLogoData = null;
      $('qr-logo-clear').hidden = true;
      renderQr();
    });
    $('qr-download-png').addEventListener('click', () => {
      if (!qrLatestSvg) {
        toast('请先生成有效的二维码');
        return;
      }
      const size = clampInt($('qr-size').value, 160, 1000, 420);
      svgToPng(qrLatestSvg, size, size, 1, 'qrcode.png');
    });
    $('qr-download-svg').addEventListener('click', () => {
      if (!qrLatestSvg) {
        toast('请先生成有效的二维码');
        return;
      }
      downloadBlob(new Blob([qrLatestSvg], { type: 'image/svg+xml;charset=utf-8' }), 'qrcode.svg');
      toast('已下载 SVG');
    });
    $('qr-copy-content').addEventListener('click', () => copyWithToast(qrLatestPayload, '已复制二维码内容'));
    setupDrop($('qr-drop'), $('qr-decode-file'), decodeQrImage);
    $('qr-decode-copy').addEventListener('click', () => copyWithToast($('qr-decode-text').textContent, '已复制识别结果'));
    syncQrFields();
  }

  function bindBarcode() {
    $('bc-format').addEventListener('change', () => {
      const format = $('bc-format').value;
      $('bc-value').placeholder = `例如：${BARCODE_SAMPLES[format]}`;
      renderBarcode();
    });
    $('bc-example').addEventListener('click', () => {
      const format = $('bc-format').value;
      $('bc-value').value = BARCODE_SAMPLES[format];
      renderBarcode();
    });
    ['bc-value', 'bc-width', 'bc-height', 'bc-margin', 'bc-display', 'bc-color', 'bc-bg'].forEach((id) => {
      const el = $(id);
      el.addEventListener('input', renderBarcode);
      el.addEventListener('change', renderBarcode);
    });
    $('bc-download-png').addEventListener('click', () => {
      if (!bcLatestSvg) {
        toast('请先生成有效的条形码');
        return;
      }
      const svgEl = $('bc-preview').querySelector('svg');
      const width = svgEl ? parseFloat(svgEl.getAttribute('width')) || 400 : 400;
      const height = svgEl ? parseFloat(svgEl.getAttribute('height')) || 160 : 160;
      svgToPng(bcLatestSvg, width, height, 2, 'barcode.png');
    });
    $('bc-download-svg').addEventListener('click', () => {
      if (!bcLatestSvg) {
        toast('请先生成有效的条形码');
        return;
      }
      downloadBlob(new Blob([bcLatestSvg], { type: 'image/svg+xml;charset=utf-8' }), 'barcode.svg');
      toast('已下载 SVG');
    });
    $('bc-copy-content').addEventListener('click', () => copyWithToast(bcLatestValue || $('bc-value').value.trim(), '已复制条码内容'));
    setupDrop($('bc-drop'), $('bc-decode-file'), decodeBarcodeImage);
    $('bc-decode-copy').addEventListener('click', () => copyWithToast($('bc-decode-text').textContent, '已复制识别结果'));
    $('bc-value').placeholder = `例如：${BARCODE_SAMPLES.CODE128}`;
  }

  function bindRandom() {
    populateRegions();
    $('id-generate').addEventListener('click', generateIds);
    $('id-copy').addEventListener('click', () => copyWithToast(lastIds.join('\n'), '已复制全部身份证号'));
    $('id-csv').addEventListener('click', () => {
      if (lastIds.length === 0) {
        toast('请先生成身份证号');
        return;
      }
      downloadText(['身份证号', ...lastIds.map(csvEscape)].join('\n'), 'random-ids.csv');
      toast('已导出 CSV');
    });
    $('fake-generate').addEventListener('click', generateFake);
    $('fake-type').addEventListener('change', generateFake);
    $('fake-copy').addEventListener('click', () => copyWithToast(lastFakes.join('\n'), '已复制全部测试数据'));
    $('fake-csv').addEventListener('click', () => {
      if (lastFakes.length === 0) {
        toast('请先生成测试数据');
        return;
      }
      downloadText([lastFakeLabel || '数据', ...lastFakes.map(csvEscape)].join('\n'), 'fake-data.csv');
      toast('已导出 CSV');
    });
    $('id-validate-btn').addEventListener('click', () => {
      $('id-validate-output').textContent = validateId($('id-validate-input').value);
    });
    $('id-validate-input').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') $('id-validate-btn').click();
    });
  }

  function bindPassword() {
    const regenPwd = () => generatePasswords();
    $('pwd-length').addEventListener('input', regenPwd);
    $('pwd-count').addEventListener('input', regenPwd);
    ['pwd-upper', 'pwd-lower', 'pwd-digits', 'pwd-symbols', 'pwd-no-ambiguous'].forEach((id) => {
      $(id).addEventListener('change', regenPwd);
    });
    $('pwd-generate').addEventListener('click', generatePasswords);
    $('pwd-copy').addEventListener('click', () => copyWithToast(lastPasswords.join('\n'), '已复制全部密码'));

    ['phrase-words', 'phrase-count', 'phrase-sep', 'phrase-cap', 'phrase-number'].forEach((id) => {
      const el = $(id);
      el.addEventListener('input', generatePhrases);
      el.addEventListener('change', generatePhrases);
    });
    $('phrase-generate').addEventListener('click', generatePhrases);
    $('phrase-copy').addEventListener('click', () => copyWithToast(lastPhrases.join('\n'), '已复制全部口令'));

    ['token-type', 'token-count'].forEach((id) => {
      const el = $(id);
      el.addEventListener('input', generateTokens);
      el.addEventListener('change', generateTokens);
    });
    $('token-generate').addEventListener('click', generateTokens);
    $('token-copy').addEventListener('click', () => copyWithToast(lastTokens.join('\n'), '已复制全部 Token'));
  }

  function init() {
    bindQr();
    bindBarcode();
    bindRandom();
    bindPassword();
    showTool(location.hash.slice(1) || 'qr', false);
    renderQr();
    renderBarcode();
    generateIds();
    generateFake();
    generatePasswords();
    generatePhrases();
    generateTokens();
    clearTimeout(toastTimer);
    $('gk-toast').classList.remove('is-show');
  }

  init();
})();
