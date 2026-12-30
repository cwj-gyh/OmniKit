import fs from 'node:fs';
import path from 'node:path';
import { createServer as createHttpServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';
import { WebSocketServer } from 'ws';
import { normalizeRoomId } from './rooms.js';
import { Store, isPreviewableImage } from './store.js';

const PUBLIC_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const HEARTBEAT_INTERVAL_MS = 30 * 1000;
const UNDO_TTL_MS = 8000;
const DAY_MS = 24 * 60 * 60 * 1000;

const CSP = [
  "default-src 'self'",
  "img-src 'self' blob: data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self'",
  "connect-src 'self' ws: wss:",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

class Hub {
  constructor() {
    this.rooms = new Map();
  }

  join(roomId, ws) {
    let set = this.rooms.get(roomId);
    if (!set) {
      set = new Set();
      this.rooms.set(roomId, set);
    }
    set.add(ws);
  }

  leave(roomId, ws) {
    const set = this.rooms.get(roomId);
    if (!set) return;
    set.delete(ws);
    if (set.size === 0) this.rooms.delete(roomId);
  }

  broadcast(roomId, payload) {
    const set = this.rooms.get(roomId);
    if (!set || set.size === 0) return;
    const data = JSON.stringify(payload);
    for (const ws of set) {
      if (ws.readyState === ws.OPEN) ws.send(data);
    }
  }

  closeRoom(roomId, code, reason) {
    const set = this.rooms.get(roomId);
    if (!set) return;
    this.rooms.delete(roomId);
    for (const ws of set) {
      try {
        ws.close(code, reason);
      } catch {
        // ignore
      }
    }
  }
}

function sendError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

function formatLimit(bytes) {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function normalizeMime(mime) {
  const value = String(mime || '').split(';')[0].trim().toLowerCase();
  return /^[a-z0-9.+-]+\/[a-z0-9.+-]+$/.test(value) ? value : 'application/octet-stream';
}

function decodeUploadName(raw) {
  const name = String(raw || '');
  if (/[^\x00-\xff]/.test(name)) return name;
  const buf = Buffer.from(name, 'latin1');
  const utf8 = buf.toString('utf8');
  if (utf8.includes('\uFFFD')) return name;
  if (!Buffer.from(utf8, 'utf8').equals(buf)) return name;
  return utf8;
}

function cleanFileName(raw) {
  let name = decodeUploadName(raw);
  name = name.replace(/[\u0000-\u001f\u007f]/g, '').replace(/[\\/]/g, '_').trim();
  if (!name) name = '未命名文件';
  if (name.length > 180) {
    const ext = path.extname(name).slice(0, 20);
    name = name.slice(0, 180 - ext.length) + ext;
  }
  return name;
}

function contentDisposition(type, filename) {
  const ascii = filename.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_') || 'file';
  const encoded = encodeURIComponent(filename).replace(/['()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
  return `${type}; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

function roomFullMessage(config) {
  return `房间已满（最多 ${config.maxItemsPerRoom} 条，且内容已全部置顶），请先取消部分置顶或删除不需要的内容`;
}

function publicLimits(config) {
  return {
    maxItems: config.maxItemsPerRoom,
    maxFileBytes: config.maxFileBytes,
    maxTextBytes: config.maxTextBytes,
    ttlDays: Math.max(1, Math.round(config.itemTtlMs / DAY_MS)),
  };
}

export function createAppServer(config) {
  const store = new Store({
    dataDir: config.dataDir,
    maxItemsPerRoom: config.maxItemsPerRoom,
    itemTtlMs: config.itemTtlMs,
    roomIdleTtlMs: config.roomIdleTtlMs,
    maxTextBytes: config.maxTextBytes,
  });
  const undos = new Map();

  function addUndo({ undo, finalize }) {
    const token = randomUUID();
    const timer = setTimeout(() => {
      undos.delete(token);
      try {
        if (finalize) finalize();
      } catch (err) {
        console.error('[undo] 清理删除内容失败:', err.message);
      }
    }, UNDO_TTL_MS);
    timer.unref?.();
    undos.set(token, { timer, undo, finalize, expiresAt: Date.now() + UNDO_TTL_MS });
    return token;
  }
  const hub = new Hub();
  const app = express();
  app.disable('x-powered-by');

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { files: 1, fileSize: config.maxFileBytes, fields: 10, parts: 12 },
  });

  const broadcastAdded = (roomId, { item, evicted }) => {
    for (const old of evicted) hub.broadcast(roomId, { type: 'item-deleted', id: old.id });
    hub.broadcast(roomId, { type: 'item-added', item });
  };

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', CSP);
    next();
  });

  app.use('/api', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  const jsonLimit = Math.max(config.maxTextBytes * 6 + 8192, 16 * 1024);
  app.use('/api', express.json({ limit: jsonLimit }));

  app.get('/', (req, res, next) => {
    const room = typeof req.query.room === 'string' ? req.query.room : '';
    if (room) {
      res.redirect(302, `/cliprelay?room=${encodeURIComponent(room)}`);
      return;
    }
    next();
  });

  app.get(['/cliprelay', '/cliprelay/'], (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(PUBLIC_DIR, 'cliprelay', 'index.html'));
  });

  app.get(['/devkit', '/devkit/'], (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(PUBLIC_DIR, 'devkit', 'index.html'));
  });

  app.get(['/picpress', '/picpress/'], (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(PUBLIC_DIR, 'picpress', 'index.html'));
  });

  app.get(['/cmdnotes', '/cmdnotes/'], (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(PUBLIC_DIR, 'cmdnotes', 'index.html'));
  });

  app.get(['/chartkit', '/chartkit/'], (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(PUBLIC_DIR, 'chartkit', 'index.html'));
  });

  app.get(['/genkit', '/genkit/'], (req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(PUBLIC_DIR, 'genkit', 'index.html'));
  });

  app.use(
    express.static(PUBLIC_DIR, {
      index: 'index.html',
      setHeaders(res, filePath) {
        if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
      },
    }),
  );

  app.get('/api/health', (req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/rooms', (req, res) => {
    const roomId = store.createRoom();
    res.status(201).json({ roomId });
  });

  app.get('/api/rooms/:roomId', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) return sendError(res, 400, 'INVALID_ROOM', '房间码格式不正确');
    const room = store.getRoom(roomId);
    if (!room) return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
    res.json({
      roomId,
      items: room.items,
      limits: publicLimits(config),
      serverTime: Date.now(),
    });
  });

  app.post('/api/rooms/:roomId/items', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId || !store.hasRoom(roomId)) {
      req.resume();
      return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
    }

    const contentType = String(req.headers['content-type'] || '').toLowerCase();

    if (contentType.startsWith('multipart/form-data')) {
      upload.single('file')(req, res, (err) => {
        if (err) {
          if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
            return sendError(
              res,
              413,
              'FILE_TOO_LARGE',
              `文件超过大小限制（${formatLimit(config.maxFileBytes)}）`,
            );
          }
          if (err instanceof multer.MulterError) {
            return sendError(res, 400, 'UPLOAD_FAILED', '上传失败，每次只能上传一个文件');
          }
          return sendError(res, 400, 'UPLOAD_FAILED', '上传失败，请重试');
        }
        if (!req.file) return sendError(res, 400, 'NO_FILE', '没有收到文件');

        const fileId = randomUUID();
        const name = cleanFileName(req.file.originalname);
        const mime = normalizeMime(req.file.mimetype);
        try {
          fs.writeFileSync(path.join(store.filesDir, fileId), req.file.buffer);
        } catch (writeErr) {
          console.error('[server] 写入文件失败:', writeErr);
          return sendError(res, 500, 'STORAGE_ERROR', '文件保存失败，请重试');
        }
        const result = store.addFile(roomId, {
          name,
          mime,
          size: req.file.size,
          fileId,
        });
        if (!result || result.full) {
          fs.rmSync(path.join(store.filesDir, fileId), { force: true });
          if (!result) return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
          return sendError(res, 409, 'ROOM_FULL', roomFullMessage(config));
        }
        broadcastAdded(roomId, result);
        return res.status(201).json({ item: result.item });
      });
      return;
    }

    if (contentType.startsWith('application/json')) {
      const content = req.body && req.body.content;
      if (typeof content !== 'string' || content.trim().length === 0) {
        return sendError(res, 400, 'EMPTY_TEXT', '内容不能为空');
      }
      if (Buffer.byteLength(content, 'utf8') > config.maxTextBytes) {
        return sendError(
          res,
          413,
          'TEXT_TOO_LARGE',
          `文本超过大小限制（${formatLimit(config.maxTextBytes)}）`,
        );
      }
      const result = store.addText(roomId, content);
      if (!result) return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
      if (result.full) return sendError(res, 409, 'ROOM_FULL', roomFullMessage(config));
      broadcastAdded(roomId, result);
      return res.status(201).json({ item: result.item });
    }

    req.resume();
    return sendError(res, 415, 'UNSUPPORTED_MEDIA_TYPE', '不支持的请求类型');
  });

  app.get('/api/rooms/:roomId/items/:itemId/file', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) return sendError(res, 400, 'INVALID_ROOM', '房间码格式不正确');
    const item = store.getItem(roomId, req.params.itemId);
    if (!item || (item.type !== 'file' && item.type !== 'image')) {
      return sendError(res, 404, 'FILE_NOT_FOUND', '文件不存在或已过期');
    }
    const filePath = path.join(store.filesDir, path.basename(item.id));
    if (!fs.existsSync(filePath)) {
      return sendError(res, 404, 'FILE_NOT_FOUND', '文件不存在或已过期');
    }
    const inline =
      req.query.inline === '1' && item.type === 'image' && isPreviewableImage(item.mime);
    res.setHeader('Content-Type', inline ? item.mime : 'application/octet-stream');
    res.setHeader('Content-Length', String(item.size));
    res.setHeader('Content-Disposition', contentDisposition(inline ? 'inline' : 'attachment', item.name));
    res.setHeader('Cache-Control', 'private, max-age=86400');
    const stream = fs.createReadStream(filePath);
    stream.on('error', (streamErr) => {
      console.error('[server] 读取文件失败:', streamErr);
      if (!res.headersSent) sendError(res, 500, 'READ_ERROR', '文件读取失败');
      else res.destroy();
    });
    stream.pipe(res);
  });

  app.patch('/api/rooms/:roomId/items/:itemId', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) return sendError(res, 400, 'INVALID_ROOM', '房间码格式不正确');
    if (!store.hasRoom(roomId)) return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
    const pinned = req.body && req.body.pinned;
    if (typeof pinned !== 'boolean') return sendError(res, 400, 'INVALID_REQUEST', '请求格式不正确');
    const item = store.setPinned(roomId, req.params.itemId, pinned);
    if (!item) return sendError(res, 404, 'ITEM_NOT_FOUND', '内容不存在或已删除');
    hub.broadcast(roomId, { type: 'item-pinned', id: item.id, pinnedAt: item.pinnedAt });
    res.json({ item });
  });

  app.delete('/api/rooms/:roomId/items/:itemId', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) return sendError(res, 400, 'INVALID_ROOM', '房间码格式不正确');
    if (!store.hasRoom(roomId)) return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
    const taken = store.takeItem(roomId, req.params.itemId);
    if (!taken) return sendError(res, 404, 'ITEM_NOT_FOUND', '内容不存在或已删除');
    hub.broadcast(roomId, { type: 'item-deleted', id: taken.item.id });
    const undoToken = addUndo({
      undo: () => {
        const restored = store.restoreItem(roomId, taken.item, taken.index);
        if (!restored) return null;
        hub.broadcast(roomId, { type: 'item-restored', item: restored });
        return { type: 'item', roomId, item: restored };
      },
      finalize: () => store.purgeItem(taken.item),
    });
    res.json({ ok: true, itemId: taken.item.id, undoToken, undoExpiresAt: Date.now() + UNDO_TTL_MS });
  });

  app.delete('/api/rooms/:roomId/items', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) return sendError(res, 400, 'INVALID_ROOM', '房间码格式不正确');
    if (!store.hasRoom(roomId)) return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
    const takenItems = store.takeRoomItems(roomId);
    if (!takenItems) return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
    hub.broadcast(roomId, { type: 'room-cleared' });
    const undoToken = addUndo({
      undo: () => {
        if (!store.hasRoom(roomId)) return null;
        const restored = store.restoreRoomItems(roomId, takenItems);
        if (!restored) return null;
        hub.broadcast(roomId, { type: 'items-restored', items: restored });
        return { type: 'clear', roomId, items: restored };
      },
      finalize: () => {
        for (const item of takenItems) store.purgeItem(item);
      },
    });
    res.json({ ok: true, cleared: takenItems.length, undoToken, undoExpiresAt: Date.now() + UNDO_TTL_MS });
  });

  app.delete('/api/rooms/:roomId', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    if (!roomId) return sendError(res, 400, 'INVALID_ROOM', '房间码格式不正确');
    const removed = store.takeRoom(roomId);
    if (!removed) return sendError(res, 404, 'ROOM_NOT_FOUND', '房间不存在或已过期');
    hub.broadcast(roomId, { type: 'room-deleted' });
    hub.closeRoom(roomId, 4409, 'ROOM_DELETED');
    const undoToken = addUndo({
      undo: () => {
        const restored = store.restoreRoom(roomId, removed);
        if (!restored) return null;
        return { type: 'room', roomId };
      },
      finalize: () => store.purgeRoom(removed),
    });
    res.json({ ok: true, roomId, undoToken, undoExpiresAt: Date.now() + UNDO_TTL_MS });
  });

  app.post('/api/undo/:token', (req, res) => {
    const token = String(req.params.token || '');
    const entry = undos.get(token);
    if (!entry || entry.expiresAt < Date.now()) {
      if (entry) {
        clearTimeout(entry.timer);
        undos.delete(token);
        try {
          entry.finalize?.();
        } catch {
          // ignore
        }
      }
      return sendError(res, 404, 'UNDO_EXPIRED', '撤销已过期');
    }
    clearTimeout(entry.timer);
    undos.delete(token);
    let result = null;
    try {
      result = entry.undo ? entry.undo() : null;
    } catch (err) {
      console.error('[undo] 恢复失败:', err.message);
    }
    if (!result) {
      try {
        entry.finalize?.();
      } catch {
        // ignore
      }
      return sendError(res, 409, 'UNDO_FAILED', '撤销失败');
    }
    res.json({ ok: true, ...result });
  });

  app.use('/api', (req, res) => {
    sendError(res, 404, 'NOT_FOUND', '接口不存在');
  });

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.too.large' || err.status === 413) {
      return sendError(res, 413, 'PAYLOAD_TOO_LARGE', '请求内容过大');
    }
    if (err.type === 'entity.parse.failed' || err.status === 400) {
      return sendError(res, 400, 'INVALID_REQUEST', '请求格式不正确');
    }
    console.error('[server] 未处理的错误:', err);
    return sendError(res, 500, 'INTERNAL_ERROR', '服务器内部错误');
  });

  const httpServer = createHttpServer(app);
  const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });

  httpServer.on('upgrade', (req, socket, head) => {
    let url;
    try {
      url = new URL(req.url, 'http://localhost');
    } catch {
      socket.destroy();
      return;
    }
    if (url.pathname !== '/ws') {
      socket.destroy();
      return;
    }
    const roomId = normalizeRoomId(url.searchParams.get('room') || '');
    if (!roomId || !store.hasRoom(roomId)) {
      wss.handleUpgrade(req, socket, head, (ws) => {
        ws.close(4404, 'ROOM_NOT_FOUND');
      });
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit('connection', ws, req, roomId);
    });
  });

  wss.on('connection', (ws, req, roomId) => {
    store.getRoom(roomId, { touch: true });
    hub.join(roomId, ws);
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });
    ws.on('message', () => {
      ws.isAlive = true;
    });
    ws.on('close', () => {
      hub.leave(roomId, ws);
    });
    ws.on('error', () => {
      hub.leave(roomId, ws);
      try {
        ws.terminate();
      } catch {
        // ignore
      }
    });
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({ type: 'connected', roomId }));
    }
  });

  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (ws.isAlive === false) {
        ws.terminate();
        continue;
      }
      ws.isAlive = false;
      try {
        ws.ping();
      } catch {
        // ignore
      }
    }
  }, HEARTBEAT_INTERVAL_MS);
  heartbeat.unref();

  function runCleanup(now = Date.now()) {
    const { removedItems, removedRooms } = store.cleanup(now);
    for (const removed of removedItems) {
      hub.broadcast(removed.roomId, { type: 'item-deleted', id: removed.id });
    }
    for (const roomId of removedRooms) {
      hub.broadcast(roomId, { type: 'room-expired' });
      hub.closeRoom(roomId, 4410, 'ROOM_EXPIRED');
    }
    return { removedItems, removedRooms };
  }

  async function listen(port = 0, host = '127.0.0.1') {
    await new Promise((resolve, reject) => {
      const onError = (err) => reject(err);
      httpServer.once('error', onError);
      httpServer.listen(port, host, () => {
        httpServer.off('error', onError);
        resolve();
      });
    });
    return httpServer.address();
  }

  async function close() {
    for (const entry of undos.values()) {
      clearTimeout(entry.timer);
      try {
        entry.finalize?.();
      } catch {
        // ignore
      }
    }
    undos.clear();
    clearInterval(heartbeat);
    for (const ws of wss.clients) {
      try {
        ws.terminate();
      } catch {
        // ignore
      }
    }
    await new Promise((resolve) => wss.close(() => resolve()));
    if (httpServer.listening) {
      await new Promise((resolve) => {
        httpServer.close(() => resolve());
        httpServer.closeAllConnections?.();
      });
    }
  }

  return { app, httpServer, wss, store, hub, runCleanup, listen, close };
}
