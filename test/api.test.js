import { before, after, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import WebSocket from 'ws';
import { createAppServer } from '../src/app.js';

const DAY = 24 * 60 * 60 * 1000;
const DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'cliprelay-api-'));

let instance;
let baseUrl;
let baseWsUrl;

before(async () => {
  instance = createAppServer({
    port: 0,
    host: '127.0.0.1',
    dataDir: DATA_DIR,
    maxFileBytes: 64 * 1024,
    maxTextBytes: 4 * 1024,
    maxItemsPerRoom: 3,
    itemTtlMs: 7 * DAY,
    roomIdleTtlMs: 30 * DAY,
    cleanupIntervalMs: 60 * 1000,
  });
  const address = await instance.listen(0, '127.0.0.1');
  baseUrl = `http://127.0.0.1:${address.port}`;
  baseWsUrl = `ws://127.0.0.1:${address.port}`;
});

after(async () => {
  await instance.close();
  fs.rmSync(DATA_DIR, { recursive: true, force: true });
});

async function createRoom() {
  const res = await fetch(`${baseUrl}/api/rooms`, { method: 'POST' });
  assert.equal(res.status, 201);
  return (await res.json()).roomId;
}

function sendText(roomId, content) {
  return fetch(`${baseUrl}/api/rooms/${roomId}/items`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ content }),
  });
}

function uploadFile(roomId, { name, type, content }) {
  const form = new FormData();
  form.append('file', new Blob([content], { type }), name);
  return fetch(`${baseUrl}/api/rooms/${roomId}/items`, { method: 'POST', body: form });
}

function getRoom(roomId) {
  return fetch(`${baseUrl}/api/rooms/${roomId}`);
}

