// node tools/notes.js <ready/T번호> validates a reviewed draft before local build.
// Keep the private review and sources outside the public repository.
const fs = require('fs');
const path = require('path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'data/notes');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const fields = ['id','slug','title','desc','summary','date','category','minutes','image','graphic','graphicAlt','caption','body'];

function load() {
  const current = fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => n.endsWith('.json')).map(n => read(path.join(dir,n))) : [];
  current.sort((a,b) => b.date.localeCompare(a.date));
  return [...current, ...require('../data/posts.js')];
}

function check(p, review, posts) {
  assert.equal(review.id, p.id);
  assert.equal(review.title, p.title);
  assert.equal(review.status, 'ready');
  const score = review.review?.score;
  assert(Number.isInteger(score) && score >= 90 && score <= 100, '90점 이상 검수 필요');
  assert(fields.every(k => k === 'minutes' ? Number.isInteger(p.minutes) && p.minutes > 0 : typeof p[k] === 'string' && p[k].trim()), '필수 항목 누락');
  assert(/^T\d{2,}$/.test(p.id) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug));
  assert(/^\d{4}-\d{2}-\d{2}$/.test(p.date) && new Date(p.date).toISOString().slice(0,10) === p.date);
  for (const k of ['id','slug','title','image','graphic','date']) {
    assert(!posts.some(other => other[k] === p[k]), '기존 글과 중복 ' + k);
  }
  assert(/^\/assets\/img\/[a-z0-9-]+\.(webp|jpg|png)$/.test(p.image));
  assert(/^\/assets\/notes\/[a-z0-9-]+\.(svg|webp|png)$/.test(p.graphic));
  for (const src of [p.image,p.graphic]) assert(fs.statSync(path.join(root, src)).size > 200);
  assert(p.body.trim().startsWith('<p class="lead">') && (p.body.match(/<h2>/g)||[]).length >= 3);
  const unsafe = /<\s*(script|style|iframe|foreignObject|object|embed|form|time|base|link|meta)\b|\son\w+\s*=|javascript:/i;
  assert(!unsafe.test(p.body) && !/\b20\d\d[.\/-]\d{1,2}[.\/-]\d{1,2}\b|검토용 원고/.test(p.body));
  if (p.graphic.endsWith('.svg')) assert(!unsafe.test(fs.readFileSync(path.join(root,p.graphic),'utf8')));
}

if (require.main === module) {
  const draft = process.argv[2];
  assert(draft, 'ready/T번호 폴더를 지정하세요');
  const p = read(path.join(draft,'post.json'));
  check(p, read(path.join(draft,'ready.json')), load());
  const clean = Object.fromEntries(fields.map(k => [k,p[k]]));
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,p.id+'.json'),JSON.stringify(clean,null,2)+'\n',{flag:'wx'});
  console.log(p.id,'검수 통과 · 공개용 데이터 준비');
}
module.exports = { load, check };
