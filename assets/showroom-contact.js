// Standalone previews may be opened from a shared specification or a technical note.
// The homepage already supplies its own controls around the embedded preview.
(() => {
  if (window.self !== window.top) return;
  const footer = document.querySelector('body > footer');
  if (!footer) return;
  const query = new URLSearchParams(location.search);
  const content = query.get('utm_content') || '';
  const fromBlog = query.get('utm_source') === 'naver_blog' && query.get('utm_medium') === 'referral' &&
    query.get('utm_campaign') === 'edith_questions_01' && /^e(?:0[1-9]|1[0-2])_(?:body_v1|banner_v4c)$/.test(content);
  const contact = new URL('/', location.origin);
  // Only the landing page runs metrics. Carry the original approved referral labels there.
  if (fromBlog) contact.search = new URLSearchParams({
    utm_source: 'naver_blog', utm_medium: 'referral', utm_campaign: 'edith_questions_01', utm_content: content
  });
  contact.hash = 'contact';
  const panel = document.createElement('div');
  const root = panel.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host{display:block;clear:both}
    aside{background:#141615;color:#f7f8f4;font:16px/1.55 "Pretendard Variable",Pretendard,system-ui,sans-serif;word-break:keep-all}
    .wrap{max-width:1100px;margin:auto;padding:32px 6%;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:22px}
    small{display:block;color:#c7ff4d;font-weight:750;font-size:14px;margin-bottom:6px}
    b{font-size:clamp(19px,2vw,25px);letter-spacing:-.04em}
    p{margin:6px 0 0;font-size:15px;color:#c5cac7}
    nav{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
    a{border:1px solid #6d7470;color:inherit;padding:11px 18px;border-radius:28px;font-size:15px;font-weight:700;text-decoration:none}
    a:first-child{background:#c7ff4d;border-color:#c7ff4d;color:#141615}
    a:hover{text-decoration:underline;text-underline-offset:3px}
    a:focus-visible{outline:3px solid white;outline-offset:4px}
    @media(max-width:440px){nav{width:100%}a{text-align:center;flex:auto}}
    @media print{aside{display:none}}
  </style>
  <aside aria-label="이디스하우스 홈페이지 제작 안내"><div class="wrap">
    <div><small>EDITH HOUSE · 가상 브랜드 시안</small>
      <b>우리 회사 제품도 이렇게 보여줄 수 있을까요?</b>
      <p>주력 품목과 거래처가 자주 묻는 질문을 알려주세요.</p>
    </div>
    <nav aria-label="홈페이지 제작"><a href="/#contact">홈페이지 제작 상담</a><a href="/guides/website-brief/">견적 요청서 양식</a></nav>
  </div></aside>`;
  root.querySelector('a').href = contact.href;
  // Give direct visitors the next step after the section they were sent to.
  const target = document.getElementById(location.hash.slice(1));
  const section = target?.closest('section');
  if (section?.parentElement === document.body && section.nextElementSibling !== footer) section.after(panel);
  else footer.before(panel);
})();

