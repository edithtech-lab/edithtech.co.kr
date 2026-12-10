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

  /* 06 사진 비교 자동 데모 — 처음 보일 때 손잡이가 좌→우로 훑고 가운데로 (1회) */
  const cmp = document.querySelector('.photo-compare');
  const rng = document.getElementById('photo-split');
  if (cmp && rng) {
    const io3 = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io3.disconnect();
      rng.value = 8;
      rng.dispatchEvent(new Event('input', { bubbles: true }));
      let user = false;
      rng.addEventListener('pointerdown', () => { user = true; }, { once: true });
      const keys = [[0, 8], [0.62, 92], [1, 50]];
      const T = 2800;
      const ease = (x) => x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      const run = () => {
        const t0 = performance.now();
        const tick = (now) => {
          if (user) return;
          const p = Math.min(1, (now - t0) / T);
          let v = 50;
          for (let i = 1; i < keys.length; i++) {
            if (p <= keys[i][0]) {
              const a = keys[i - 1], b = keys[i];
              v = a[1] + (b[1] - a[1]) * ease((p - a[0]) / (b[0] - a[0]));
              break;
            }
          }
          rng.value = Math.round(v);
          rng.dispatchEvent(new Event('input', { bubbles: true }));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      };
      setTimeout(run, 420);
    }), { threshold: 0.55 });
    io3.observe(cmp);
  }

  /* 07 재촬영 카드 — 처음 보일 때 '촬영 전'을 잠깐 보여주고 '후'로 전환 (1회) */
  const baGrid = document.querySelector('.reshoot-grid');
  if (baGrid) {
    const io4 = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      io4.disconnect();
      baGrid.querySelectorAll('.ba').forEach((ba, i) => {
        ba.classList.add('show-before');
        setTimeout(() => {
          ba.classList.remove('show-before');
          ba.querySelectorAll('.ba-tags button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === 'after')));
        }, 1100 + i * 350);
      });
    }), { threshold: 0.35 });
    io4.observe(baGrid);
  }
})();
