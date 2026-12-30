const ROOM_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const svgIcon = (body) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const ICONS = {
  trash: svgIcon('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
  download: svgIcon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'),
  upload: svgIcon('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>'),
  file: svgIcon('<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/>'),
  link: svgIcon('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
  pin: svgIcon('<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>'),
  arrowRight: svgIcon('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
  close: svgIcon('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
  send: svgIcon('<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>'),
  alert: svgIcon('<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>'),
  eye: svgIcon('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
};

const $ = (id) => document.getElementById(id);

const els = {
  toolHomeLink: $('tool-home-link'),
  roomChip: $('room-chip'),
  roomChipIcon: $('room-chip-icon'),
  roomCodeText: $('room-code-text'),
  connStatus: $('conn-status'),
  connText: $('conn-text'),
  helpWrap: $('help-wrap'),
  helpBtn: $('help-btn'),
  helpPopover: $('help-popover'),
  leaveBtn: $('leave-btn'),
  homeView: $('home-view'),
  roomView: $('room-view'),
  errorView: $('error-view'),
  recentRooms: $('recent-rooms'),
  recentEmpty: $('recent-empty'),
  createRoomBtn: $('create-room-btn'),
  createBtnIcon: $('create-btn-icon'),
  joinForm: $('join-form'),
  roomInput: $('room-input'),
  joinError: $('join-error'),
  roomLoading: $('room-loading'),
  roomContent: $('room-content'),
  composer: $('composer'),
  textInput: $('text-input'),
  pickFileBtn: $('pick-file-btn'),
  pickFileIcon: $('pick-file-icon'),
  fileInput: $('file-input'),
  sendTextBtn: $('send-text-btn'),
  sendBtnIcon: $('send-btn-icon'),
  uploadStatus: $('upload-status'),
  uploadName: $('upload-name'),
  uploadMeta: $('upload-meta'),
  uploadBarFill: $('upload-bar-fill'),
  itemCount: $('item-count'),
  clearAllBtn: $('clear-all-btn'),
  deleteRoomBtn: $('delete-room-btn'),
  items: $('items'),
  roomLayout: $('room-layout'),
  pinnedSection: $('pinned-section'),
  pinnedCount: $('pinned-count'),
  pinnedItems: $('pinned-items'),
  pinTitleIcon: $('pin-title-icon'),
  emptyState: $('empty-state'),
  emptyCopyBtn: $('empty-copy-btn'),
  roomLimits: $('room-limits'),
  errorIcon: $('error-icon'),
  errorTitle: $('error-title'),
  errorMessage: $('error-message'),
  errorHomeBtn: $('error-home-btn'),
  errorRetryBtn: $('error-retry-btn'),
  previewDialog: $('preview-dialog'),
  previewClose: $('preview-close'),
  previewCloseBtn: $('preview-close-btn'),
  previewCopyBtn: $('preview-copy-btn'),
  previewMeta: $('preview-meta'),
  previewBody: $('preview-body'),
  undoBar: $('undo-bar'),
  undoText: $('undo-text'),
  undoBtn: $('undo-btn'),
  toasts: $('toasts'),
};

const state = {
  view: null,
  roomId: null,
  items: new Map(),
  limits: {
    maxItems: 50,
    maxFileBytes: 20 * 1024 * 1024,
    maxTextBytes: 256 * 1024,
    ttlDays: 7,
  },
  expanded: new Set(),
  knownIds: new Set(),
  ws: null,
  reconnectAttempt: 0,
  reconnectTimer: null,
  enterToken: 0,
  uploadQueue: [],
  uploading: false,
  uploadRun: 0,
  activeXhr: null,
  sendingText: false,
  lastSelectionCopy: null,
  deletingRoomId: null,
};

const CONN_LABELS = {
  connecting: '连接中…',
  open: '实时同步中',
  reconnecting: '重连中…',
  closed: '连接已断开',
};

const ROOM_GONE = {
  title: '房间不存在或已过期',
  message: '这个房间已失效，请返回首页重新创建或加入其他房间。',
};

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function trimNumber(value) {
  return value >= 10 ? String(Math.round(value)) : String(Math.round(value * 10) / 10);
}

function formatBytes(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${trimNumber(bytes / 1024)} KB`;
  return `${trimNumber(bytes / (1024 * 1024))} MB`;
}

function countChars(text) {
  return [...text].length;
}

function formatRelative(timestamp) {
  const diff = Date.now() - timestamp;
  if (diff < 60 * 1000) return '刚刚';
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / 3600000)} 小时前`;
  if (diff < 7 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / 86400000)} 天前`;
  return new Date(timestamp).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
}

function formatAbsolute(timestamp) {
  return new Date(timestamp).toLocaleString('zh-CN', { hour12: false });
}

function toast(message, kind = 'info') {
  while (els.toasts.children.length >= 3) els.toasts.firstElementChild.remove();
  const el = makeEl('div', `toast toast--${kind}`, message);
  els.toasts.appendChild(el);
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 220);
  }, 2600);
}

function formatRoomInput(value) {
  return [...String(value || '').toUpperCase()]
    .filter((ch) => ROOM_ALPHABET.includes(ch))
    .slice(0, 4)
    .join('');
}

function parseRoomCode(value) {
  if (typeof value !== 'string') return null;
  const compact = [...value.toUpperCase()].filter((ch) => ROOM_ALPHABET.includes(ch)).join('');
  if (compact.length !== 4) return null;
  return compact;
}

function getRoomFromUrl() {
  return new URLSearchParams(location.search).get('room');
}

function setConnStatus(status) {
  els.connStatus.className = `conn conn--${status}`;
  const label = CONN_LABELS[status] || '';
  els.connText.textContent = label;
  els.connStatus.title = label;
}

function showView(view) {
  state.view = view;
  els.homeView.hidden = view !== 'home';
  els.roomView.hidden = view !== 'room';
  els.errorView.hidden = view !== 'error';
}

function setRoomLoading(loading) {
  els.roomLoading.hidden = !loading;
  els.roomContent.hidden = loading;
}

function updateHeader() {
  const inRoom = Boolean(state.roomId);
  els.roomChip.hidden = !inRoom;
  els.connStatus.hidden = !inRoom;
  els.helpBtn.hidden = !inRoom;
  els.leaveBtn.hidden = !inRoom;
  if (inRoom) els.roomCodeText.textContent = state.roomId;
  else closeHelp();
}

function renderLimits() {
  const { ttlDays, maxItems, maxFileBytes, maxTextBytes } = state.limits;
  els.roomLimits.textContent = `置顶内容长期保留 · 其他内容保留 ${ttlDays} 天 · 最多 ${maxItems} 条 · 单文件最大 ${formatBytes(maxFileBytes)} · 文本最大 ${formatBytes(maxTextBytes)}`;
}

function autoResizeTextarea() {
  const maxHeight = 220;
  els.textInput.style.height = 'auto';
  els.textInput.style.height = `${Math.min(els.textInput.scrollHeight, maxHeight)}px`;
  els.textInput.style.overflowY = els.textInput.scrollHeight > maxHeight ? 'auto' : 'hidden';
}

function clearJoinError() {
  els.joinError.hidden = true;
  els.joinError.textContent = '';
  els.roomInput.classList.remove('is-invalid');
}

function showJoinError(message) {
  els.joinError.textContent = message;
  els.joinError.hidden = false;
  els.roomInput.classList.add('is-invalid');
  els.roomInput.classList.remove('shake');
  void els.roomInput.offsetWidth;
  els.roomInput.classList.add('shake');
  els.roomInput.focus();
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return legacyCopy(text);
    }
  }
  return legacyCopy(text);
}

function legacyCopy(text) {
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

function triggerDownload(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  if (filename) link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function convertToPng(blob) {
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0);
  if (typeof bitmap.close === 'function') bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('convert-failed'));
    }, 'image/png');
  });
}

function fileUrl(item, inline = false) {
  const base = `/api/rooms/${encodeURIComponent(state.roomId)}/items/${encodeURIComponent(item.id)}/file`;
  return inline ? `${base}?inline=1` : base;
}

function extensionLabel(name) {
  const text = String(name || '');
  const index = text.lastIndexOf('.');
  if (index <= 0 || index === text.length - 1) return '';
  const ext = text.slice(index + 1).replace(/[^a-z0-9]/gi, '').toUpperCase();
  return ext.length > 0 && ext.length <= 4 ? ext : '';
}

function buildItemTools(item) {
  const tools = makeEl('div', 'item__tools');

  const pinBtn = document.createElement('button');
  pinBtn.type = 'button';
  pinBtn.className = `tool-btn pin-toggle${item.pinnedAt ? ' is-pinned' : ''}`;
  pinBtn.dataset.action = 'pin';
  pinBtn.title = item.pinnedAt ? '取消置顶' : '置顶';
  pinBtn.setAttribute('aria-label', pinBtn.title);
  pinBtn.setAttribute('aria-pressed', item.pinnedAt ? 'true' : 'false');
  pinBtn.innerHTML = ICONS.pin;
  tools.appendChild(pinBtn);

  if (item.type === 'text') {
    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'tool-btn preview-btn';
    previewBtn.dataset.action = 'preview';
    previewBtn.title = '预览完整内容';
    previewBtn.setAttribute('aria-label', '预览完整内容');
    previewBtn.hidden = true;
    previewBtn.innerHTML = ICONS.eye;
    tools.appendChild(previewBtn);
  }

  if (item.type === 'image' || item.type === 'file') {
    const download = document.createElement('a');
    download.className = 'tool-btn';
    download.dataset.action = 'download';
    download.href = fileUrl(item);
    download.title = '下载';
    download.setAttribute('aria-label', '下载');
    download.innerHTML = ICONS.download;
    tools.appendChild(download);
  }

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'tool-btn tool-btn--danger';
  delBtn.dataset.action = 'delete';
  delBtn.title = '删除';
  delBtn.setAttribute('aria-label', '删除');
  delBtn.innerHTML = ICONS.trash;
  tools.appendChild(delBtn);

  return tools;
}

function buildItemElement(item) {
  const article = makeEl('article', `item item--${item.type}${item.pinnedAt ? ' item--pinned' : ''}`);
  article.dataset.id = item.id;

  const main = makeEl('div', 'item__main');

  if (item.type === 'text') {
    const pre = makeEl('pre', 'item__text is-collapsed', item.content);
    main.appendChild(pre);
  } else if (item.type === 'image') {
    const frame = makeEl('div', 'item__image-frame');
    const img = document.createElement('img');
    img.src = fileUrl(item, true);
    img.alt = item.name || '图片';
    img.loading = 'lazy';
    img.draggable = false;
    frame.appendChild(img);
    main.appendChild(frame);
  } else {
    const row = makeEl('div', 'file-card');
    const ext = extensionLabel(item.name);
    const badge = makeEl('div', ext ? 'file-badge' : 'file-badge file-badge--icon');
    if (ext) badge.textContent = ext;
    else badge.innerHTML = ICONS.file;
    const info = makeEl('div', 'file-card__info');
    const nameEl = makeEl('div', 'file-card__name', item.name);
    nameEl.title = item.name;
    info.appendChild(nameEl);
    info.appendChild(makeEl('div', 'file-card__size', formatBytes(item.size)));
    row.appendChild(badge);
    row.appendChild(info);
    main.appendChild(row);
  }

  article.appendChild(main);

  const footer = makeEl('footer', 'item__meta');
  const info = makeEl('div', 'item__info');
  const time = makeEl('time', 'item__time', formatRelative(item.createdAt));
  time.dateTime = new Date(item.createdAt).toISOString();
  time.title = formatAbsolute(item.createdAt);
  time.dataset.timestamp = String(item.createdAt);
  info.appendChild(time);
  info.appendChild(makeEl('span', 'item__dot', '·'));
  const detail = item.type === 'text' ? `${countChars(item.content)} 字符` : formatBytes(item.size);
  info.appendChild(makeEl('span', 'item__detail', detail));
  footer.appendChild(info);

  article.appendChild(footer);
  article.appendChild(buildItemTools(item));

  return article;
}

function applyTextClamping() {
  for (const container of [els.pinnedItems, els.items]) {
    for (const pre of container.querySelectorAll('.item__text')) {
      const article = pre.closest('.item');
      if (!article) continue;
      const previewBtn = article.querySelector('.preview-btn');
      pre.classList.add('is-collapsed');
      const needsPreview = pre.scrollHeight > pre.clientHeight + 2;
      article.classList.toggle('has-preview', needsPreview);
      if (previewBtn) previewBtn.hidden = !needsPreview;
      if (!needsPreview) pre.classList.remove('is-collapsed');
    }
  }
}

function renderItems({ initial = false, newIds = null } = {}) {
  const all = [...state.items.values()];
  const pinned = all.filter((item) => item.pinnedAt).sort((a, b) => b.pinnedAt - a.pinnedAt);
  const regular = all.filter((item) => !item.pinnedAt).sort((a, b) => b.createdAt - a.createdAt);

  const pinnedFragment = document.createDocumentFragment();
  for (const item of pinned) {
    const node = buildItemElement(item);
    if (!initial && newIds && newIds.has(item.id)) node.classList.add('item--new');
    pinnedFragment.appendChild(node);
  }
  els.pinnedItems.replaceChildren(pinnedFragment);
  els.pinnedSection.hidden = pinned.length === 0;
  els.roomLayout.classList.toggle('has-pinned', pinned.length > 0);
  els.pinnedCount.textContent = String(pinned.length);

  const fragment = document.createDocumentFragment();
  for (const item of regular) {
    const node = buildItemElement(item);
    if (!initial && newIds && newIds.has(item.id)) node.classList.add('item--new');
    fragment.appendChild(node);
  }
  els.items.replaceChildren(fragment);
  state.knownIds = new Set(all.map((item) => item.id));

  const total = all.length;
  const isEmpty = total === 0;
  els.emptyState.hidden = !isEmpty;
  els.items.hidden = regular.length === 0;
  els.clearAllBtn.hidden = isEmpty;
  els.itemCount.hidden = isEmpty;
  els.itemCount.textContent = isEmpty ? '' : `${total} / ${state.limits.maxItems}`;

  applyTextClamping();
}

function upsertItem(item) {
  const isNew = !state.items.has(item.id) && !state.knownIds.has(item.id);
  state.items.set(item.id, item);
  renderItems({ newIds: isNew ? new Set([item.id]) : null });
}

function removeLocalItem(id) {
  if (!state.items.has(id)) return;
  state.items.delete(id);
  state.expanded.delete(id);
  renderItems();
}

function applyPinned({ id, pinnedAt }) {
  const item = state.items.get(id);
  if (!item) return;
  item.pinnedAt = pinnedAt || null;
  renderItems();
}

function resetUploadState() {
  state.uploadRun += 1;
  state.uploadQueue = [];
  state.uploading = false;
  if (state.activeXhr) {
    const xhr = state.activeXhr;
    state.activeXhr = null;
    try {
      xhr.abort();
    } catch {
      // ignore
    }
  }
  hideUploadStatus();
}

function showUploadStatus(name, percent, queued = 0) {
  els.uploadStatus.hidden = false;
  els.uploadName.textContent = name;
  const clamped = Math.max(0, Math.min(100, percent));
  els.uploadMeta.textContent = queued > 0 ? `${clamped}% · 还有 ${queued} 个` : `${clamped}%`;
  els.uploadBarFill.style.width = `${clamped}%`;
}

function hideUploadStatus() {
  els.uploadStatus.hidden = true;
  els.uploadBarFill.style.width = '0%';
}

function fallbackFileName(file) {
  const extByMime = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'image/bmp': 'bmp',
    'image/avif': 'avif',
  };
  const ext = extByMime[file.type] || 'bin';
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return `粘贴内容-${stamp}.${ext}`;
}

function uploadOne(file, roomId) {
  return new Promise((resolve) => {
    const name = file.name || fallbackFileName(file);
    showUploadStatus(name, 0, state.uploadQueue.length);
    const form = new FormData();
    form.append('file', file, name);
    const xhr = new XMLHttpRequest();
    state.activeXhr = xhr;
    xhr.open('POST', `/api/rooms/${encodeURIComponent(roomId)}/items`);
    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable || state.roomId !== roomId) return;
      const percent = Math.round((event.loaded / event.total) * 100);
      showUploadStatus(name, percent, state.uploadQueue.length);
    };
    xhr.onload = () => {
      if (state.activeXhr === xhr) state.activeXhr = null;
      let data = null;
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        data = null;
      }
      if (xhr.status === 201 && data && data.item) {
        if (state.roomId === roomId) upsertItem(data.item);
      } else if (xhr.status === 404) {
        if (state.roomId === roomId) showRoomError(ROOM_GONE);
      } else if (state.roomId === roomId) {
        toast((data && data.error && data.error.message) || `上传「${name}」失败`, 'error');
      }
      resolve();
    };
    xhr.onerror = () => {
      if (state.activeXhr === xhr) state.activeXhr = null;
      if (state.roomId === roomId) toast(`上传「${name}」失败，请检查网络`, 'error');
      resolve();
    };
    xhr.onabort = () => {
      if (state.activeXhr === xhr) state.activeXhr = null;
      resolve();
    };
    xhr.send(form);
  });
}

async function processUploadQueue() {
  if (state.uploading) return;
  const roomId = state.roomId;
  const run = state.uploadRun;
  if (!roomId) return;
  state.uploading = true;
  try {
    while (state.uploadQueue.length > 0 && state.roomId === roomId && state.uploadRun === run) {
      const file = state.uploadQueue.shift();
      await uploadOne(file, roomId);
    }
  } finally {
    if (state.uploadRun === run) {
      state.uploading = false;
      if (state.uploadQueue.length === 0) hideUploadStatus();
    }
  }
}

function enqueueFiles(fileList) {
  const files = Array.from(fileList || []);
  if (files.length === 0 || !state.roomId) return;
  const limit = state.limits.maxFileBytes;
  let accepted = 0;
  for (const file of files) {
    if (file.size > limit) {
      toast(`「${file.name || '文件'}」超过大小限制（${formatBytes(limit)}）`, 'error');
      continue;
    }
    state.uploadQueue.push(file);
    accepted += 1;
  }
  if (accepted > 0) processUploadQueue();
}

function extractClipboardFiles(clipboardData) {
  if (!clipboardData) return [];
  if (clipboardData.files && clipboardData.files.length > 0) return Array.from(clipboardData.files);
  const files = [];
  for (const item of Array.from(clipboardData.items || [])) {
    if (item.kind === 'file') {
      const file = item.getAsFile();
      if (file) files.push(file);
    }
  }
  return files;
}

async function syncFromServer(roomId) {
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(roomId)}`);
    if (state.roomId !== roomId) return;
    if (res.status === 404) {
      showRoomError(ROOM_GONE);
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    if (state.roomId !== roomId) return;
    state.limits = data.limits;
    state.items = new Map(data.items.map((item) => [item.id, item]));
    for (const id of [...state.expanded]) {
      if (!state.items.has(id)) state.expanded.delete(id);
    }
    renderLimits();
    renderItems();
  } catch {
    // 断线时忽略，重连后会再次同步
  }
}

function handleWsMessage(message, roomId) {
  if (state.roomId !== roomId || !message || typeof message.type !== 'string') return;
  if (message.type === 'item-added' && message.item) {
    upsertItem(message.item);
  } else if (message.type === 'item-deleted' && message.id) {
    removeLocalItem(message.id);
  } else if (message.type === 'item-restored' && message.item) {
    upsertItem(message.item);
  } else if (message.type === 'items-restored' && Array.isArray(message.items)) {
    state.items = new Map(message.items.map((item) => [item.id, item]));
    renderItems();
  } else if (message.type === 'item-pinned' && message.id) {
    applyPinned({ id: message.id, pinnedAt: message.pinnedAt });
  } else if (message.type === 'room-cleared') {
    state.items.clear();
    state.expanded.clear();
    renderItems();
  } else if (message.type === 'room-expired') {
    showRoomError({
      title: '房间已过期',
      message: '房间长时间无人使用，已自动清理。请返回首页创建新房间。',
    });
  } else if (message.type === 'room-deleted') {
    if (state.deletingRoomId === roomId) return;
    forgetRoom(roomId);
    showRoomError({
      title: '房间已被删除',
      message: '这个房间已被删除，房间码已失效。如需继续使用，请创建一个新房间。',
    });
  }
}

function disconnectWs() {
  clearTimeout(state.reconnectTimer);
  state.reconnectTimer = null;
  const ws = state.ws;
  state.ws = null;
  if (!ws) return;
  ws.onopen = null;
  ws.onmessage = null;
  ws.onclose = null;
  ws.onerror = null;
  try {
    ws.close();
  } catch {
    // ignore
  }
}

function scheduleReconnect(roomId) {
  clearTimeout(state.reconnectTimer);
  const delay = Math.min(8000, 500 * 2 ** Math.min(state.reconnectAttempt, 4));
  state.reconnectAttempt += 1;
  state.reconnectTimer = setTimeout(() => {
    state.reconnectTimer = null;
    if (state.roomId !== roomId || state.ws) return;
    connectWs(roomId);
  }, delay);
}

function connectWs(roomId) {
  disconnectWs();
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${protocol}//${location.host}/ws?room=${encodeURIComponent(roomId)}`);
  state.ws = ws;
  setConnStatus('connecting');
  ws.onopen = () => {
    if (state.ws !== ws) return;
    state.reconnectAttempt = 0;
    setConnStatus('open');
    syncFromServer(roomId);
  };
  ws.onmessage = (event) => {
    if (state.ws !== ws) return;
    let message;
    try {
      message = JSON.parse(event.data);
    } catch {
      return;
    }
    handleWsMessage(message, roomId);
  };
  ws.onclose = (event) => {
    if (state.ws !== ws) return;
    state.ws = null;
    if (state.roomId !== roomId) return;
    if (event.code === 4404) {
      showRoomError(ROOM_GONE);
      return;
    }
    if (event.code === 4410) {
      showRoomError({
        title: '房间已过期',
        message: '房间长时间无人使用，已自动清理。请返回首页创建新房间。',
      });
      return;
    }
    if (event.code === 4409) {
      if (state.deletingRoomId === roomId) return;
      forgetRoom(roomId);
      showRoomError({
        title: '房间已被删除',
        message: '这个房间已被删除，房间码已失效。如需继续使用，请创建一个新房间。',
      });
      return;
    }
    setConnStatus('reconnecting');
    scheduleReconnect(roomId);
  };
  ws.onerror = () => {};
}

async function sendText() {
  const roomId = state.roomId;
  if (!roomId || state.sendingText) return;
  const text = els.textInput.value;
  if (!text.trim()) {
    els.textInput.focus();
    return;
  }
  if (new TextEncoder().encode(text).length > state.limits.maxTextBytes) {
    toast(`文本超过大小限制（${formatBytes(state.limits.maxTextBytes)}）`, 'error');
    return;
  }
  state.sendingText = true;
  els.sendTextBtn.disabled = true;
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(roomId)}/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ content: text }),
    });
    const data = await res.json().catch(() => null);
    if (state.roomId !== roomId) return;
    if (res.status === 404) {
      showRoomError(ROOM_GONE);
      return;
    }
    if (!res.ok || !data || !data.item) {
      throw new Error((data && data.error && data.error.message) || '发送失败，请重试');
    }
    if (els.textInput.value === text) {
      els.textInput.value = '';
      autoResizeTextarea();
    }
    upsertItem(data.item);
    els.textInput.focus();
  } catch (err) {
    toast(
      err instanceof TypeError ? '无法连接服务器，请检查网络后重试' : err.message || '发送失败，请重试',
      'error',
    );
  } finally {
    state.sendingText = false;
    els.sendTextBtn.disabled = false;
  }
}

