(function () {
  const $ = (id) => document.getElementById(id);

  const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp']);
  const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  const LABEL = { 'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WebP' };

  const drop = $('pp-drop');
  const fileInput = $('pp-file');
  const formatEl = $('pp-format');
  const formatButton = $('pp-format-button');
  const formatValueEl = $('pp-format-value');
  const formatMenu = $('pp-format-menu');
  const formatOptions = Array.from(formatMenu.querySelectorAll('.pp-select__option'));
  const qualityEl = $('pp-quality');
  const qualityValEl = $('pp-quality-val');
  const maxEl = $('pp-max');
  const noteEl = $('pp-note');
  const summary = $('pp-summary');
  const countEl = $('pp-count');
  const savedEl = $('pp-saved');
  const totalBeforeEl = $('pp-total-before');
  const totalAfterEl = $('pp-total-after');
  const listEl = $('pp-list');
  const emptyEl = $('pp-empty');
  const downloadAllBtn = $('pp-download-all');
  const clearBtn = $('pp-clear');
  const toastEl = $('pp-toast');

  const items = [];
  let nextId = 1;
  let activeRun = 0;
  let processTimer = null;
  let toastTimer = null;

  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 1900);
  }

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes)) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  }

  function baseName(name) {
    const index = name.lastIndexOf('.');
    return index > 0 ? name.slice(0, index) : name;
  }

  function currentFormat() {
    return formatEl.dataset.value || 'auto';
  }

  function setFormat(value) {
    const option = formatOptions.find((entry) => entry.dataset.value === value) || formatOptions[0];
    formatEl.dataset.value = option.dataset.value;
    formatValueEl.textContent = option.querySelector('span').textContent;
    formatOptions.forEach((entry) => {
      const selected = entry === option;
      entry.classList.toggle('is-selected', selected);
      entry.setAttribute('aria-selected', String(selected));
    });
  }

  function openFormatMenu(open) {
    const next = open === undefined ? formatMenu.hidden : open;
    formatMenu.hidden = !next;
    formatEl.classList.toggle('is-open', next);
    formatButton.setAttribute('aria-expanded', String(next));
    if (next) {
      const selected = formatOptions.find((entry) => entry.classList.contains('is-selected')) || formatOptions[0];
      selected.focus();
    }
  }

  function chooseFormat(value) {
    if (value !== currentFormat()) {
      setFormat(value);
      updateNote();
      scheduleProcess(0);
    }
    openFormatMenu(false);
    formatButton.focus();
  }

  function readSettings() {
    const maxRaw = maxEl.value.trim();
    const max = maxRaw === '' ? 0 : Math.max(0, Math.floor(Number(maxRaw) || 0));
    return {
      format: currentFormat(),
      quality: Number(qualityEl.value) / 100,
      max: max > 0 ? Math.min(20000, Math.max(16, max)) : 0,
    };
  }

  function updateNote() {
    const format = currentFormat();
    if (format === 'image/png') {
      noteEl.textContent = 'PNG 为无损格式，质量滑块不生效；想要更小体积可以改用 WebP 或 JPEG。';
    } else if (format === 'auto') {
      noteEl.textContent = '质量对 PNG 不生效；WebP 通常压缩率更高，想进一步变小可以选 WebP。';
    } else {
      noteEl.textContent = '质量越高越清晰，文件也越大；最大边长会按比例缩放图片。';
    }
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('无法读取这张图片'));
      img.src = url;
    });
  }

  async function addFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    let added = 0;
    let skipped = 0;
    for (const file of files) {
      if (!ALLOWED.has(file.type)) {
        skipped += 1;
        continue;
      }
      const item = {
        id: nextId++,
        file,
        name: file.name || 'image',
        srcUrl: URL.createObjectURL(file),
        image: null,
        width: 0,
        height: 0,
        status: 'loading',
        error: '',
        blob: null,
        outUrl: '',
        outName: '',
        outType: '',
        outWidth: 0,
        outHeight: 0,
      };
      try {
        item.image = await loadImage(item.srcUrl);
        item.width = item.image.naturalWidth;
        item.height = item.image.naturalHeight;
        if (!item.width || !item.height) throw new Error('无法读取图片尺寸');
        item.status = 'pending';
        added += 1;
      } catch (err) {
        item.status = 'error';
        item.error = err.message || '无法读取这张图片';
        added += 1;
      }
      items.push(item);
    }
    if (skipped > 0) toast(`已跳过 ${skipped} 个不支持的文件（仅支持 JPG / PNG / WebP）`);
    else if (added > 0) toast(`已添加 ${added} 张图片`);
    render();
    if (added > 0) scheduleProcess(0);
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob),
        type,
        type === 'image/png' ? undefined : quality,
      );
    });
  }

  async function compressItem(item, settings) {
    if (item.status === 'error' || !item.image) return;
    const sourceType = ALLOWED.has(item.file.type) ? item.file.type : 'image/jpeg';
    let outType = settings.format === 'auto' ? sourceType : settings.format;
    if (!ALLOWED.has(outType)) outType = 'image/jpeg';

    const scale = settings.max > 0 ? Math.min(1, settings.max / Math.max(item.width, item.height)) : 1;
    const outWidth = Math.max(1, Math.round(item.width * scale));
    const outHeight = Math.max(1, Math.round(item.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = outWidth;
    canvas.height = outHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('当前浏览器无法处理图片');
    if (outType === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outWidth, outHeight);
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(item.image, 0, 0, outWidth, outHeight);

    const blob = await canvasToBlob(canvas, outType, settings.quality);
    if (!blob) throw new Error('压缩失败，请尝试其他格式');

    if (item.outUrl) URL.revokeObjectURL(item.outUrl);
    item.blob = blob;
    item.outUrl = URL.createObjectURL(blob);
    item.outType = outType;
    item.outWidth = outWidth;
    item.outHeight = outHeight;
    item.outName = `${baseName(item.name)}-min.${EXT[outType] || 'jpg'}`;
    item.error = '';
    item.status = 'done';
  }

  function scheduleProcess(delay) {
    clearTimeout(processTimer);
    processTimer = setTimeout(runProcess, delay);
  }

  async function runProcess() {
    const runId = ++activeRun;
    const settings = readSettings();
    const pending = items.filter((item) => item.status !== 'error');
    if (pending.length === 0) {
      render();
      return;
    }
    for (const item of pending) {
      if (runId !== activeRun) return;
      item.status = 'compressing';
      render();
      try {
        await compressItem(item, settings);
      } catch (err) {
        item.status = 'error';
        item.error = err.message || '压缩失败';
      }
      if (runId !== activeRun) return;
      render();
    }
  }

  function updateSummary() {
    const done = items.filter((item) => item.status === 'done');
    if (items.length === 0) {
      summary.hidden = true;
      return;
    }
    summary.hidden = false;
    countEl.textContent = String(items.length);
    let before = 0;
    let after = 0;
    for (const item of done) {
      before += item.file.size;
      after += item.blob.size;
    }
    totalBeforeEl.textContent = done.length > 0 ? formatBytes(before) : '—';
    totalAfterEl.textContent = done.length > 0 ? formatBytes(after) : '—';
    if (done.length > 0 && before > 0) {
      const percent = Math.round((1 - after / before) * 100);
      savedEl.textContent = percent >= 0 ? `省 ${percent}%` : `+${Math.abs(percent)}%`;
    } else {
      savedEl.textContent = '—';
    }
    downloadAllBtn.disabled = done.length === 0;
  }

  function render() {
    updateSummary();
    const hasItems = items.length > 0;
    emptyEl.hidden = hasItems;
    listEl.hidden = !hasItems;
    if (!hasItems) {
      listEl.replaceChildren();
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const item of items) {
      const li = document.createElement('li');
      li.className = 'pp-item';
      li.dataset.id = String(item.id);

      const thumb = document.createElement('div');
      thumb.className = 'pp-item__thumb';
      const img = document.createElement('img');
      img.src = item.outUrl || item.srcUrl;
      img.alt = item.name;
      img.loading = 'lazy';
      thumb.appendChild(img);

      const body = document.createElement('div');
      body.className = 'pp-item__body';

      const top = document.createElement('div');
      top.className = 'pp-item__top';
      const nameEl = document.createElement('div');
      nameEl.className = 'pp-item__name';
      nameEl.textContent = item.outName || item.name;
      nameEl.title = item.outName || item.name;
      const dimsEl = document.createElement('div');
      dimsEl.className = 'pp-item__dims';
      if (item.width && item.height) {
        dimsEl.textContent =
          item.outWidth && item.outHeight && (item.outWidth !== item.width || item.outHeight !== item.height)
            ? `${item.width}×${item.height} → ${item.outWidth}×${item.outHeight}`
            : `${item.width}×${item.height}`;
      }
      top.append(nameEl, dimsEl);
      body.appendChild(top);

      if (item.status === 'error') {
        const errEl = document.createElement('p');
        errEl.className = 'pp-item__error';
        errEl.textContent = item.error || '处理失败';
        body.appendChild(errEl);
      } else {
        const stats = document.createElement('div');
        stats.className = 'pp-item__stats';
        const beforeEl = document.createElement('span');
        beforeEl.className = 'pp-item__size';
        beforeEl.textContent = formatBytes(item.file.size);
        stats.appendChild(beforeEl);

        if (item.status === 'done' && item.blob) {
          const arrow = document.createElement('span');
          arrow.textContent = '→';
          const afterEl = document.createElement('span');
          afterEl.className = 'pp-item__size pp-item__size--out';
          afterEl.textContent = formatBytes(item.blob.size);
          const percent = item.file.size > 0 ? Math.round((1 - item.blob.size / item.file.size) * 100) : 0;
          const badge = document.createElement('span');
          badge.className = `pp-item__badge ${percent >= 0 ? 'pp-item__badge--save' : 'pp-item__badge--grow'}`;
          badge.textContent = percent >= 0 ? `省 ${percent}%` : `大了 ${Math.abs(percent)}%`;
          stats.append(arrow, afterEl, badge);
        } else {
          const badge = document.createElement('span');
          badge.className = 'pp-item__badge pp-item__badge--pending';
          badge.textContent = item.status === 'loading' ? '读取中…' : '压缩中…';
          stats.appendChild(badge);
        }
        body.appendChild(stats);

        if (item.status === 'done' && item.blob) {
          const bar = document.createElement('div');
          bar.className = 'pp-item__bar';
          const fill = document.createElement('span');
          const ratio = item.file.size > 0 ? Math.max(0, Math.min(100, (item.blob.size / item.file.size) * 100)) : 0;
          fill.style.width = `${ratio.toFixed(1)}%`;
          bar.appendChild(fill);
          body.appendChild(bar);
        } else {
          const bar = document.createElement('div');
          bar.className = 'pp-item__bar';
          const fill = document.createElement('span');
          fill.style.width = item.status === 'loading' ? '12%' : '55%';
          bar.appendChild(fill);
          body.appendChild(bar);
        }
      }

      const actions = document.createElement('div');
      actions.className = 'pp-item__actions';
      if (item.status === 'done' && item.outUrl) {
        const download = document.createElement('a');
        download.className = 'pp-btn pp-btn--orange pp-item__download';
        download.href = item.outUrl;
        download.download = item.outName;
        download.textContent = `下载 ${LABEL[item.outType] || ''}`;
        download.dataset.action = 'download';
        actions.appendChild(download);
      }
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'pp-mini';
      remove.dataset.action = 'remove';
      remove.textContent = '移除';
      actions.appendChild(remove);
      body.appendChild(actions);

      li.append(thumb, body);
      fragment.appendChild(li);
    }
    listEl.replaceChildren(fragment);
  }

  function downloadItem(item) {
    if (!item.outUrl) return;
    const link = document.createElement('a');
    link.href = item.outUrl;
    link.download = item.outName || 'image-min';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function removeItem(id) {
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return;
    const [item] = items.splice(index, 1);
    URL.revokeObjectURL(item.srcUrl);
    if (item.outUrl) URL.revokeObjectURL(item.outUrl);
    if (items.length === 0) activeRun += 1;
    render();
  }

  function clearAll() {
    activeRun += 1;
    clearTimeout(processTimer);
    for (const item of items) {
      URL.revokeObjectURL(item.srcUrl);
      if (item.outUrl) URL.revokeObjectURL(item.outUrl);
    }
    items.length = 0;
    render();
    toast('已清空图片列表');
  }

  drop.addEventListener('click', () => fileInput.click());
  drop.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      fileInput.click();
    }
  });
  fileInput.addEventListener('change', async () => {
    await addFiles(fileInput.files);
    fileInput.value = '';
  });

  ['dragenter', 'dragover'].forEach((type) => {
    drop.addEventListener(type, (event) => {
      event.preventDefault();
      drop.classList.add('is-dragover');
    });
  });
  drop.addEventListener('dragleave', (event) => {
    if (!drop.contains(event.relatedTarget)) drop.classList.remove('is-dragover');
  });
  drop.addEventListener('drop', (event) => {
    event.preventDefault();
    drop.classList.remove('is-dragover');
    addFiles(event.dataTransfer ? event.dataTransfer.files : []);
  });

  formatButton.addEventListener('click', () => openFormatMenu(formatMenu.hidden));
  formatButton.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      openFormatMenu(true);
    }
  });
  formatMenu.addEventListener('click', (event) => {
    const option = event.target.closest('.pp-select__option');
    if (option) chooseFormat(option.dataset.value);
  });
  formatMenu.addEventListener('keydown', (event) => {
    const active = document.activeElement;
    const index = formatOptions.indexOf(active);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const nextIndex = (index + step + formatOptions.length) % formatOptions.length;
      formatOptions[nextIndex].focus();
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      formatOptions[event.key === 'Home' ? 0 : formatOptions.length - 1].focus();
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (active && active.dataset && active.dataset.value) chooseFormat(active.dataset.value);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      openFormatMenu(false);
      formatButton.focus();
    } else if (event.key === 'Tab') {
      openFormatMenu(false);
    }
  });
  document.addEventListener('click', (event) => {
    if (!formatMenu.hidden && !formatEl.contains(event.target)) openFormatMenu(false);
  });
  qualityEl.addEventListener('input', () => {
    qualityValEl.textContent = qualityEl.value;
    scheduleProcess(120);
  });
  maxEl.addEventListener('input', () => scheduleProcess(180));
  clearBtn.addEventListener('click', clearAll);
  downloadAllBtn.addEventListener('click', () => {
    const done = items.filter((item) => item.status === 'done' && item.outUrl);
    done.forEach((item, index) => setTimeout(() => downloadItem(item), index * 180));
    if (done.length > 0) toast(`开始下载 ${done.length} 张压缩后的图片`);
  });

  listEl.addEventListener('click', (event) => {
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const row = actionEl.closest('.pp-item');
    if (!row) return;
    const id = Number(row.dataset.id);
    if (actionEl.dataset.action === 'remove') removeItem(id);
    if (actionEl.dataset.action === 'download') {
      event.preventDefault();
      const item = items.find((entry) => entry.id === id);
      if (item) downloadItem(item);
    }
  });

  setFormat('auto');
  updateNote();
  qualityValEl.textContent = qualityEl.value;
  render();
})();
