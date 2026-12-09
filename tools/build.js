// EDITH HOUSE 정적 사이트 생성기 — `node tools/build.js`
// 브랜드·연락처·문구는 SITE 한 곳에서 관리합니다.
const fs = require('fs');
const path = require('path');
const PROJECTS = require('../data/projects.js');

const SITE = {
  brandKo: '이디스하우스',
  brandEn: 'EDITH HOUSE',
  domain: 'https://edithtech.co.kr', // GitHub Pages apex 서빙 — canonical 통일
  email: 'edithtech@edithtech.co.kr',
  corp: '주식회사 이디스테크',
  bizNo: '889-88-03316',
  address: '서울특별시 금천구 두산로 70, A동 13층 1308-3호',
  description: '제품·소재·설비·가공 역량과 제작 사례를 발주처가 확인할 수 있게 정리하고, 견적 문의로 연결하는 제조업 홈페이지를 만듭니다. 제조 B2B를 직접 운영해 온 팀.',
  pricing: null, // 가격 확정 시 { basic, multilang, commerce } — 제조업 상세에 노출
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

const favicon = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23111214'/%3E%3Ctext x='8' y='23' font-family='Helvetica,Arial' font-weight='800' font-size='19' fill='%23F4F5F7'%3EE%3C/text%3E%3Ccircle cx='24' cy='21' r='3' fill='%23C7FF4D'/%3E%3C/svg%3E`;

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
<meta name="theme-color" content="#111214">
<link rel="icon" href="${favicon}">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="/assets/css/site.css">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>
<body>`;
}

// 캡슐 헤더 (Artaud 참고)
function nav(active) {
  const on = (k) => (k === active ? ' class="on"' : '');
  return `
<header class="topbar" id="topbar">
  <div class="topbar-in">
    <a href="/" class="wordmark" aria-label="EDITH HOUSE 홈">EDITH&thinsp;HOUSE<i>.</i></a>
    <nav class="capsule" aria-label="주 메뉴">
      <a href="/concepts/"${on('concept')}>업종별 시안</a>
      <a href="/#services"${on('services')}>제작 범위</a>
      <a href="/industries/manufacturing/"${on('mfg')}>제조업 안내</a>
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
  <a href="/about.html">소개</a>
  <a href="/contact.html">견적 문의</a>
</div>`;
}

function foot() {
  return `
<footer class="foot">
  <div class="foot-in">
    <div class="foot-brand">
      <div class="wm-foot">EDITH&thinsp;HOUSE<i>.</i></div>
      <p>제품·설비·가공 역량이 보이는 제조업 홈페이지.<br>제조 B2B를 직접 운영해 온 팀이 만듭니다.</p>
    </div>
    <div class="foot-col">
      <div class="foot-t">메뉴</div>
      <a href="/concepts/">업종별 시안</a>
      <a href="/industries/manufacturing/">제조업 안내</a>
      <a href="/about.html">소개</a>
      <a href="/contact.html">견적 문의</a>
    </div>
    <div class="foot-col">
      <div class="foot-t">상담</div>
      <a href="mailto:${SITE.email}">${SITE.email}</a>
      <span>평일 09:00 – 18:00</span>
    </div>
  </div>
  <div class="foot-bar">
    <span>상호 ${SITE.corp} · 사업자등록번호 ${SITE.bizNo} · 주소 ${SITE.address}</span>
    <span>© ${new Date().getFullYear()} ${SITE.brandEn}. All rights reserved.</span>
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
function buildHome() {
  // 히어로 릴 — 시안 포스터가 흐르는 쇼케이스 (두 그룹 복제로 무한 루프, 복제분은 aria-hidden)
  const reelRow = (list, cls) => {
    const group = (hidden) => `<div class="reel-h"${hidden ? ' aria-hidden="true"' : ''}>${list.map((c) =>
      `<a class="reel-card" href="${c.live}" target="_blank" rel="noopener"${hidden ? ' tabindex="-1"' : ''} aria-label="${c.name} 시안 열기"><img src="/assets/work/${c.slug}/poster.webp" alt="" loading="eager"><span class="rc-name">${c.name} · ${c.fn}</span></a>`).join('')}</div>`;
    return `<div class="reel ${cls}">${group(false)}${group(true)}</div>`;
  };
  const reel = `<div class="hero-reel">${reelRow(CONCEPTS.slice(0, 4), 'r1')}${reelRow(CONCEPTS.slice(4), 'r2')}</div>`;
  const selected = [
    { slug: 'dude', name: '두드브루어리', ind: 'F&B · 양조', scope: '브랜드 사이트 · 카피 · 개발', wide: true },
    { slug: 'brandchecker', name: '브랜드체커', ind: '리걸테크 SaaS', scope: '서비스 기획 · 풀스택 · 결제' },
    { slug: 'sonsujor', name: '손수저', ind: 'AI 웹서비스', scope: '기획 · AI 연동 · 결제' },
    { slug: 'godnyotti', name: '갓뇨띠', ind: '금융 데이터 뷰어', scope: '데이터 설계 · 차트 UI', wide: true },
  ];
  const picks = CONCEPTS.filter((c) => ['demodandan', 'demogowoon', 'demouridam', 'demoonbaram'].includes(c.slug));

  const html = `${head({
    title: `${SITE.brandKo} ${SITE.brandEn} — 웹사이트 제작 에이전시`,
    desc: SITE.description,
    url: SITE.domain + '/',
    jsonld: {
      '@context': 'https://schema.org', '@type': 'Organization',
      name: SITE.corp, alternateName: SITE.brandEn, url: SITE.domain + '/', email: SITE.email, taxID: SITE.bizNo,
      address: { '@type': 'PostalAddress', streetAddress: '두산로 70, A동 13층 1308-3호', addressLocality: '금천구', addressRegion: '서울특별시', postalCode: '08584', addressCountry: 'KR' },
    },
  })}
${nav('home')}
<main>

  <section class="hero">
    <h1>견적이 도착하는<br>제조업 홈페이지</h1>
    <p class="lead">제품·소재·설비·가공 역량과 제작 사례를 발주처가 확인할 수 있게 정리합니다.<br>제조 B2B를 직접 운영해 온 팀이 만듭니다.</p>
    <div class="cta-row">
      <a class="btn-lime" href="/contact.html">견적 상담하기</a>
      <a class="btn-ghost" href="/concepts/">업종별 시안 보기 →</a>
    </div>
    ${reel}
  </section>

  <section class="lt" id="why"><div class="wn">
    <span class="lbl">왜 필요한가</span>
    <h2 class="sec-h">발주처는 전화를 걸기 전에,<br>홈페이지부터 확인합니다</h2>
    <p class="sec-sub">저희가 제조 B2B를 직접 운영하며 견적 메일함에서 확인한 사실입니다. 발주 담당자는 묻기 전에 아래 다섯 가지를 확인하고 옵니다 — 홈페이지에 이 대답이 없으면 비교 후보에 들지 못합니다.</p>
    <div class="q-grid">
      <div class="q"><i>01</i><b>"이 품목을 하는 곳인가"</b><span>품목별 제품 소개와 사양표</span></div>
      <div class="q"><i>02</i><b>"우리 규격이 되는가"</b><span>소재·규격·공차가 적힌 스펙</span></div>
      <div class="q"><i>03</i><b>"설비는 갖췄는가"</b><span>장비명·규격·대수 목록</span></div>
      <div class="q"><i>04</i><b>"믿을 만한가"</b><span>인증·특허·시험성적서</span></div>
      <div class="q"><i>05</i><b>"납품해 봤는가"</b><span>실적과 적용 사례</span></div>
      <div class="q q-punch"><b>이 대답을<br>홈페이지가 하게 하세요.</b><span>전화와 명함만으로는 다 전할 수 없습니다.</span></div>
    </div>
  </div></section>

  <section id="services" class="lt"><div class="wn">
    <span class="lbl">무엇을 맡기나</span>
    <h2 class="sec-h">맡기실 업무는 세 덩어리입니다</h2>
    <p class="sec-sub">제조업 홈페이지의 중심은 이 세 가지입니다. 기능마다 왜 필요한지, 저희가 무엇을 해 드리는지, 실제 화면은 어떤 모습인지 그대로 보여드립니다.</p>
    <div class="frows">
      <div class="frow">
        <div class="ftx">
          <i class="no">01</i>
          <h3>제품 · 기술 소개 — 회사가 아니라 품목이 먼저 보이게</h3>
          <p class="why">발주 담당자는 대표 인사말을 읽으러 오지 않습니다. 찾는 품목이 있는지, 우리 규격이 되는지를 확인하러 옵니다. 제품 페이지에 사양이 없으면 묻지 않고 다음 업체로 넘어갑니다.</p>
          <p class="do-t">저희가 하는 일</p>
          <ul class="do-list">
            <li>품목별 제품 페이지와 재질·규격·공차 사양표 구성</li>
            <li>설비 목록(장비명·규격·대수)과 인증·시험성적서 정리</li>
            <li>담당자 인터뷰로 원고 초안 작성 — 자료가 없어도 진행됩니다</li>
            <li>공개 범위 조율 — 수치는 범위로, 민감한 거래처는 업종으로만</li>
          </ul>
        </div>
        <figure class="fshot">
          <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>시안 — 제품 사양표</span></div><img src="/assets/work/demouridam/feat1.webp" alt="제품 사양표 화면 예시" loading="lazy"></div>
          <figcaption>구성·치수·용도를 표로 — 발주 담당자가 찾는 순서대로 배치한 시안 화면입니다.</figcaption>
        </figure>
      </div>
      <div class="frow rev">
        <div class="ftx">
          <i class="no">02</i>
          <h3>제작 사례 게시판 — "해 봤는가"에 기록으로 답하게</h3>
          <p class="why">납품 실적은 말보다 기록이 답합니다. 사례가 쌓이는 게시판이 있으면 영업 때마다 같은 설명을 반복하지 않아도 되고, 홈페이지가 오래될수록 더 믿을 만해집니다.</p>
          <p class="do-t">저희가 하는 일</p>
          <ul class="do-list">
            <li>사진 중심의 사례 게시판 구성 — 현장·품목·작업 내용 중심</li>
            <li>오픈 후에는 담당자가 관리 화면에서 직접 등록 — 개발자 없이 운영</li>
            <li>처음 올릴 사례 몇 건은 원고 정리를 함께 합니다</li>
          </ul>
        </div>
        <figure class="fshot">
          <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>시안 — 시공 사례 게시판</span></div><img src="/assets/work/demouridam/feat2.webp" alt="시공 사례 게시판 화면 예시" loading="lazy"></div>
          <figcaption>현장이 끝나면 담당자가 사진과 글을 직접 올리는 구조의 시안 화면입니다.</figcaption>
        </figure>
      </div>
      <div class="frow">
        <div class="ftx">
          <i class="no">03</i>
          <h3>견적 문의 폼 — "전화 주세요" 한 줄 대신</h3>
          <p class="why">비교 단계의 발주처는 전화보다 폼이 편합니다. 필요한 정보를 한 번에 받으면 되묻는 왕복이 줄고, 견적 회신도 빨라집니다.</p>
          <p class="do-t">저희가 하는 일</p>
          <ul class="do-list">
            <li>품목·수량·납기에 도면·사진 첨부까지 — 견적에 필요한 것을 한 번에 받는 폼</li>
            <li>접수되면 메일로 바로 알림 — 문의를 놓치지 않습니다</li>
            <li>업종에 맞는 입력 항목 설계 — 가공업은 소재·공차, 설비업은 용량처럼</li>
          </ul>
        </div>
        <figure class="fshot">
          <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>시안 — 도면 첨부 견적 폼</span></div><img src="/assets/work/demodandan/feat1.webp" alt="도면 첨부 견적 폼 화면 예시" loading="lazy"></div>
          <figcaption>문의 유형·소재·수량에 도면 첨부까지 받는 시안 화면입니다.</figcaption>
        </figure>
      </div>
    </div>
    <p class="proc-note">위 화면은 전부 저희가 직접 구현한 시안입니다. 가상 브랜드 예시이며, 납품 실적이 아닙니다.</p>
  </div></section>

  <section id="concepts" class="lt"><div class="wn">
    <span class="lbl">우리 업종도 되나</span>
    <h2 class="sec-h">업종이 다르면, 화면도 기능도 다릅니다</h2>
    <p class="sec-sub">가공업은 도면을 받아야 하고, 설비업은 용량을 계산해 줘야 하고, 창호업은 시공 사진을 쌓아야 합니다. 같은 틀에 색만 바꾸지 않고 업종마다 구성과 기능을 다르게 설계합니다. 아래는 가상 브랜드로 설계한 시안이며, 전부 실제로 열리는 화면입니다. 원하는 업종이 없으면 상담 때 말씀해 주세요 — 그 업종의 구성안을 먼저 그려드립니다.</p>
    <div class="con-g">
      ${CONCEPTS.filter((c) => ['demodandan', 'demogowoon', 'demodamun', 'demobaroair'].includes(c.slug)).map((c) => `<a class="con" href="${c.live}" target="_blank" rel="noopener">
        <div class="shot"><span class="con-badge">Concept · 가상 브랜드</span><img src="/assets/work/${c.slug}/poster.webp" alt="${c.name} 콘셉트 사이트" loading="lazy"></div>
        <div class="tx"><b>${c.name}</b><span>${c.tag}</span><br><span class="fnl">${c.fn}</span></div>
      </a>`).join('\n      ')}
    </div>
    <div class="con-more"><a class="btn-ghost" href="/concepts/">업종별 시안 ${CONCEPTS.length}종 전체 보기 →</a></div>
  </div></section>

  <section class="lt" id="prepare"><div class="wn">
    <span class="lbl">무엇을 준비하나</span>
    <h2 class="sec-h">자료가 없어도 시작할 수 있습니다</h2>
    <p class="sec-sub">"홈페이지 하려면 뭘 드려야 하나요"를 가장 많이 받습니다. 답은 간단합니다 — 있는 것만 주시면 되고, 없는 것은 함께 만듭니다.</p>
    <div class="prep">
      <div class="prep-col have">
        <h3>있으면 주시면 되는 것</h3>
        <ul>
          <li><b>품목·제품 목록</b> — 엑셀, 카탈로그, 수기 메모 무엇이든 괜찮습니다</li>
          <li><b>설비 목록</b> — 장비명과 대수 정도면 충분합니다</li>
          <li><b>보유 사진</b> — 공장·설비·제품·현장 사진</li>
          <li><b>인증서 · 시험성적서</b> — 스캔본이나 사진</li>
          <li><b>회사소개서 · 기존 홈페이지</b> — 있다면 내용을 살려서 씁니다</li>
        </ul>
      </div>
      <div class="prep-col none">
        <h3>없어도 되는 것 — 함께 만듭니다</h3>
        <ul>
          <li><b>원고</b> — 담당자 인터뷰로 품목·설비·실적을 정리해 초안을 저희가 씁니다</li>
          <li><b>사진이 부족할 때</b> — 보유 사진은 보정해서 쓰고, 부족한 부분은 제작 방안을 제안합니다</li>
          <li><b>메뉴 구성</b> — 어떤 페이지가 필요한지 구조안을 먼저 그려서 보여드립니다</li>
          <li><b>공개 범위 판단</b> — 어디까지 공개할지 항목별로 함께 정합니다</li>
        </ul>
      </div>
    </div>
  </div></section>

  <section class="lt" id="process"><div class="wn">
    <span class="lbl">어떻게 진행되나</span>
    <h2 class="sec-h">네 단계로 진행하고,<br>단계마다 눈으로 확인합니다</h2>
    <p class="sec-sub">단계가 끝날 때마다 확인할 결과물을 드립니다. 다 만들어질 때까지 기다렸다가 한 번에 보는 방식이 아닙니다.</p>
    <div class="proc">
      <div class="pstep"><b>인터뷰 · 기획</b><p>품목과 고객, 목표를 듣고 어떤 페이지가 필요한지 정리합니다. 이 단계에서 공개 범위도 함께 정합니다.</p><div class="dl">확인물 — <b>페이지 구조안</b></div></div>
      <div class="pstep"><b>콘텐츠 · 디자인</b><p>인터뷰를 원고로 정리하고, 주요 화면을 디자인해 보여드립니다. 방향이 다르면 이 단계에서 바로잡습니다.</p><div class="dl">확인물 — <b>원고 초안 · 주요 화면 시안</b></div></div>
      <div class="pstep"><b>제작 · 연결</b><p>화면을 구현하고 견적 폼·사례 게시판·메일 알림을 연결합니다. 실제 주소에서 눌러보며 확인합니다.</p><div class="dl">확인물 — <b>작동하는 미리보기</b></div></div>
      <div class="pstep"><b>검수 · 인계</b><p>PC·모바일 기기별로 함께 검수하고, 관리 화면에서 사례·제품을 직접 등록하는 방법을 알려드립니다.</p><div class="dl">확인물 — <b>완성 사이트 · 운영 안내</b></div></div>
    </div>
    <div class="hand">
      <span>반응형 홈페이지 (PC·모바일)</span>
      <span>소스 코드 인계</span>
      <span>관리 화면 + 사용법 교육</span>
      <span>네이버 · 구글 검색 등록</span>
      <span>페이지 구조안 · 시안 문서</span>
    </div>
    <p class="proc-note">일정과 견적은 페이지 수, 필요한 기능, 콘텐츠 준비 상태에 따라 달라집니다. 상담에서 범위를 정리해 함께 안내드립니다.</p>
  </div></section>

  <section class="lt" id="care"><div class="wn">
    <span class="lbl">오픈 후에는</span>
    <h2 class="sec-h">오픈하고 끝나는 홈페이지가 아닙니다</h2>
    <div class="ops">
      <div><b>사례 · 제품 등록</b><p>관리 화면에서 담당자가 직접 합니다. 새 현장 사진을 올리거나 제품을 추가할 때 개발자를 거치지 않아도 됩니다. 등록 방법은 인계 때 교육해 드립니다.</p></div>
      <div><b>오류 수정</b><p>오픈 후 일정 기간은 제작 범위 안의 오류를 수정해 드립니다. 이후의 운영·수정 작업은 필요한 범위를 정해 별도로 안내드립니다.</p></div>
      <div><b>비용 구조</b><p>자체 코드로 만들기 때문에 웹빌더 월 이용료가 없습니다. 도메인·호스팅 등 외부 서비스 비용은 별개입니다.</p></div>
      <div><b>소스 인계</b><p>소스 코드를 전부 인계하므로 사이트가 저희에게 묶이지 않습니다. 이후 확장이나 다른 개발사와의 작업도 자유롭습니다.</p></div>
    </div>
  </div></section>

  <section class="lt" id="faq"><div class="wn">
    <span class="lbl">자주 묻는 질문</span>
    <h2 class="sec-h">그 밖에 자주 받는 질문</h2>
    <div class="faq">
      <details><summary>지금 홈페이지가 이미 있는데, 개선만 가능한가요?</summary><p>가능합니다. 기존 사이트의 내용과 검색 유입을 살리면서 구조만 견적 중심으로 바꾸는 리뉴얼도 진행합니다. 현재 사이트 주소를 보내주시면 무엇을 바꿔야 할지 먼저 짚어드립니다.</p></details>
      <details><summary>설비나 거래처를 일부만 공개하고 싶습니다.</summary><p>공개 범위는 항목별로 함께 정합니다. 수치는 범위로 쓰고, 민감한 거래처는 업종으로만 적는 방법도 있습니다.</p></details>
      <details><summary>영문(수출형)도 되나요?</summary><p>됩니다. 메뉴만 번역하는 방식이 아니라 바이어가 쓰는 용어로 다시 쓰고, 언어별 견적 요청 폼까지 구성합니다. 필요한 언어는 상담에서 정합니다.</p></details>
      <details><summary>완성 후 직접 수정할 수 있나요?</summary><p>사례·제품처럼 자주 바뀌는 영역은 관리 화면에서 직접 등록하도록 만들어 드립니다. 어떤 부분을 직접 관리할지는 기획 단계에서 함께 정합니다.</p></details>
      <details><summary>일정과 견적은 어떻게 정해지나요?</summary><p>페이지 수, 필요한 기능, 콘텐츠 준비 상태, 언어 수에 따라 달라집니다. 품목과 현재 상황을 보내주시면 상담에서 범위를 정리해 일정과 견적을 드리고, 영업일 1–2일 안에 회신드립니다.</p></details>
    </div>
  </div></section>

</main>

<section class="finale">
  <h2>공장 이야기를<br>들려주세요.</h2>
  <p>품목과 현재 상황을 간단히 적어 보내주시면, 구성안과 함께 영업일 1–2일 안에 회신드립니다.</p>
  <a class="btn-lime" href="/contact.html">견적 상담하기</a>
  <span class="mail">또는 <a href="mailto:${SITE.email}">${SITE.email}</a></span>
</section>
${foot()}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'index.html'), html);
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
    title: `Works — ${SITE.brandKo} 제작 사례`,
    desc: '이디스하우스가 직접 제작해 운영하는 프로젝트 — 브랜드 사이트, SaaS, 웹 서비스.',
    url: SITE.domain + '/works.html',
  })}
${nav('works')}
<main><div class="wn">
  <div class="page-head">
    <h1 class="page-title">Works <span class="count" id="count">${PROJECTS.length}</span></h1>
    <p class="page-sub">직접 제작해 운영 중인 프로젝트입니다. 카드에 마우스를 올리면 실제 화면이 움직입니다.</p>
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
        <span class="demo-badge">Concept · 가상 브랜드</span>
        <img src="/assets/work/${c.slug}/poster.webp" alt="${c.name} 콘셉트 사이트" loading="lazy">
        <video muted loop playsinline preload="none" data-src="/assets/work/${c.slug}/scroll.mp4"></video>
      </div></div>
      <div class="info"><span class="name">${c.name}</span><span class="meta">${c.tag}</span></div>
      <div class="fn-row"><span class="fn">${c.fn}</span></div>
      <div class="tag">${c.desc}</div>
    </a>`).join('\n');

  const html = `${head({
    title: `Concept Lab — ${SITE.brandKo}`,
    desc: '가상 브랜드로 설계한 업종별 웹사이트 콘셉트. 업종마다 화면 구성과 기능이 다릅니다.',
    url: SITE.domain + '/concepts/',
  })}
${nav('concept')}
<main><div class="wn">
  <div class="page-head">
    <h1 class="page-title">Concept Lab <span class="count" id="count">${CONCEPTS.length}</span></h1>
    <p class="page-sub">우리 업종이라면 어떤 사이트가 될까요? 가상 브랜드로 설계한 콘셉트를 직접 열어보세요. 모든 콘셉트는 가상 브랜드이며, 화면의 수치는 데모 데이터입니다.</p>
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
  const pricing = SITE.pricing;
  const html = `${head({
    title: `제조업 홈페이지 제작 — ${SITE.brandKo}`,
    desc: '제조 B2B를 직접 운영해 본 팀이 제품 사양표, 설비·인증, 도면 첨부 견적 폼까지 자체 코드로 만듭니다.',
    url: SITE.domain + '/industries/manufacturing/',
  })}
${nav('services')}
<main>
  <div class="ind-hero"><div class="wn">
    <span class="lbl">Industry — Manufacturing</span>
    <h1>도면이 도착하는<br>제조업 홈페이지</h1>
    <p class="lead">우리도 매일 도면을 받습니다. 제조 B2B 사이트를 직접 만들어 운영해 온 팀이, 발주처가 무엇을 보고 견적을 넣는지 아는 홈페이지를 만듭니다.</p>
    <div class="cta-row" style="display:flex;gap:12px;flex-wrap:wrap">
      <a class="btn-lime" href="/contact.html">견적 상담하기</a>
      <a class="btn-ghost" href="/concepts/">업종별 시안 ${CONCEPTS.length}종 보기</a>
    </div>
  </div></div>

  <div class="land-sec"><div class="wn">
    <h2 class="land-h"><span>01</span>발주처는 전화를 걸기 전에, 먼저 확인합니다</h2>
    <p class="land-sub">우리가 운영하는 제조 B2B의 견적 메일함이 알려준 사실입니다. 묻기 전에 확인하고 오는 것들 — 홈페이지에 이게 없으면 비교 후보에 들지 못합니다.</p>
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
    <h2 class="land-h"><span>02</span>보여주는 홈페이지가 아니라, 견적 받는 홈페이지</h2>
    <div class="vs">
      <div class="vs-col">
        <div class="vs-t">흔한 제조기업 홈페이지</div>
        <ul><li>첫 화면이 대표 인사말과 연혁</li><li>제품 사진엔 규격도 공차도 없음</li><li>설비와 인증서는 PDF 다운로드 속에</li><li>견적 안내는 "전화 주세요" 한 줄</li><li>영문판은 메뉴만 번역돼 있음</li></ul>
      </div>
      <div class="vs-col is-us">
        <div class="vs-t">${SITE.brandKo}가 만드는 홈페이지</div>
        <ul><li>첫 화면에서 품목과 사양표 확인</li><li>제품마다 재질·규격·공차 표</li><li>설비 목록과 인증서를 화면에서 바로</li><li>도면을 올리면 견적 요청이 메일로</li><li>바이어 문의 폼까지 영문으로</li></ul>
      </div>
    </div>
    <div class="proof">
      <figure>
        <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>시안 — 도면 첨부 견적 폼</span></div><img src="/assets/work/demodandan/feat1.webp" alt="도면 첨부 견적 폼 시안" loading="lazy"></div>
        <figcaption>문의 유형·소재·수량에 도면 첨부까지 — 견적에 필요한 것을 한 번에 받는 폼.</figcaption>
      </figure>
      <figure>
        <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>시안 — 제품 사양표</span></div><img src="/assets/work/demouridam/feat1.webp" alt="제품 사양표 시안" loading="lazy"></div>
        <figcaption>구성·최대 치수·용도를 표로 — 발주 담당자가 찾는 순서대로 배치합니다.</figcaption>
      </figure>
    </div>
  </div></div>

  <div class="land-sec"><div class="wn">
    <h2 class="land-h"><span>03</span>업종이 다르면 화면도, 기능도 달라야 합니다</h2>
    <p class="land-sub">같은 틀에 색만 바꾸지 않습니다. 가공업은 도면을 받아야 하고, 설비업은 용량을 계산해 줘야 하고, 창호업은 시공 사진을 쌓아야 합니다. ${CONCEPTS.length}개 시안 전부 구성도 기능도 다르게 만들었고, 지금 바로 열어볼 수 있습니다.</p>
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
    <h2 class="land-h"><span>04</span>구성은 세 가지 — 필요한 만큼만 고르세요</h2>
    <div class="pkg3">
      <div class="p-card">
        <div class="p-for">국내 영업이 중심인 공장에</div><div class="p-name">소개·견적형</div>
        ${pricing ? `<div class="p-price">${pricing.basic}</div>` : '<div class="p-price">상담 후 견적</div>'}
        <ul><li>홈 · 제품(사양표) · 설비·인증 · 납품사례 · 회사소개</li><li>도면 첨부 견적 폼 — 메일·문자 알림</li><li>카탈로그·회사소개서 다운로드</li></ul>
      </div>
      <div class="p-card p-hot">
        <div class="p-for">해외 바이어를 만나야 하는 공장에</div><div class="p-name">수출형</div>
        ${pricing ? `<div class="p-price">${pricing.multilang}</div>` : '<div class="p-price">상담 후 견적</div>'}
        <ul><li>소개·견적형 구성 전체 포함</li><li>영문 등 언어 2개 기준 — 바이어 용어로 작성</li><li>언어별 견적 요청 폼</li></ul>
      </div>
      <div class="p-card">
        <div class="p-for">제품을 직접 팔고 싶은 공장에</div><div class="p-name">판매형</div>
        ${pricing ? `<div class="p-price">${pricing.commerce}</div>` : '<div class="p-price">상담 후 견적</div>'}
        <ul><li>소개·견적형 구성 전체 포함</li><li>거래처 전용·일반 판매 쇼핑몰 (회원·결제·배송)</li><li>상세페이지 템플릿</li></ul>
      </div>
    </div>
    <div class="incl">
      <div class="incl-t">어떤 유형이든 기본 포함</div>
      <ul>
        <li>소스와 관리 화면 인계</li>
        <li>원고 인터뷰·작성 (자료가 없어도 진행)</li>
        <li>반응형 모바일</li>
        <li>네이버·구글 검색 등록</li>
        <li>관리 화면 교육 — 제품·실적 직접 등록</li>
        <li>오픈 후 일정 기간 제작 범위 오류 무상 수정</li>
      </ul>
    </div>
    <p class="pkg-note">자체 코드로 만들어 <b>웹빌더 월 이용료가 없습니다.</b> 도메인·호스팅 등 외부 서비스 비용은 별개입니다. ${pricing ? '표시 금액은 VAT 별도입니다.' : '구성과 분량을 보고 견적을 드리며, 영업일 1–2일 안에 회신드립니다.'}</p>
  </div></div>

  <div class="land-sec" style="border-bottom:0"><div class="wn">
    <h2 class="land-h"><span>05</span>자주 묻는 질문</h2>
    <div class="faq">
      <details><summary>사진이나 카탈로그 같은 자료가 없습니다.</summary><p>괜찮습니다. 담당자 인터뷰로 품목·설비·실적을 정리해 원고를 함께 만듭니다. 보유 사진은 보정해서 쓰고, 새 촬영이 필요하면 방안을 제안합니다.</p></details>
      <details><summary>지금 홈페이지가 이미 있는데요.</summary><p>기존 사이트의 내용과 유입을 살리면서 구조만 견적 중심으로 바꾸는 리뉴얼도 진행합니다. 현재 사이트 주소를 보내주시면 무엇을 바꿔야 할지 먼저 짚어드립니다.</p></details>
      <details><summary>설비나 거래처는 일부만 공개하고 싶습니다.</summary><p>공개 범위는 항목별로 함께 정합니다. 수치는 범위로 쓰고, 민감한 거래처는 업종으로만 적는 방법도 있습니다.</p></details>
      <details><summary>완성 후 수정은 어떻게 하나요.</summary><p>제품·실적 등록은 관리 화면에서 직접 할 수 있게 인계하고 사용법을 알려드립니다. 오픈 후 일정 기간은 제작 범위의 오류를 무상으로 수정해 드립니다.</p></details>
    </div>
  </div></div>
</main>

<section class="finale">
  <h2>어떤 공장의 홈페이지가<br>필요하세요?</h2>
  <p>품목과 현재 상황을 간단히 적어 보내주시면, 구성안과 함께 회신드립니다.</p>
  <a class="btn-lime" href="/contact.html">견적 상담하기</a>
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
    title: `${p.name} — ${SITE.brandKo} Works`,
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
` : ''}    <a class="btn-lime" href="${p.url}" target="_blank" rel="noopener">사이트 방문하기 ↗</a>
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
    title: `About — ${SITE.brandKo}`,
    desc: SITE.description,
    url: SITE.domain + '/about.html',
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
      <div class="svc"><div class="t">운영 · 성장</div><div class="d">배포, 도메인, 검색 등록, 분석 셋업과 출시 이후의 개선까지 함께합니다.</div></div>
    </div>

    <h2>How we work</h2>
    <div class="steps">
      <div class="step"><div><div class="t">인터뷰 · 기획</div><div class="d">사업과 고객을 정의하고, 페이지 구조와 전환 동선을 설계합니다.</div></div></div>
      <div class="step"><div><div class="t">콘텐츠 · 디자인</div><div class="d">원고를 함께 만들고, 브랜드 톤에 맞는 화면을 데스크톱·모바일로 설계합니다.</div></div></div>
      <div class="step"><div><div class="t">제작 · 연결</div><div class="d">결제, 인증, AI 등 필요한 기능을 붙여 실제로 동작하는 제품으로 만듭니다.</div></div></div>
      <div class="step"><div><div class="t">검수 · 인계</div><div class="d">기기별 검수를 마치고 도메인 연결·검색 등록 후 운영 방법을 안내합니다.</div></div></div>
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
    title: `Contact — ${SITE.brandKo}`,
    desc: '프로젝트 문의 — ' + SITE.description,
    url: SITE.domain + '/contact.html',
  })}
${nav('contact')}
<main><div class="wn">
  <div class="prose">
    <h1>프로젝트를 이야기해 주세요.</h1>
    <p class="lead">어떤 사이트가 필요한지, 지금 어떤 상황인지 적어 보내주시면 영업일 1–2일 안에 회신드립니다.</p>

    <form class="cform" id="cform">
      <p class="note">아래 내용은 버튼을 누르면 <b>메일 앱의 새 메일로 옮겨집니다.</b> 서버로 바로 전송되는 폼이 아니므로, 메일을 보내셔야 접수됩니다. 메일 앱이 없다면 ${SITE.email}로 직접 보내주세요.</p>
      <div class="fr">
        <div><label for="f-type">프로젝트 유형</label>
          <select id="f-type"><option>기업·서비스 사이트</option><option>제조업 홈페이지</option><option>브랜드·커머스</option><option>웹서비스·웹앱</option><option>기존 사이트 개선</option><option>아직 모르겠어요</option></select></div>
        <div><label for="f-brand">회사·브랜드명</label><input id="f-brand" placeholder="예: ○○정밀 / ○○브랜드"></div>
      </div>
      <div class="fr">
        <div><label for="f-mail">회신받을 이메일</label><input id="f-mail" type="email" placeholder="name@company.com"></div>
        <div><label for="f-when">희망 일정</label><select id="f-when"><option>미정 · 상담</option><option>1개월 내</option><option>1~3개월</option><option>3개월 이후</option></select></div>
      </div>
      <div class="fr one">
        <div><label for="f-desc">어떤 사이트가 필요한가요?</label><textarea id="f-desc" placeholder="무엇을 하는 회사인지, 사이트로 무엇을 하고 싶은지 편하게 적어주세요."></textarea></div>
      </div>
      <button type="button" class="toggle" id="advBtn" aria-expanded="false">+ 상세 내용 추가 (기존 사이트 · 기능 · 예산)</button>
      <div class="adv" id="adv">
        <div class="fr">
          <div><label for="f-url">기존 사이트 주소 (있다면)</label><input id="f-url" placeholder="https://"></div>
          <div><label for="f-budget">예산 범위 (선택)</label><select id="f-budget"><option>미정</option><option>~300만 원</option><option>300~700만 원</option><option>700만 원 이상</option></select></div>
        </div>
        <div class="fr one">
          <div><label for="f-feat">필요한 기능 · 참고 링크</label><textarea id="f-feat" placeholder="예: 견적 폼, 다국어, 쇼핑몰 / 참고하고 싶은 사이트 주소"></textarea></div>
        </div>
      </div>
      <button type="button" class="btn-lime" id="sendBtn">메일로 문의 보내기</button>
    </form>

    <h2>Contact</h2>
    <div class="contact-rows">
      <div class="contact-row"><div class="k">Email</div><div><a href="mailto:${SITE.email}">${SITE.email}</a></div></div>
      <div class="contact-row"><div class="k">Company</div><div>${SITE.corp}</div></div>
      <div class="contact-row"><div class="k">Address</div><div>${SITE.address}</div></div>
      <div class="contact-row"><div class="k">Biz No.</div><div>${SITE.bizNo}</div></div>
    </div>
  </div>
</div></main>
${foot()}
<script>
(function(){
  var advBtn=document.getElementById('advBtn'),adv=document.getElementById('adv');
  advBtn.addEventListener('click',function(){var o=adv.classList.toggle('open');advBtn.setAttribute('aria-expanded',o);advBtn.textContent=(o?'− 상세 내용 접기':'+ 상세 내용 추가 (기존 사이트 · 기능 · 예산)');});
  document.getElementById('sendBtn').addEventListener('click',function(){
    function v(id){var el=document.getElementById(id);return el?el.value.trim():''}
    var lines=['프로젝트 유형: '+v('f-type'),'회사·브랜드: '+v('f-brand'),'회신 이메일: '+v('f-mail'),'희망 일정: '+v('f-when'),'','설명:',v('f-desc')];
    if(v('f-url'))lines.push('','기존 사이트: '+v('f-url'));
    if(v('f-budget')&&v('f-budget')!=='미정')lines.push('예산 범위: '+v('f-budget'));
    if(v('f-feat'))lines.push('필요 기능·참고: '+v('f-feat'));
    var subject='[프로젝트 문의] '+(v('f-brand')||'새 프로젝트');
    location.href='mailto:${SITE.email}?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(lines.join('\\n'));
  });
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'contact.html'), html);
}

// ---------- sitemap / 404 ----------
function buildSitemap() {
  const urls = ['/', '/works.html', '/concepts/', '/industries/manufacturing/', '/about.html', '/contact.html', ...PROJECTS.map((p) => `/work/${p.slug}/`)];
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

buildHome();
buildWorks();
buildConcepts();
buildManufacturing();
PROJECTS.forEach(buildWork);
buildAbout();
buildContact();
buildSitemap();
build404();
console.log(`빌드 완료: home + works + concepts(${CONCEPTS.length}) + manufacturing + about + contact + sitemap + 404 + work ${PROJECTS.length}건`);