function flashCopied(article) {
  if (!article || !article.isConnected) return;
  article.classList.add('item--copied');
  setTimeout(() => article.classList.remove('item--copied'), 900);
}

async function copyImageItem(item, article) {
  try {
    if (!navigator.clipboard || typeof ClipboardItem === 'undefined' || !window.isSecureContext) {
      throw new Error('unsupported');
    }
    const response = await fetch(fileUrl(item, true));
    if (!response.ok) throw new Error('fetch-failed');
    const blob = await response.blob();
    const pngBlob = blob.type === 'image/png' ? blob : await convertToPng(blob);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    flashCopied(article);
    toast('图片已复制，可直接粘贴到聊天或文档');
  } catch {
    toast('当前浏览器无法直接复制图片，已改为下载', 'error');
    triggerDownload(fileUrl(item), item.name);
  }
}

async function handleCardCopy(item, article) {
  const roomId = state.roomId;
  if (!roomId) return;
  if (item.type === 'text') {
    const ok = await copyText(item.content);
    if (state.roomId !== roomId) return;
    if (ok) {
      flashCopied(article);
      toast('已复制整条内容');
    } else {
      toast('复制失败，请手动选中文本后按 ⌘/Ctrl + C 复制', 'error');
    }
  } else if (item.type === 'image') {
    await copyImageItem(item, article);
  } else {
    const ok = await copyText(`${location.origin}${fileUrl(item)}`);
    if (ok) {
      flashCopied(article);
      toast('已复制文件下载链接');
    } else {
      toast('复制失败，请重试', 'error');
    }
  }
}

