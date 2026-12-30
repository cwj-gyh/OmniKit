import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Store, isPreviewableImage } from '../src/store.js';

const DAY = 24 * 60 * 60 * 1000;

function makeStore(t, overrides = {}) {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cliprelay-store-'));
  t.after(() => fs.rmSync(dataDir, { recursive: true, force: true }));
  const options = {
    dataDir,
    maxItemsPerRoom: 3,
    itemTtlMs: 7 * DAY,
    roomIdleTtlMs: 30 * DAY,
    maxTextBytes: 1024,
    ...overrides,
  };
  return { store: new Store(options), dataDir, options };
}

function writeStoredFile(store, id, content = 'x') {
  const filePath = path.join(store.filesDir, id);
  fs.writeFileSync(filePath, content);
  return filePath;
}

test('isPreviewableImage 只认可白名单图片类型', () => {
  assert.equal(isPreviewableImage('image/png'), true);
  assert.equal(isPreviewableImage('IMAGE/JPEG'), true);
  assert.equal(isPreviewableImage('image/webp'), true);
  assert.equal(isPreviewableImage('image/svg+xml'), false);
  assert.equal(isPreviewableImage('text/plain'), false);
  assert.equal(isPreviewableImage(''), false);
});

test('创建房间、访问与 touch', (t) => {
  const { store } = makeStore(t);
  const t0 = 1_000_000_000_000;
  const roomId = store.createRoom(t0);
  assert.match(roomId, /^[A-HJ-NP-Z2-9]{4}$/);
  assert.ok(store.hasRoom(roomId));
  assert.equal(store.hasRoom('AAAA'), false);

  const room = store.getRoom(roomId, { touch: false });
  assert.equal(room.createdAt, t0);
  assert.equal(room.lastAccessAt, t0);
  assert.deepEqual(room.items, []);

  store.getRoom(roomId, { now: t0 + 2 * 60 * 1000 });
  assert.equal(store.getRoom(roomId, { touch: false }).lastAccessAt, t0 + 2 * 60 * 1000);

  store.getRoom(roomId, { now: t0 + 2 * 60 * 1000 + 30 * 1000 });
  assert.equal(store.getRoom(roomId, { touch: false }).lastAccessAt, t0 + 2 * 60 * 1000);

  assert.equal(store.getRoom('AAAA'), null);
});

test('addText 最新在前，超过上限挤掉最旧条目', (t) => {
  const { store } = makeStore(t);
  const roomId = store.createRoom(1000);
  const r1 = store.addText(roomId, 'one', 1000);
  const r2 = store.addText(roomId, 'two', 2000);
  const r3 = store.addText(roomId, 'three', 3000);
  assert.equal(r3.evicted.length, 0);
  assert.equal(r1.item.type, 'text');
  assert.equal(typeof r2.item.id, 'string');

  const r4 = store.addText(roomId, 'four', 4000);
  assert.equal(r4.evicted.length, 1);
  assert.equal(r4.evicted[0].id, r1.item.id);
  assert.deepEqual(
    store.getRoom(roomId, { touch: false }).items.map((it) => it.content),
    ['four', 'three', 'two'],
  );
  assert.equal(store.getItem(roomId, r2.item.id).content, 'two');
  assert.equal(store.addText('AAAA', 'x'), null);
});

test('文件条目类型识别与删除时清理磁盘文件', (t) => {
  const { store } = makeStore(t);
  const roomId = store.createRoom();
  writeStoredFile(store, 'f1', 'abc');
  const fileRes = store.addFile(roomId, { name: 'a.txt', mime: 'text/plain', size: 3, fileId: 'f1' });
  assert.equal(fileRes.item.type, 'file');
  assert.equal(fileRes.item.name, 'a.txt');

  writeStoredFile(store, 'img1', 'png');
  const imgRes = store.addFile(roomId, { name: 'p.png', mime: 'image/png', size: 3, fileId: 'img1' });
  assert.equal(imgRes.item.type, 'image');

  assert.ok(fs.existsSync(path.join(store.filesDir, 'f1')));
  const removed = store.deleteItem(roomId, 'f1');
  assert.equal(removed.id, 'f1');
  assert.ok(!fs.existsSync(path.join(store.filesDir, 'f1')));
  assert.equal(store.getItem(roomId, 'f1'), null);
  assert.equal(store.deleteItem(roomId, 'f1'), null);

  store.clearRoom(roomId);
  assert.ok(!fs.existsSync(path.join(store.filesDir, 'img1')));
  assert.equal(store.getRoom(roomId, { touch: false }).items.length, 0);
  assert.equal(store.clearRoom('AAAA'), null);
});

test('挤出旧条目时同步删除其文件', (t) => {
  const { store } = makeStore(t, { maxItemsPerRoom: 2 });
  const roomId = store.createRoom();
  writeStoredFile(store, 'old', 'x');
  store.addFile(roomId, { name: 'old.txt', mime: 'text/plain', size: 1, fileId: 'old' });
  store.addText(roomId, 'mid');
  const res = store.addText(roomId, 'new');
  assert.equal(res.evicted.length, 1);
  assert.equal(res.evicted[0].id, 'old');
  assert.ok(!fs.existsSync(path.join(store.filesDir, 'old')));
});

