// 기술노트 전용 정적 템플릿. 원문과 모든 링크는 스크립트 없이도 읽을 수 있다.
const fs = require('fs');
const path = require('path');
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const link = p => `/insights/${p.slug}/`;
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const duration = p => `<span class="jn-date">${p.minutes}분 읽기</span>`;
const photo = (p, priority) => `<div class="jn-photo${p.mockup ? ' jn-mock' : ''}" aria-hidden="true"><div><img src="${esc(p.image)}" alt="" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'}></div></div>`;

function tile(p, featured = false) {
  return `<a class="jn-tile${featured ? ' jn-cover' : ''}" href="${link(p)}" data-topic="${esc(p.category)}">
    ${photo(p, featured)}
    <div class="jn-copy">
      <div class="jn-kicker">${featured ? '<span lang="en">Cover story</span>' : ''}${esc(p.category)}</div>
      <h2>${esc(p.title)}</h2>
      <p>${esc(p.summary)}</p>
      <div class="jn-bottom">${duration(p)}<span class="jn-read"><span>기사 읽기</span>${arrow}</span></div>
    </div>
  </a>`;
}

// Point readers to one concrete example and one next step, even without JavaScript.
const examples = {
  'cnc-inspection-report': ['/showroom/edith-house/precision.html#quality', '정밀 가공 시안에서 품질 관리 항목 보기'],
  'machining-capacity': ['/work/edithplastic/', '이디스CNC 제작 사례에서 소재별 가공 조건 보기'],
  'pump-flow-head': ['/showroom/maruflow/#select', '영문 펌프 시안에서 유량과 양정으로 모델 고르기'],
  'mobile-spec-table': ['/showroom/edith-house/materials.html#spec', '소재별 규격표 시안을 휴대폰에서 확인하기'],
  'standard-custom-menu': ['/showroom/dandan/#work', '정밀 가공 시안에서 품목별 견적 경로 보기'],
  'naver-product-url-check': ['/#ai-search', '검색설계에서 수집과 답변을 점검하는 방법 보기'],
  'product-url-migration': ['/#diagnosis', '기존 홈페이지의 제품 안내와 문의 경로 점검하기'],
  'manufacturing-website-cost': ['/#pricing', '홈페이지 제작과 검색설계의 실제 가격 비교하기'],
  'sus304-vs-316l': ['/industries/manufacturing/', '공장 홈페이지에 소재와 가공 조건을 담는 법'],
  'tolerance-cost': ['/showroom/edith-house/precision.html#check', '가공 조건을 선택하는 견적 문의 시안 보기'],
};
function article(p, posts) {
  const check = ['mobile-spec-table', 'machining-capacity', 'naver-product-url-check', 'product-url-migration', 'standard-custom-menu'].includes(p.slug);
  const [href, label] = examples[p.slug] || ['/industries/manufacturing/', '제조업 홈페이지 구성 가이드 보기'];
  const contents = [];
  const graphic = `<figure class="jn-chart">
    <img src="${esc(p.graphic)}" alt="${esc(p.graphicAlt)}" loading="lazy">
    <figcaption>${esc(p.caption)}</figcaption>
  </figure>`;
  const body = p.body.trim().replace('</p>', () => '</p>\n' + graphic).replace(/<h2>(.*?)<\/h2>/gs, (_, heading) => {
    const id = 'section-' + (contents.length + 1);
    const label = heading.replace(/<[^>]+>/g, '').replace(/^(역할|이유) \d+ — /, '');
    contents.push(`<li><a href="#${id}">${label}</a></li>`);
    return `<h2 id="${id}" tabindex="-1">${heading}</h2>`;
  });
  const others = posts.filter(o => o.slug !== p.slug)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 2);
  return `<article>
  <header class="jn-heading">
    <div>
      <a class="jn-back" href="/insights/">${arrow} 기술노트</a>
      <h1>${esc(p.title)}</h1>
      <div class="jn-byline"><strong>${esc(p.category)}</strong>${duration(p)}</div>
    </div>
    ${photo(p, true)}
  </header>
  <div class="jn-layout">
    ${contents.length ? `<nav class="jn-toc" aria-label="본문 목차"><strong>이 글의 목차</strong><ol>${contents.join('')}</ol></nav>` : ''}
    <div class="jn-body">
      ${body}
      <p class="jn-example"><a href="${esc(href)}">${esc(label)}</a></p>
      <aside class="jn-cta">
        <p>${check ? '우리 제품 페이지에서<br>먼저 고칠 곳은 어디일까요?' : '우리 제품을 소개할 때<br>어떤 기능이 필요할까요?'}</p>
        <div class="jn-actions"><a href="${check ? '/guides/website-check/' : '/guides/website-brief/'}">${check ? '무료 홈페이지 진단' : '견적 요청서 작성하기'} ${arrow}</a><a href="/#contact">홈페이지 제작 상담 ${arrow}</a></div>
      </aside>
    </div>
  </div>
</article>
${others.length ? `<section class="jn-related" aria-label="관련 기술노트">
  <div class="jn-row"><h2>함께 읽는 기술노트</h2><a href="/insights/">전체 보기 ${arrow}</a></div>
  <div class="jn-grid">${others.map(o => tile(o)).join('\n')}</div>
