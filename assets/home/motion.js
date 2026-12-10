/* EDITH 모션 — 등장 1회. reduced-motion이거나 JS 미실행이면 아무것도 숨기지 않는다 */
(() => {
  'use strict';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  /* 01 히어로 순차 (로드 시) + 02 켄번즈 */
  const heroSeq = ['.hero-e .hero-category', '.hero-e h1', '.hero-e-sub', '.hero-e .actions'];
  let step = 0;
  heroSeq.forEach((sel) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.setAttribute('data-mo', 'hero');
    el.style.transitionDelay = (step++ * 0.12) + 's';
  });
  document.querySelectorAll('.hero-e-strip > div').forEach((el, i) => {
    el.setAttribute('data-mo', 'hero');
    el.style.transitionDelay = (0.5 + i * 0.1) + 's';
  });
  const kb = document.querySelector('.hero-e-bg img');
  if (kb) kb.classList.add('mo-kb');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('[data-mo="hero"]').forEach((el) => el.classList.add('mo-in'));
  }));

  /* 03 섹션 헤더 리빌 */
  const heads = document.querySelectorAll('main section .section-top, main section .section-title-row, main section .intro-heading, .ai-heading, .ai-deliverable, .ai-cta, .renewal, .diagnosis-grid > div:first-child, .contact-copy, .photo-intro, .photo-compare, .service-layout, .faq-grid > div:first-child, .reshoot-head');
  heads.forEach((el) => el.setAttribute('data-mo', 'rv'));

  /* 04 카드 스태거 */
  const groups = ['.buyer-questions', '.process-grid', '.concept-grid', '.ai-steps', '.photo-benefits', '.diagnosis-form', '.faq-list', '.reshoot-grid'];
  groups.forEach((sel) => {
    document.querySelectorAll(sel).forEach((g) => {
      [].slice.call(g.children).forEach((c, i) => {
        c.setAttribute('data-mo', 'rv');
        c.style.transitionDelay = Math.min(i * 90, 360) + 'ms';
      });
    });
  });

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('mo-in'); io.unobserve(e.target); }
  }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-mo="rv"]').forEach((el) => io.observe(el));

  /* 05 체크 팝 + 가격 형광펜 스윕 — 비교표 진입 시 */
  const table = document.querySelector('.pricing-table');
  if (table) {
    table.classList.add('mo-pop', 'mo-sweep');
    table.querySelectorAll('.plan-status.included').forEach((el, i) => {
      el.style.transitionDelay = Math.min(i * 70, 560) + 'ms';
    });
    const io2 = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { table.classList.add('mo-in'); io2.disconnect(); }
    }), { threshold: 0.15 });
    io2.observe(table);
  }
})();
