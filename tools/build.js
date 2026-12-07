// 정적 사이트 생성기 — `node tools/build.js`
// 브랜드명·연락처 등은 아래 SITE 한 곳만 수정하면 전체 반영됩니다.
const fs = require('fs');
const path = require('path');
const PROJECTS = require('../data/projects.js');

const SITE = {
  brandKo: '이디스하우스',        // 가칭 — 확정 시 여기만 교체
  brandEn: 'EDITH HOUSE',
  domain: 'https://edithtech.co.kr', // GitHub Pages가 apex로 서빙 — canonical도 apex로 통일
  email: 'edithtech@edithtech.co.kr',
  corp: '주식회사 이디스테크',
  bizNo: '889-88-03316',
  address: '서울특별시 금천구 두산로 70, A동 13층 1308-3호',
  intro: '웹사이트를 만들고, 직접 운영해 본 팀이 만듭니다. 브랜드 사이트부터 결제가 붙는 SaaS까지 — 기획, 디자인, 개발, 배포·운영을 한 팀이 끝까지 책임집니다.',
  description: '이디스하우스는 브랜드 사이트·SaaS·웹 서비스를 기획부터 디자인, 개발, 운영까지 완결하는 웹 에이전시입니다.',
};

const TYPES = [
  { key: 'all', label: '전체' },
  { key: 'brand', label: '브랜드 사이트' },
  { key: 'saas', label: 'SaaS · 플랫폼' },
  { key: 'service', label: '웹 서비스' },
];
const typeLabel = (k) => (TYPES.find((t) => t.key === k) || {}).label || k;

const ROOT = path.join(__dirname, '..');

const favicon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23111'/%3E%3Ctext x='32' y='43' font-family='Arial' font-weight='800' font-size='26' fill='%23fff' text-anchor='middle'%3EEH%3C/text%3E%3C/svg%3E`;

function head({ title, desc, url, ogImage, jsonld }) {
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.domain}${ogImage || '/assets/og.jpg'}">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${favicon}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/css/site.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body>`;
}

function sidebar(active) {
  const cls = (k) => (k === active ? ' class="active"' : '');
  return `
<aside class="sidebar">
  <a href="/" class="wordmark">${SITE.brandKo}<span class="reg">®</span><span class="wordmark-sub">${SITE.brandEn}</span></a>
  <p class="side-intro"><b>만들고, 직접 운영해 본 팀.</b><br>브랜드 사이트부터 결제가 붙는 SaaS까지, 기획·디자인·개발·운영을 한 팀이 완결합니다.</p>
  <nav class="side-nav">
    <a href="/"${cls('works')}>Works</a>
    <a href="/about.html"${cls('about')}>About</a>
    <a href="/contact.html"${cls('contact')}>Contact</a>
  </nav>
  <div class="side-foot">
    <a href="mailto:${SITE.email}">${SITE.email}</a><br>
    ${SITE.corp}<br>© ${new Date().getFullYear()} ${SITE.brandEn}
  </div>
</aside>`;
}

