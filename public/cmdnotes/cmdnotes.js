(() => {
  'use strict';

  const STORAGE_KEY = 'commandNotes.v1';

  const els = {
    searchInput: document.getElementById('searchInput'),
    searchBox: document.querySelector('.search-box'),
    clearSearch: document.getElementById('clearSearch'),
    searchMeta: document.getElementById('searchMeta'),
    libraryHead: document.getElementById('libraryHead'),
    libraryTitle: document.getElementById('libraryTitle'),
    libraryCount: document.getElementById('libraryCount'),
    cardGrid: document.getElementById('cardGrid'),
    emptyState: document.getElementById('emptyState'),
    addBtn: document.getElementById('addBtn'),
    exportBtn: document.getElementById('exportBtn'),
    importBtn: document.getElementById('importBtn'),
    warningExport: document.getElementById('warningExport'),
    importFile: document.getElementById('importFile'),
    storageWarning: document.getElementById('storageWarning'),
    editorDialog: document.getElementById('editorDialog'),
    editorForm: document.getElementById('editorForm'),
    editorTitle: document.getElementById('editorTitle'),
    editorClose: document.getElementById('editorClose'),
    editorCancel: document.getElementById('editorCancel'),
    commandInput: document.getElementById('commandInput'),
    noteInput: document.getElementById('noteInput'),
    commandError: document.getElementById('commandError'),
    noteError: document.getElementById('noteError'),
    previewDialog: document.getElementById('previewDialog'),
    previewNote: document.getElementById('previewNote'),
    previewCode: document.getElementById('previewCode'),
    previewClose: document.getElementById('previewClose'),
    previewCopy: document.getElementById('previewCopy'),
    undoBar: document.getElementById('undoBar'),
    undoBtn: document.getElementById('undoBtn'),
    toast: document.getElementById('toast'),
    toastText: document.getElementById('toastText'),
    toastIcon: document.getElementById('toastIcon'),
  };

  const state = {
    items: [],
    query: '',
    editingId: null,
    previewingId: null,
    editorSaved: false,
    deletedSnapshot: null,
    focusAfterRender: null,
    copyTimer: null,
    undoTimer: null,
    toastTimer: null,
    lastSelectionCopy: null,
  };

  const icons = {
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 15H6L5 6"/><path d="M10 11v6M14 11v6"/>',
    pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    warning: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5m0 3h.01"/>',
  };

  function makeIcon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = icons[name] || '';
    return svg;
  }

  function makeId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `note-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  function cleanCommand(value) {
    return String(value)
      .replace(/\r\n?/g, '\n')
      .replace(/^(?:[ \t]*\n)+/, '')
      .replace(/\s+$/, '');
  }

  function validTimestamp(value, fallback) {
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback;
  }

  function sanitizeItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const command = typeof raw.command === 'string' ? cleanCommand(raw.command) : '';
    if (!command.trim()) return null;
    const note = typeof raw.note === 'string' ? raw.note.trim() : '';
    const now = Date.now();
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : makeId(),
      command,
      note: note || '未备注',
      updatedAt: validTimestamp(raw.updatedAt, validTimestamp(raw.createdAt, now)),
      pinnedAt: validTimestamp(raw.pinnedAt, 0),
    };
  }

  function readItems() {
    let raw;
    try {
      raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.items) ? parsed.items : [];
      return list.map(sanitizeItem).filter(Boolean);
    } catch (error) {
      console.warn('命令夹：读取本地记录失败', error);
      if (raw) {
        try {
          localStorage.setItem(`${STORAGE_KEY}.corrupt.${Date.now()}`, raw);
        } catch (backupError) {
          console.warn('命令夹：原始数据备份失败', backupError);
        }
      }
      return [];
    }
  }

  function checkStorage() {
    try {
      const key = `${STORAGE_KEY}.test`;
      localStorage.setItem(key, '1');
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        items: state.items,
      }));
      return true;
    } catch (error) {
      console.warn('命令夹：写入本地记录失败', error);
      els.storageWarning.hidden = false;
      return false;
    }
  }

  function showToast(message, duration = 1600, tone = 'success') {
    window.clearTimeout(state.toastTimer);
    const isError = tone === 'error';
    els.toast.classList.toggle('is-error', isError);
    els.toastIcon.innerHTML = isError ? icons.warning : icons.check;
    els.toastText.textContent = message;
    els.toast.classList.add('is-visible');
    state.toastTimer = window.setTimeout(() => {
      els.toast.classList.remove('is-visible');
    }, duration);
  }

  function getTokens() {
    const query = state.query.trim().toLowerCase();
    return query
      ? [...new Set(query.split(/\s+/).filter(Boolean))].sort((a, b) => b.length - a.length)
      : [];
  }

  function getVisibleItems() {
    const tokens = getTokens();
    if (!tokens.length) {
      return [...state.items].sort(
        (a, b) =>
          Number(Boolean(b.pinnedAt)) - Number(Boolean(a.pinnedAt)) ||
          (b.pinnedAt || 0) - (a.pinnedAt || 0) ||
          b.updatedAt - a.updatedAt,
      );
    }

    const query = state.query.trim().toLowerCase();
    return state.items
      .map((item) => {
        const note = item.note.toLowerCase();
        const command = item.command.toLowerCase();
        if (!tokens.every((token) => note.includes(token) || command.includes(token))) {
          return null;
        }

        let score = 0;
        if (note === query) score += 100;
        else if (note.startsWith(query)) score += 70;
        else if (note.includes(query)) score += 40;
        if (command.startsWith(query)) score += 30;
        else if (command.includes(query)) score += 15;
        for (const token of tokens) {
          if (note.includes(token)) score += 6;
          if (command.includes(token)) score += 3;
        }
        return { item, score };
      })
      .filter(Boolean)
      .sort(
        (a, b) =>
          Number(Boolean(b.item.pinnedAt)) - Number(Boolean(a.item.pinnedAt)) ||
          b.score - a.score ||
          (b.item.pinnedAt || 0) - (a.item.pinnedAt || 0) ||
          b.item.updatedAt - a.item.updatedAt,
      )
      .map((entry) => entry.item);
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function appendHighlighted(parent, text, tokens) {
    if (!tokens.length) {
      parent.textContent = text;
      return;
    }
    const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi');
    let lastIndex = 0;
    let match;
    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
      }
      const mark = document.createElement('mark');
      mark.textContent = match[0];
      parent.appendChild(mark);
      lastIndex = pattern.lastIndex;
    }
    if (lastIndex < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIndex)));
    }
  }

  function cardById(id) {
    return [...els.cardGrid.querySelectorAll('.card')].find((card) => card.dataset.id === id) || null;
  }

  function markCopied(id) {
    window.clearTimeout(state.copyTimer);
    for (const card of els.cardGrid.querySelectorAll('.card.is-copied')) {
      card.classList.remove('is-copied');
    }

    const card = cardById(id);
    if (!card) return;
    card.classList.add('is-copied');
    state.copyTimer = window.setTimeout(() => {
      card.classList.remove('is-copied');
    }, 1400);
  }

  function legacyCopy(text) {
    const previousFocus = document.activeElement;
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.left = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, text.length);
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (error) {
      copied = false;
    }
    area.remove();
    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
      previousFocus.focus({ preventScroll: true });
    }
    return copied;
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // 浏览器在 file:// 或权限受限时可能拒绝，继续走兜底方案。
      }
    }
    return legacyCopy(text);
  }

  function handleSelectionCopy(event) {
    if (event.button !== 0) return;
    window.setTimeout(() => {
      if (els.editorDialog.open || els.previewDialog.open) return;
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
      const text = selection.toString();
      if (!text.trim()) return;
      const anchorNode = selection.anchorNode;
      const focusNode = selection.focusNode;
      const anchorEl = anchorNode
        ? anchorNode.nodeType === Node.TEXT_NODE
          ? anchorNode.parentElement
          : anchorNode
        : null;
      const focusEl = focusNode
        ? focusNode.nodeType === Node.TEXT_NODE
          ? focusNode.parentElement
          : focusNode
        : null;
      const card = anchorEl && anchorEl.closest ? anchorEl.closest('.card') : null;
      if (!card || !els.cardGrid.contains(card)) return;
      if (!focusEl || !card.contains(focusEl)) return;
      if (anchorEl.closest('button, input, textarea')) return;
      const now = Date.now();
      if (state.lastSelectionCopy && state.lastSelectionCopy.text === text && now - state.lastSelectionCopy.at < 1200) {
        return;
      }
      state.lastSelectionCopy = { text, at: now };
      copyText(text).then((ok) => {
        if (!ok) return;
        markCopied(card.dataset.id);
        showToast(`已复制所选内容（${[...text].length} 字符）`, 1600);
      });
    }, 0);
  }

  async function copyItem(id) {
    const item = state.items.find((entry) => entry.id === id);
    if (!item) return false;
    const copied = await copyText(item.command);
    if (!copied) {
      showToast('复制失败', 2200, 'error');
      return false;
    }
    markCopied(id);
    showToast('已复制整条内容', 1400);
    return true;
  }

  function togglePin(id) {
    const item = state.items.find((entry) => entry.id === id);
    if (!item) return;
    if (item.pinnedAt) {
      item.pinnedAt = 0;
      showToast('已取消置顶', 1500);
    } else {
      item.pinnedAt = Date.now();
      showToast('已置顶，已排到最前', 1500);
    }
    persist();
    state.focusAfterRender = id;
    render();
  }

  function updateTruncation() {
    for (const command of els.cardGrid.querySelectorAll('.cmd')) {
      const code = command.querySelector('.cmd-preview');
      const previewBtn = command.querySelector('.cmd-preview-btn');
      if (!code || !previewBtn) continue;
      const needsPreview = command.dataset.multiline === 'true' || code.scrollWidth > code.clientWidth + 1;
      previewBtn.hidden = !needsPreview;
    }
  }

  function makeCard(item, tokens) {
    const card = document.createElement('article');
    card.className = `card${item.pinnedAt ? ' is-pinned' : ''}`;
    card.dataset.id = item.id;
    card.tabIndex = 0;
    card.setAttribute('aria-label', `复制命令：${item.note}`);

    const head = document.createElement('div');
    head.className = 'card-head';

    const note = document.createElement('h3');
    note.className = 'card-note';
    appendHighlighted(note, item.note, tokens);

    const tools = document.createElement('div');
    tools.className = 'card-tools';

    const pinBtn = document.createElement('button');
    pinBtn.type = 'button';
    pinBtn.className = `icon-btn tool-pin${item.pinnedAt ? ' is-pinned' : ''}`;
    pinBtn.title = item.pinnedAt ? '取消置顶' : '置顶';
    pinBtn.setAttribute('aria-label', `${pinBtn.title}：${item.note}`);
    pinBtn.setAttribute('aria-pressed', String(Boolean(item.pinnedAt)));
    pinBtn.appendChild(makeIcon('pin'));
    pinBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      togglePin(item.id);
    });

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn tool-edit';
    editBtn.title = '编辑';
    editBtn.setAttribute('aria-label', `编辑：${item.note}`);
    editBtn.appendChild(makeIcon('edit'));
    editBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      openEditor(item.id, editBtn);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'icon-btn tool-delete';
    deleteBtn.title = '删除';
    deleteBtn.setAttribute('aria-label', `删除：${item.note}`);
    deleteBtn.appendChild(makeIcon('trash'));
    deleteBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      deleteItem(item.id);
    });

    tools.append(pinBtn, editBtn, deleteBtn);
    head.append(note, tools);

    const commandArea = document.createElement('div');
    commandArea.className = 'cmd';
    if (item.command.includes('\n')) commandArea.dataset.multiline = 'true';

    const prompt = document.createElement('span');
    prompt.className = 'terminal-prompt';
    prompt.setAttribute('aria-hidden', 'true');
    prompt.textContent = '$';

    const code = document.createElement('code');
    code.className = 'cmd-preview';
    appendHighlighted(code, item.command.replace(/\s+/g, ' ').trim(), tokens);

    const actions = document.createElement('div');
    actions.className = 'cmd-actions';

    const previewBtn = document.createElement('button');
    previewBtn.type = 'button';
    previewBtn.className = 'cmd-btn cmd-preview-btn';
    previewBtn.title = '预览';
    previewBtn.setAttribute('aria-haspopup', 'dialog');
    previewBtn.setAttribute('aria-label', `预览完整命令：${item.note}`);
    previewBtn.hidden = true;
    previewBtn.appendChild(makeIcon('eye'));
    previewBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      openPreview(item.id, previewBtn);
    });

    actions.append(previewBtn);
    commandArea.append(prompt, code, actions);
    commandArea.addEventListener('click', (event) => {
      if (event.target.closest('button')) return;
      event.stopPropagation();
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && String(selection).trim().length > 0) return;
      copyItem(item.id);
    });

    card.append(head, commandArea);
    card.addEventListener('click', (event) => {
      if (event.target.closest('button')) return;
      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && String(selection).trim().length > 0) return;
      copyItem(item.id);
    });
    card.addEventListener('keydown', (event) => {
      if (event.target !== card) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        copyItem(item.id);
      }
    });

    return card;
  }

  function renderEmpty(visibleCount) {
    els.emptyState.replaceChildren();
    if (visibleCount > 0) {
      els.emptyState.hidden = true;
      return;
    }

    els.emptyState.hidden = false;
    const wrap = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'empty-title';

    const actions = document.createElement('div');
    actions.className = 'empty-actions';

    if (!state.query.trim()) {
      title.textContent = '还没有命令';
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'primary-btn';
      add.textContent = '添加命令';
      add.addEventListener('click', () => openEditor(null, add));
      actions.append(add);
    } else {
      title.textContent = '没有找到相关命令';
      const add = document.createElement('button');
      add.type = 'button';
      add.className = 'primary-btn';
      add.textContent = '添加为新命令';
      add.addEventListener('click', () => addFromSearch(add));
      actions.append(add);
    }

    wrap.append(title, actions);
    els.emptyState.appendChild(wrap);
  }

  function render() {
    const visible = getVisibleItems();
    const tokens = getTokens();
    const hasQuery = Boolean(state.query.trim());

    els.libraryTitle.textContent = hasQuery ? '搜索结果' : '全部命令';
    els.libraryCount.textContent = `${hasQuery ? visible.length : state.items.length} 条`;
    els.libraryHead.hidden = state.items.length === 0 && !hasQuery;

    if (hasQuery) {
      els.searchMeta.textContent = visible.length ? `找到 ${visible.length} 条命令` : '没有找到匹配命令';
    } else if (state.items.length === 0) {
      els.searchMeta.textContent = '还没有命令';
    } else {
      els.searchMeta.textContent = `共 ${state.items.length} 条命令`;
    }
    els.clearSearch.hidden = !hasQuery;

    const fragment = document.createDocumentFragment();
    for (const item of visible) {
      fragment.appendChild(makeCard(item, tokens));
    }
    els.cardGrid.replaceChildren(fragment);
    renderEmpty(visible.length);
    updateTruncation();

    const focusId = state.focusAfterRender;
    state.focusAfterRender = null;
    if (focusId) {
      requestAnimationFrame(() => {
        const card = cardById(focusId);
        if (card) {
          card.focus({ preventScroll: true });
          card.scrollIntoView({ block: 'nearest' });
        } else {
          els.searchInput.focus({ preventScroll: true });
        }
      });
    }
  }

  function clearSearch() {
    state.query = '';
    els.searchInput.value = '';
    render();
    els.searchInput.focus({ preventScroll: true });
  }

  function clearFieldError(field, errorEl) {
    field.removeAttribute('aria-invalid');
    errorEl.hidden = true;
    errorEl.textContent = '';
  }

  function setFieldError(field, errorEl, message) {
    field.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.hidden = false;
  }

  function resizeCommandInput() {
    els.commandInput.style.height = 'auto';
    const next = Math.min(Math.max(els.commandInput.scrollHeight, 100), 300);
    els.commandInput.style.height = `${next}px`;
  }

  let editorReturnFocus = null;

  function openEditor(id = null, trigger = null, options = {}) {
    const item = id ? state.items.find((entry) => entry.id === id) : null;
    const draftCommand = !item && typeof options.command === 'string' ? options.command : '';
    state.editingId = item ? item.id : null;
    state.editorSaved = false;
    editorReturnFocus = trigger || (document.activeElement instanceof HTMLElement ? document.activeElement : null);

    els.editorForm.reset();
    clearFieldError(els.commandInput, els.commandError);
    clearFieldError(els.noteInput, els.noteError);
    els.editorTitle.textContent = item ? '编辑命令' : '添加命令';
    els.commandInput.value = item ? item.command : draftCommand;
    els.noteInput.value = item ? item.note : '';

    els.editorDialog.showModal();
    document.body.classList.add('modal-open');
    resizeCommandInput();
    if (!item && options.focus === 'note') {
      els.noteInput.focus();
    } else {
      els.commandInput.focus({ preventScroll: true });
    }
  }

  function addFromSearch(trigger = null) {
    const command = state.query.trim();
    if (!command) {
      openEditor(null, trigger || els.addBtn);
      return;
    }
    openEditor(null, trigger || els.searchInput, { command, focus: 'note' });
  }

  function restoreEditorFocus() {
    const target = editorReturnFocus;
    editorReturnFocus = null;
    if (target && target.isConnected) {
      target.focus({ preventScroll: true });
    } else {
      els.searchInput.focus({ preventScroll: true });
    }
  }

  function submitEditor() {
    const command = cleanCommand(els.commandInput.value);
    const note = els.noteInput.value.trim();
    let firstInvalid = null;

    if (!command) {
      setFieldError(els.commandInput, els.commandError, '请输入命令。');
      firstInvalid = els.commandInput;
    } else {
      clearFieldError(els.commandInput, els.commandError);
    }

    if (!note) {
      setFieldError(els.noteInput, els.noteError, '请输入备注。');
      firstInvalid = firstInvalid || els.noteInput;
    } else {
      clearFieldError(els.noteInput, els.noteError);
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const now = Date.now();
    let savedId = state.editingId;

    if (state.editingId) {
      const item = state.items.find((entry) => entry.id === state.editingId);
      if (!item) return;
      item.command = command;
      item.note = note;
      item.updatedAt = now;
    } else {
      savedId = makeId();
      state.items.push({
        id: savedId,
        command,
        note,
        updatedAt: now,
        pinnedAt: 0,
      });
      state.query = '';
      els.searchInput.value = '';
    }

    persist();
    state.editorSaved = true;
    state.focusAfterRender = savedId;
    els.editorDialog.close();
    render();
    showToast('已保存');
  }

  function deleteItem(id) {
    const index = state.items.findIndex((entry) => entry.id === id);
    if (index < 0) return;
    const [item] = state.items.splice(index, 1);
    persist();
    render();
    els.searchInput.focus({ preventScroll: true });
    showUndo(item, index);
  }

  function showUndo(item, index) {
    window.clearTimeout(state.undoTimer);
    state.deletedSnapshot = { item, index };
    els.undoBar.hidden = false;
    document.body.classList.add('has-undo');
    state.undoTimer = window.setTimeout(() => {
      state.deletedSnapshot = null;
      els.undoBar.hidden = true;
      document.body.classList.remove('has-undo');
    }, 5000);
  }

  function undoDelete() {
    const snapshot = state.deletedSnapshot;
    if (!snapshot) return;
    window.clearTimeout(state.undoTimer);
    state.deletedSnapshot = null;
    els.undoBar.hidden = true;
    document.body.classList.remove('has-undo');

    const index = Math.max(0, Math.min(snapshot.index, state.items.length));
    state.items.splice(index, 0, snapshot.item);
    persist();
    state.query = '';
    els.searchInput.value = '';
    state.focusAfterRender = snapshot.item.id;
    render();
    showToast('已恢复');
  }

  let previewReturnFocus = null;

  function openPreview(id, trigger = null) {
    const item = state.items.find((entry) => entry.id === id);
    if (!item) return;
    state.previewingId = id;
    previewReturnFocus = trigger || (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    els.previewNote.textContent = item.note;
    els.previewCode.textContent = item.command;
    els.previewDialog.showModal();
    document.body.classList.add('modal-open');
    els.previewCopy.focus({ preventScroll: true });
  }

  function restorePreviewFocus() {
    const target = previewReturnFocus;
    previewReturnFocus = null;
    if (target && target.isConnected) {
      target.focus({ preventScroll: true });
    } else {
      els.searchInput.focus({ preventScroll: true });
    }
  }

  function exportData() {
    if (state.items.length === 0) {
      showToast('没有可导出的命令', 2200, 'error');
      return;
    }
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      items: state.items,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const date = new Date();
    const stamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    anchor.href = url;
    anchor.download = `command-notes-${stamp}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('已导出');
  }

  function itemKey(item) {
    return `${item.command}\u0000${item.note}`;
  }

  async function importData(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast('文件太大', 2200, 'error');
      els.importFile.value = '';
      return;
    }

    try {
      const text = (await file.text()).replace(/^\uFEFF/, '');
      const parsed = JSON.parse(text);
      const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.items) ? parsed.items : null;
      if (!list) throw new Error('文件结构不正确');

      const existing = new Set(state.items.map(itemKey));
      let added = 0;
      let duplicates = 0;
      let invalid = 0;

      for (const raw of list) {
        const item = sanitizeItem(raw);
        if (!item) {
          invalid += 1;
          continue;
        }
        const key = itemKey(item);
        if (existing.has(key)) {
          duplicates += 1;
          continue;
        }
        existing.add(key);
        state.items.push({
          ...item,
          id: makeId(),
        });
        added += 1;
      }

      if (added > 0) {
        state.query = '';
        els.searchInput.value = '';
        persist();
        render();
      }

      if (added > 0) {
        const parts = [`已导入 ${added} 条`];
        if (duplicates > 0) parts.push(`跳过 ${duplicates} 条重复`);
        if (invalid > 0) parts.push(`忽略 ${invalid} 条无效记录`);
        showToast(parts.join('，'), 2600);
      } else if (duplicates > 0) {
        showToast('没有新的命令', 2200);
      } else {
        showToast('没有可导入的命令', 2200, 'error');
      }
    } catch (error) {
      console.warn('命令夹：导入失败', error);
      showToast('导入失败', 2200, 'error');
    } finally {
      els.importFile.value = '';
    }
  }

  function focusFirstCard() {
    const first = els.cardGrid.querySelector('.card');
    if (first) first.focus({ preventScroll: true });
  }

  function focusAdjacentCard(card, offset) {
    const cards = [...els.cardGrid.querySelectorAll('.card')];
    const index = cards.indexOf(card);
    if (index < 0) return;
    if (index + offset < 0) {
      els.searchInput.focus({ preventScroll: true });
      return;
    }
    const next = cards[Math.max(0, Math.min(cards.length - 1, index + offset))];
    if (next) next.focus({ preventScroll: true });
  }

  function setupShortcuts() {
    document.addEventListener('keydown', (event) => {
      if (els.editorDialog.open || els.previewDialog.open) return;
      if (event.isComposing || event.keyCode === 229) return;
      const target = event.target;
      const typing = target instanceof HTMLElement
        && (target.matches('input, textarea, select') || target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        els.searchInput.focus({ preventScroll: true });
        els.searchInput.select();
        return;
      }

      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'z' && state.deletedSnapshot
        && (!typing || target === els.searchInput)) {
        event.preventDefault();
        undoDelete();
        return;
      }

      if (typing) return;

      if (event.key === '/') {
        event.preventDefault();
        els.searchInput.focus({ preventScroll: true });
        return;
      }

      if (!event.metaKey && !event.ctrlKey && !event.altKey && event.key.toLowerCase() === 'n') {
        event.preventDefault();
        openEditor(null, els.addBtn);
      }
    });

    els.searchInput.addEventListener('input', () => {
      state.query = els.searchInput.value;
      render();
    });

    els.searchBox.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('button')) return;
      els.searchInput.focus();
    });

    els.searchInput.addEventListener('keydown', (event) => {
      if (event.isComposing || event.keyCode === 229) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        if (state.query) {
          clearSearch();
        } else {
          els.searchInput.blur();
        }
        return;
      }

      if (event.key === 'Enter' && state.query.trim()) {
        event.preventDefault();
        const visible = getVisibleItems();
        if (visible.length) {
          copyItem(visible[0].id);
        } else {
          addFromSearch(els.searchInput);
        }
        return;
      }

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        focusFirstCard();
      }
    });

    els.cardGrid.addEventListener('keydown', (event) => {
      if (!(event.target instanceof HTMLElement)) return;
      const isCard = event.target.classList.contains('card');
      const isPreviewBtn = event.target.classList.contains('cmd-preview-btn');
      if (!isCard && !isPreviewBtn) return;
      const currentCard = event.target.closest('.card');
      if (!currentCard) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault();
        focusAdjacentCard(currentCard, 1);
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault();
        focusAdjacentCard(currentCard, -1);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        els.searchInput.focus({ preventScroll: true });
      }
    });
  }

  function setupDialogs() {
    els.editorForm.addEventListener('submit', (event) => {
      event.preventDefault();
      submitEditor();
    });

    els.editorForm.addEventListener('keydown', (event) => {
      if (event.isComposing || event.keyCode === 229) return;
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        els.editorForm.requestSubmit();
      }
    });

    els.editorClose.addEventListener('click', () => els.editorDialog.close());
    els.editorCancel.addEventListener('click', () => els.editorDialog.close());

    els.editorDialog.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      state.editingId = null;
      resizeCommandInput();
      if (!state.editorSaved) {
        restoreEditorFocus();
      }
      state.editorSaved = false;
      editorReturnFocus = null;
    });

    els.commandInput.addEventListener('input', () => {
      clearFieldError(els.commandInput, els.commandError);
      resizeCommandInput();
    });

    els.noteInput.addEventListener('input', () => {
      clearFieldError(els.noteInput, els.noteError);
    });

    els.noteInput.addEventListener('keydown', (event) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === 'Enter' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        els.editorForm.requestSubmit();
      }
    });

    els.previewClose.addEventListener('click', () => els.previewDialog.close());
    els.previewCopy.addEventListener('click', async () => {
      if (!state.previewingId) return;
      const copied = await copyItem(state.previewingId);
      if (copied) els.previewDialog.close();
    });

    els.previewDialog.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      state.previewingId = null;
      restorePreviewFocus();
    });

    els.previewDialog.addEventListener('click', (event) => {
      if (event.target === els.previewDialog) els.previewDialog.close();
    });
  }

  function setupActions() {
    els.addBtn.addEventListener('click', () => openEditor(null, els.addBtn));
    els.clearSearch.addEventListener('click', clearSearch);
    els.exportBtn.addEventListener('click', exportData);
    els.warningExport.addEventListener('click', exportData);
    els.undoBtn.addEventListener('click', undoDelete);
    els.importBtn.addEventListener('click', () => els.importFile.click());
    els.importFile.addEventListener('change', () => {
      const file = els.importFile.files && els.importFile.files[0];
      importData(file);
    });
  }

  function init() {
    state.items = readItems();
    if (!checkStorage()) {
      els.storageWarning.hidden = false;
    }
    setupActions();
    setupDialogs();
    setupShortcuts();
    document.addEventListener('mouseup', handleSelectionCopy);
    render();
    window.addEventListener('resize', () => requestAnimationFrame(updateTruncation));
  }

  init();
})();