test('cleanup 清理过期条目、过期文件与空闲房间', (t) => {
  const { store } = makeStore(t);
  const roomA = store.createRoom(0);
  const roomB = store.createRoom(0);

  writeStoredFile(store, 'fileA', 'x');
  store.addFile(roomA, { name: 'a.txt', mime: 'text/plain', size: 1, fileId: 'fileA' }, 0);
  store.addText(roomA, 'expired', 0);
  store.addText(roomB, 'fresh', 10 * DAY);

  const first = store.cleanup(8 * DAY);
  assert.equal(first.removedItems.length, 2);
  assert.ok(first.removedItems.every((it) => it.roomId === roomA));
  assert.deepEqual(first.removedRooms, []);
  assert.ok(!fs.existsSync(path.join(store.filesDir, 'fileA')));
  assert.equal(store.getRoom(roomA, { touch: false }).items.length, 0);
  assert.equal(store.getRoom(roomB, { touch: false }).items.length, 1);

  const second = store.cleanup(39 * DAY);
  assert.deepEqual(second.removedRooms, [roomA]);
  assert.equal(second.removedItems.length, 1);
  assert.equal(second.removedItems[0].roomId, roomB);
  assert.equal(store.hasRoom(roomA), false);
  assert.equal(store.getRoom(roomB, { touch: false }).items.length, 0);

  const third = store.cleanup(41 * DAY);
  assert.deepEqual(third.removedRooms, [roomB]);
  assert.equal(third.removedItems.length, 0);
  assert.equal(store.hasRoom(roomB), false);
});

test('数据持久化，重新加载后恢复房间与条目（含置顶状态）', (t) => {
  const { store, dataDir, options } = makeStore(t);
  const roomId = store.createRoom(1000);
  const text = store.addText(roomId, 'persisted', 2000).item;
  store.setPinned(roomId, text.id, true, 2500);
  writeStoredFile(store, 'persist-file', 'data');
  store.addFile(roomId, { name: 'p.bin', mime: 'application/octet-stream', size: 4, fileId: 'persist-file' }, 3000);

  const reloaded = new Store(options);
  assert.ok(reloaded.hasRoom(roomId));
  const room = reloaded.getRoom(roomId, { touch: false });
  assert.equal(room.createdAt, 1000);
  assert.equal(room.items.length, 2);
  assert.equal(room.items[0].id, 'persist-file');
  assert.equal(room.items[0].type, 'file');
  assert.equal(room.items[0].pinnedAt, null);
  assert.equal(room.items[1].content, 'persisted');
  assert.equal(room.items[1].pinnedAt, 2500);
  assert.ok(fs.existsSync(path.join(dataDir, 'store.json')));
});

test('置顶条目不参与过期清理，取消置顶后恢复按原时间过期', (t) => {
  const { store } = makeStore(t);
  const roomId = store.createRoom(0);
  const kept = store.addText(roomId, 'keep me', 0).item;
  const normal = store.addText(roomId, 'will expire', 0).item;
  writeStoredFile(store, 'pinnedFile', 'x');
  const pinnedFile = store.addFile(roomId, { name: 'p.txt', mime: 'text/plain', size: 1, fileId: 'pinnedFile' }, 0).item;

  assert.equal(store.setPinned(roomId, kept.id, true, 1000).pinnedAt, 1000);
  assert.equal(store.setPinned(roomId, pinnedFile.id, true, 2000).pinnedAt, 2000);

  const result = store.cleanup(8 * DAY);
  assert.deepEqual(result.removedItems.map((it) => it.id), [normal.id]);
  assert.deepEqual(result.removedRooms, []);
  assert.ok(fs.existsSync(path.join(store.filesDir, 'pinnedFile')));
  const items = store.getRoom(roomId, { touch: false }).items;
  assert.deepEqual(items.map((it) => it.id).sort(), [pinnedFile.id, kept.id].sort());

  store.setPinned(roomId, kept.id, false, 9 * DAY);
  const second = store.cleanup(9 * DAY);
  assert.ok(second.removedItems.some((it) => it.id === kept.id));
  assert.equal(store.getRoom(roomId, { touch: false }).items.length, 1);
});

test('超过上限时只挤掉最旧的未置顶条目', (t) => {
  const { store } = makeStore(t, { maxItemsPerRoom: 3 });
  const roomId = store.createRoom(1000);
  const a = store.addText(roomId, 'a', 1000).item;
  store.addText(roomId, 'b', 2000);
  store.addText(roomId, 'c', 3000);
  store.setPinned(roomId, a.id, true, 3500);

  const res = store.addText(roomId, 'd', 4000);
  assert.equal(res.full, false);
  assert.equal(res.evicted.length, 1);
  assert.equal(res.evicted[0].content, 'b');
  assert.deepEqual(
    store.getRoom(roomId, { touch: false }).items.map((it) => it.content),
    ['d', 'c', 'a'],
  );
});

