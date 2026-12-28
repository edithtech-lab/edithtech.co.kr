// EDITH HOUSE 정적 사이트 생성기 — `node tools/build.js`
// 브랜드·연락처·문구는 SITE 한 곳에서 관리합니다.
const fs = require('fs');
const path = require('path');
const PROJECTS = require('../data/projects.js');
const POSTS = require('./notes').load();

const SITE = {
  brandKo: '이디스하우스',
  brandEn: 'EDITH HOUSE',
  domain: 'https://edithtech.co.kr', // GitHub Pages apex 서빙 — canonical 통일
  email: 'edithtech@edithtech.co.kr',
  corp: '주식회사 이디스',
  bizNo: '889-88-03316',
  address: '경기도 안양시 동안구 엘에스로 92, 20동 234,235호(호계동, 국제유통단지)',
  description: '제품·소재·설비·가공 역량과 제작 사례를 발주처가 확인할 수 있게 정리하고, 견적 문의로 연결하는 제조업 홈페이지를 만듭니다. 제조 B2B를 직접 운영해 온 팀.',
};

const TYPES = [
  { key: 'all', label: '전체' },
  { key: 'brand', label: '브랜드 사이트' },
  { key: 'saas', label: 'SaaS · 플랫폼' },
  { key: 'service', label: '웹 서비스' },
];
const typeLabel = (k) => (TYPES.find((t) => t.key === k) || {}).label || k;

// 가상 브랜드 콘셉트(쇼룸) — cat: mfg 제조·기술 / space 공간·브랜드 / service 서비스 / commerce 커머스
const CONCEPTS = [
  { slug: 'demodandan', name: '단단정밀', tag: '금속 정밀가공 · CNC', cat: 'mfg', fn: '도면 첨부 견적', desc: '품목 표에서 바로 견적으로 — 가공 분야·소재가 폼에 미리 채워집니다.', live: '/showroom/dandan/' },
  { slug: 'demopolyum', name: '폴리움', tag: '플라스틱 사출 · 금형', cat: 'mfg', fn: '사진 중심 소개', desc: '공장 사진이 첫 화면을 채우는 구성. 수지·톤수 범위와 금형 관리까지.', live: '/showroom/polyum/' },
  { slug: 'demouridam', name: '유리담', tag: '복층유리 · 시스템창호', cat: 'mfg', fn: '시공사례 게시판', desc: '현장이 끝나면 담당자가 사진과 글을 직접 올리는 구조.', live: '/showroom/uridam/' },
  { slug: 'demoonbaram', name: '온바람공조', tag: '공조기 · 냉각탑 제조', cat: 'mfg', fn: '용량 계산기', desc: '면적과 발열을 넣으면 필요 용량을 계산하고 모델을 추천합니다.', live: '/showroom/onbaram/' },
  { slug: 'demogowoon', name: '고운랩', tag: '화장품 OEM · ODM', cat: 'mfg', fn: '제형 필터 카탈로그', desc: '찾는 제형만 눌러서 거르는 카탈로그. 샘플 의뢰 흐름까지.', live: '/showroom/gowoon/' },
  { slug: 'demodamun', name: '담은식품', tag: '소스 · 간편식 OEM', cat: 'mfg', fn: '조건표 · 상담 접수', desc: 'MOQ·납기·서류 조건을 표로 먼저 보여주고 레시피 상담을 받습니다.', live: '/showroom/damun/' },
  { slug: 'demomaruflow', name: 'MARU FLOW', tag: '펌프 제조 · 수출', cat: 'mfg', fn: '영문 수출 사이트', desc: '바이어용 영문 구성, duty point 선정표, 수출 서류 안내.', live: '/showroom/maruflow/' },
  { slug: 'demobaroair', name: '바로에어', tag: '집진기 · 환경설비', cat: 'mfg', fn: 'IoT 모니터링 시뮬레이션', desc: '차압·필터 수명을 담당자 화면으로 보는 관리형 구성.', live: '/showroom/baroair/' },
];
const CAT_LABEL = { mfg: '제조 · 기술', space: '공간 · 브랜드', service: '서비스', commerce: '커머스' };

const ROOT = path.join(__dirname, '..');

const favicon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23111214'/%3E%3Cpath d='M6 20 16 9l10 11M6 20h20' fill='none' stroke='%23F4F5F7' stroke-width='3'/%3E%3Crect x='22' y='23' width='5' height='5' fill='%23C7FF4D'/%3E%3C/svg%3E`;

// 트러스 로고 (currentColor — 배경색에 따라 상속)
const LOGO_ROOF = `<svg viewBox="0 0 340 96" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="square"><path d="M8 88h324"/><path d="M12 86 170 14l158 72"/><path d="M170 20v64"/><path d="M100 46v40"/><path d="M240 46v40"/><path d="M102 48 168 84"/><path d="M238 48 172 84"/></g><g fill="currentColor"><path d="M64 22h20v34H64z"/><path d="M59 13h30v10H59z"/></g></svg>`;
const LOGO_LOCKUP = `${LOGO_ROOF}<b>EDITH HOUSE<i aria-hidden="true"></i></b><small>이디스하우스</small>`;

