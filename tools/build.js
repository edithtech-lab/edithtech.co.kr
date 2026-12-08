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
  intro: '제조업을 직접 운영하는 제작팀입니다. 가공 주문을 받는 이디스CNC, 소재를 파는 이디스플라스틱을 만들어 운영하며, 견적 문의가 들어오는 제조업 홈페이지를 만듭니다.',
  description: '제조업 홈페이지 제작 — 제조업을 직접 운영하는 팀이 제품 사양표, 설비·인증, 도면 첨부 견적 폼까지 자체 코드로 만듭니다. 빌더 이용료 없음, 소스 100% 인계.',
  // 가격 공개가 확정되면 여기에 채우면 홈 상품 섹션에 노출됩니다. null이면 "상담 후 견적"으로 표기.
  pricing: null, // 예: { basic: '000만원~', multilang: '000만원~', commerce: '000만원~' }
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

// 올온웹식 상단 네비 (함수명은 호환을 위해 유지)
function sidebar(active) {
  const cls = (k) => (k === active ? ' class="on"' : '');
  return `
<header class="topbar">
  <div class="topbar-in">
    <a href="/" class="wordmark"><span class="wm-box">${SITE.brandKo}</span><span class="wm-sub">제조업 홈페이지 제작</span></a>
    <nav class="topnav">
      <a href="/"${cls('home')}>홈</a>
      <a href="/works.html"${cls('works')}>제작 사례</a>
      <a href="/about.html"${cls('about')}>소개</a>
      <a href="/contact.html"${cls('contact')}>문의하기</a>
    </nav>
    <a class="top-cta" href="mailto:${SITE.email}?subject=${encodeURIComponent('[제조업 홈페이지] 견적 상담')}">견적 상담</a>
  </div>
</header>`;
}

// 공통 다크 푸터
function foot() {
  return `
<footer class="foot">
  <div class="foot-in">
    <div class="foot-brand">
      <div class="wm-box light">${SITE.brandKo}</div>
      <p>제조기업 홈페이지 전문.<br>제조업을 직접 운영하는 팀이 만듭니다.</p>
    </div>
    <div class="foot-col">
      <div class="foot-t">메뉴</div>
      <a href="/">홈</a>
      <a href="/works.html">제작 사례</a>
      <a href="/about.html">소개</a>
      <a href="/contact.html">문의하기</a>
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
</footer>`;
}

// ---------- works (쇼룸 그리드) ----------
function buildWorks() {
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
    title: `Works — ${SITE.brandKo} 제작 사례`,
    desc: '이디스하우스가 직접 만들어 운영하는 사이트들 — 제조 B2B, SaaS, 웹 서비스 제작 사례.',
    url: SITE.domain + '/works.html',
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
  fs.writeFileSync(path.join(ROOT, 'works.html'), html);
}

