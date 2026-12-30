import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { generateRoomCode } from './rooms.js';

const PREVIEWABLE_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'image/avif',
  'image/bmp',
]);

const TOUCH_PERSIST_INTERVAL_MS = 60 * 1000;

export function isPreviewableImage(mime) {
  return PREVIEWABLE_IMAGE_MIMES.has(String(mime || '').toLowerCase());
}

export class Store {
  constructor({
    dataDir,
    maxItemsPerRoom = 50,
    itemTtlMs = 7 * 24 * 60 * 60 * 1000,
    roomIdleTtlMs = 30 * 24 * 60 * 60 * 1000,
    maxTextBytes = 256 * 1024,
  }) {
    this.dataDir = dataDir;
    this.filesDir = path.join(dataDir, 'files');
    this.dbPath = path.join(dataDir, 'store.json');
    this.maxItemsPerRoom = maxItemsPerRoom;
    this.itemTtlMs = itemTtlMs;
    this.roomIdleTtlMs = roomIdleTtlMs;
    this.maxTextBytes = maxTextBytes;
    this.rooms = new Map();
    fs.mkdirSync(this.filesDir, { recursive: true });
    this._load();
  }

  _load() {
    if (!fs.existsSync(this.dbPath)) return;
    let raw;
    try {
      raw = JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
    } catch (err) {
      const backup = `${this.dbPath}.corrupt-${Date.now()}`;
      try {
        fs.renameSync(this.dbPath, backup);
      } catch {
        // ignore
      }
      console.error(`[store] store.json 损坏，已备份到 ${backup}，将从空数据启动:`, err.message);
      return;
    }
    for (const [roomId, room] of Object.entries(raw.rooms || {})) {
      const createdAt = Number(room.createdAt) || Date.now();
      this.rooms.set(roomId, {
        createdAt,
        lastAccessAt: Number(room.lastAccessAt) || createdAt,
        items: Array.isArray(room.items) ? room.items : [],
      });
    }
  }