const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const organization = { '@type': 'Organization', '@id': SITE.domain + '/#org', name: SITE.brandKo, alternateName: SITE.brandEn, url: SITE.domain + '/' };
function head({ title, desc, url, ogImage, jsonld, styles = ['/assets/css/site.css'], scripts = [], themeColor = '#111214' }) {
  const isArticle = jsonld?.['@graph']?.some(node => node['@type'] === 'Article');
  const data = jsonld || { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url, inLanguage: 'ko', publisher: organization };
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${isArticle ? 'article' : 'website'}">
<meta property="og:site_name" content="${SITE.brandKo}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary_large_image">
<meta name="robots" content="${url.endsWith('/404.html') ? 'noindex,follow' : 'max-image-preview:large'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE.domain}${ogImage || '/assets/og.jpg'}">
${url === SITE.domain + '/' ? `<meta name="naver-site-verification" content="f3e77496b6d4878d7409f799a75ee908a3a78bed">
<meta name="google-site-verification" content="RKV19GT6FP85DFosy2Nn3CMXGpQz2xvxdB-CUII6pWw">\n` : ''}<meta name="theme-color" content="${themeColor}">
<link rel="icon" href="${favicon}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
${styles.map((src) => `<link rel="stylesheet" href="${src}">`).join('\n')}
${scripts.length ? scripts.map((src) => `<script defer src="${src}"></script>`).join('\n') + '\n' : ''}<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>
</head>
<body>`;
}

// 캡슐 헤더 (Artaud 참고)
function nav(active) {
  const on = (k) => (k === active ? ' class="on"' : '');
  return `
<header class="topbar" id="topbar">
  <div class="topbar-in">
    <a href="/" class="wordmark" aria-label="EDITH HOUSE 홈">${LOGO_LOCKUP}</a>
    <nav class="capsule" aria-label="주 메뉴">
      <a href="/concepts/"${on('concept')}>기능 시안</a>
      <a href="/#services"${on('services')}>제작 범위</a>
      <a href="/industries/manufacturing/"${on('mfg')}>제조업 안내</a>
      <a href="/insights/"${on('insights')}>기술노트</a>
      <a href="/about.html"${on('about')}>소개</a>
    </nav>
    <a class="top-cta" href="/contact.html">견적 문의</a>
    <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="mNav">메뉴</button>
  </div>
</header>
<div class="m-nav" id="mNav" role="dialog" aria-modal="true" aria-label="메뉴">
  <button class="m-close" id="menuClose">닫기 ✕</button>
  <a href="/">홈</a>
  <a href="/concepts/">업종별 시안</a>
  <a href="/#services">제작 범위</a>
  <a href="/industries/manufacturing/">제조업 안내</a>
  <a href="/insights/">기술노트</a>
  <a href="/about.html">소개</a>
  <a href="/contact.html">견적 문의</a>
</div>`;
}

function foot() {
  return `
<footer class="foot">
  <div class="foot-in">
    <div class="foot-brand">
      <div class="wm-foot">${LOGO_LOCKUP}</div>
      <p>제품·설비·가공 역량이 보이는 제조업 홈페이지.<br>제조 B2B를 직접 운영해 온 팀이 만듭니다.</p>
    </div>
    <div class="foot-col">
      <div class="foot-t">메뉴</div>
      <a href="/concepts/">업종별 시안</a>
      <a href="/industries/manufacturing/">제조업 안내</a>
      <a href="/works.html">제작 사례</a>
      <a href="/guides/website-brief/">견적 요청서 양식</a>
      <a href="/insights/">기술노트</a>
      <a href="/about.html">소개</a>
      <a href="/contact.html">견적 문의</a>
    </div>
    <div class="foot-col">
      <div class="foot-t">상담</div>
      <a href="tel:010-2541-1858">010-2541-1858</a>
      <a href="mailto:${SITE.email}">${SITE.email}</a>
      <span>평일 09:00 – 18:00</span>
    </div>
  </div>
  <div class="foot-bar">
    <span>상호 ${SITE.corp} · 사업자등록번호 ${SITE.bizNo} · 주소 ${SITE.address}</span>
    <span><a href="/privacy.html">개인정보처리방침</a> · © ${new Date().getFullYear()} ${SITE.brandEn}. All rights reserved.</span>
  </div>
</footer>
<script>
(function(){
  var tb=document.getElementById('topbar');
  function onScroll(){ tb.classList.toggle('solid', scrollY>24); }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  var btn=document.getElementById('menuBtn'), nav=document.getElementById('mNav'), close=document.getElementById('menuClose');
  if(btn&&nav){
    function open(){ nav.classList.add('open'); btn.setAttribute('aria-expanded','true'); document.body.style.overflow='hidden'; close.focus(); }
    function shut(){ nav.classList.remove('open'); btn.setAttribute('aria-expanded','false'); document.body.style.overflow=''; btn.focus(); }
    btn.addEventListener('click', open);
    close.addEventListener('click', shut);
    nav.addEventListener('click', function(e){ if(e.target.tagName==='A') shut(); });
    addEventListener('keydown', function(e){ if(e.key==='Escape'&&nav.classList.contains('open')) shut(); });
  }
  // 섹션 등장 — 역할별 reveal (reduced-motion이면 아예 적용하지 않음)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
    var soft=document.querySelectorAll('.lbl,.sec-sub,.proc-note,.land-sub');
    var hard=document.querySelectorAll('.sec-h,.story-big,.cap,.scene,.wk,.con,.pstep,.faq,.svc,.frow,.prep-col,.q,.ops,.hand,.finale h2,.finale p,.finale .btn-lime,.land-h');
    soft.forEach(function(el){el.setAttribute('data-rv','soft')});
    hard.forEach(function(el){el.setAttribute('data-rv','')});
    ['.caps','.scenes','.works-g','.con-g','.proc','.svc3','.q-grid','.prep'].forEach(function(s){
      document.querySelectorAll(s).forEach(function(g){[].slice.call(g.children).forEach(function(c,i){c.style.transitionDelay=Math.min(i*80,320)+'ms'})});
    });
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:0,rootMargin:'0px 0px -10% 0px'});
    document.querySelectorAll('[data-rv]').forEach(function(el){io.observe(el)});
  }
})();
</script>`;
}

// 카드 호버 영상 재생 스크립트 (grid 카드용)
const hoverVideoJs = `
<script>
(function(){
  var cards=document.querySelectorAll('.card');
  var touch=matchMedia('(hover: none)').matches;
  function play(c){var v=c.querySelector('video');if(!v)return;if(!v.src)v.src=v.dataset.src;v.play().then(function(){c.querySelector('.media').classList.add('playing')}).catch(function(){})}
  function stop(c){var v=c.querySelector('video');if(!v||!v.src)return;v.pause();v.currentTime=0;c.querySelector('.media').classList.remove('playing')}
  if(touch){var io=new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?play(e.target):stop(e.target)})},{threshold:.6});cards.forEach(function(c){io.observe(c)});}
  else{cards.forEach(function(c){c.addEventListener('mouseenter',function(){play(c)});c.addEventListener('mouseleave',function(){stop(c)})});}
})();
</script>`;

// ---------- Home ----------
// Keep visible answers and the FAQ markup in sync.
const homeFaq = [
  ["제조업 홈페이지 제작 비용은 얼마인가요?","이디스하우스의 홈페이지 제작은 99만 원, 검색설계 포함 제작은 150만 원입니다. 두 금액은 각각 부가세 별도입니다. 두 상품 모두 회사와 제품 소개, 모바일 화면, 전화·이메일 문의 연결을 포함합니다. 제품 수, 도면 첨부나 다국어 같은 추가 기능은 견적 전에 범위를 정합니다."],
  ["검색설계를 추가하면 무엇이 달라지나요?","발주처가 실제로 묻는 질문을 정하고, 답을 제품·가공 조건·사례 페이지에 담습니다. 네이버와 구글에 사이트를 등록하고 검색 색인 상태를 점검합니다. 오픈 때와 60일 후에 같은 질문으로 검색 결과와 AI 답변을 비교해 리포트를 드립니다."],
  ["제품 사진이나 소개 자료가 부족해도 되나요?","주력 품목 한 가지와 거래처가 자주 묻는 질문부터 알려주세요. 인터뷰로 원고를 정리하고 기존 사진의 배경과 색감을 보정할 수 있습니다. 편집 장수와 추가 촬영 비용은 견적 단계에서 안내합니다."],
  ["ChatGPT·Gemini·Claude에 꼭 나오게 해주나요?","특정 답변에 인용되거나 검색 상위에 노출되는 것은 보장할 수 없습니다. 웹 검색을 사용하는 서비스에서 회사명이 언급되는지, 실제로 우리 페이지가 출처로 연결되는지 따로 확인합니다. 같은 질문도 시점에 따라 결과가 달라질 수 있습니다."],
  ["AEO·GEO는 무엇인가요?","AEO는 질문에 대한 답을 찾기 쉽게 만드는 작업이고, GEO는 생성형 검색에서 그 답의 근거를 잘 읽을 수 있도록 정보를 구성하는 작업입니다. 예를 들어 소량 가공을 받는다면 소재별 최소 수량과 예외 조건을 해당 제품 페이지에 함께 적습니다."],
  ["제작 기간은 어떻게 정하나요?","제품 수와 페이지 구성, 사진·원고 준비 상태, 필요한 기능을 확인한 뒤 일정을 안내합니다. 시안 확인일과 수정 횟수, 최종 인계일은 계약 전에 정합니다."],
  ["기존 홈페이지를 일부만 고칠 수도 있나요?","기존 주소와 수정 권한을 먼저 확인합니다. 제품 정보와 주소를 유지하면서 사양표나 견적 문의부터 개선할 수 있는지 검토합니다."],
  ["오픈 후 내용 수정과 검색 점검도 맡길 수 있나요?","검색설계에는 오픈 시점과 60일 후의 점검이 포함됩니다. 그 이후의 재점검, 제품 추가, 관리 화면 구축과 기능 수정은 별도로 협의합니다."],
];
function buildHome() {
  const pageHead = head({
    title: '제조업 홈페이지 제작 | 이디스하우스 EDITH HOUSE',
    desc: '이디스하우스는 제조업 전문 홈페이지 제작사입니다. 제품과 설비, 가공 조건을 발주처가 확인하고 견적을 문의할 수 있도록 구성합니다. 업종별 시안과 제작 비용, 검색설계 범위를 확인하세요.',
    url: SITE.domain + '/',
    themeColor: '#141615',
    styles: ['styles.css', 'v5.css', 'linear.css?v=wh3', 'motion.css?v=mo6', 'showcase.css?v=9'].map((name) => '/assets/home/' + name),
    scripts: ['app.js?v=contact5', 'metrics.js?v=6', 'v5.js?v=sample2', 'motion.js?v=depth1', 'showcase.js?v=2'].map((name) => '/assets/home/' + name),
    jsonld: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization', '@id': SITE.domain + '/#org',
          name: SITE.brandKo, legalName: SITE.corp, alternateName: SITE.brandEn, url: SITE.domain + '/',
          sameAs: ['https://blog.naver.com/dongne_unni'],
          email: SITE.email, telephone: '+82-10-2541-1858', taxID: SITE.bizNo, contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: '+82-10-2541-1858', hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday','Tuesday','Wednesday','Thursday','Friday'], opens: '09:00', closes: '18:00' } },
          description: '제조업 전문 홈페이지 제작. 제품·가공 조건·설비·제작 사례를 발주처가 확인할 수 있게 정리하고, 네이버·구글 검색과 AI 답변(AEO) 대응까지 설계합니다.',
          address: { '@type': 'PostalAddress', streetAddress: '엘에스로 92, 20동 234,235호 (호계동, 국제유통단지)', addressLocality: '안양시 동안구', addressRegion: '경기도', addressCountry: 'KR' },
          areaServed: ['안양시', '군포시', '의왕시', '수원시', '화성시', '수도권'],
          knowsAbout: ['제조업 홈페이지 제작', '공장 홈페이지', 'B2B 웹사이트', '검색엔진 최적화', 'AI 검색 대응'],
        },
        { '@type': 'WebSite', url: SITE.domain + '/', name: SITE.brandKo, alternateName: SITE.brandEn, publisher: { '@id': SITE.domain + '/#org' }, inLanguage: 'ko' },
        {
          '@type': 'Service', name: '제조업 홈페이지 제작', serviceType: '웹사이트 제작',
          provider: { '@id': SITE.domain + '/#org' }, areaServed: '대한민국',
          offers: [
            { '@type': 'Offer', name: '홈페이지 제작', price: '990000', priceCurrency: 'KRW', description: '회사 소개·제품·가공 조건 정리와 견적 문의 동선, 모바일 최적화 포함. VAT 별도.' },
            { '@type': 'Offer', name: '홈페이지 + 검색설계', price: '1500000', priceCurrency: 'KRW', description: '홈페이지 제작 전체에 네이버·구글 검색과 AI 답변 대비, 오픈 60일 후 재점검 리포트 포함. VAT 별도.' },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: homeFaq.map(([name, text]) => ({
            '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text },
          })),
        },
      ],
    },
  });
  const faq = homeFaq.map(([question, answer], index) =>
    `<details${index ? '' : ' open'}><summary>${esc(question)}</summary><p>${esc(answer)}</p></details>`).join('\n');
  const body = fs.readFileSync(path.join(__dirname, 'templates', 'home.html'), 'utf8').replace('{{FAQ}}', faq);
  fs.writeFileSync(path.join(ROOT, 'index.html'), pageHead + '\n' + body);
}

// ---------- Works (실제 작업 그리드) ----------
function buildWorks() {
  const chips = TYPES.map((t) => `<button class="chip${t.key === 'all' ? ' active' : ''}" data-type="${t.key}">${t.label}</button>`).join('\n    ');
  const cards = PROJECTS.map((p) => `
    <a class="card" href="/work/${p.slug}/" data-type="${p.type}">
      <div class="media">
        <img src="/assets/work/${p.slug}/poster.webp" alt="${p.name} 웹사이트" loading="lazy">
        <video muted loop playsinline preload="none" data-src="/assets/work/${p.slug}/scroll.mp4"></video>
      </div>
      <div class="info"><span class="name">${p.name}</span><span class="meta">${p.year}</span></div>
      <div class="tag">${typeLabel(p.type)} · ${p.industry}</div>
    </a>`).join('\n');

  const html = `${head({
    title: `홈페이지 제작 사례 | 제조업·브랜드·웹서비스 — ${SITE.brandKo}`,
    desc: '이디스하우스가 제작하고 운영하는 웹사이트를 소개합니다. 제조업 소재별 사양표와 견적 문의, 브랜드 소개와 웹서비스의 실제 구현 화면을 확인하세요.',
    url: SITE.domain + '/works.html',
  })}