async function handleDeleteItem(item, trigger) {
  const roomId = state.roomId;
  if (!roomId) return;
  if (trigger && trigger.disabled) return;
  if (trigger) trigger.disabled = true;
  const snapshot = { ...item };
  removeLocalItem(item.id);
  const url = `/api/rooms/${encodeURIComponent(roomId)}/items/${encodeURIComponent(item.id)}`;
  try {
    const res = await fetch(url, { method: 'DELETE' });
    if (state.roomId !== roomId) return;
    if (res.status === 404) {
      const data = await res.json().catch(() => null);
      if (data && data.error && data.error.code === 'ROOM_NOT_FOUND') {
        showRoomError(ROOM_GONE);
      }
      return;
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error((data && data.error && data.error.message) || '删除失败，请重试');
    }
    if (data && data.undoToken) {
      showUndo('已删除 1 条内容', { token: data.undoToken });
    }
  } catch (err) {
    if (state.roomId === roomId) {
      upsertItem(snapshot);
      toast(err instanceof TypeError ? '无法连接服务器，请检查网络后重试' : err.message || '删除失败，请重试', 'error');
    }
  }
}

async function handlePinItem(item, trigger) {
  const roomId = state.roomId;
  if (!roomId || trigger.disabled) return;
  const pinned = !item.pinnedAt;
  trigger.disabled = true;
  try {
    const res = await fetch(
      `/api/rooms/${encodeURIComponent(roomId)}/items/${encodeURIComponent(item.id)}`,
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ pinned }),
      },
    );
    const data = await res.json().catch(() => null);
    if (state.roomId !== roomId) return;
    if (res.status === 404) {
      if (data && data.error && data.error.code === 'ROOM_NOT_FOUND') {
        showRoomError(ROOM_GONE);
        return;
      }
      removeLocalItem(item.id);
      return;
    }
    if (!res.ok || !data || !data.item) {
      throw new Error((data && data.error && data.error.message) || '操作失败，请重试');
    }
    applyPinned({ id: data.item.id, pinnedAt: data.item.pinnedAt });
    toast(pinned ? '已置顶，这条内容将长期保留' : '已取消置顶');
  } catch (err) {
    if (state.roomId === roomId) {
      trigger.disabled = false;
      toast(err instanceof TypeError ? '无法连接服务器，请检查网络后重试' : err.message || '操作失败，请重试', 'error');
    }
  }
}

