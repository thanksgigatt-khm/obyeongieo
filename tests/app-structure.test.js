// app.js 구조 확인 (화면 코드라 직접 실행하지 않고 글자로 확인). 실제 데이터 없음.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const file = path.join(__dirname, '..', 'js', 'app.js');
const src = fs.readFileSync(file, 'utf8');
const body = (from, to) => { const a = src.indexOf(from), b = src.indexOf(to, a + 1); assert.ok(a >= 0 && b > a, from); return src.slice(a, b); };

test('app.js 문법 오류 없음', () => {
  const r = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

test('명세서 올리기는 바꿔 끼운 옛 줄을 지움 (두 번 세지 않음)', () => {
  const up = body('function openUpload', 'function openRecordReport');
  assert.match(up, /replaced\.forEach\(id => API\.remove\('내역', id\)\)/);
  const w = up.lastIndexOf("API.writeMany('내역', rows)"), r = up.indexOf("replaced.forEach(id => API.remove('내역', id))");
  assert.ok(w > 0 && r > w, '새 줄을 넣은 뒤 옛 줄을 지움');
  assert.match(up, /report\.left\.push/);
});

test('json 가져오기는 명세서 올리기 변수(U·replaced·report)를 쓰지 않음', () => {
  const imp = body('function openImport', 'function openUpload');
  assert.doesNotMatch(imp, /\bU\.files\b|\breplaced\b|\breport\./);
});