function connectWs(roomId) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${baseWsUrl}/ws?room=${encodeURIComponent(roomId)}`);
    const events = [];
    const closed = new Promise((res) => ws.on('close', (code) => res(code)));
    ws.on('message', (data) => events.push(JSON.parse(data.toString())));
    ws.on('open', () => resolve({ ws, events, closed }));
    ws.on('error', reject);
  });
}

async function waitFor(predicate, description = 'condition', timeoutMs = 2000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const value = predicate();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`超时等待: ${description}`);
}

test('工具箱首页与 ClipRelay 工具页可访问并带安全头', async () => {
  const home = await fetch(`${baseUrl}/`);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type'), /text\/html/);
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.match(home.headers.get('content-security-policy'), /default-src 'self'/);
  const homeHtml = await home.text();
  assert.match(homeHtml, /OmniKit/);
  assert.match(homeHtml, /href="\/cliprelay"/);
  assert.match(homeHtml, /href="\/devkit"/);
  assert.match(homeHtml, /href="\/picpress"/);
  assert.match(homeHtml, /href="\/cmdnotes"/);
  assert.match(homeHtml, /href="\/chartkit"/);
  assert.match(homeHtml, /href="\/genkit"/);

  const tool = await fetch(`${baseUrl}/cliprelay`);
  assert.equal(tool.status, 200);
  assert.match(tool.headers.get('content-type'), /text\/html/);
  const toolHtml = await tool.text();
  assert.match(toolHtml, /ClipRelay/);
  assert.match(toolHtml, /id="room-input"/);
  assert.match(toolHtml, /\/cliprelay\/app\.js/);

  assert.equal((await fetch(`${baseUrl}/cliprelay/`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/cliprelay/app.js`)).status, 200);

  const devkit = await fetch(`${baseUrl}/devkit`);
  assert.equal(devkit.status, 200);
  assert.match(devkit.headers.get('content-type'), /text\/html/);
  const devkitHtml = await devkit.text();
  assert.match(devkitHtml, /DevKit/);
  assert.match(devkitHtml, /\/devkit\/devkit\.js/);
  assert.equal((await fetch(`${baseUrl}/devkit/`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/devkit/devkit.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/devkit/hash.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/devkit/devkit.css`)).status, 200);

  const picpress = await fetch(`${baseUrl}/picpress`);
  assert.equal(picpress.status, 200);
  assert.match(picpress.headers.get('content-type'), /text\/html/);
  const picpressHtml = await picpress.text();
  assert.match(picpressHtml, /PicPress/);
  assert.match(picpressHtml, /\/picpress\/picpress\.js/);
  assert.equal((await fetch(`${baseUrl}/picpress/`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/picpress/picpress.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/picpress/picpress.css`)).status, 200);

  const cmdnotes = await fetch(`${baseUrl}/cmdnotes`);
  assert.equal(cmdnotes.status, 200);
  assert.match(cmdnotes.headers.get('content-type'), /text\/html/);
  const cmdnotesHtml = await cmdnotes.text();
  assert.match(cmdnotesHtml, /CmdNotes/);
  assert.match(cmdnotesHtml, /\/cmdnotes\/cmdnotes\.js/);
  assert.equal((await fetch(`${baseUrl}/cmdnotes/`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/cmdnotes/cmdnotes.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/cmdnotes/cmdnotes.css`)).status, 200);

  const chartkit = await fetch(`${baseUrl}/chartkit`);
  assert.equal(chartkit.status, 200);
  assert.match(chartkit.headers.get('content-type'), /text\/html/);
  const chartkitHtml = await chartkit.text();
  assert.match(chartkitHtml, /ChartKit/);
  assert.match(chartkitHtml, /\/chartkit\/chartkit\.js/);
  assert.equal((await fetch(`${baseUrl}/chartkit/`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/chartkit/chartkit.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/chartkit/chartkit.css`)).status, 200);

  const genkit = await fetch(`${baseUrl}/genkit`);
  assert.equal(genkit.status, 200);
  assert.match(genkit.headers.get('content-type'), /text\/html/);
  const genkitHtml = await genkit.text();
  assert.match(genkitHtml, /GenKit/);
  assert.match(genkitHtml, /\/genkit\/genkit\.js/);
  assert.equal((await fetch(`${baseUrl}/genkit/`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/genkit/genkit.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/genkit/genkit.css`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/vendor/jsQR.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/vendor/jsbarcode.min.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/vendor/zxing.min.js`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/vendor/qrcode-generator.js`)).status, 200);

  const legacy = await fetch(`${baseUrl}/?room=AB12`, { redirect: 'manual' });
  assert.equal(legacy.status, 302);
  assert.equal(legacy.headers.get('location'), '/cliprelay?room=AB12');
});

test('健康检查', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
});

test('创建房间、读取房间与错误码', async () => {
  const roomId = await createRoom();
  assert.match(roomId, /^[A-HJ-NP-Z2-9]{4}$/);

  const res = await getRoom(roomId.toLowerCase());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  const data = await res.json();
  assert.equal(data.roomId, roomId);
  assert.deepEqual(data.items, []);
  assert.deepEqual(data.limits, {
    maxItems: 3,
    maxFileBytes: 64 * 1024,
    maxTextBytes: 4 * 1024,
    ttlDays: 7,
  });

  const missing = await getRoom('ZZZZ');
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error.code, 'ROOM_NOT_FOUND');

  const invalid = await getRoom('not-a-room');
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).error.code, 'INVALID_ROOM');

  const unknownApi = await fetch(`${baseUrl}/api/nope`);
  assert.equal(unknownApi.status, 404);
  assert.equal((await unknownApi.json()).error.code, 'NOT_FOUND');
});

test('发送文本、校验、删除', async () => {
  const roomId = await createRoom();
  const res = await sendText(roomId, '你好，世界\nline2');
  assert.equal(res.status, 201);
  const { item } = await res.json();
  assert.equal(item.type, 'text');
  assert.equal(item.content, '你好，世界\nline2');
  assert.equal(typeof item.createdAt, 'number');

  let list = await (await getRoom(roomId)).json();
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0].id, item.id);

  const blank = await sendText(roomId, '   \n ' + '');
  assert.equal(blank.status, 400);
  assert.equal((await blank.json()).error.code, 'EMPTY_TEXT');
  assert.equal((await sendText(roomId, '')).status, 400);

  const tooBig = await sendText(roomId, 'a'.repeat(4 * 1024 + 1));
  assert.equal(tooBig.status, 413);
  assert.equal((await tooBig.json()).error.code, 'TEXT_TOO_LARGE');

  const chineseTooBig = await sendText(roomId, '汉'.repeat(1366));
  assert.equal(chineseTooBig.status, 413);

  const exact = await sendText(roomId, 'a'.repeat(4 * 1024));
  assert.equal(exact.status, 201);
  assert.equal((await exact.json()).item.content.length, 4 * 1024);

  const otherRoom = await createRoom();
  const delWrongRoom = await fetch(`${baseUrl}/api/rooms/${otherRoom}/items/${item.id}`, { method: 'DELETE' });
  assert.equal(delWrongRoom.status, 404);
  assert.equal((await delWrongRoom.json()).error.code, 'ITEM_NOT_FOUND');

  const del = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${item.id}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
  const delBody = await del.json();
  assert.ok(delBody.undoToken);
  list = await (await getRoom(roomId)).json();
  assert.ok(!list.items.some((it) => it.id === item.id));

  const undo = await fetch(`${baseUrl}/api/undo/${delBody.undoToken}`, { method: 'POST' });
  assert.equal(undo.status, 200);
  assert.equal((await undo.json()).type, 'item');
  list = await (await getRoom(roomId)).json();
  assert.ok(list.items.some((it) => it.id === item.id));

  const del2 = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${item.id}`, { method: 'DELETE' });
  assert.equal(del2.status, 200);
  const delAgain = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${item.id}`, { method: 'DELETE' });
  assert.equal(delAgain.status, 404);

  const expired = await fetch(`${baseUrl}/api/undo/not-a-token`, { method: 'POST' });
  assert.equal(expired.status, 404);
  assert.equal((await expired.json()).error.code, 'UNDO_EXPIRED');

  const delUnknownRoom = await fetch(`${baseUrl}/api/rooms/ZZZZ/items/${item.id}`, { method: 'DELETE' });
  assert.equal(delUnknownRoom.status, 404);
  assert.equal((await delUnknownRoom.json()).error.code, 'ROOM_NOT_FOUND');
});

test('JSON 请求格式错误时返回 400', async () => {
  const roomId = await createRoom();
  const res = await fetch(`${baseUrl}/api/rooms/${roomId}/items`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{bad json',
  });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, 'INVALID_REQUEST');
});

test('上传文件、下载、中文文件名与图片内联', async () => {
  const roomId = await createRoom();
  const upload = await uploadFile(roomId, { name: '测试 文件.txt', type: 'text/plain', content: 'hello file' });
  assert.equal(upload.status, 201);
  const { item } = await upload.json();
  assert.equal(item.type, 'file');
  assert.equal(item.name, '测试 文件.txt');
  assert.equal(item.mime, 'text/plain');
  assert.equal(item.size, 10);

  const dl = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${item.id}/file`);
  assert.equal(dl.status, 200);
  assert.equal(await dl.text(), 'hello file');
  assert.equal(dl.headers.get('content-type'), 'application/octet-stream');
  const disposition = dl.headers.get('content-disposition');
  assert.match(disposition, /^attachment;/);
  assert.match(disposition, /filename\*=UTF-8''%E6%B5%8B%E8%AF%95%20%E6%96%87%E4%BB%B6\.txt/);

  const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const imgUpload = await uploadFile(roomId, { name: 'pic.png', type: 'image/png', content: pngBytes });
  assert.equal(imgUpload.status, 201);
  const { item: img } = await imgUpload.json();
  assert.equal(img.type, 'image');

  const inlineRes = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${img.id}/file?inline=1`);
  assert.equal(inlineRes.status, 200);
  assert.equal(inlineRes.headers.get('content-type'), 'image/png');
  assert.match(inlineRes.headers.get('content-disposition'), /^inline;/);
  assert.deepEqual(new Uint8Array(await inlineRes.arrayBuffer()), pngBytes);

  const attachmentRes = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${img.id}/file`);
  assert.match(attachmentRes.headers.get('content-disposition'), /^attachment;/);
  assert.equal(attachmentRes.headers.get('content-type'), 'application/octet-stream');

  const svgUpload = await uploadFile(roomId, { name: 'x.svg', type: 'image/svg+xml', content: '<svg></svg>' });
  assert.equal(svgUpload.status, 201);
  const { item: svg } = await svgUpload.json();
  assert.equal(svg.type, 'file');
  const svgInline = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${svg.id}/file?inline=1`);
  assert.match(svgInline.headers.get('content-disposition'), /^attachment;/);

  const missingFile = await fetch(`${baseUrl}/api/rooms/${roomId}/items/does-not-exist/file`);
  assert.equal(missingFile.status, 404);
  assert.equal((await missingFile.json()).error.code, 'FILE_NOT_FOUND');
});

test('文件大小限制与上传错误处理', async () => {
  const roomId = await createRoom();
  const tooBig = await uploadFile(roomId, {
    name: 'big.bin',
    type: 'application/octet-stream',
    content: Buffer.alloc(64 * 1024 + 1, 1),
  });
  assert.equal(tooBig.status, 413);
  assert.equal((await tooBig.json()).error.code, 'FILE_TOO_LARGE');

  const exact = await uploadFile(roomId, {
    name: 'exact.bin',
    type: 'application/octet-stream',
    content: Buffer.alloc(64 * 1024, 1),
  });
  assert.equal(exact.status, 201);

  const list = await (await getRoom(roomId)).json();
  assert.equal(list.items.length, 1);
  const stored = fs.readdirSync(path.join(DATA_DIR, 'files'));
  assert.equal(stored.includes(list.items[0].id), true);

  const form = new FormData();
  form.append('foo', 'bar');
  const noFile = await fetch(`${baseUrl}/api/rooms/${roomId}/items`, { method: 'POST', body: form });
  assert.equal(noFile.status, 400);
  assert.equal((await noFile.json()).error.code, 'NO_FILE');

  const unknown = await uploadFile('ZZZY', { name: 'a.txt', type: 'text/plain', content: 'x' });
  assert.equal(unknown.status, 404);

  const plain = await fetch(`${baseUrl}/api/rooms/${roomId}/items`, {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: 'hi',
  });
  assert.equal(plain.status, 415);
  assert.equal((await plain.json()).error.code, 'UNSUPPORTED_MEDIA_TYPE');
});

test('超过房间上限时挤掉最旧条目并广播', async () => {
  const roomId = await createRoom();
  const { ws, events } = await connectWs(roomId);
  await waitFor(() => events.some((e) => e.type === 'connected'), 'connected');

  const ids = [];
  for (let i = 0; i < 4; i += 1) {
    const res = await sendText(roomId, `msg-${i}`);
    assert.equal(res.status, 201);
    ids.push((await res.json()).item.id);
  }
  const list = await (await getRoom(roomId)).json();
  assert.deepEqual(list.items.map((it) => it.content), ['msg-3', 'msg-2', 'msg-1']);

  const deleted = await waitFor(
    () => events.find((e) => e.type === 'item-deleted' && e.id === ids[0]),
    'item-deleted event',
  );
  assert.equal(deleted.id, ids[0]);
  const added = events.filter((e) => e.type === 'item-added');
  assert.equal(added.length, 4);
  ws.close();
});

test('WebSocket 实时推送增删清空事件到多个客户端', async () => {
  const roomId = await createRoom();
  const a = await connectWs(roomId);
  const b = await connectWs(roomId);
  await waitFor(
    () => a.events.some((e) => e.type === 'connected') && b.events.some((e) => e.type === 'connected'),
    'connected events',
  );

  const textRes = await sendText(roomId, 'hello ws');
  const { item: textItem } = await textRes.json();
  const evA = await waitFor(
    () => a.events.find((e) => e.type === 'item-added' && e.item.id === textItem.id),
    'item-added A',
  );
  assert.equal(evA.item.content, 'hello ws');
  await waitFor(
    () => b.events.find((e) => e.type === 'item-added' && e.item.id === textItem.id),
    'item-added B',
  );

  const fileRes = await uploadFile(roomId, { name: 'note.txt', type: 'text/plain', content: 'abc' });
  const { item: fileItem } = await fileRes.json();
  const fileEvent = await waitFor(
    () => a.events.find((e) => e.type === 'item-added' && e.item.id === fileItem.id),
    'file event A',
  );
  assert.equal(fileEvent.item.type, 'file');
  assert.equal(fileEvent.item.name, 'note.txt');

  const del = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${textItem.id}`, { method: 'DELETE' });
  assert.equal(del.status, 200);
  const delBody = await del.json();
  assert.ok(delBody.undoToken);
  await waitFor(() => a.events.find((e) => e.type === 'item-deleted' && e.id === textItem.id), 'delete A');
  await waitFor(() => b.events.find((e) => e.type === 'item-deleted' && e.id === textItem.id), 'delete B');

  const undoItem = await fetch(`${baseUrl}/api/undo/${delBody.undoToken}`, { method: 'POST' });
  assert.equal(undoItem.status, 200);
  assert.equal((await undoItem.json()).type, 'item');
  await waitFor(() => a.events.find((e) => e.type === 'item-restored' && e.item.id === textItem.id), 'restore A');
  await waitFor(() => b.events.find((e) => e.type === 'item-restored' && e.item.id === textItem.id), 'restore B');

  const clear = await fetch(`${baseUrl}/api/rooms/${roomId}/items`, { method: 'DELETE' });
  assert.equal(clear.status, 200);
  const clearBody = await clear.json();
  assert.ok(clearBody.undoToken);
  await waitFor(() => a.events.find((e) => e.type === 'room-cleared'), 'clear A');
  await waitFor(() => b.events.find((e) => e.type === 'room-cleared'), 'clear B');

  let list = await (await getRoom(roomId)).json();
  assert.deepEqual(list.items, []);
  let dl = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${fileItem.id}/file`);
  assert.equal(dl.status, 404);

  const undoClear = await fetch(`${baseUrl}/api/undo/${clearBody.undoToken}`, { method: 'POST' });
  assert.equal(undoClear.status, 200);
  const undoClearBody = await undoClear.json();
  assert.equal(undoClearBody.type, 'clear');
  assert.equal(undoClearBody.items.length, 2);
  await waitFor(() => a.events.find((e) => e.type === 'items-restored'), 'items restored A');
  await waitFor(() => b.events.find((e) => e.type === 'items-restored'), 'items restored B');
  list = await (await getRoom(roomId)).json();
  assert.equal(list.items.length, 2);
  dl = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${fileItem.id}/file`);
  assert.equal(dl.status, 200);
  assert.equal(await dl.text(), 'abc');

  const clearAgain = await fetch(`${baseUrl}/api/rooms/${roomId}/items`, { method: 'DELETE' });
  assert.equal(clearAgain.status, 200);
  list = await (await getRoom(roomId)).json();
  assert.deepEqual(list.items, []);

  a.ws.close();
  b.ws.close();
});