</section>` : ''}`;
}

module.exports = function buildInsights({ ROOT, SITE, POSTS, head, nav, foot }) {
  const posts = POSTS.map(p => ({ category: '제조 실무', summary: p.desc, ...p }));
  for (const p of posts) {
    if (!p.graphicAlt || !p.caption || ![p.image, p.graphic].every(src => src && fs.existsSync(path.join(ROOT, src)))) {
      throw new Error('대표 이미지 또는 도해 누락 ' + p.slug);
    }
  }
  const cover = posts.find(p => p.cover) || posts[0];
  const url = SITE.domain + '/insights/';
  const write = (slug, meta, body) => {
    const out = path.join(ROOT, 'insights', slug);
    fs.mkdirSync(out, { recursive: true });
    const pageHead = head({ ...meta, styles: ['/assets/css/site.css', '/assets/css/insights.css'], scripts: ['/assets/insights.js'] });
    fs.writeFileSync(path.join(out, 'index.html'), `${pageHead}
${nav('insights')}
<main class="jn"><div class="jn-wrap">
${body}
</div></main>
${foot()}
</body>
</html>
`);
  };
  const topics = [...new Set(posts.map(p => p.category))];
  write('', {
    title: `제조업 홈페이지 기술노트 | 제품 사양·검색·견적 문의 — ${SITE.brandKo}`,
    desc: '이디스하우스가 제조업 현장에서 자주 듣는 질문을 다룹니다. 도면 공차와 소재 선정부터 제조업 홈페이지 제작과 운영까지, 발주 전에 확인할 기준을 정리합니다.',
    url, ogImage: cover.image,
    jsonld: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '기술노트', url,
      hasPart: posts.map(p => ({ '@type': 'Article', headline: p.title, url: SITE.domain + link(p) })) },
  }, `<header class="jn-mast">
  <h1>기술노트</h1>
  <div role="group" class="jn-topics" aria-label="주제별 보기" hidden>
    <button type="button" data-filter="" aria-pressed="true">전체</button>
    ${topics.map(t => `<button type="button" data-filter="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('\n    ')}
  </div>
  <span role="status" class="jn-sr"></span>
</header>
<div class="jn-grid">
  ${tile(cover, true)}
  ${posts.filter(p => p !== cover).map(p => tile(p)).join('\n  ')}
</div>`);
  for (const p of posts) {
    const canonical = SITE.domain + link(p);
    write(p.slug, {
      title: `${p.slug === 'manufacturing-website-cost' ? '홈페이지 제작 견적서에서 검색설계와 운영 범위 확인하기' : p.title} — ${SITE.brandKo}`, desc: p.desc, url: canonical, ogImage: p.image,
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'Article', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.modified || p.date, inLanguage: 'ko',
          image: SITE.domain + p.image, articleSection: p.category,
          author: { '@type': 'Organization', name: SITE.brandKo, url: SITE.domain + '/' },
          publisher: { '@type': 'Organization', '@id': SITE.domain + '/#org', name: SITE.brandKo, url: SITE.domain + '/' }, url: canonical, mainEntityOfPage: canonical },
        { '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: '홈', item: SITE.domain + '/' },
          { '@type': 'ListItem', position: 2, name: '기술노트', item: url },
          { '@type': 'ListItem', position: 3, name: p.title, item: canonical },
        ] },
      ] },
    }, article(p, posts));
  }
};
