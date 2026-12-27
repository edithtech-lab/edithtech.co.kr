// Run node tools/test-website-check.js after the full site build.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { checkCopy, evaluate } = require('../assets/website-check');
const html = fs.readFileSync(path.resolve(__dirname, '../guides/website-check/index.html'), 'utf8');
const weights = [...html.matchAll(/data-weight="(\d+)"/g)].map(m => Number(m[1]));
assert.equal(weights.length, 8);
assert.equal(weights.reduce((a, b) => a+b, 0), 100);
assert.equal((html.match(/type="radio"/g) || []).length, 24);
assert.doesNotMatch(html, /<form|googletagmanager|<script[^>]+src="https?:/i);
assert.deepEqual(checkCopy('외경 20 mm, 최소 10개, 납기 문의').map(i => i.found), [true,true,true,true]);
assert.deepEqual(checkCopy('12개월 경력 2개년').map(i => i.found), [false,false,false,false]);
assert.deepEqual(checkCopy('외경 20㎜ 도면으로 견적').map(i => i.found), [true,false,false,true]);
assert.equal(checkCopy('펌프 10대 출고')[1].found, true);
for (let n = 0; n < 3 ** weights.length; n++) {
  const items = weights.map((weight, i) => ({i, weight, value:['yes','no','unknown'][Math.floor(n/3**i)%3]}));
  const actual = evaluate(items);
  assert.equal(actual.count, 8);
  assert.equal(actual.score, items.reduce((sum,i) => sum + (i.value === 'yes' ? i.weight : 0),0));
  assert.equal(actual.unknown, items.filter(i => i.value === 'unknown').length);
  const wanted = ['no','unknown'].flatMap(v => items.filter(i => i.value === v).sort((a,b) => b.weight - a.weight || a.i - b.i));
  assert.deepEqual(actual.order, wanted);
}
assert.equal(evaluate(weights.map(weight => ({weight}))).count, 0);
console.log('OK: 6561 answer combinations, empty state, copy rules and static diagnostic');
