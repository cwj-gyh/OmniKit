import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const hashSource = fs.readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'devkit', 'hash.js'),
  'utf8',
);
const context = { TextEncoder, DataView, Uint8Array, Uint32Array, Math, Array, String };
context.globalThis = context;
vm.runInNewContext(hashSource, context);
const { md5, sha1, sha256 } = context.OmniHash;

const inputs = [
  '',
  'a',
  'abc',
  'message digest',
  'abcdefghijklmnopqrstuvwxyz',
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
  '1234567890'.repeat(8),
  '你好，世界',
  'Hello 跨设备同步 ✅',
  'x'.repeat(1000),
];

test('纯 JS 哈希实现与 Node crypto 结果一致', () => {
  for (const input of inputs) {
    const utf8 = Buffer.from(input, 'utf8');
    assert.equal(md5(input), crypto.createHash('md5').update(utf8).digest('hex'), `md5: ${input.slice(0, 20)}`);
    assert.equal(sha1(input), crypto.createHash('sha1').update(utf8).digest('hex'), `sha1: ${input.slice(0, 20)}`);
    assert.equal(sha256(input), crypto.createHash('sha256').update(utf8).digest('hex'), `sha256: ${input.slice(0, 20)}`);
  }
});

test('常用测试向量', () => {
  assert.equal(md5('abc'), '900150983cd24fb0d6963f7d28e17f72');
  assert.equal(sha1('abc'), 'a9993e364706816aba3e25717850c26c9cd0d89d');
  assert.equal(sha256('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(sha256(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
});