test('未知房间的 WebSocket 连接以 4404 关闭', async () => {
  const ws = new WebSocket(`${baseWsUrl}/ws?room=ZZZW`);
  const code = await new Promise((resolve) => ws.on('close', (code) => resolve(code)));
  assert.equal(code, 4404);
});

test('置顶与取消置顶：接口与 WebSocket 广播', async () => {
  const roomId = await createRoom();
  const { ws, events } = await connectWs(roomId);
  await waitFor(() => events.some((e) => e.type === 'connected'), 'connected');

  const res = await sendText(roomId, 'pin me');
  const { item } = await res.json();
  assert.equal(item.pinnedAt, null);

  const pinRes = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${item.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pinned: true }),
  });
  assert.equal(pinRes.status, 200);
  const pinned = (await pinRes.json()).item;
  assert.equal(typeof pinned.pinnedAt, 'number');
  const pinEvent = await waitFor(
    () => events.find((e) => e.type === 'item-pinned' && e.id === item.id),
    'item-pinned event',
  );
  assert.equal(pinEvent.pinnedAt, pinned.pinnedAt);

  const list = await (await getRoom(roomId)).json();
  assert.equal(list.items[0].pinnedAt, pinned.pinnedAt);

  const unpinRes = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${item.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pinned: false }),
  });
  assert.equal(unpinRes.status, 200);
  assert.equal((await unpinRes.json()).item.pinnedAt, null);
  await waitFor(
    () => events.some((e) => e.type === 'item-pinned' && e.id === item.id && e.pinnedAt === null),
    'unpin event',
  );

  const bad = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${item.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pinned: 'yes' }),
  });
  assert.equal(bad.status, 400);
  assert.equal((await bad.json()).error.code, 'INVALID_REQUEST');

  const missingItem = await fetch(`${baseUrl}/api/rooms/${roomId}/items/not-there`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pinned: true }),
  });
  assert.equal(missingItem.status, 404);
  assert.equal((await missingItem.json()).error.code, 'ITEM_NOT_FOUND');

  const missingRoom = await fetch(`${baseUrl}/api/rooms/ZZZX/items/${item.id}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pinned: true }),
  });
  assert.equal(missingRoom.status, 404);
  assert.equal((await missingRoom.json()).error.code, 'ROOM_NOT_FOUND');
  ws.close();
});

test('置顶条目在过期清理中保留；全部置顶且满员时拒绝新增', async () => {
  const roomId = await createRoom();
  const ids = [];
  for (let i = 0; i < 3; i += 1) {
    const res = await sendText(roomId, `keep-${i}`);
    assert.equal(res.status, 201);
    ids.push((await res.json()).item.id);
  }
  for (const id of ids) {
    const res = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${id}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ pinned: true }),
    });
    assert.equal(res.status, 200);
  }

  const fullText = await sendText(roomId, 'overflow');
  assert.equal(fullText.status, 409);
  assert.equal((await fullText.json()).error.code, 'ROOM_FULL');
  const fullFile = await uploadFile(roomId, { name: 'f.txt', type: 'text/plain', content: 'x' });
  assert.equal(fullFile.status, 409);
  assert.equal((await fullFile.json()).error.code, 'ROOM_FULL');

  const result = instance.runCleanup(Date.now() + 8 * DAY);
  assert.ok(!result.removedItems.some((it) => ids.includes(it.id)));
  const list = await (await getRoom(roomId)).json();
  assert.equal(list.items.length, 3);
  assert.ok(list.items.every((it) => it.pinnedAt));

  const unpin = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${ids[0]}`, {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pinned: false }),
  });
  assert.equal(unpin.status, 200);
  const added = await sendText(roomId, 'new one');
  assert.equal(added.status, 201);
  const after = await (await getRoom(roomId)).json();
  assert.equal(after.items.length, 3);
  assert.ok(!after.items.some((it) => it.id === ids[0]));
  assert.ok(after.items.some((it) => it.content === 'new one'));
});