let cardCopyTimer = null;

function cancelCardCopy() {
  if (cardCopyTimer) {
    clearTimeout(cardCopyTimer);
    cardCopyTimer = null;
  }
}

function scheduleCardCopy(item, article) {
  cancelCardCopy();
  cardCopyTimer = setTimeout(() => {
    cardCopyTimer = null;
    if (state.items.get(item.id) !== item) return;
    handleCardCopy(item, article);
  }, 200);
}

function handleItemsClick(event) {
  const trigger = event.target.closest('[data-action]');
  if (trigger && (els.items.contains(trigger) || els.pinnedItems.contains(trigger))) {
    cancelCardCopy();
    const article = trigger.closest('.item');
    const item = article ? state.items.get(article.dataset.id) : null;
    if (!item) return;
    const action = trigger.dataset.action;
    if (action === 'delete') handleDeleteItem(item, trigger);
    else if (action === 'pin') handlePinItem(item, trigger);
    else if (action === 'preview') openPreview(item, trigger);
    return;
  }
  if (event.target.closest('a, button')) return;
  const article = event.target.closest('.item');
  if (!article || (!els.items.contains(article) && !els.pinnedItems.contains(article))) return;
  cancelCardCopy();
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed && String(selection).trim().length > 0) return;
  const item = state.items.get(article.dataset.id);
  if (!item) return;
  scheduleCardCopy(item, article);
}

