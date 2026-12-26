// Public, static request template. The editor never submits or persists a visitor's input.
const fs = require('fs');
const path = require('path');

module.exports = function buildBrief({ ROOT, SITE, head, nav, foot, organization }) {
  const url = SITE.domain + '/guides/website-brief/';
  const title = '제조업 홈페이지 제작 견적 요청서 양식';
  const desc = '주력 품목, 제품 수, 사양표, 문의 방식과 보유 자료를 정리해 홈페이지 제작사에 보낼 요청서를 만드세요. 가입 없이 예시를 편집하고 복사하거나 TXT로 저장할 수 있습니다.';
  const heading = head({
    title: title + ' | ' + SITE.brandKo, desc, url,
    ogImage: '/assets/img/desk/precision.webp',
    styles: ['/assets/css/site.css', '/assets/css/brief.css'], scripts: ['/assets/brief.js'],
    jsonld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', name: title, description: desc, url, inLanguage: 'ko', publisher: organization },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: SITE.domain + '/' },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ] },
    ] },
  });
  const template = fs.readFileSync(path.join(__dirname, 'templates', 'brief.html'), 'utf8');
  const dir = path.join(ROOT, 'guides', 'website-brief');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), [heading, nav(''), template, foot(), '</body></html>', ''].join('\n'));
};
