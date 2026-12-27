// Keep the visible questions and the interactive report on a single set of rules.
const fs = require('fs');
const path = require('path');

const items = [
  ["제품명",15,"첫 화면만 보고 어떤 제품을 만드는지 알 수 있나요?","대표 제품과 용도를 첫 문장에 함께 적으세요.","산업용 펌프에 쓰는 스테인리스 축을 가공합니다.","/insights/machining-capacity/","가공 범위 정리법"],
  ["사양과 조건",15,"제품 사양에 숫자와 단위, 적용 조건이 함께 있나요?","대표 규격 하나에 수치와 단위를 넣고, 달라지는 조건도 적으세요.","표준 축의 지름은 20 mm입니다. 다른 지름은 도면 검토 후 안내합니다.","/insights/pump-flow-head/","사양표에 조건 넣기"],
  ["주문 구분",10,"취급하는 주문 방식과 문의 방법을 명시했나요?","취급하는 주문의 종류와 견적에 필요한 자료를 나눠 안내하세요.","표준품은 모델명을, 주문품은 재질과 치수를 알려 주세요.","/insights/standard-custom-menu/","제품 메뉴 구성법"],
  ["품질 근거",10,"검사 방법이나 공개 가능한 납품 사례가 있나요?","고객명이 드러나지 않는 검사 항목이나 적용 사례를 하나 제시하세요.","샤프트 외경은 마이크로미터로 검사합니다. 성적서 발급 여부는 발주 전에 확인해 주세요.","/insights/cnc-inspection-report/","검사 정보 공개 범위"],
  ["제품 주소",10,"주소를 복사해 새 창에서 열면 같은 제품이 나오나요?","제품마다 직접 열리는 주소와 구별되는 페이지 제목을 정하세요.","제목 예시 — 펌프용 스테인리스 축 20 mm | 회사명","/insights/naver-product-url-check/","제품 주소 확인법"],
  ["견적 준비",15,"견적에 필요한 수량과 자료를 문의 전에 안내하나요?","견적에 꼭 필요한 정보와 추가 협의가 가능한 내용을 구분하세요.","수량과 희망 납기를 알려 주세요. 도면이 없으면 주요 치수를 먼저 보내 주세요.","/insights/tolerance-cost/","견적이 달라지는 조건"],
  ["문의 경로",15,"제품 설명을 읽은 자리에서 바로 문의할 수 있나요?","사양표 밑에 제품명을 넣은 문의 버튼을 두고 실제로 열어 보세요.","펌프용 축 견적 문의하기","/guides/website-brief/","견적 요청서 양식"],
  ["모바일",10,"휴대폰에서 사양표와 문의 버튼을 모두 볼 수 있나요?","모바일 화면에서 첫 열의 항목명과 마지막 열의 단위가 보이는지 확인하세요.","모바일 표 예시 — 외경 20 mm / 재질 SUS304 / 길이 별도 협의","/insights/mobile-spec-table/","모바일 사양표 구성법"],
];

module.exports = function buildCheck({ ROOT, SITE, head, nav, foot, organization, esc }) {
  if (items.reduce((total, item) => total + item[1], 0) !== 100) throw Error('Check weights must total 100');
  const url = SITE.domain + '/guides/website-check/';
  const title = '제조업 홈페이지 무료 진단 | 리뉴얼 전 체크리스트';
  const desc = '제품 소개 문구를 붙여넣고 사양표, 제품 주소, 견적 문의 등 8가지를 점검하세요. 먼저 고칠 곳과 수정 예문을 바로 확인하고 가입 없이 결과를 저장할 수 있습니다.';
  const heading = head({
    title: title + ' — ' + SITE.brandKo, desc, url,
    ogImage: '/assets/img/desk/precision.webp',
    styles: ['/assets/css/site.css', '/assets/css/website-check.css?v=2'], scripts: ['/assets/website-check.js'],
    jsonld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', name: title, description: desc, url, inLanguage: 'ko', publisher: organization,
        mainEntity: { '@type': 'WebApplication', name: '제조업 홈페이지 무료 진단', url, applicationCategory: 'BusinessApplication',
          operatingSystem: 'Web', offers: { '@type': 'Offer', price: 0, priceCurrency: 'KRW' } } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '홈', item: SITE.domain + '/' },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ] },
    ] },
  });
  const questions = items.map(([label, weight, q, action, example, href, link], i) => `
    <fieldset data-label="${esc(label)}" data-weight="${weight}">
      <legend><span>0${i+1} &nbsp; ${esc(label)} · ${weight}점</span>${esc(q)}</legend>
      <div class="wc-options">
        ${[['yes', '예'], ['no', '아니요'], ['unknown', '모르겠어요']].map(([value, name]) =>
          `<label><input type="radio" name="check${i}" value="${value}"><span>${name}</span></label>`).join('\n        ')}
      </div>
      <details><summary>점검 방법과 예문</summary>
        <p class="wc-advice">${esc(action)}</p><p class="wc-example">${esc(example)}</p>
        <a class="resource-link" href="${esc(href)}">${esc(link)}</a>
      </details>
    </fieldset>`).join('\n');
  const template = fs.readFileSync(path.join(__dirname, 'templates', 'website-check.html'), 'utf8').replace('{{QUESTIONS}}', questions);
  const dir = path.join(ROOT, 'guides', 'website-check');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), [heading, nav(''), template, foot(), '</body></html>', ''].join('\n'));
};