// ---------- index ----------
function buildIndex() {
  const chips = TYPES.map(
    (t) => `<button class="chip${t.key === 'all' ? ' active' : ''}" data-type="${t.key}">${t.label}</button>`
  ).join('\n    ');

  const cards = PROJECTS.map(
    (p) => `
    <a class="card" href="/work/${p.slug}/" data-type="${p.type}">
      <div class="media">
        <img src="/assets/work/${p.slug}/poster.webp" alt="${p.name} 웹사이트" loading="lazy">
        <video muted loop playsinline preload="none" data-src="/assets/work/${p.slug}/scroll.mp4"></video>
      </div>
      <div class="info">
        <span class="name">${p.name}</span>
        <span class="meta">${p.year}</span>
      </div>
      <div class="tag">${typeLabel(p.type)} · ${p.industry}</div>
    </a>`
  ).join('\n');

  const jsonld = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.corp,
    alternateName: SITE.brandEn,
    url: SITE.domain + '/',
    email: SITE.email,
    taxID: SITE.bizNo,
    address: { '@type': 'PostalAddress', streetAddress: '두산로 70, A동 13층 1308-3호', addressLocality: '금천구', addressRegion: '서울특별시', postalCode: '08584', addressCountry: 'KR' },
  };

  const html = `${head({
    title: `${SITE.brandKo} — 웹사이트 제작 에이전시`,
    desc: SITE.description,
    url: SITE.domain + '/',
    jsonld,
  })}
${sidebar('works')}
<main class="main">
  <div class="page-head">
    <h1 class="page-title">Works <span class="count" id="count">${PROJECTS.length}</span></h1>
    <div class="chips">
    ${chips}
    </div>
  </div>
  <div class="grid" id="grid">
${cards}
  </div>
</main>
<script>
(function(){
  var chips=document.querySelectorAll('.chip'),cards=document.querySelectorAll('.card'),count=document.getElementById('count');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(x){x.classList.remove('active')});c.classList.add('active');
    var t=c.dataset.type,n=0;
    cards.forEach(function(k){var show=t==='all'||k.dataset.type===t;k.classList.toggle('hidden',!show);if(show)n++});
    count.textContent=n;
  })});
  // 호버 시 스크롤 영상 재생 (터치 기기는 뷰포트 진입 시 재생)
  var touch=matchMedia('(hover: none)').matches;
  function play(card){var v=card.querySelector('video');if(!v)return;if(!v.src)v.src=v.dataset.src;v.play().then(function(){card.querySelector('.media').classList.add('playing')}).catch(function(){})}
  function stop(card){var v=card.querySelector('video');if(!v||!v.src)return;v.pause();v.currentTime=0;card.querySelector('.media').classList.remove('playing')}
  if(touch){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?play(e.target):stop(e.target)})},{threshold:.6});
    cards.forEach(function(c){io.observe(c)});
  }else{
    cards.forEach(function(c){c.addEventListener('mouseenter',function(){play(c)});c.addEventListener('mouseleave',function(){stop(c)})});
  }
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'index.html'), html);
}

// ---------- work detail ----------
function buildWork(p, i) {
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const metaCells = [
    ['Client', p.client],
    ['Type', `${typeLabel(p.type)} · ${p.industry}`],
    ['Scope', p.scope.join(', ')],
    ['Year', p.year],
  ];
  if (p.stack && p.stack.length) metaCells.push(['Stack', p.stack.join(' · ')]);
  metaCells.push(['Live', `<a href="${p.url}" target="_blank" rel="noopener">${p.urlLabel} ↗</a>`]);

  const html = `${head({
    title: `${p.name} — ${SITE.brandKo} Works`,
    desc: p.tagline,
    url: `${SITE.domain}/work/${p.slug}/`,
    ogImage: `/assets/work/${p.slug}/poster.jpg`,
  })}
${sidebar('works')}
<main class="main">
  <article class="work">
    <a class="back" href="/">← Works</a>
    <div class="work-hero"><img src="/assets/work/${p.slug}/poster.webp" alt="${p.name} 메인 화면"></div>
    <h1 class="work-title">${p.name}</h1>
    <p class="work-tagline">${p.tagline}</p>
    <div class="meta-grid">
      ${metaCells.map(([k, v]) => `<div><div class="label">${k}</div><div class="value">${v}</div></div>`).join('\n      ')}
    </div>
    <section class="work-section">
      <h2>Goal of Project</h2>
      <p>${p.goal}</p>
    </section>
    <section class="work-section">
      <h2>Solution</h2>
      <p>${p.solution}</p>
    </section>
    <section class="work-section">
      <h2>Screens</h2>
      <div class="shots">
        <div class="browser">
          <div class="browser-bar"><i></i><i></i><i></i><span>${p.urlLabel}</span></div>
          <div class="browser-body"><img src="/assets/work/${p.slug}/full.webp" alt="${p.name} 전체 페이지" loading="lazy"></div>
        </div>
        <div class="phone"><img src="/assets/work/${p.slug}/mobile.webp" alt="${p.name} 모바일 화면" loading="lazy"></div>
      </div>
      <p class="shots-hint">· 데스크톱 화면은 프레임 안에서 직접 스크롤해 볼 수 있습니다</p>
    </section>
${p.features && p.features.length ? `    <section class="work-section">
      <h2>Feature Screens</h2>
      <div class="feat-grid">
        ${p.features.map((f) => `<figure class="feat"><img src="/assets/work/${p.slug}/${f.img}" alt="${f.caption}" loading="lazy"><figcaption>${f.caption}</figcaption></figure>`).join('\n        ')}
      </div>
    </section>
` : ''}    <a class="live-cta" href="${p.url}" target="_blank" rel="noopener">사이트 방문하기 ↗</a>
    <nav class="work-nav">
      <a href="/work/${prev.slug}/"><span class="dir">← Prev</span>${prev.name}</a>
      <a href="/work/${next.slug}/" style="text-align:right"><span class="dir">Next →</span>${next.name}</a>
    </nav>
  </article>
</main>
</body>
</html>
`;
  const dir = path.join(ROOT, 'work', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// ---------- about ----------
function buildAbout() {
  const html = `${head({
    title: `About — ${SITE.brandKo}`,
    desc: SITE.description,
    url: SITE.domain + '/about.html',
  })}