function handleRoomDoubleClick(event) {
  if (event.target.closest('.item')) cancelCardCopy();
}

function handleMouseUp(event) {
  if (event.button !== 0) return;
  if (state.view !== 'room' || !state.roomId) return;
  setTimeout(handleSelectionCopy, 0);
}

function handleSelectionCopy() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
  const text = selection.toString();
  if (!text.trim()) return;
  const anchorNode = selection.anchorNode;
  const anchorEl = anchorNode
    ? anchorNode.nodeType === Node.TEXT_NODE
      ? anchorNode.parentElement
      : anchorNode
    : null;
  const pre = anchorEl && anchorEl.closest ? anchorEl.closest('.item__text') : null;
  if (!pre || (!els.items.contains(pre) && !els.pinnedItems.contains(pre))) return;
  const now = Date.now();
  if (state.lastSelectionCopy && state.lastSelectionCopy.text === text && now - state.lastSelectionCopy.at < 1200) {
    return;
  }
  state.lastSelectionCopy = { text, at: now };
  const article = pre.closest('.item');
  copyText(text).then((ok) => {
    if (!ok) return;
    if (article && article.isConnected) flashCopied(article);
    toast(`已复制所选内容（${countChars(text)} 字符）`);
  });
}

function closeHelp() {
  if (els.helpPopover.hidden) return;
  els.helpPopover.hidden = true;
  els.helpBtn.setAttribute('aria-expanded', 'false');
}