  _save() {
    const payload = { rooms: Object.fromEntries(this.rooms) };
    const tmpPath = `${this.dbPath}.${process.pid}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(payload));
    fs.renameSync(tmpPath, this.dbPath);
  }

  _removeFileFor(item) {
    if (item.type !== 'file' && item.type !== 'image') return;
    try {
      fs.rmSync(path.join(this.filesDir, path.basename(item.id)), { force: true });
    } catch (err) {
      console.error(`[store] 删除文件失败 ${item.id}:`, err.message);
    }
  }

  _insert(room, item) {
    if (room.items.length >= this.maxItemsPerRoom && room.items.every((existing) => existing.pinnedAt)) {
      return null;
    }
    room.items.unshift(item);
    const evicted = [];
    while (room.items.length > this.maxItemsPerRoom) {
      let index = -1;
      for (let i = room.items.length - 1; i >= 0; i -= 1) {
        const candidate = room.items[i];
        if (!candidate.pinnedAt && candidate.id !== item.id) {
          index = i;
          break;
        }
      }
      if (index === -1) break;
      const [old] = room.items.splice(index, 1);
      evicted.push(old);
      this._removeFileFor(old);
    }
    return evicted;
  }

  hasRoom(roomId) {
    return this.rooms.has(roomId);
  }

  createRoom(now = Date.now()) {
    let roomId = null;
    for (let attempt = 0; attempt < 100; attempt += 1) {
      const candidate = generateRoomCode();
      if (!this.rooms.has(candidate)) {
        roomId = candidate;
        break;
      }
    }
    if (!roomId) throw new Error('房间码空间不足，请稍后重试');
    this.rooms.set(roomId, { createdAt: now, lastAccessAt: now, items: [] });
    this._save();
    return roomId;
  }

  getRoom(roomId, { touch = true, now = Date.now() } = {}) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    if (touch && now - room.lastAccessAt > TOUCH_PERSIST_INTERVAL_MS) {
      room.lastAccessAt = now;
      this._save();
    }
    return room;
  }

  getItem(roomId, itemId) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    return room.items.find((item) => item.id === itemId) || null;
  }

  addText(roomId, content, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const item = { id: randomUUID(), type: 'text', content, pinnedAt: null, createdAt: now };
    const evicted = this._insert(room, item);
    if (evicted === null) return { item: null, evicted: [], full: true };
    room.lastAccessAt = now;
    this._save();
    return { item, evicted, full: false };
  }

  addFile(roomId, { name, mime, size, fileId }, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const item = {
      id: fileId,
      type: isPreviewableImage(mime) ? 'image' : 'file',
      name,
      mime,
      size,
      pinnedAt: null,
      createdAt: now,
    };
    const evicted = this._insert(room, item);
    if (evicted === null) return { item: null, evicted: [], full: true };
    room.lastAccessAt = now;
    this._save();
    return { item, evicted, full: false };
  }

  setPinned(roomId, itemId, pinned, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const item = room.items.find((existing) => existing.id === itemId);
    if (!item) return null;
    if (pinned) {
      if (!item.pinnedAt) item.pinnedAt = now;
    } else {
      item.pinnedAt = null;
    }
    room.lastAccessAt = now;
    this._save();
    return item;
  }

  deleteItem(roomId, itemId, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const index = room.items.findIndex((item) => item.id === itemId);
    if (index === -1) return null;
    const [removed] = room.items.splice(index, 1);
    this._removeFileFor(removed);
    room.lastAccessAt = now;
    this._save();
    return removed;
  }

  takeItem(roomId, itemId, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const index = room.items.findIndex((item) => item.id === itemId);
    if (index === -1) return null;
    const [item] = room.items.splice(index, 1);
    room.lastAccessAt = now;
    this._save();
    return { item, index };
  }

  restoreItem(roomId, item, index = 0, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    if (!room.items.some((existing) => existing.id === item.id)) {
      const at = Math.max(0, Math.min(Number(index) || 0, room.items.length));
      room.items.splice(at, 0, item);
    }
    room.lastAccessAt = now;
    this._save();
    return item;
  }

  purgeItem(item) {
    this._removeFileFor(item);
  }

  takeRoomItems(roomId, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const items = room.items;
    room.items = [];
    room.lastAccessAt = now;
    this._save();
    return items;
  }

  restoreRoomItems(roomId, items, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    room.items = items;
    room.lastAccessAt = now;
    this._save();
    return items;
  }

  takeRoom(roomId) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    this.rooms.delete(roomId);
    this._save();
    return room;
  }

  restoreRoom(roomId, room) {
    if (this.rooms.has(roomId)) return null;
    this.rooms.set(roomId, room);
    this._save();
    return room;
  }

  purgeRoom(room) {
    for (const item of room.items) this._removeFileFor(item);
  }

  clearRoom(roomId, now = Date.now()) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    const removed = room.items;
    room.items = [];
    for (const item of removed) this._removeFileFor(item);
    room.lastAccessAt = now;
    this._save();
    return removed;
  }

  deleteRoom(roomId) {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    for (const item of room.items) this._removeFileFor(item);
    this.rooms.delete(roomId);
    this._save();
    return room;
  }

  cleanup(now = Date.now()) {
    const removedItems = [];
    const removedRooms = [];
    let dirty = false;
    for (const [roomId, room] of this.rooms) {
      const kept = [];
      for (const item of room.items) {
        const expired = !item.pinnedAt && now - item.createdAt > this.itemTtlMs;
        if (expired) {
          removedItems.push({ roomId, id: item.id, type: item.type });
          this._removeFileFor(item);
          dirty = true;
        } else {
          kept.push(item);
        }
      }
      room.items = kept;
      if (kept.length === 0 && now - room.lastAccessAt > this.roomIdleTtlMs) {
        this.rooms.delete(roomId);
        removedRooms.push(roomId);
        dirty = true;
      }
    }
    if (dirty) this._save();
    return { removedItems, removedRooms };
  }
}