test('过期清理：移除条目、广播、房间过期', async () => {
  const roomId = await createRoom();
  const { ws, events, closed } = await connectWs(roomId);
  await waitFor(() => events.some((e) => e.type === 'connected'), 'connected');

  const up = await uploadFile(roomId, { name: 'old.txt', type: 'text/plain', content: 'old' });
  const { item: oldFile } = await up.json();
  await waitFor(() => events.find((e) => e.type === 'item-added' && e.item.id === oldFile.id), 'file added');

  const future1 = Date.now() + 8 * DAY;
  const result1 = instance.runCleanup(future1);
  assert.ok(result1.removedItems.some((it) => it.id === oldFile.id));
  await waitFor(() => events.find((e) => e.type === 'item-deleted' && e.id === oldFile.id), 'cleanup event');
  assert.equal((await fetch(`${baseUrl}/api/rooms/${roomId}/items/${oldFile.id}/file`)).status, 404);
  assert.ok(!fs.existsSync(path.join(DATA_DIR, 'files', oldFile.id)));
  assert.equal((await getRoom(roomId)).status, 200);

  const future2 = Date.now() + 40 * DAY;
  const result2 = instance.runCleanup(future2);
  assert.ok(result2.removedRooms.includes(roomId));
  await waitFor(() => events.find((e) => e.type === 'room-expired'), 'room-expired event');
  assert.equal(await closed, 4410);
  assert.equal((await getRoom(roomId)).status, 404);
});