function toggleHelp() {
  const open = els.helpPopover.hidden;
  els.helpPopover.hidden = !open;
  els.helpBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function handleDocumentClick(event) {
  if (els.helpPopover.hidden) return;
  if (els.helpWrap.contains(event.target)) return;
  closeHelp();
}

function handleDocumentKeydown(event) {
  if (event.key === 'Escape') closeHelp();
}

function handleThemeChange(event) {
  const names = { light: '浅色', dark: '深色', system: '跟随系统' };
  const mode = event.detail && event.detail.mode;
  if (names[mode]) toast(`主题已切换：${names[mode]}`);
}

let previewItemId = null;
let previewReturnFocus = null;

function openPreview(item, trigger) {
  previewItemId = item.id;
  previewReturnFocus = trigger instanceof HTMLElement ? trigger : document.activeElement;
  const lines = item.content.replace(/\r\n?/g, '\n').split('\n').length;
  els.previewMeta.textContent = `${countChars(item.content)} 字符 · ${lines} 行`;
  els.previewBody.textContent = item.content;
  els.previewDialog.showModal();
  document.body.classList.add('modal-open');
  els.previewCopyBtn.focus({ preventScroll: true });
}

function closePreview() {
  if (els.previewDialog && els.previewDialog.open) els.previewDialog.close();
}

const undoState = {
  token: null,
  local: null,
  timer: null,
};

function clearUndo() {
  window.clearTimeout(undoState.timer);
  undoState.timer = null;
  undoState.token = null;
  undoState.local = null;
  els.undoBar.hidden = true;
  els.undoBtn.disabled = false;
  document.body.classList.remove('has-undo');
}

function showUndo(message, { token = null, onUndo = null } = {}) {
  window.clearTimeout(undoState.timer);
  undoState.token = token;
  undoState.local = onUndo;
  els.undoText.textContent = message;
  els.undoBar.hidden = false;
  els.undoBtn.disabled = false;
  document.body.classList.add('has-undo');
  undoState.timer = window.setTimeout(() => {
    undoState.token = null;
    undoState.local = null;
    undoState.timer = null;
    els.undoBar.hidden = true;
    document.body.classList.remove('has-undo');
  }, 5000);
}

async function handleUndoClick() {
  if (els.undoBtn.disabled) return;
  const token = undoState.token;
  const local = undoState.local;
  els.undoBtn.disabled = true;
  if (!token) {
    clearUndo();
    if (local) {
      try {
        local();
      } catch {
        // ignore
      }
    }
    return;
  }
  try {
    const res = await fetch(`/api/undo/${encodeURIComponent(token)}`, { method: 'POST' });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      throw new Error(data && data.error && data.error.message ? data.error.message : '撤销失败，请重试');
    }
    clearUndo();
    if (data.type === 'item' && data.item) {
      if (data.roomId === state.roomId) upsertItem(data.item);
      toast('已撤销删除');
    } else if (data.type === 'clear' && Array.isArray(data.items)) {
      if (data.roomId === state.roomId) {
        state.items = new Map(data.items.map((item) => [item.id, item]));
        renderItems();
      }
      toast('已恢复全部内容');
    } else if (data.type === 'room' && data.roomId) {
      toast('已恢复房间');
      navigateToRoom(data.roomId);
    } else {
      toast('已撤销');
    }
  } catch (err) {
    clearUndo();
    toast(err instanceof TypeError ? '无法连接服务器，请检查网络后重试' : err.message || '撤销失败，请重试', 'error');
  }
}

async function deleteRoom() {
  const roomId = state.roomId;
  if (!roomId || els.deleteRoomBtn.disabled) return;
  els.deleteRoomBtn.disabled = true;
  state.deletingRoomId = roomId;
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(roomId)}`, { method: 'DELETE' });
    const data = await res.json().catch(() => null);
    if (state.roomId !== roomId) return;
    if (res.status === 404) {
      state.deletingRoomId = null;
      forgetRoom(roomId);
      showRoomError(ROOM_GONE);
      return;
    }
    if (!res.ok) {
      throw new Error((data && data.error && data.error.message) || '删除房间失败，请重试');
    }
    state.deletingRoomId = null;
    forgetRoom(roomId);
    navigateHome();
    if (data && data.undoToken) showUndo('房间已删除', { token: data.undoToken });
    else toast('房间已删除');
  } catch (err) {
    state.deletingRoomId = null;
    if (state.roomId === roomId) {
      els.deleteRoomBtn.disabled = false;
      toast(err instanceof TypeError ? '无法连接服务器，请检查网络后重试' : err.message || '删除房间失败，请重试', 'error');
    }
  }
}

async function clearAll() {
  const roomId = state.roomId;
  if (!roomId || state.items.size === 0 || els.clearAllBtn.disabled) return;
  els.clearAllBtn.disabled = true;
  const snapshot = new Map(state.items);
  const count = snapshot.size;
  state.items.clear();
  state.expanded.clear();
  renderItems();
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(roomId)}/items`, { method: 'DELETE' });
    if (state.roomId !== roomId) return;
    if (res.status === 404) {
      showRoomError(ROOM_GONE);
      return;
    }
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error((data && data.error && data.error.message) || '清空失败，请重试');
    }
    if (data && data.undoToken) {
      showUndo(`已清空 ${count} 条内容`, { token: data.undoToken });
    }
  } catch (err) {
    if (state.roomId === roomId) {
      state.items = snapshot;
      renderItems();
      toast(err instanceof TypeError ? '无法连接服务器，请检查网络后重试' : err.message || '清空失败，请重试', 'error');
    }
  } finally {
    els.clearAllBtn.disabled = false;
  }
}

function showHome() {
  state.enterToken += 1;
  disconnectWs();
  resetUploadState();
  cancelCardCopy();
  state.deletingRoomId = null;
  state.roomId = null;
  state.items = new Map();
  state.expanded = new Set();
  state.knownIds = new Set();
  state.sendingText = false;
  els.textInput.value = '';
  autoResizeTextarea();
  setRoomLoading(true);
  clearJoinError();
  els.roomInput.value = '';
  renderRecentRooms();
  updateHeader();
  showView('home');
  document.title = 'ClipRelay · OmniKit';
}

function showRoomError({ title, message, canRetry = false }) {
  state.enterToken += 1;
  disconnectWs();
  resetUploadState();
  cancelCardCopy();
  state.deletingRoomId = null;
  state.roomId = null;
  state.items = new Map();
  state.expanded = new Set();
  state.knownIds = new Set();
  state.sendingText = false;
  els.textInput.value = '';
  autoResizeTextarea();
  els.errorTitle.textContent = title;
  els.errorMessage.textContent = message;
  els.errorRetryBtn.hidden = !canRetry;
  updateHeader();
  showView('error');
  document.title = `${title} · ClipRelay`;
}

