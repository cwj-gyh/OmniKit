import test from 'node:test';
import assert from 'node:assert/strict';
import { generateRoomCode, normalizeRoomId } from '../src/rooms.js';

test('generateRoomCode 生成 4 位字母数字码且避开易混淆字符', () => {
  const seen = new Set();
  for (let i = 0; i < 400; i += 1) {
    const code = generateRoomCode();
    assert.match(code, /^[A-HJ-NP-Z2-9]{4}$/);
    assert.equal(normalizeRoomId(code), code);
    seen.add(code);
  }
  assert.ok(seen.size > 370);
});

test('normalizeRoomId 规范化并校验输入', () => {
  assert.equal(normalizeRoomId('a2b9'), 'A2B9');
  assert.equal(normalizeRoomId('A2B9'), 'A2B9');
  assert.equal(normalizeRoomId('  a2b9 '), 'A2B9');
  assert.equal(normalizeRoomId('A2-B9'), 'A2B9');
  assert.equal(normalizeRoomId('A2B'), null);
  assert.equal(normalizeRoomId('A2B90'), null);
  assert.equal(normalizeRoomId('A2B8X'), null);
  assert.equal(normalizeRoomId('A2B0'), null);
  assert.equal(normalizeRoomId('A2BO'), null);
  assert.equal(normalizeRoomId('A2BI'), null);
  assert.equal(normalizeRoomId('A2B!'), null);
  assert.equal(normalizeRoomId(''), null);
  assert.equal(normalizeRoomId(null), null);
  assert.equal(normalizeRoomId(undefined), null);
});