${nav('works')}
<main><div class="wn">
  <div class="page-head">
    <h1 class="page-title">Works <span class="count" id="count">${PROJECTS.length}</span></h1>
    <p class="page-sub">직접 제작해 운영하는 프로젝트입니다. 제조업 사례에서 <a class="resource-link" href="/work/edithplastic/">소재별 견적 문의</a>와 <a class="resource-link" href="/work/edithplasticcom/">다국어 제품 소개</a>를 살펴보세요.</p>
    <div class="chips">
    ${chips}
    </div>
  </div>
  <div class="grid" id="grid">
${cards}
  </div>
</div></main>
${foot()}
<script>
(function(){
  var chips=document.querySelectorAll('.chip'),cards=document.querySelectorAll('.card'),count=document.getElementById('count');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(x){x.classList.remove('active')});c.classList.add('active');
    var t=c.dataset.type,n=0;
    cards.forEach(function(k){var show=t==='all'||k.dataset.type===t;k.classList.toggle('hidden',!show);if(show)n++});
    count.textContent=n;
  })});
})();
</script>
${hoverVideoJs}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'works.html'), html);
}

// ---------- Concept Lab (/concepts/) ----------
function buildConcepts() {
  const cats = [...new Set(CONCEPTS.map((c) => c.cat))];
  const chips = [`<button class="chip active" data-cat="all">전체 <small>${CONCEPTS.length}</small></button>`]
    .concat(cats.map((k) => `<button class="chip" data-cat="${k}">${CAT_LABEL[k]} <small>${CONCEPTS.filter((c) => c.cat === k).length}</small></button>`)).join('\n    ');
  const cards = CONCEPTS.map((c) => `
    <a class="card" href="${c.live}" target="_blank" rel="noopener" data-cat="${c.cat}">
      <div class="laptop"><div class="media">

        <img src="/assets/work/${c.slug}/poster.webp" alt="${c.name} 콘셉트 사이트" loading="lazy">
        <video muted loop playsinline preload="none" data-src="/assets/work/${c.slug}/scroll.mp4"></video>
      </div></div>
      <div class="info"><span class="name">${c.name}</span><span class="meta">${c.tag}</span></div>
      <div class="fn-row"><span class="fn">${c.fn}</span></div>
      <div class="tag">${c.desc}</div>
    </a>`).join('\n');

  const html = `${head({
    title: `제조업 홈페이지 기능 시안 | 도면 견적·사양표·계산기 — ${SITE.brandKo}`,
    desc: '정밀 가공, 산업 설비, 소재 등 업종별 홈페이지 시안과 견적 문의·제품 탐색 기능을 둘러보세요.',
    url: SITE.domain + '/concepts/',
  })}
${nav('concept')}
<main><div class="wn">
  <div class="page-head">
    <h1 class="page-title">업종별 홈페이지 시안 <span class="count" id="count">${CONCEPTS.length}</span></h1>
    <p class="page-sub">가상 브랜드로 만든 기능 시안입니다. 견적 문의와 용량 계산기를 직접 써보세요. 디자인을 먼저 보려면 <a class="resource-link" href="/#concepts">업종별 첫 화면 12종</a>을 확인하세요.</p>
    <div class="chips">
    ${chips}
    </div>
  </div>
  <div class="grid demo-grid" id="grid">
${cards}
  </div>
</div></main>
${foot()}
<script>
(function(){
  var chips=document.querySelectorAll('.chip'),cards=document.querySelectorAll('.card'),count=document.getElementById('count');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(x){x.classList.remove('active')});c.classList.add('active');
    var t=c.dataset.cat,n=0;
    cards.forEach(function(k){var show=t==='all'||k.dataset.cat===t;k.classList.toggle('hidden',!show);if(show)n++});
    count.textContent=n;
  })});
})();
</script>
${hoverVideoJs}
</body>
</html>
`;
  const dir = path.join(ROOT, 'concepts');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// ---------- 제조업 상세 (/industries/manufacturing/) ----------
function buildManufacturing() {
  const url = SITE.domain + '/industries/manufacturing/';
  const title = `제조업 홈페이지 제작 | 제품 사양표·도면 첨부 견적 — ${SITE.brandKo}`;
  const desc = '제조업 홈페이지 제작은 99만 원, 검색설계 포함은 150만 원입니다(부가세 별도). 도면 첨부는 별도 견적입니다. 제품 사양표와 문의 양식 예시로 필요한 기능을 정해 보세요.';
  const html = `${head({
    title, desc, url,
    jsonld: {
      '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc,
      url, inLanguage: 'ko', publisher: organization,
      mainEntity: { '@type': 'Service', name: '제조업 홈페이지 제작', url,
        provider: { '@id': organization['@id'] }, description: desc },
    },
    ogImage: '/assets/work/edithplastic/poster.jpg',
  })}
${nav('mfg')}
<main>
  <div class="ind-hero"><div class="wn">
    <span class="lbl">Industry — Manufacturing</span>
    <h1>공장 홈페이지에<br>무엇을 담아야 할까요?</h1>
    <p class="lead">가공 업체는 소재·최대 치수·수량을, 장비 제조사는 모델별 성능과 사용 조건을 먼저 보여주세요. 사양표 바로 아래에 해당 제품을 문의할 방법을 두면 발주처가 무엇을 보내야 할지 알 수 있습니다.</p>
    <div class="cta-row" style="display:flex;gap:12px;flex-wrap:wrap">
      <a class="btn-lime" href="/#contact">제작 상담하기</a>
      <a class="btn-ghost" href="/guides/website-check/">리뉴얼 전 무료 자가진단 8문항</a>
      <a class="btn-ghost" href="/concepts/">기능 시안 ${CONCEPTS.length}종 보기</a>
    </div>
  </div></div>

  <div class="land-sec"><div class="wn">
    <h2 class="land-h"><span>01</span>발주처는 전화를 걸기 전에, 먼저 확인합니다</h2>
    <p class="land-sub">주력 제품 하나를 골라 아래 다섯 가지 질문에 답해 보세요. 소재나 가공 방식에 따라 달라지는 수치는 조건과 함께 적습니다.</p>
    <div class="q-grid">
      <div class="q"><i>01</i><b>"이 품목을 하는 곳인가"</b><span>품목별 제품 소개와 사양표</span></div>
      <div class="q"><i>02</i><b>"우리 규격이 되는가"</b><span>소재·규격·공차가 적힌 스펙</span></div>
      <div class="q"><i>03</i><b>"설비는 갖췄는가"</b><span>장비명·규격·대수 목록</span></div>
      <div class="q"><i>04</i><b>"믿을 만한가"</b><span>인증·특허·시험성적서</span></div>
      <div class="q"><i>05</i><b>"납품해 봤는가"</b><span>실적과 적용 사례</span></div>
      <div class="q q-punch"><b>이 대답을<br>홈페이지가 하게 하세요.</b><span>전화와 명함만으로는 다 전할 수 없습니다.</span></div>
    </div>
  </div></div>

  <div class="land-sec"><div class="wn">
    <h2 class="land-h"><span>02</span>제품에 따라 견적에 필요한 정보가 다릅니다</h2>
    <div class="vs">
      <div class="vs-col">
        <div class="vs-t">가공 업체 · 도면으로 문의할 때</div>
        <ul><li>평판 기준으로 가능한 소재와 두께를 씁니다.</li><li>최대 외형과 가공 공차의 적용 조건을 구분합니다.</li><li>도면과 함께 수량, 중요 치수, 희망 수령일을 받습니다.</li><li><a class="resource-link" href="/work/edithplastic/">자체 운영 사례 · 이디스CNC 소재별 견적 문의</a></li><li><a class="resource-link" href="/insights/machining-capacity/">가공 범위를 표로 정리하는 방법</a></li></ul>
      </div>
      <div class="vs-col is-us">
        <div class="vs-t">장비 제조사 · 모델을 고를 때</div>
        <ul><li>용도, 성능 범위, 설치 조건을 같은 단위로 표시합니다.</li><li>예를 들어 펌프라면 유량과 양정을 한 쌍으로 보여줍니다.</li><li>해당 모델명과 사용 조건을 함께 문의하게 합니다.</li><li><a class="resource-link" href="/insights/pump-flow-head/">펌프 유량과 양정을 읽는 방법</a></li><li><a class="resource-link" href="/insights/mobile-spec-table/">휴대폰에서 사양표를 보여주는 방법</a></li></ul>
      </div>
    </div>
    <div class="proof">
      <figure>
        <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>시안 — 도면 첨부 견적 폼</span></div><img src="/assets/work/demodandan/feat1.webp" width="1280" height="800" style="height:auto" alt="도면 첨부 견적 폼 시안" loading="lazy"></div>
        <figcaption>도면 첨부 기능은 별도 견적입니다. 문의 화면에 허용 파일 형식과 용량을 미리 알려 주세요.</figcaption>
      </figure>
      <figure>
        <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>시안 — 제품 사양표</span></div><img src="/assets/work/demouridam/feat1.webp" width="1280" height="800" style="height:auto" alt="제품 사양표 시안" loading="lazy"></div>
        <figcaption>구성·최대 치수·용도를 표로 — 발주 담당자가 찾는 순서대로 배치합니다.</figcaption>
      </figure>
    </div>
  </div></div>

  <div class="land-sec"><div class="wn">
    <h2 class="land-h"><span>03</span>업종이 다르면 화면도, 기능도 달라야 합니다</h2>
    <p class="land-sub">가상 브랜드로 구현한 기능 시안 ${CONCEPTS.length}종입니다. 화면 구성을 먼저 비교하려면 <a class="resource-link" href="/#concepts">업종별 첫 화면 시안 12종</a>을 보세요.</p>
    <div class="grid demo-grid">
      ${CONCEPTS.map((c) => `
      <a class="card" href="${c.live}" target="_blank" rel="noopener">
        <div class="laptop"><div class="media">
          <span class="demo-badge">Concept · 가상 브랜드</span>
          <img src="/assets/work/${c.slug}/poster.webp" alt="${c.name} 시안" loading="lazy">
          <video muted loop playsinline preload="none" data-src="/assets/work/${c.slug}/scroll.mp4"></video>
        </div></div>
        <div class="info"><span class="name">${c.name}</span><span class="meta">${c.tag}</span></div>
        <div class="fn-row"><span class="fn">${c.fn}</span></div>
      </a>`).join('\n')}
    </div>
    <p class="land-more">원하는 업종이 없나요? 상담 때 말씀해 주시면 그 업종의 구성안을 먼저 그려드립니다.</p>
  </div></div>

  <div class="land-sec"><div class="wn">
    <h2 class="land-h"><span>04</span>제조업 홈페이지 제작비에 무엇이 포함되나요?</h2>
    <p class="land-sub">두 상품 모두 부가세 별도입니다. 제품 수와 필요한 기능에 따라 최종 견적이 달라집니다. <a class="resource-link" href="/insights/manufacturing-website-cost/">기술노트에서 견적서 비교 방법 보기</a></p>
    <div class="pkg3">
      <div class="p-card">
        <div class="p-for">제품과 문의 방법을 알리고 싶다면</div><div class="p-name">홈페이지 제작</div>
        <div class="p-price">99만 원</div>
        <ul><li>회사·제품·가공 분야 소개</li><li>모바일에 맞춘 화면</li><li>전화·이메일 견적 문의 연결</li></ul>
      </div>
      <div class="p-card p-hot">
        <div class="p-for">검색 결과와 AI 답변을 확인하려면</div><div class="p-name">제작 + 검색설계</div>
        <div class="p-price">150만 원</div>
        <ul><li>홈페이지 제작 전체 포함</li><li>구매 질문별 페이지 구성과 네이버·구글 등록 및 점검</li><li>오픈 시점과 60일 후 검색·AI 답변 비교 리포트</li></ul>
      </div>
      <div class="p-card">
        <div class="p-for">추가 기능이 필요하다면</div><div class="p-name">선택 기능</div>
        <div class="p-price">별도 견적</div>
        <ul><li>도면 첨부와 자동 알림</li><li>다국어 페이지와 해외 바이어 문의</li><li>관리 화면, 결제와 배송 연동</li></ul>
      </div>
    </div>
    <p class="pkg-note">검색 순위와 AI 답변 노출은 보장하지 않습니다. 도메인과 호스팅 갱신비, 인계 범위, 오픈 후 수정 조건은 계약 전에 확인합니다.</p>
    <div class="work-actions">
      <a class="btn-lime" href="/guides/website-brief/">견적 요청서 작성하기</a>
      <a class="btn-ghost" href="/#pricing">상품별 포함 항목 비교</a>
    </div>
  </div></div>

  <div class="land-sec" style="border-bottom:0"><div class="wn">
    <h2 class="land-h"><span>05</span>자주 묻는 질문</h2>
    <div class="faq">
      <details open><summary>견적 문의에 도면을 첨부할 수 있나요?</summary><p>네. 기본 제작에는 전화·이메일 연결이 포함됩니다. 홈페이지에서 파일을 직접 받는 기능은 검색설계 상품을 선택해도 별도 견적입니다. 예를 들어 “표준품은 모델명과 수량만 받고, 주문품은 PDF나 STEP 도면을 첨부할 수 있게 해 주세요”라고 요청서에 적어 주세요. 파일당 용량, 열람 담당자와 삭제 시점은 제작 전에 정합니다. 첫 상담에는 실제 도면을 보내지 않으셔도 됩니다.</p></details>
      <details><summary>사진이나 카탈로그 같은 자료가 없습니다.</summary><p>괜찮습니다. 담당자 인터뷰로 품목·설비·실적을 정리해 원고를 함께 만듭니다. 보유 사진은 보정해서 쓰고, 새 촬영이 필요하면 방안을 제안합니다.</p></details>
      <details><summary>제품 10종에 규격이 3개씩이면 등록 비용은 어떻게 정하나요?</summary><p>제품 10개에 규격표를 붙일지, 규격별로 30개의 상세 주소와 사진을 만들지 먼저 정합니다. 제품 수 외에 사양표 입력, 도면 첨부, 다국어 원고 작업을 나눠서 견적을 비교하세요.</p></details>
      <details><summary>기존 홈페이지에서 일부만 고칠 수 있나요?</summary><p>현재 주소와 관리 권한, 수정할 곳을 확인한 뒤 안내합니다. 주소를 바꿔야 한다면 <a class="resource-link" href="/insights/product-url-migration/">기존 제품 링크의 이전 방법</a>도 정합니다.</p></details>
      <details><summary>설비나 거래처는 일부만 공개하고 싶습니다.</summary><p>공개 범위는 항목별로 함께 정합니다. 수치는 범위로 쓰고, 민감한 거래처는 업종으로만 적는 방법도 있습니다.</p></details>
      <details><summary>완성 후 수정은 어떻게 하나요?</summary><p>직접 제품을 올리려면 관리 화면과 교육 범위를 견적에 넣어주세요. 수정 담당자, 무상 대응 기간과 별도 작업 비용은 계약 전에 정합니다.</p></details>
    </div>
  </div></div>
</main>

<section class="finale">
  <h2>어떤 공장의 홈페이지가<br>필요하세요?</h2>
  <p>품목과 현재 상황을 간단히 적어 보내주시면, 구성안과 함께 회신드립니다.</p>
  <a class="btn-lime" href="/#contact">홈페이지 제작 상담하기</a>
  <span class="mail">또는 <a href="mailto:${SITE.email}">${SITE.email}</a></span>
</section>
${foot()}
${hoverVideoJs}
</body>
</html>
`;
  const dir = path.join(ROOT, 'industries', 'manufacturing');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// ---------- Work 상세 ----------
function buildWork(p, i) {
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const metaCells = [
    ['Status', '자체 제작 · 운영'],
    ['Client', p.client],
    ['Type', `${typeLabel(p.type)} · ${p.industry}`],
    ['Scope', p.scope.join(', ')],
    ['Year', p.year],
  ];
  if (p.stack && p.stack.length) metaCells.push(['Stack', p.stack.join(' · ')]);
  metaCells.push(['Live', `<a href="${p.url}" target="_blank" rel="noopener">${p.urlLabel} ↗</a>`]);

  const html = `${head({
    title: `${p.name} | ${p.industry} 홈페이지 제작 사례 — ${SITE.brandKo}`,
    desc: p.tagline,
    url: `${SITE.domain}/work/${p.slug}/`,
    ogImage: `/assets/work/${p.slug}/poster.jpg`,
  })}
${nav('works')}
<main><div class="wn">
  <article class="work">
    <a class="back" href="/works.html">← Works</a>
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
` : ''}    <div class="work-actions">
      <a class="btn-lime" href="/#contact">우리 회사 홈페이지 상담</a>
      <a class="btn-ghost" href="${p.url}" target="_blank" rel="noopener">운영 사이트 보기 ↗</a>
    </div>
    <nav class="work-nav">
      <a href="/work/${prev.slug}/"><span class="dir">← Prev</span>${prev.name}</a>
      <a href="/work/${next.slug}/" style="text-align:right"><span class="dir">Next →</span>${next.name}</a>
    </nav>
  </article>
</div></main>
${foot()}
</body>
</html>
`;
  const dir = path.join(ROOT, 'work', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

// ---------- About ----------
function buildAbout() {
  const html = `${head({
    title: `이디스하우스 소개 | 제조업 홈페이지 제작사 EDITH HOUSE`,
    desc: SITE.description,
    url: SITE.domain + '/about.html',
    jsonld: { '@context': 'https://schema.org', '@type': 'AboutPage', name: '이디스하우스 소개', url: SITE.domain + '/about.html', about: { '@id': SITE.domain + '/#org' } },
  })}
${nav('about')}
<main><div class="wn">
  <div class="prose">
    <h1>직접 만들어 운영해 본 팀이,<br>당신의 사이트를 만듭니다.</h1>
    <p class="lead">${SITE.brandKo}는 남의 사이트만 만드는 에이전시가 아닙니다. 브랜드 사이트, 결제가 붙는 SaaS, AI 웹서비스를 직접 만들어 지금도 운영하고 있습니다. 그래서 "만들고 끝"이 아니라, 오픈 이후 운영에서 무엇이 중요한지 알고 설계합니다.</p>

    <h2>What we do</h2>
    <div class="svc-list">
      <div class="svc"><div class="t">기업 · 서비스 사이트</div><div class="d">회사와 서비스를 소개하고 문의로 이어지는 사이트. 제조업 B2B는 특히 깊게 다룹니다.</div></div>
      <div class="svc"><div class="t">브랜드 · 커머스</div><div class="d">브랜드 전략과 카피부터 디자인·개발까지. 보여주는 사이트가 아니라 팔리는 사이트를 만듭니다.</div></div>
      <div class="svc"><div class="t">웹서비스 · 웹앱</div><div class="d">회원, 결제, AI 연동, 데이터 시각화 — 아이디어를 실제로 돌아가는 제품으로 완결합니다.</div></div>
      <div class="svc"><div class="t">운영 · 성장</div><div class="d">검색설계, 분석 설정과 오픈 후 운영은 필요한 항목을 정해 견적에 반영합니다.</div></div>
    </div>

    <h2>How we work</h2>
    <div class="steps">
      <div class="step"><div><div class="t">인터뷰 · 기획</div><div class="d">사업과 고객을 정의하고, 페이지 구조와 전환 동선을 설계합니다.</div></div></div>
      <div class="step"><div><div class="t">콘텐츠 · 디자인</div><div class="d">원고를 함께 만들고, 브랜드 톤에 맞는 화면을 데스크톱·모바일로 설계합니다.</div></div></div>
      <div class="step"><div><div class="t">제작 · 연결</div><div class="d">결제, 인증, AI 등 필요한 기능을 붙여 실제로 동작하는 제품으로 만듭니다.</div></div></div>
      <div class="step"><div><div class="t">검수 · 인계</div><div class="d">기기별 검수와 인계를 진행합니다. 네이버·구글 등록과 색인 점검은 <a class="resource-link" href="/#pricing">검색설계 포함 상품</a>에서 진행합니다.</div></div></div>
    </div>

    <h2>Company</h2>
    <p>${SITE.corp} · ${SITE.address}</p>
  </div>
</div></main>
${foot()}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'about.html'), html);
}