${sidebar('about')}
<main class="main">
  <div class="prose">
    <h1>직접 만들어 운영해 본 팀이,<br>당신의 사이트를 만듭니다.</h1>
    <p class="lead">${SITE.brandKo}는 남의 사이트만 만드는 에이전시가 아닙니다. 상표 검사 SaaS, AI 분석 서비스, 글로벌 결제 제품을 직접 만들어 지금도 운영하고 있습니다. 그래서 "만들고 끝"이 아니라, 오픈 이후 운영에서 무엇이 중요한지 알고 설계합니다.</p>

    <h2>What we do</h2>
    <div class="svc-list">
      <div class="svc"><div class="t">브랜드 사이트</div><div class="d">브랜드 전략과 카피부터 디자인·개발까지. 보여주는 사이트가 아니라 팔리는 사이트를 만듭니다.</div></div>
      <div class="svc"><div class="t">SaaS · 플랫폼</div><div class="d">회원, 구독 결제, 관리자까지 서비스 전체 플로우를 설계하고 개발합니다.</div></div>
      <div class="svc"><div class="t">웹 서비스 · 웹앱</div><div class="d">AI 연동, 데이터 시각화, 모바일 최적화 — 아이디어를 제품으로 완결합니다.</div></div>
      <div class="svc"><div class="t">운영 · 성장</div><div class="d">배포, 도메인, SEO, 분석 셋업과 출시 이후의 개선까지 함께합니다.</div></div>
    </div>

    <h2>How we work</h2>
    <div class="steps">
      <div class="step"><div><div class="t">진단 · 기획</div><div class="d">목표와 고객을 정의하고, 페이지 구조와 전환 동선을 설계합니다.</div></div></div>
      <div class="step"><div><div class="t">디자인</div><div class="d">브랜드 톤에 맞는 UI를 데스크톱·모바일 동시에 설계합니다.</div></div></div>
      <div class="step"><div><div class="t">개발 · 연동</div><div class="d">결제, 인증, AI 등 필요한 기능을 붙여 실제로 동작하는 제품으로 만듭니다.</div></div></div>
      <div class="step"><div><div class="t">출시 · 운영</div><div class="d">도메인 연결과 배포, 검색 노출 셋업까지 마치고 운영 단계로 인계합니다.</div></div></div>
    </div>

    <h2>Company</h2>
    <p>${SITE.corp} · ${SITE.address}</p>
  </div>
</main>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'about.html'), html);
}

// ---------- contact ----------
function buildContact() {
  const html = `${head({
    title: `Contact — ${SITE.brandKo}`,
    desc: '프로젝트 문의 — ' + SITE.description,
    url: SITE.domain + '/contact.html',
  })}
${sidebar('contact')}
<main class="main">
  <div class="prose">
    <h1>프로젝트를 이야기해 주세요.</h1>
    <p class="lead">어떤 사이트가 필요한지, 지금 어떤 상황인지 간단히 적어 보내주시면 하루 안에 답장드립니다.</p>
    <a class="contact-big" href="mailto:${SITE.email}">${SITE.email}</a>
    <div class="contact-rows">
      <div class="contact-row"><div class="k">Company</div><div>${SITE.corp}</div></div>
      <div class="contact-row"><div class="k">Address</div><div>${SITE.address}</div></div>
      <div class="contact-row"><div class="k">Biz No.</div><div>${SITE.bizNo}</div></div>
    </div>
  </div>
</main>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'contact.html'), html);
}

// ---------- sitemap / 404 ----------
function buildSitemap() {
  const urls = ['/', '/about.html', '/contact.html', ...PROJECTS.map((p) => `/work/${p.slug}/`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE.domain}${u}</loc></url>`).join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
}

function build404() {
  const html = `${head({
    title: `페이지를 찾을 수 없습니다 — ${SITE.brandKo}`,
    desc: SITE.description,
    url: SITE.domain + '/404.html',
  })}
${sidebar('')}
<main class="main">
  <div class="prose">
    <h1>페이지를 찾을 수 없습니다.</h1>
    <p class="lead">주소가 바뀌었거나 삭제된 페이지입니다. 작업 목록에서 다시 찾아보세요.</p>
    <a class="live-cta" href="/">Works로 돌아가기</a>
  </div>
</main>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, '404.html'), html);
}

buildIndex();
PROJECTS.forEach(buildWork);
buildAbout();
buildContact();
buildSitemap();
build404();
console.log(`빌드 완료: index + about + contact + sitemap + 404 + work ${PROJECTS.length}건`);