test('全部置顶且达到上限时拒绝新增，取消置顶后恢复', (t) => {
  const { store } = makeStore(t, { maxItemsPerRoom: 2 });
  const roomId = store.createRoom();
  const a = store.addText(roomId, 'a').item;
  const b = store.addText(roomId, 'b').item;
  store.setPinned(roomId, a.id, true);
  store.setPinned(roomId, b.id, true);

  const full = store.addText(roomId, 'c');
  assert.equal(full.full, true);
  assert.equal(full.item, null);
  writeStoredFile(store, 'f3', 'x');
  const fullFile = store.addFile(roomId, { name: 'x.txt', mime: 'text/plain', size: 1, fileId: 'f3' });
  assert.equal(fullFile.full, true);
  assert.equal(store.getRoom(roomId, { touch: false }).items.length, 2);

  store.setPinned(roomId, a.id, false);
  const ok = store.addText(roomId, 'c');
  assert.equal(ok.full, false);
  assert.equal(ok.evicted.length, 1);
  assert.equal(ok.evicted[0].id, a.id);
  assert.deepEqual(store.getRoom(roomId, { touch: false }).items.map((it) => it.content), ['c', 'b']);
});

test('setPinned 置顶、取消置顶与错误情况', (t) => {
  const { store } = makeStore(t);
  const roomId = store.createRoom(1000);
  const item = store.addText(roomId, 'p', 1000).item;
  assert.equal(item.pinnedAt, null);
  assert.equal(store.setPinned(roomId, item.id, true, 5000).pinnedAt, 5000);
  assert.equal(store.setPinned(roomId, item.id, true, 9000).pinnedAt, 5000);
  assert.equal(store.setPinned(roomId, item.id, false, 6000).pinnedAt, null);
  assert.equal(store.setPinned(roomId, 'missing', true), null);
  assert.equal(store.setPinned('AAAA', item.id, true), null);
});

test('deleteRoom 删除房间、条目与文件', (t) => {
  const { store } = makeStore(t);
  const roomId = store.createRoom(1000);
  writeStoredFile(store, 'bye-file', 'x');
  store.addFile(roomId, { name: 'b.txt', mime: 'text/plain', size: 1, fileId: 'bye-file' }, 1000);
  store.addText(roomId, 'bye', 1000);
  const pinned = store.addText(roomId, 'pinned bye', 1000).item;
  store.setPinned(roomId, pinned.id, true, 1500);
  assert.ok(fs.existsSync(path.join(store.filesDir, 'bye-file')));

  const removed = store.deleteRoom(roomId);
  assert.ok(removed);
  assert.equal(store.hasRoom(roomId), false);
  assert.equal(store.getRoom(roomId), null);
  assert.ok(!fs.existsSync(path.join(store.filesDir, 'bye-file')));
  assert.equal(store.deleteRoom(roomId), null);
  assert.equal(store.deleteRoom('AAAA'), null);
});

test('store.json 损坏时备份并以空数据启动', (t) => {
  const { store, dataDir, options } = makeStore(t);
  store.createRoom(1000);
  fs.writeFileSync(path.join(dataDir, 'store.json'), '{broken');

  const originalError = console.error;
  console.error = () => {};
  try {
    const reloaded = new Store(options);
    assert.equal(reloaded.rooms.size, 0);
  } finally {
    console.error = originalError;
  }
  const backups = fs.readdirSync(dataDir).filter((f) => f.startsWith('store.json.corrupt-'));
  assert.equal(backups.length, 1);
});

test('软删除与恢复：take/restore 保留文件并可恢复', (t) => {
  const { store } = makeStore(t);
  const roomId = store.createRoom(1000);
  writeStoredFile(store, 'soft-file', 'hello');
  store.addFile(roomId, { name: 'soft.txt', mime: 'text/plain', size: 5, fileId: 'soft-file' }, 1000);
  store.addText(roomId, 'second', 1000);

  const taken = store.takeItem(roomId, 'soft-file', 2000);
  assert.equal(taken.index, 1);
  assert.equal(store.getItem(roomId, 'soft-file'), null);
  assert.ok(fs.existsSync(path.join(store.filesDir, 'soft-file')));
  store.restoreItem(roomId, taken.item, taken.index, 2500);
  assert.ok(store.getItem(roomId, 'soft-file'));
  assert.equal(store.getRoom(roomId, { touch: false }).items[1].id, 'soft-file');

  const items = store.takeRoomItems(roomId, 3000);
  assert.equal(items.length, 2);
  assert.equal(store.getRoom(roomId, { touch: false }).items.length, 0);
  store.restoreRoomItems(roomId, items, 3500);
  assert.equal(store.getRoom(roomId, { touch: false }).items.length, 2);

  const room = store.takeRoom(roomId);
  assert.equal(store.hasRoom(roomId), false);
  store.restoreRoom(roomId, room);
  assert.equal(store.hasRoom(roomId), true);
  assert.equal(store.getRoom(roomId, { touch: false }).items.length, 2);

  store.purgeRoom(room);
  assert.ok(!fs.existsSync(path.join(store.filesDir, 'soft-file')));
});