// ---------- Contact ----------
function buildContact() {
  const html = `${head({
    title: `제조업 홈페이지 제작 상담 · 연락처 — ${SITE.brandKo}`,
    desc: '제조업 홈페이지 신규 제작, 리뉴얼과 검색설계 상담을 신청하세요. 주력 품목과 자주 받는 질문으로 시작합니다. 전화 상담은 평일 오전 9시부터 오후 6시까지입니다.',
    url: SITE.domain + '/contact.html',
    jsonld: { '@context': 'https://schema.org', '@type': 'ContactPage', name: '이디스하우스 문의', url: SITE.domain + '/contact.html', about: { '@id': SITE.domain + '/#org' } },
  })}
${nav('contact')}
<main><div class="wn">
  <div class="prose">
    <h1>홈페이지 제작 상담</h1>
    <p class="lead">주력 품목 한 가지와 거래처의 질문을 알려주세요. 예를 들어 “소형 펌프를 판매합니다. 유량으로 제품을 고르고 견적을 문의할 수 있을까요?”처럼 적으시면 됩니다. 전화 상담은 평일 09:00–18:00에 가능합니다.</p>

    <p><a class="btn-lime" href="/#contact">온라인 상담 접수</a></p>
    <p>문의 전에 <a class="resource-link" href="/#pricing">제작 비용과 포함 범위</a>를 확인하거나 <a class="resource-link" href="/guides/website-brief/">견적 요청서 양식</a>으로 필요한 기능을 정리해 보세요.</p>

    <h2>연락처와 사업자 정보</h2>
    <div class="contact-rows">
      <div class="contact-row"><div class="k">Phone</div><div><a href="tel:010-2541-1858">010-2541-1858</a></div></div>
      <div class="contact-row"><div class="k">Email</div><div><a href="mailto:${SITE.email}">${SITE.email}</a></div></div>
      <div class="contact-row"><div class="k">Company</div><div>${SITE.corp}</div></div>
      <div class="contact-row"><div class="k">Address</div><div>${SITE.address}</div></div>
      <div class="contact-row"><div class="k">Biz No.</div><div>${SITE.bizNo}</div></div>
    </div>
  </div>
</div></main>
${foot()}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'contact.html'), html);
}

// ---------- Insights (기술자료) ----------
function buildInsights() {
  require('./insights')({ ROOT, SITE, POSTS, head, nav, foot });
}

// ---------- Privacy (개인정보처리방침) ----------
function buildPrivacy() {
  const html = `${head({
    title: `개인정보처리방침 — ${SITE.brandKo}`,
    desc: `${SITE.corp}의 개인정보처리방침입니다.`,
    url: SITE.domain + '/privacy.html',
  })}
${nav('')}
<main><div class="wn">
  <div class="prose prose-legal">
    <h1>개인정보처리방침</h1>
    <p class="lead">${SITE.corp}(이하 "회사")는 「개인정보 보호법」에 따라 정보주체의 개인정보를 보호하고 관련 고충을 신속하게 처리하기 위해 다음과 같이 개인정보처리방침을 둡니다.</p>

    <h2>1. 처리 목적과 수집 항목</h2>
    <p>회사는 홈페이지 제작 상담 문의의 접수와 회신을 위해 아래 개인정보를 수집·이용합니다. 그 외 목적으로 이용하지 않습니다.</p>
    <ul>
      <li><b>필수</b> — 회사명, 회신 이메일, 문의 내용</li>
      <li><b>선택</b> — 연락처(전화번호), 현재 홈페이지 주소</li>
    </ul>

    <h2>2. 보유 및 이용 기간</h2>
    <p>수집한 개인정보는 문의 처리 완료 후 1년간 보관한 뒤 지체 없이 파기합니다. 다만 계약이 체결되는 경우 계약·거래 기록은 관련 법령(국세기본법 등)에 따라 5년간 보관할 수 있습니다.</p>

    <h2>3. 처리 위탁 및 국외 이전</h2>
    <p>문의 접수는 Google LLC의 서비스(Google Apps Script·Google Sheets)를 통해 처리·보관됩니다. 이에 따라 입력하신 정보는 <b>문의를 제출하는 시점에 정보통신망을 통해</b> Google LLC(미국)의 서버로 전송·보관되며, 이전되는 항목은 제1항의 수집 항목과 같고 보유 기간은 제2항을 따릅니다. 이전받는 자의 연락처: Google LLC 개인정보 문의(policies.google.com/privacy). 국외 이전을 원하지 않는 경우 웹폼 대신 이메일·전화로 문의하실 수 있습니다.</p>

    <h2>4. 제3자 제공</h2>
    <p>회사는 정보주체의 동의 또는 법령의 근거 없이 개인정보를 제3자에게 제공하지 않습니다.</p>

    <h2>5. 파기 절차 및 방법</h2>
    <p>보유 기간이 경과하거나 처리 목적이 달성된 개인정보는 재생할 수 없는 방법으로 지체 없이 삭제합니다.</p>

    <h2>6. 정보주체의 권리</h2>
    <p>정보주체는 언제든지 자신의 개인정보에 대한 열람·정정·삭제·처리정지 및 동의 철회를 요구할 수 있으며, 법정대리인이나 위임받은 자를 통해서도 행사할 수 있습니다. 아래 연락처로 요청하시면 지체 없이 조치합니다.</p>

    <h2>7. 안전성 확보 조치</h2>
    <p>회사는 개인정보가 저장된 계정에 대한 접근 권한을 최소 인원으로 제한하고, 접근 수단(비밀번호·2단계 인증)을 안전하게 관리합니다.</p>

    <h2>8. 개인정보 보호책임자</h2>
    <p>책임자: 대표 신창엽<br>이메일: <a href="mailto:${SITE.email}">${SITE.email}</a> · 전화: <a href="tel:010-2541-1858">010-2541-1858</a></p>
    <p>열람 청구의 접수·처리는 위 보호책임자가 담당합니다. 개인정보 침해에 대한 신고·상담은 개인정보침해신고센터(privacy.kisa.or.kr, 국번 없이 118) 또는 개인정보분쟁조정위원회(kopico.go.kr, 1833-6972)에 문의할 수 있습니다.</p>

    <h2>9. 방문 통계와 거부 방법</h2>
    <p>회사는 홈페이지 첫 페이지에서 Google Analytics 4를 이용해 전단과 안내서의 유입, 시안 열람·선택, 화면을 본 시간과 상담 버튼 이용을 집계합니다. 방문 시 쿠키 기반 브라우저 식별자와 기기·접속 정보, 해당 이용 기록이 Google LLC(미국)에 전송되어 처리됩니다. 상담 양식에 입력한 상호·이메일·전화번호·문의 본문은 분석 이벤트에 담지 않습니다. 광고 개인 최적화와 Google 신호 데이터는 사용하지 않습니다.</p>
    <p>방문 통계 쿠키의 설정 기간은 90일입니다. 홈페이지 하단의 ‘방문 통계 끄기’로 이후 측정을 거부하거나 브라우저에서 쿠키를 차단·삭제할 수 있습니다. 통계를 꺼도 신청에 영향이 없습니다. <a href="https://policies.google.com/technologies/partner-sites?hl=ko" rel="noopener" target="_blank">Google의 데이터 처리 안내</a></p>
    <h2>10. 시행일</h2>
    <p>최초 시행일은 2026년 12월 10일입니다. 방문 통계 관련 내용은 2026년 12월 16일부터 적용합니다.</p>
  </div>
</div></main>
${foot()}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'privacy.html'), html);
}