// ---------- home (제조사 타깃 영업 랜딩) ----------
function buildHome() {
  const mfgCards = [
    { slug: 'edithplastic', name: '이디스CNC', tag: '플라스틱 가공 B2B', desc: '도면을 받아 그대로 깎는 가공 주문 사이트. 모든 섹션이 견적 문의로 수렴합니다.', live: 'https://www.edithcnc.com' },
    { slug: 'edithplasticcom', name: '이디스플라스틱', tag: '산업용 소재 · 국/영문', desc: '판매와 제조 협력(대성베크라이트) 구조를 첫 화면에서 구분해 보여주는 소재 사이트.', live: 'https://edith-plastic.com' },
    { slug: 'dude', name: '두드브루어리', tag: '식품 제조 · 양조', desc: '농업회사법인 양조장의 제품·스토어 허브. 제조 브랜드의 얼굴을 만듭니다.', live: 'https://dudebrewery.co.kr' },
  ];
  const collage1 = ['edithplastic', 'demohanbit', 'demosujinglass'];
  const collage2 = ['edithplasticcom', 'demohansung', 'demopurelab'];
  const demoCards = [
    { slug: 'demohanbit', name: '한빛정밀', tag: '금속 정밀가공 · CNC', desc: '공차·소재 사양표, 설비 목록, 도면 첨부 견적 폼.', live: '/showroom/hanbit/' },
    { slug: 'demosujinglass', name: '서진유리', tag: '복층유리 · 시스템창호', desc: 'KS 인증, 제품 치수표, 실측 치수 당일 견적 폼.', live: '/showroom/sujinglass/' },
    { slug: 'demohansung', name: '한성공조', tag: '공조기 · 냉각탑 제조', desc: 'CMH·RT 제작 범위, 시운전 성적, 사양 검토 요청.', live: '/showroom/hansung/' },
    { slug: 'demopurelab', name: '퓨어랩', tag: '화장품 OEM · ODM', desc: '제형 카탈로그, CGMP 인증, 샘플 의뢰 폼.', live: '/showroom/purelab/' },
  ];
  const pricing = SITE.pricing;

  const html = `${head({
    title: `제조업 홈페이지 제작 — ${SITE.brandKo}`,
    desc: SITE.description,
    url: SITE.domain + '/',
    jsonld: {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE.corp,
      alternateName: SITE.brandEn,
      url: SITE.domain + '/',
      email: SITE.email,
      taxID: SITE.bizNo,
      address: { '@type': 'PostalAddress', streetAddress: '두산로 70, A동 13층 1308-3호', addressLocality: '금천구', addressRegion: '서울특별시', postalCode: '08584', addressCountry: 'KR' },
    },
  })}
${sidebar('home')}
<main class="main landing-main">
  <div class="landing">

    <section class="hero hero-split">
      <div class="hero-copy">
        <p class="eyebrow">제조업 홈페이지 제작 · ${SITE.brandEn}</p>
        <h1>도면이 도착하는<br>제조업 홈페이지</h1>
        <p class="hero-lead">우리도 매일 도면을 받습니다. 가공 주문을 받는 <a href="https://www.edithcnc.com" target="_blank" rel="noopener">이디스CNC</a>, 소재를 파는 <a href="https://edith-plastic.com" target="_blank" rel="noopener">이디스플라스틱</a>을 직접 만들어 운영하는 팀이, 구매담당자가 무엇을 보고 견적을 넣는지 아는 홈페이지를 만듭니다.</p>
        <div class="hero-cta">
          <a class="live-cta" href="mailto:${SITE.email}?subject=${encodeURIComponent('[제조업 홈페이지] 견적 상담')}">견적 상담하기</a>
          <a class="ghost-cta" href="/works.html">제작 사례 보기</a>
        </div>
        <ul class="badges">
          <li><b>제조업 직접 운영</b><span>가공·소재 사이트 영업 중</span></li>
          <li><b>자체 코드 개발</b><span>빌더 월 이용료 없음</span></li>
          <li><b>소스 100% 인계</b><span>소유권·관리 화면까지</span></li>
        </ul>
      </div>
      <div class="hero-collage" aria-hidden="true">
        <div class="col">
          ${collage1.map((s) => `<img src="/assets/work/${s}/poster.webp" alt="" loading="eager">`).join('\n          ')}
        </div>
        <div class="col col-off">
          ${collage2.map((s) => `<img src="/assets/work/${s}/poster.webp" alt="" loading="eager">`).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="stat-band bleed">
      <div class="stat">
        <b>11곳</b>
        <span>직접 만들어 운영하는<br>사이트 — 전부 영업 중</span>
      </div>
      <div class="stat">
        <b>2곳</b>
        <span>그중 우리가 운영하는<br>제조 사이트 (가공·소재)</span>
      </div>
      <div class="stat">
        <b>100%</b>
        <span>소스·소유권 인계<br>빌더 월 이용료 없음</span>
      </div>
      <p class="stat-note">${SITE.brandKo}는 에이전시이기 전에 제조업 당사자입니다. 도면 받는 쪽의 사정을 알고 만듭니다.</p>
    </section>

    <section class="land-sec">
      <h2 class="land-h"><span>01</span>구매담당자는 전화하기 전에 이것부터 찾습니다</h2>
      <p class="land-sub">이디스CNC 견적 메일함에 쌓이는 문의들이 알려준 사실입니다. 묻기 전에 확인하고 오는 것들 — 홈페이지에 이게 없으면 비교 후보에 들지 못합니다.</p>
      <div class="q-grid">
        <div class="q"><i>01</i><b>"이 품목을 하는 곳인가"</b><span>품목별 제품 소개와 사양표</span></div>
        <div class="q"><i>02</i><b>"우리 규격이 되는가"</b><span>소재·규격·공차가 적힌 스펙</span></div>
        <div class="q"><i>03</i><b>"설비는 갖췄는가"</b><span>장비명·규격·대수 목록</span></div>
        <div class="q"><i>04</i><b>"믿을 만한가"</b><span>인증·특허·시험성적서</span></div>
        <div class="q"><i>05</i><b>"납품해 봤는가"</b><span>실적과 적용 사례</span></div>
        <div class="q q-punch"><b>이 대답을<br>홈페이지가 하게 하세요.</b><span>전화와 명함만으로는 다 전할 수 없습니다.</span></div>
      </div>
    </section>

    <section class="dark-band bleed">
      <h2 class="land-h light"><span>02</span>보여주는 홈페이지가 아니라, 견적 받는 홈페이지</h2>
      <div class="vs">
        <div class="vs-col">
          <div class="vs-t">흔한 제조기업 홈페이지</div>
          <ul>
            <li>첫 화면이 대표 인사말과 연혁</li>
            <li>제품 사진엔 규격도 공차도 없음</li>
            <li>설비와 인증서는 PDF 다운로드 속에</li>
            <li>견적 안내는 "전화 주세요" 한 줄</li>
            <li>영문판은 메뉴만 번역돼 있음</li>
          </ul>
        </div>
        <div class="vs-col is-us">
          <div class="vs-t">${SITE.brandKo}가 만드는 홈페이지</div>
          <ul>
            <li>첫 화면에서 품목과 사양표 확인</li>
            <li>제품마다 재질·규격·공차 표</li>
            <li>설비 목록과 인증서를 화면에서 바로</li>
            <li>도면을 올리면 견적 요청이 메일로</li>
            <li>바이어 문의 폼까지 영문으로</li>
          </ul>
        </div>
      </div>
      <div class="proof">
        <figure>
          <div class="browser dark-frame">
            <div class="browser-bar"><i></i><i></i><i></i><span>edithcnc.com — 견적 문의</span></div>
            <img src="/assets/work/edithplastic/feat2.webp" alt="이디스CNC 도면 첨부 견적 문의 화면" loading="lazy">
          </div>
          <figcaption>실제로 주문을 받는 견적 화면 — 용도·수량·납기·도면을 한 번에 받습니다.</figcaption>
        </figure>
        <figure>
          <div class="browser dark-frame">
            <div class="browser-bar"><i></i><i></i><i></i><span>edithcnc.com — 소재 상세</span></div>
            <img src="/assets/work/edithplastic/feat1.webp" alt="소재별 가공 스펙 페이지" loading="lazy">
          </div>
          <figcaption>소재별 스펙과 용도를 정리한 상세 — 구매담당자가 찾는 순서대로.</figcaption>
        </figure>
      </div>
    </section>

    <section class="land-sec">
      <h2 class="land-h"><span>03</span>포트폴리오 이미지가 아니라, 지금 영업 중인 화면으로 확인하세요</h2>
      <p class="land-sub">아래는 전부 저희가 직접 만들어 지금도 운영하는 제조 사이트입니다. 카드에 마우스를 올리면 실제 화면이 움직입니다.</p>
      <div class="grid land-grid">
        ${mfgCards.map((c) => `
        <div class="card">
          <a class="media" href="${c.live}" target="_blank" rel="noopener">
            <img src="/assets/work/${c.slug}/poster.webp" alt="${c.name}" loading="lazy">
            <video muted loop playsinline preload="none" data-src="/assets/work/${c.slug}/scroll.mp4"></video>
          </a>
          <div class="info"><span class="name">${c.name}</span><span class="meta">${c.tag}</span></div>
          <div class="tag">${c.desc}</div>
          <div class="card-links"><a href="${c.live}" target="_blank" rel="noopener">사이트 방문 ↗</a> · <a href="/work/${c.slug}/">케이스 스터디</a></div>
        </div>`).join('\n')}
      </div>
      <div class="demo-row">
        <p class="demo-lead">업종별 구성은 시안으로 먼저 보여드립니다 — 직접 눌러보세요.</p>
        <div class="grid land-grid demo-grid">
          ${demoCards.map((c) => `
          <div class="card">
            <a class="media" href="${c.live}" target="_blank" rel="noopener">
              <span class="demo-badge">업종 시안</span>
              <img src="/assets/work/${c.slug}/poster.webp" alt="${c.name} 시안" loading="lazy">
              <video muted loop playsinline preload="none" data-src="/assets/work/${c.slug}/scroll.mp4"></video>
            </a>
            <div class="info"><span class="name">${c.name}</span><span class="meta">${c.tag}</span></div>
            <div class="tag">${c.desc}</div>
            <div class="card-links"><a href="${c.live}" target="_blank" rel="noopener">시안 열어보기 ↗</a></div>
          </div>`).join('\n')}
        </div>
      </div>
      <p class="land-more">이 밖에 SaaS·웹 서비스 ${PROJECTS.length - 3}건을 직접 만들어 운영합니다 — <a href="/works.html">전체 사례 보기 →</a></p>
    </section>

    <section class="land-sec">
      <h2 class="land-h"><span>04</span>어디까지 필요한지에 따라, 세 가지로 나눴습니다</h2>
      <div class="pkg3">
        <div class="p-card">
          <div class="p-for">국내 거래처를 상대하는 제조기업</div>
          <div class="p-name">회사소개형</div>
          ${pricing ? `<div class="p-price">${pricing.basic}</div>` : '<div class="p-price">상담 후 견적</div>'}
          <ul>
            <li>홈 · 제품(사양표) · 설비·인증 · 납품사례 · 회사소개</li>
            <li>도면 첨부 견적 폼 — 메일·문자 알림</li>
            <li>카탈로그·회사소개서 다운로드</li>
          </ul>
        </div>
        <div class="p-card p-hot">
          <div class="p-for">해외 바이어를 상대하는 제조기업</div>
          <div class="p-name">다국어형</div>
          ${pricing ? `<div class="p-price">${pricing.multilang}</div>` : '<div class="p-price">상담 후 견적</div>'}
          <ul>
            <li>회사소개형 구성 전체 포함</li>
            <li>영문 등 언어 2개 기준 — 바이어 용어로 작성</li>
            <li>언어별 견적 요청 폼</li>
          </ul>
        </div>
        <div class="p-card">
          <div class="p-for">제품을 직접 판매하는 제조기업</div>
          <div class="p-name">제조 유통형</div>
          ${pricing ? `<div class="p-price">${pricing.commerce}</div>` : '<div class="p-price">상담 후 견적</div>'}
          <ul>
            <li>회사소개형 구성 전체 포함</li>
            <li>거래처 전용·일반 판매 쇼핑몰 (회원·결제·배송)</li>
            <li>상세페이지 템플릿</li>
          </ul>
        </div>
      </div>
      <div class="incl">
        <div class="incl-t">어떤 유형이든 기본 포함</div>
        <ul>
          <li>소스·소유권 100% 인계</li>
          <li>원고 인터뷰·작성 (자료가 없어도 진행)</li>
          <li>반응형 모바일</li>
          <li>네이버·구글 검색 등록</li>
          <li>관리 화면 교육 — 제품·실적 직접 등록</li>
          <li>저희 코드 오류는 기간 없이 무상 수리</li>
        </ul>
      </div>
      <p class="pkg-note">자체 코드로 만들어 <b>빌더 월 이용료가 없습니다.</b> ${pricing ? '표시 금액은 VAT 별도입니다.' : '구성과 분량을 보고 견적을 드립니다 — 하루 안에 회신합니다.'} AI 기능(견적 계산기·상담 챗봇), 제품 촬영 연계는 옵션으로 더할 수 있습니다.</p>
    </section>

    <section class="land-sec">
      <h2 class="land-h"><span>05</span>진행 순서</h2>
      <div class="steps">
        <div class="step"><div><div class="t">인터뷰 · 자료 정리</div><div class="d">제품, 설비, 거래 방식을 확인합니다. 카탈로그가 없어도 인터뷰로 원고를 만듭니다.</div></div></div>
        <div class="step"><div><div class="t">구조 · 시안</div><div class="d">구매담당자 동선 기준으로 페이지 구조를 설계하고 PC 시안을 먼저 공유합니다.</div></div></div>
        <div class="step"><div><div class="t">제작 · 연동</div><div class="d">견적 폼, 알림, 다국어 등 필요한 기능을 붙여 실제로 동작하게 만듭니다.</div></div></div>
        <div class="step"><div><div class="t">검수 · 오픈 · 인계</div><div class="d">문의 흐름을 함께 검수하고, 도메인 연결·검색 등록 후 소유권을 넘깁니다.</div></div></div>
      </div>
    </section>

    <section class="land-sec">
      <h2 class="land-h"><span>06</span>자주 묻는 질문</h2>
      <div class="faq">
        <details><summary>사진이나 카탈로그 같은 자료가 없습니다.</summary><p>괜찮습니다. 담당자 인터뷰로 품목·설비·실적을 정리해 원고를 함께 만듭니다. 보유 사진은 보정해서 쓰고, 새 촬영이 필요하면 작가를 연계합니다.</p></details>
        <details><summary>지금 홈페이지가 이미 있는데요.</summary><p>기존 사이트의 내용과 유입을 살리면서 구조만 견적 중심으로 바꾸는 리뉴얼도 진행합니다. 현재 사이트 주소를 보내주시면 무엇을 바꿔야 할지 먼저 짚어드립니다.</p></details>
        <details><summary>설비나 거래처를 다 공개하기 어렵습니다.</summary><p>공개 범위는 담당자와 항목별로 정합니다. 수치는 범위로 쓰고, 민감한 거래처는 업종으로만 표기하는 방식도 있습니다.</p></details>
        <details><summary>완성 후 수정은 어떻게 하나요.</summary><p>제품·실적 등록은 관리 화면에서 직접 할 수 있게 인계하고 사용법을 알려드립니다. 저희 코드의 오류는 기간 없이 무상으로 고칩니다.</p></details>
      </div>
    </section>

    <section class="land-cta bleed">
      <h2>어떤 공장의 홈페이지가 필요하세요?</h2>
      <p>품목과 현재 상황을 간단히 적어 보내주시면, 하루 안에 구성안과 함께 회신드립니다.</p>
      <a class="contact-big light" href="mailto:${SITE.email}?subject=${encodeURIComponent('[제조업 홈페이지] 견적 상담')}">${SITE.email}</a>
    </section>

  </div>
</main>
${foot()}
<script>
(function(){
  var cards=document.querySelectorAll('.land-grid .card');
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
` : ''}    <a class="live-cta" href="${p.url}" target="_blank" rel="noopener">사이트 방문하기 ↗</a>
    <nav class="work-nav">
      <a href="/work/${prev.slug}/"><span class="dir">← Prev</span>${prev.name}</a>
      <a href="/work/${next.slug}/" style="text-align:right"><span class="dir">Next →</span>${next.name}</a>
    </nav>
  </article>
</main>
${foot()}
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
${foot()}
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
${foot()}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, 'contact.html'), html);
}

// ---------- sitemap / 404 ----------
function buildSitemap() {
  const urls = ['/', '/works.html', '/about.html', '/contact.html', ...PROJECTS.map((p) => `/work/${p.slug}/`)];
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
${foot()}
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, '404.html'), html);
}

buildHome();
buildWorks();
PROJECTS.forEach(buildWork);
buildAbout();
buildContact();
buildSitemap();
build404();
console.log(`빌드 완료: home + works + about + contact + sitemap + 404 + work ${PROJECTS.length}건`);