async function enterRoom(rawRoomId) {
  const roomId = parseRoomCode(rawRoomId);
  const token = ++state.enterToken;
  disconnectWs();
  resetUploadState();
  cancelCardCopy();
  closeHelp();
  state.roomId = null;
  state.items = new Map();
  state.expanded = new Set();
  state.knownIds = new Set();
  state.sendingText = false;
  els.textInput.value = '';
  autoResizeTextarea();
  els.fileInput.value = '';
  clearJoinError();

  if (!roomId) {
    showRoomError({
      title: '房间码不正确',
      message: '房间码应为 4 位字母和数字，例如 A2B9。请返回首页重新输入。',
    });
    return;
  }

  state.roomId = roomId;
  state.reconnectAttempt = 0;
  setConnStatus('connecting');
  updateHeader();
  setRoomLoading(true);
  showView('room');
  document.title = `${roomId} · ClipRelay`;

  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(roomId)}`);
    const data = await res.json().catch(() => null);
    if (token !== state.enterToken) return;
    if (res.status === 404) {
      forgetRoom(roomId);
      showRoomError({
        title: '房间不存在或已过期',
        message: '没有找到这个房间，可能是房间码输错了，或房间已被删除、过期清理。',
      });
      return;
    }
    if (!res.ok) {
      throw new Error((data && data.error && data.error.message) || '进入房间失败，请稍后重试');
    }
    state.roomId = data.roomId;
    rememberRoom(data.roomId);
    state.limits = data.limits;
    state.items = new Map(data.items.map((item) => [item.id, item]));
    state.expanded.clear();
    state.knownIds = new Set();
    renderLimits();
    setRoomLoading(false);
    renderItems({ initial: true });
    connectWs(roomId);
    els.textInput.focus();
  } catch (err) {
    if (token !== state.enterToken) return;
    const message =
      err instanceof TypeError ? '无法连接服务器，请检查网络后重试。' : err.message || '请稍后重试。';
    showRoomError({ title: '无法加载房间', message, canRetry: true });
  }
}

function navigateToRoom(roomId) {
  history.pushState({ roomId }, '', `/cliprelay?room=${encodeURIComponent(roomId)}`);
  enterRoom(roomId);
}

function navigateHome() {
  if (location.pathname !== '/cliprelay' || location.search) {
    history.pushState({}, '', '/cliprelay');
  }
  showHome();
}

const RECENT_ROOMS_KEY = 'omnikit:recent-rooms';

function rememberRoom(roomId) {
  try {
    let list = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_ROOMS_KEY) || '[]');
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
    list = list.filter((entry) => entry && entry.roomId !== roomId);
    list.unshift({ roomId, at: Date.now() });
    localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(list.slice(0, 6)));
  } catch {
    // localStorage 不可用时忽略
  }
}

function forgetRoom(roomId) {
  try {
    const list = readRecentRooms().filter((entry) => entry.roomId !== roomId);
    localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(list));
  } catch {
    // localStorage 不可用时忽略
  }
}

function readRecentRooms() {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_ROOMS_KEY) || '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry) => entry && typeof entry.roomId === 'string' && /^[A-HJ-NP-Z2-9]{4}$/.test(entry.roomId),
    );
  } catch {
    return [];
  }
}

function formatRecentTime(timestamp) {
  const diff = Date.now() - Number(timestamp || 0);
  if (!Number.isFinite(diff) || diff < 0) return '';
  if (diff < 60 * 1000) return '刚刚';
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 24 * 60 * 60 * 1000) return `${Math.floor(diff / 3600000)} 小时前`;
  if (diff < 30 * 24 * 60 * 60 * 1000) return `${Math.floor(diff / 86400000)} 天前`;
  return '';
}

function renderRecentRooms() {
  const list = els.recentRooms;
  const empty = els.recentEmpty;
  if (!list || !empty) return;
  const rooms = readRecentRooms().slice(0, 5);
  list.textContent = '';
  if (rooms.length === 0) {
    empty.hidden = false;
    list.hidden = true;
    return;
  }
  empty.hidden = true;
  list.hidden = false;
  rooms.forEach((room, index) => {
    const row = makeEl('li', 'recent-row');
    row.style.setProperty('--i', String(index));

    const link = document.createElement('a');
    link.className = 'recent-item';
    link.href = `/cliprelay?room=${encodeURIComponent(room.roomId)}`;
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      navigateToRoom(room.roomId);
    });
    link.append(
      makeEl('span', 'recent-item__code', room.roomId),
      makeEl('span', 'recent-item__time', formatRecentTime(room.at)),
      makeEl('span', 'recent-item__arrow', '→'),
    );

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'recent-remove';
    remove.title = '从最近列表移除';
    remove.setAttribute('aria-label', `从最近列表移除房间 ${room.roomId}`);
    remove.innerHTML = ICONS.close;
    remove.addEventListener('click', () => {
      const previous = readRecentRooms();
      forgetRoom(room.roomId);
      renderRecentRooms();
      showUndo(`已从最近列表移除 ${room.roomId}`, {
        onUndo: () => {
          try {
            localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(previous));
          } catch {
            // ignore
          }
          renderRecentRooms();
          toast('已恢复');
        },
      });
    });

    row.append(link, remove);
    list.appendChild(row);
  });
}

async function createRoom() {
  if (els.createRoomBtn.disabled) return;
  els.createRoomBtn.disabled = true;
  try {
    const res = await fetch('/api/rooms', { method: 'POST' });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data || !data.roomId) {
      throw new Error((data && data.error && data.error.message) || '创建房间失败，请稍后重试');
    }
    navigateToRoom(data.roomId);
  } catch (err) {
    toast(
      err instanceof TypeError ? '无法连接服务器，请检查网络后重试' : err.message || '创建房间失败，请稍后重试',
      'error',
    );
  } finally {
    els.createRoomBtn.disabled = false;
  }
}

async function copyRoomLink() {
  const roomId = state.roomId;
  if (!roomId) return;
  const url = `${location.origin}/cliprelay?room=${encodeURIComponent(roomId)}`;
  const ok = await copyText(url);
  if (ok) toast('已复制房间链接，在另一台设备打开即可');
  else toast(`房间码：${roomId}`);
}

function handleJoinSubmit(event) {
  event.preventDefault();
  const roomId = parseRoomCode(els.roomInput.value);
  if (!roomId) {
    showJoinError('房间码应为 4 位字母数字，例如 A2B9');
    return;
  }
  els.roomInput.blur();
  navigateToRoom(roomId);
}

function applyRoomInputFormat() {
  const formatted = formatRoomInput(els.roomInput.value);
  if (formatted !== els.roomInput.value) els.roomInput.value = formatted;
  clearJoinError();
}

function handleRoomInputPaste(event) {
  const text = event.clipboardData ? event.clipboardData.getData('text') : '';
  const match = text.match(/[?&]room=([^&#\s]+)/i);
  if (!match) return;
  event.preventDefault();
  els.roomInput.value = formatRoomInput(decodeURIComponent(match[1]));
  clearJoinError();
}

function handleToolHomeClick(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  event.preventDefault();
  if (state.view !== 'home' || location.pathname !== '/cliprelay' || location.search) navigateHome();
}

function handlePopState() {
  const room = getRoomFromUrl();
  if (room) enterRoom(room);
  else showHome();
}

function canAcceptDrop() {
  return state.view === 'room' && Boolean(state.roomId);
}

function hasDraggedFiles(event) {
  if (!event.dataTransfer || !event.dataTransfer.types) return false;
  return Array.from(event.dataTransfer.types).includes('Files');
}

function handleDragEnter(event) {
  if (!canAcceptDrop() || !hasDraggedFiles(event)) return;
  event.preventDefault();
  els.composer.classList.add('is-dragover');
}

function handleDragOver(event) {
  if (!canAcceptDrop() || !hasDraggedFiles(event)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
}

function handleDragLeave(event) {
  if (event.relatedTarget !== null && event.relatedTarget !== undefined) return;
  els.composer.classList.remove('is-dragover');
}

function handleDrop(event) {
  if (!hasDraggedFiles(event)) return;
  event.preventDefault();
  els.composer.classList.remove('is-dragover');
  if (!canAcceptDrop()) return;
  enqueueFiles(event.dataTransfer.files);
}

function handlePaste(event) {
  if (!canAcceptDrop()) return;
  const files = extractClipboardFiles(event.clipboardData);
  if (files.length === 0) return;
  event.preventDefault();
  enqueueFiles(files);
}

function handleOnline() {
  if (state.view === 'room' && state.roomId && !state.ws) {
    state.reconnectAttempt = 0;
    clearTimeout(state.reconnectTimer);
    connectWs(state.roomId);
  }
}

function handleVisibilityChange() {
  if (document.visibilityState !== 'visible' || state.view !== 'room' || !state.roomId) return;
  if (!state.ws) {
    state.reconnectAttempt = 0;
    clearTimeout(state.reconnectTimer);
    connectWs(state.roomId);
  } else if (state.ws.readyState === WebSocket.OPEN) {
    syncFromServer(state.roomId);
  }
}

function refreshTimes() {
  for (const container of [els.pinnedItems, els.items]) {
    for (const timeEl of container.querySelectorAll('.item__time')) {
      const timestamp = Number(timeEl.dataset.timestamp);
      if (timestamp) timeEl.textContent = formatRelative(timestamp);
    }
  }
}

function bindEvents() {
  els.createRoomBtn.addEventListener('click', createRoom);
  els.joinForm.addEventListener('submit', handleJoinSubmit);
  els.roomInput.addEventListener('input', (event) => {
    if (event.isComposing) return;
    applyRoomInputFormat();
  });
  els.roomInput.addEventListener('compositionend', applyRoomInputFormat);
  els.roomInput.addEventListener('paste', handleRoomInputPaste);
  els.roomChip.addEventListener('click', copyRoomLink);
  els.emptyCopyBtn.addEventListener('click', copyRoomLink);
  els.leaveBtn.addEventListener('click', navigateHome);
  els.toolHomeLink.addEventListener('click', handleToolHomeClick);
  els.errorHomeBtn.addEventListener('click', navigateHome);
  els.errorRetryBtn.addEventListener('click', () => {
    const room = getRoomFromUrl();
    if (room) enterRoom(room);
    else navigateHome();
  });
  els.pickFileBtn.addEventListener('click', () => els.fileInput.click());
  els.fileInput.addEventListener('change', () => {
    enqueueFiles(els.fileInput.files);
    els.fileInput.value = '';
  });
  els.sendTextBtn.addEventListener('click', sendText);
  els.textInput.addEventListener('input', autoResizeTextarea);
  els.textInput.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      sendText();
    }
  });
  els.clearAllBtn.addEventListener('click', clearAll);
  els.deleteRoomBtn.addEventListener('click', deleteRoom);
  els.undoBtn.addEventListener('click', handleUndoClick);
  els.previewClose.addEventListener('click', closePreview);
  els.previewCloseBtn.addEventListener('click', closePreview);
  els.previewCopyBtn.addEventListener('click', async () => {
    const item = previewItemId ? state.items.get(previewItemId) : null;
    if (!item) {
      closePreview();
      return;
    }
    const ok = await copyText(item.content);
    if (ok) {
      toast('已复制整条内容');
      closePreview();
    } else {
      toast('复制失败，请手动选中文本后按 ⌘/Ctrl + C 复制', 'error');
    }
  });
  els.previewDialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    const target = previewReturnFocus;
    previewReturnFocus = null;
    previewItemId = null;
    if (target instanceof HTMLElement && target.isConnected) {
      target.focus({ preventScroll: true });
    }
  });
  els.previewDialog.addEventListener('click', (event) => {
    if (event.target === els.previewDialog) closePreview();
  });
  window.addEventListener('resize', () => requestAnimationFrame(applyTextClamping));
  els.helpBtn.addEventListener('click', toggleHelp);
  els.roomContent.addEventListener('click', handleItemsClick);
  els.roomContent.addEventListener('dblclick', handleRoomDoubleClick);
  document.addEventListener('mouseup', handleMouseUp);
  document.addEventListener('click', handleDocumentClick);
  document.addEventListener('keydown', handleDocumentKeydown);
  window.addEventListener('omnikit:theme', handleThemeChange);
  window.addEventListener('popstate', handlePopState);
  window.addEventListener('online', handleOnline);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('dragenter', handleDragEnter);
  window.addEventListener('dragover', handleDragOver);
  window.addEventListener('dragleave', handleDragLeave);
  window.addEventListener('drop', handleDrop);
  document.addEventListener('paste', handlePaste);
}

function init() {
  els.createBtnIcon.innerHTML = ICONS.arrowRight;
  els.pickFileIcon.innerHTML = ICONS.upload;
  els.sendBtnIcon.innerHTML = ICONS.send;
  els.roomChipIcon.innerHTML = ICONS.link;
  els.pinTitleIcon.innerHTML = ICONS.pin;
  els.errorIcon.innerHTML = ICONS.alert;
  bindEvents();
  const room = getRoomFromUrl();
  if (room) enterRoom(room);
  else showHome();
  setInterval(refreshTimes, 30 * 1000);
}

init();