// ---------- sitemap / 404 ----------
function buildSitemap() {
  const urls = ['/', '/works.html', '/concepts/', '/industries/manufacturing/', '/guides/website-brief/', '/guides/website-check/', '/insights/', ...POSTS.map((p) => `/insights/${p.slug}/`), '/about.html', '/contact.html', '/privacy.html', ...PROJECTS.map((p) => `/work/${p.slug}/`)];
  // Only date releases with a verified content or link change. Never use the clock at build time.
  const dates = new Map(['/', '/works.html', '/concepts/', '/industries/manufacturing/', '/guides/website-brief/', '/guides/website-check/', '/about.html', '/contact.html',
    ...PROJECTS.map(p => `/work/${p.slug}/`)].map(url => [url, '2026-12-27']));
  for (const url of ['/', '/industries/manufacturing/']) dates.set(url, '2026-12-28');
  for (const post of POSTS) dates.set(`/insights/${post.slug}/`, [post.modified || post.date, '2026-12-27'].sort().pop());
  dates.set('/insights/', POSTS.map(p => dates.get(`/insights/${p.slug}/`)).sort().pop());
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE.domain}${u}</loc>${dates.has(u) ? `<lastmod>${dates.get(u)}</lastmod>` : ''}</url>`).join('\n')}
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
${nav('')}
<main><div class="wn">
  <div class="prose">
    <h1>페이지를 찾을 수 없습니다.</h1>
    <p class="lead">주소가 바뀌었거나 삭제된 페이지입니다. 홈에서 다시 찾아보세요.</p>
    <a class="btn-lime" href="/">홈으로 돌아가기</a>
  </div>
</div></main>
${foot()}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, '404.html'), html);
}

if (process.argv.includes('--insights-only')) {
  buildInsights();
  buildSitemap();
  console.log('기술노트 빌드 완료', POSTS.length);
  return;
}

buildHome();
require('./brief')({ ROOT, SITE, head, nav, foot, organization });
require('./website-check')({ ROOT, SITE, head, nav, foot, organization, esc });
buildInsights();
buildPrivacy();
buildWorks();
buildConcepts();
buildManufacturing();
PROJECTS.forEach(buildWork);
buildAbout();
buildContact();
buildSitemap();
build404();
console.log(`빌드 완료: home + works + concepts(${CONCEPTS.length}) + manufacturing + about + contact + sitemap + 404 + work ${PROJECTS.length}건`);