test('删除房间：房间码立即失效、支持撤销恢复，二次删除彻底生效', async () => {
  const roomId = await createRoom();
  const { events, closed } = await connectWs(roomId);
  await waitFor(() => events.some((e) => e.type === 'connected'), 'connected');

  const textRes = await sendText(roomId, 'to be deleted');
  assert.equal(textRes.status, 201);
  const fileRes = await uploadFile(roomId, { name: 'gone.txt', type: 'text/plain', content: 'bye' });
  assert.equal(fileRes.status, 201);
  const { item: fileItem } = await fileRes.json();
  assert.ok(fs.existsSync(path.join(DATA_DIR, 'files', fileItem.id)));

  const res = await fetch(`${baseUrl}/api/rooms/${roomId}`, { method: 'DELETE' });
  assert.equal(res.status, 200);
  const resBody = await res.json();
  assert.ok(resBody.undoToken);
  await waitFor(() => events.find((e) => e.type === 'room-deleted'), 'room-deleted event');
  assert.equal(await closed, 4409);

  assert.equal((await getRoom(roomId)).status, 404);
  assert.equal((await fetch(`${baseUrl}/api/rooms/${roomId}/items/${fileItem.id}/file`)).status, 404);
  assert.equal((await sendText(roomId, 'nope')).status, 404);

  const undo = await fetch(`${baseUrl}/api/undo/${resBody.undoToken}`, { method: 'POST' });
  assert.equal(undo.status, 200);
  const undoBody = await undo.json();
  assert.equal(undoBody.type, 'room');
  assert.equal(undoBody.roomId, roomId);
  assert.equal((await getRoom(roomId)).status, 200);
  const restoredList = await (await getRoom(roomId)).json();
  assert.equal(restoredList.items.length, 2);
  const restoredFile = await fetch(`${baseUrl}/api/rooms/${roomId}/items/${fileItem.id}/file`);
  assert.equal(restoredFile.status, 200);
  assert.equal(await restoredFile.text(), 'bye');

  const res2 = await fetch(`${baseUrl}/api/rooms/${roomId}`, { method: 'DELETE' });
  assert.equal(res2.status, 200);
  const again = await fetch(`${baseUrl}/api/rooms/${roomId}`, { method: 'DELETE' });
  assert.equal(again.status, 404);
  assert.equal((await again.json()).error.code, 'ROOM_NOT_FOUND');
  const invalid = await fetch(`${baseUrl}/api/rooms/bad`, { method: 'DELETE' });
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).error.code, 'INVALID_ROOM');
});
