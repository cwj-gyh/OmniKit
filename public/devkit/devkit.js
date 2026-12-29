(function () {
  const $ = (id) => document.getElementById(id);

  let toastTimer = null;
  function toast(message) {
    const el = $('dk-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 1800);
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

  async function copyFrom(selector) {
    const target = document.querySelector(selector);
    const text = target ? target.textContent.trim() : '';
    if (!text || text === '—') {
      toast('还没有可复制的内容');
      return;
    }
    const ok = await copyText(text);
    toast(ok ? '已复制到剪贴板' : '复制失败，请手动选择复制');
  }

  function setHint(el, message, kind) {
    el.textContent = message;
    el.className = `dk-hint${kind ? ` dk-hint--${kind}` : ''}`;
  }

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-copy]');
    if (btn) copyFrom(btn.dataset.copy);
  });

  window.addEventListener('omnikit:theme', (event) => {
    const names = { light: '浅色', dark: '深色', system: '跟随系统' };
    const mode = event.detail && event.detail.mode;
    if (names[mode]) toast(`主题已切换：${names[mode]}`);
  });

  /* ---------- 导航 ---------- */
  const navItems = Array.from(document.querySelectorAll('.dk-nav__item'));
  const panels = Array.from(document.querySelectorAll('.dk-panel'));

  function showTool(name, updateHash = true) {
    let target = name;
    if (!panels.some((panel) => panel.dataset.panel === target)) target = 'json';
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
    if (target === 'time') tickNow();
  }

  navItems.forEach((item) => {
    item.addEventListener('click', () => showTool(item.dataset.tool));
  });
  window.addEventListener('hashchange', () => showTool(location.hash.slice(1), false));

  /* ---------- 01 JSON ---------- */
  const jsonInput = $('json-input');
  const jsonOutput = $('json-output');
  const jsonHint = $('json-hint');

  function escapeHtmlLight(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightJson(text) {
    return escapeHtmlLight(text).replace(
      /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = 'j-num';
        if (match.startsWith('"')) cls = /:\s*$/.test(match) ? 'j-key' : 'j-str';
        else if (match === 'true' || match === 'false') cls = 'j-bool';
        else if (match === 'null') cls = 'j-null';
        return `<span class="${cls}">${match}</span>`;
      },
    );
  }

  function runJson(minify) {
    const raw = jsonInput.value.trim();
    if (!raw) {
      jsonOutput.textContent = '';
      setHint(jsonHint, '请先输入 JSON', 'err');
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const text = minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
      jsonOutput.innerHTML = highlightJson(text);
      setHint(jsonHint, minify ? '✓ 已压缩为单行' : '✓ 合法 JSON，已格式化', 'ok');
    } catch (err) {
      jsonOutput.textContent = '';
      setHint(jsonHint, `✗ 解析失败：${err.message}`, 'err');
    }
  }

  $('json-format').addEventListener('click', () => runJson(false));
  $('json-minify').addEventListener('click', () => runJson(true));
  $('json-copy').addEventListener('click', async () => {
    const text = jsonOutput.textContent;
    if (!text) {
      toast('还没有可复制的结果');
      return;
    }
    toast((await copyText(text)) ? '已复制到剪贴板' : '复制失败，请手动选择复制');
  });
  $('json-clear').addEventListener('click', () => {
    jsonInput.value = '';
    jsonOutput.textContent = '';
    setHint(jsonHint, '粘贴 JSON 后点「格式化」，或按 ⌘/Ctrl + Enter');
    jsonInput.focus();
  });

  /* ---------- 02 DIFF ---------- */
  const diffLeft = $('diff-left');
  const diffRight = $('diff-right');
  const diffOutput = $('diff-output');
  const diffHint = $('diff-hint');
  const MAX_DIFF_LINES = 2000;

  function splitLines(text) {
    return text.replace(/\r\n?/g, '\n').split('\n');
  }

  function computeDiff(aLines, bLines) {
    const n = aLines.length;
    const m = bLines.length;
    const width = m + 1;
    const dp = new Uint16Array((n + 1) * width);
    for (let i = n - 1; i >= 0; i -= 1) {
      for (let j = m - 1; j >= 0; j -= 1) {
        dp[i * width + j] =
          aLines[i] === bLines[j]
            ? dp[(i + 1) * width + j + 1] + 1
            : Math.max(dp[(i + 1) * width + j], dp[i * width + j + 1]);
      }
    }
    const ops = [];
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (aLines[i] === bLines[j]) {
        ops.push({ type: 'same', a: i, b: j, text: aLines[i] });
        i += 1;
        j += 1;
      } else if (dp[(i + 1) * width + j] >= dp[i * width + j + 1]) {
        ops.push({ type: 'del', a: i, text: aLines[i] });
        i += 1;
      } else {
        ops.push({ type: 'add', b: j, text: bLines[j] });
        j += 1;
      }
    }
    while (i < n) {
      ops.push({ type: 'del', a: i, text: aLines[i] });
      i += 1;
    }
    while (j < m) {
      ops.push({ type: 'add', b: j, text: bLines[j] });
      j += 1;
    }
    return ops;
  }

  function runDiff() {
    const aText = diffLeft.value;
    const bText = diffRight.value;
    if (!aText && !bText) {
      diffOutput.hidden = true;
      setHint(diffHint, '两边都是空的，先输入要对比的文本', 'err');
      return;
    }
    const a = aText === '' ? [] : splitLines(aText);
    const b = bText === '' ? [] : splitLines(bText);
    if (a.length > MAX_DIFF_LINES || b.length > MAX_DIFF_LINES) {
      diffOutput.hidden = true;
      setHint(diffHint, `文本过长：每边最多 ${MAX_DIFF_LINES} 行`, 'err');
      return;
    }
    const ops = computeDiff(a, b);
    let added = 0;
    let removed = 0;
    let same = 0;
    const fragment = document.createDocumentFragment();
    for (const op of ops) {
      const row = document.createElement('div');
      row.className = 'dk-diff__row';
      if (op.type === 'add') row.classList.add('dk-diff__row--add');
      else if (op.type === 'del') row.classList.add('dk-diff__row--del');

      const noA = document.createElement('span');
      noA.className = 'dk-diff__no';
      noA.textContent = op.a !== undefined ? String(op.a + 1) : '';

      const noB = document.createElement('span');
      noB.className = 'dk-diff__no';
      noB.textContent = op.b !== undefined ? String(op.b + 1) : '';

      const mark = document.createElement('span');
      mark.className = 'dk-diff__mark';
      mark.textContent = op.type === 'add' ? '+' : op.type === 'del' ? '−' : '·';

      const text = document.createElement('span');
      text.className = 'dk-diff__text';
      text.textContent = op.text === '' ? ' ' : op.text;

      row.append(noA, noB, mark, text);
      fragment.appendChild(row);

      if (op.type === 'add') added += 1;
      else if (op.type === 'del') removed += 1;
      else same += 1;
    }
    diffOutput.replaceChildren(fragment);
    diffOutput.hidden = false;
    if (added === 0 && removed === 0) setHint(diffHint, `两段文本完全一致（${same} 行）`, 'ok');
    else setHint(diffHint, `✓ +${added} 行新增 · −${removed} 行删除 · ${same} 行相同`, 'ok');
  }

  $('diff-run').addEventListener('click', runDiff);
  $('diff-swap').addEventListener('click', () => {
    const temp = diffLeft.value;
    diffLeft.value = diffRight.value;
    diffRight.value = temp;
    if (!diffOutput.hidden) runDiff();
  });
  $('diff-clear').addEventListener('click', () => {
    diffLeft.value = '';
    diffRight.value = '';
    diffOutput.hidden = true;
    diffOutput.textContent = '';
    setHint(diffHint, '按行对比，每边最多 2000 行');
    diffLeft.focus();
  });

  /* ---------- 03 Base64 ---------- */
  const b64Input = $('b64-input');
  const b64Output = $('b64-output');
  const b64Hint = $('b64-hint');

  function encodeBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function decodeBase64(input) {
    const normalized = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    if (!normalized) return '';
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function encodeB64() {
    const text = b64Input.value;
    if (!text) {
      b64Output.textContent = '';
      setHint(b64Hint, '请先输入要编码的文本', 'err');
      return;
    }
    b64Output.textContent = encodeBase64(text);
    setHint(b64Hint, `✓ 已编码 · ${new TextEncoder().encode(text).length} 字节`, 'ok');
  }

  function decodeB64() {
    const raw = b64Input.value.trim();
    if (!raw) {
      b64Output.textContent = '';
      setHint(b64Hint, '请先输入要解码的 Base64', 'err');
      return;
    }
    try {
      b64Output.textContent = decodeBase64(raw);
      setHint(b64Hint, '✓ 已解码', 'ok');
    } catch {
      b64Output.textContent = '';
      setHint(b64Hint, '✗ 不是合法的 Base64 内容', 'err');
    }
  }

  $('b64-encode').addEventListener('click', encodeB64);
  $('b64-decode').addEventListener('click', decodeB64);
  $('b64-copy').addEventListener('click', async () => {
    const text = b64Output.textContent;
    if (!text) {
      toast('还没有可复制的结果');
      return;
    }
    toast((await copyText(text)) ? '已复制到剪贴板' : '复制失败，请手动选择复制');
  });
  $('b64-clear').addEventListener('click', () => {
    b64Input.value = '';
    b64Output.textContent = '';
    setHint(b64Hint, '支持中文等 UTF-8 文本；解码时兼容 URL-safe 变体');
    b64Input.focus();
  });

  /* ---------- 04 URL ---------- */
  const urlInput = $('url-input');
  const urlOutput = $('url-output');
  const urlHint = $('url-hint');

  function encodeUrl() {
    const text = urlInput.value;
    if (!text) {
      urlOutput.textContent = '';
      setHint(urlHint, '请先输入要编码的文本', 'err');
      return;
    }
    urlOutput.textContent = encodeURIComponent(text);
    setHint(urlHint, '✓ 已编码（encodeURIComponent）', 'ok');
  }

  function decodeUrl() {
    const text = urlInput.value.trim();
    if (!text) {
      urlOutput.textContent = '';
      setHint(urlHint, '请先输入要解码的文本', 'err');
      return;
    }
    try {
      urlOutput.textContent = decodeURIComponent(text);
      setHint(urlHint, '✓ 已解码（decodeURIComponent）', 'ok');
    } catch {
      urlOutput.textContent = '';
      setHint(urlHint, '✗ 解码失败：包含不完整或非法的 % 转义', 'err');
    }
  }

  $('url-encode').addEventListener('click', encodeUrl);
  $('url-decode').addEventListener('click', decodeUrl);
  $('url-copy').addEventListener('click', async () => {
    const text = urlOutput.textContent;
    if (!text) {
      toast('还没有可复制的结果');
      return;
    }
    toast((await copyText(text)) ? '已复制到剪贴板' : '复制失败，请手动选择复制');
  });
  $('url-clear').addEventListener('click', () => {
    urlInput.value = '';
    urlOutput.textContent = '';
    setHint(urlHint, '使用 encodeURIComponent / decodeURIComponent');
    urlInput.focus();
  });

  /* ---------- 05 HASH / PASSWORD / UUID ---------- */
  const hashInput = $('hash-input');
  const hashMd5El = $('hash-md5');
  const hashSha1El = $('hash-sha1');
  const hashSha256El = $('hash-sha256');
  let hashTimer = null;

  function computeHashes() {
    const value = hashInput.value;
    if (!value) {
      hashMd5El.textContent = '—';
      hashSha1El.textContent = '—';
      hashSha256El.textContent = '—';
      return;
    }
    const api = window.OmniHash;
    hashMd5El.textContent = api.md5(value);
    hashSha1El.textContent = api.sha1(value);
    hashSha256El.textContent = api.sha256(value);
  }

  hashInput.addEventListener('input', () => {
    clearTimeout(hashTimer);
    hashTimer = setTimeout(computeHashes, 120);
  });

  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const DIGITS = '0123456789';
  const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?/~';

  function randInt(max) {
    const limit = Math.floor(0x100000000 / max) * max;
    const buf = new Uint32Array(1);
    let value;
    do {
      crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % max;
  }

  function pick(chars) {
    return chars[randInt(chars.length)];
  }

  const pwdLength = $('pwd-length');
  const pwdLengthVal = $('pwd-length-val');
  const pwdUpper = $('pwd-upper');
  const pwdDigits = $('pwd-digits');
  const pwdSymbols = $('pwd-symbols');
  const pwdOutput = $('pwd-output');

  function generatePassword() {
    const length = Number(pwdLength.value);
    const sets = [LOWER];
    if (pwdUpper.checked) sets.push(UPPER);
    if (pwdDigits.checked) sets.push(DIGITS);
    if (pwdSymbols.checked) sets.push(SYMBOLS);
    const pool = sets.join('');
    const chars = sets.map((set) => pick(set));
    while (chars.length < length) chars.push(pick(pool));
    for (let i = chars.length - 1; i > 0; i -= 1) {
      const j = randInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    pwdOutput.textContent = chars.slice(0, length).join('');
  }

  pwdLength.addEventListener('input', () => {
    pwdLengthVal.textContent = pwdLength.value;
    generatePassword();
  });
  [pwdUpper, pwdDigits, pwdSymbols].forEach((el) => el.addEventListener('change', generatePassword));
  $('pwd-gen').addEventListener('click', generatePassword);

  function uuidv4() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  const uuidOutput = $('uuid-output');
  $('uuid-gen').addEventListener('click', () => {
    uuidOutput.textContent = uuidv4();
  });

  /* ---------- 06 TIME ---------- */
  const timeNowS = $('time-now-s');
  const timeNowMs = $('time-now-ms');
  const timeTsInput = $('time-ts-input');
  const timeLocal = $('time-local');
  const timeUtc = $('time-utc');
  const timeIso = $('time-iso');
  const timeRel = $('time-rel');
  const timeDateInput = $('time-date-input');
  const timeOutS = $('time-out-s');
  const timeOutMs = $('time-out-ms');
  const timeOutLocal = $('time-out-local');
  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function fmtLocal(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
  }

  function fmtUtc(date) {
    return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())} ${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}:${pad2(date.getUTCSeconds())}`;
  }

  function fmtRelative(ms) {
    const diff = ms - Date.now();
    const abs = Math.abs(diff);
    if (abs < 1000) return '刚刚';
    const units = [
      [86400000, '天'],
      [3600000, '小时'],
      [60000, '分钟'],
      [1000, '秒'],
    ];
    for (const [size, label] of units) {
      if (abs >= size) {
        const value = Math.floor(abs / size);
        return diff < 0 ? `${value} ${label}前` : `${value} ${label}后`;
      }
    }
    return '刚刚';
  }

  function tickNow() {
    const now = Date.now();
    timeNowS.textContent = String(Math.floor(now / 1000));
    timeNowMs.textContent = String(now);
  }

  function clearTsOut() {
    timeLocal.textContent = '—';
    timeUtc.textContent = '—';
    timeIso.textContent = '—';
    timeRel.textContent = '—';
  }

  function convertTs() {
    const raw = timeTsInput.value.trim();
    if (!raw) {
      clearTsOut();
      return;
    }
    if (!/^-?\d+$/.test(raw)) {
      clearTsOut();
      timeLocal.textContent = '请输入纯数字时间戳';
      return;
    }
    const num = Number(raw);
    const ms = Math.abs(num) < 1e11 ? num * 1000 : num;
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) {
      clearTsOut();
      timeLocal.textContent = '超出可表示的时间范围';
      return;
    }
    timeLocal.textContent = `${fmtLocal(date)} ${WEEKDAYS[date.getDay()]}`;
    timeUtc.textContent = fmtUtc(date);
    timeIso.textContent = date.toISOString();
    timeRel.textContent = fmtRelative(ms);
  }

  function clearDateOut() {
    timeOutS.textContent = '—';
    timeOutMs.textContent = '—';
    timeOutLocal.textContent = '—';
  }

  function convertDate() {
    const value = timeDateInput.value;
    if (!value) {
      clearDateOut();
      return;
    }
    const ms = new Date(value).getTime();
    if (!Number.isFinite(ms)) {
      clearDateOut();
      timeOutLocal.textContent = '日期无效';
      return;
    }
    const date = new Date(ms);
    timeOutS.textContent = String(Math.floor(ms / 1000));
    timeOutMs.textContent = String(ms);
    timeOutLocal.textContent = `${fmtLocal(date)} ${WEEKDAYS[date.getDay()]}`;
  }

  timeTsInput.addEventListener('input', convertTs);
  timeDateInput.addEventListener('input', convertDate);
  setInterval(tickNow, 120);

  /* ---------- 07 REGEX ---------- */
  const regexPattern = $('regex-pattern');
  const regexText = $('regex-text');
  const regexFlagG = $('regex-flag-g');
  const regexFlagI = $('regex-flag-i');
  const regexFlagM = $('regex-flag-m');
  const regexHint = $('regex-hint');
  const regexPreview = $('regex-preview');
  const regexMatches = $('regex-matches');
  const MAX_REGEX_MATCHES = 5000;

  function runRegex() {
    const pattern = regexPattern.value;
    const text = regexText.value;
    const flags = `${regexFlagG.checked ? 'g' : ''}${regexFlagI.checked ? 'i' : ''}${regexFlagM.checked ? 'm' : ''}`;
    regexPreview.textContent = '';
    regexMatches.textContent = '';
    if (!pattern) {
      regexPreview.textContent = text;
      setHint(regexHint, '输入正则表达式后自动匹配', '');
      return;
    }
    let regex;
    try {
      regex = new RegExp(pattern, flags);
    } catch (err) {
      regexPreview.textContent = text;
      setHint(regexHint, `✗ 正则无效：${err.message}`, 'err');
      return;
    }
    const matches = [];
    if (flags.includes('g')) {
      let match;
      let guard = 0;
      while ((match = regex.exec(text)) !== null && guard < MAX_REGEX_MATCHES) {
        guard += 1;
        matches.push({ index: match.index, length: match[0].length, text: match[0], groups: match.slice(1) });
        if (match[0] === '') regex.lastIndex += 1;
      }
    } else {
      const match = regex.exec(text);
      if (match) matches.push({ index: match.index, length: match[0].length, text: match[0], groups: match.slice(1) });
    }
    if (matches.length === 0) {
      regexPreview.textContent = text;
      setHint(regexHint, '没有匹配', '');
      return;
    }
    setHint(regexHint, `✓ ${matches.length} 处匹配`, 'ok');

    let cursor = 0;
    for (const match of matches) {
      if (match.length === 0) continue;
      if (match.index > cursor) regexPreview.append(document.createTextNode(text.slice(cursor, match.index)));
      const mark = document.createElement('mark');
      mark.textContent = text.slice(match.index, match.index + match.length);
      regexPreview.append(mark);
      cursor = match.index + match.length;
    }
    regexPreview.append(document.createTextNode(text.slice(cursor)));

    matches.slice(0, 200).forEach((match, idx) => {
      const li = document.createElement('li');
      let line = `${idx + 1}. 「${match.text}」 @ ${match.index}`;
      const groups = match.groups.filter((group) => group !== undefined);
      if (groups.length > 0) line += `  ·  分组：${groups.map((group) => `「${group}」`).join(' ')}`;
      li.textContent = line;
      regexMatches.appendChild(li);
    });
    if (matches.length > 200) {
      const li = document.createElement('li');
      li.className = 'is-empty';
      li.textContent = `仅列出前 200 处匹配（共 ${matches.length} 处）`;
      regexMatches.appendChild(li);
    }
  }

  [regexPattern, regexText].forEach((el) => el.addEventListener('input', runRegex));
  [regexFlagG, regexFlagI, regexFlagM].forEach((el) => el.addEventListener('change', runRegex));
  $('regex-clear').addEventListener('click', () => {
    regexPattern.value = '';
    regexText.value = '';
    runRegex();
    regexPattern.focus();
  });

  /* ---------- 08 STATS ---------- */
  const statsInput = $('stats-input');

  function updateStats() {
    const text = statsInput.value;
    const chars = [...text].length;
    const charsNoSpace = [...text.replace(/\s/g, '')].length;
    const cjkMatches = text.match(/[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g);
    const wordMatches = text.match(/[A-Za-z]+(?:['’][A-Za-z]+)*/g);
    const lines = text === '' ? 0 : text.split(/\r\n|\r|\n/).length;
    const bytes = new TextEncoder().encode(text).length;
    $('stat-chars').textContent = String(chars);
    $('stat-chars-ns').textContent = String(charsNoSpace);
    $('stat-cjk').textContent = String(cjkMatches ? cjkMatches.length : 0);
    $('stat-words').textContent = String(wordMatches ? wordMatches.length : 0);
    $('stat-lines').textContent = String(lines);
    $('stat-bytes').textContent = String(bytes);
  }

  statsInput.addEventListener('input', updateStats);
  $('stats-clear').addEventListener('click', () => {
    statsInput.value = '';
    updateStats();
    statsInput.focus();
  });

  /* ---------- 快捷键 ---------- */
  document.addEventListener('keydown', (event) => {
    if (!(event.metaKey || event.ctrlKey) || event.key !== 'Enter') return;
    const panel = document.querySelector('.dk-panel:not([hidden])');
    if (!panel) return;
    const actions = {
      json: () => runJson(false),
      diff: runDiff,
      base64: encodeB64,
      url: encodeUrl,
      regex: runRegex,
    };
    const action = actions[panel.dataset.panel];
    if (action) {
      event.preventDefault();
      action();
    }
  });

  /* ---------- 初始化 ---------- */
  showTool(location.hash.slice(1) || 'json', false);
  generatePassword();
  uuidOutput.textContent = uuidv4();
  tickNow();
})();
