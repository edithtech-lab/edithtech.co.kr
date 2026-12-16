(() => {
  'use strict';
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#mobile-menu');
  const setMenu = open => { menu.hidden = !open; menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기'); };
  menuButton.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuButton.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.header')) setMenu(false); });
  const desktop = matchMedia('(min-width:801px)');
  desktop.addEventListener('change', e => { if(e.matches) setMenu(false); });

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const selectTab = tab => {
    tabs.forEach(item => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      item.querySelector('.tab-plus').textContent = selected ? '−' : '＋';
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', e => {
      let next;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { e.preventDefault(); selectTab(tabs[next]); tabs[next].focus(); }
    });
  });
  // Tabs use both directions because the mobile layout is a two-column grid.
  const small = matchMedia('(max-width:580px)');
  const tablist = document.querySelector('[role="tablist"]');
  const updateOrientation = () => tablist.setAttribute('aria-orientation', small.matches ? 'horizontal' : 'vertical');
  small.addEventListener('change', updateOrientation); updateOrientation();

  const results = document.querySelector('#diagnosis-result');
  const selections = () => [...document.querySelectorAll('.diagnosis input:checked')];
  document.querySelector('.diagnosis-form').addEventListener('change', () => {
    const selected = selections();
    const improve = selected.filter(i => i.value === '보완 필요').length;
    const unknown = selected.filter(i => i.value === '모르겠음').length;
    results.textContent = `${selected.length}/5개 응답 · 보완 필요 ${improve}개 · 모르겠음 ${unknown}개. 선택한 항목을 상담 메일에 함께 정리합니다.`;
  });
  document.querySelectorAll('[data-interest]').forEach(link => {
    link.addEventListener('click', () => { document.querySelector('#interest').value = link.dataset.interest; });
  });

  const copyEmail = document.querySelector('#copy-sample-email');
  if (copyEmail && navigator.clipboard?.writeText) {
    const address = document.querySelector('.sample-mail b');
    const notice = document.querySelector('#sample-copy-status');
    copyEmail.hidden = false;
    copyEmail.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(address.textContent.trim());
        notice.textContent = '이메일 주소를 복사했습니다.';
      } catch {
        const selection = window.getSelection();
        selection?.selectAllChildren(address);
        notice.textContent = '이메일 주소를 직접 복사하거나 웹에서 신청해 주세요.';
      }
    });
  }

  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  const selectedAnswers = () => selections().map(input => `${input.closest('fieldset').querySelector('legend').textContent} — ${input.value}`);
  const makeInquiry = () => {
    const data = new FormData(form);
    const lines = [
      `회사명: ${data.get('company').trim()}`,
      `회신 이메일: ${data.get('email').trim()}`,
      `연락처: ${(data.get('phone') || '').trim() || '미입력'}`,
      `관심 항목: ${data.get('interest')}`,
      `홈페이지: ${data.get('website').trim() || '없음 / 미입력'}`,
      '', '주력 품목 및 필요한 작업:', data.get('message').trim()
    ];
    const answers = selectedAnswers();
    if (answers.length) lines.push('', '직접 체크한 홈페이지 항목:', ...answers);
    return { subject: `[홈페이지 상담] ${data.get('company').trim()}`, body: lines.join('\n') };
  };
  const submitButton = form.querySelector('[type="submit"]');
  form.addEventListener('submit', event => {
    if (submitButton.disabled) {
      event.preventDefault();
      return;
    }
    form.elements.diagnosis.value = selectedAnswers().join('\n');
    submitButton.disabled = true;
    status.textContent = '상담 내용을 보내고 있습니다.';
  });
  window.addEventListener('pageshow', () => {
    submitButton.disabled = false;
    status.textContent = '';
  });
  document.querySelector('#copy-inquiry').addEventListener('click', async () => {
    const requiredFields = ['company', 'email', 'message'];
    for (const name of requiredFields) {
      if (!form.elements[name].reportValidity()) return;
    }
    const {subject, body} = makeInquiry();
    const text = `받는 사람: edithtech@edithtech.co.kr\n제목: ${subject}\n\n${body}`;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        const field = document.createElement('textarea'); field.value = text; field.style.position='fixed'; field.style.left='-9999px'; document.body.appendChild(field); field.select();
        const success = document.execCommand('copy'); field.remove(); if (!success) throw new Error('copy unavailable');
      }
      status.textContent = '상담 내용을 복사했습니다. 메일에 붙여넣어 직접 보내주세요. 이 화면에서 발송되지는 않았습니다.';
    } catch {
      status.textContent = '자동 복사를 사용할 수 없습니다. 아래 내용에서 직접 복사해 주세요.';
      let manual = document.querySelector('#manual-copy');
      if (!manual) { manual=document.createElement('textarea'); manual.id='manual-copy'; manual.readOnly=true; manual.setAttribute('aria-label','직접 복사할 상담 내용'); form.appendChild(manual); }
      manual.value=text; manual.focus(); manual.select();
    }
  });
  if ('IntersectionObserver' in window) {
    const floating = document.querySelector('.floating-cta');
    const visibility = new Map();
    const floatingObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => visibility.set(entry.target, entry.isIntersecting));
      const hide = [...visibility.values()].some(Boolean);
      floating.classList.toggle('is-hidden', hide);
      floating.tabIndex = hide ? -1 : 0;
      floating.setAttribute('aria-hidden', String(hide));
    }, {threshold:0});
    floatingObserver.observe(document.querySelector('.hero'));
    floatingObserver.observe(document.querySelector('#contact'));
    const offer = document.querySelector('.sample-offer');
    if (offer) floatingObserver.observe(offer);
    const motion = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting}) => {
        target.classList.toggle('in-view', isIntersecting);
        if (isIntersecting && !target.classList.contains('ai-section')) motion.unobserve(target);
      });
    }, {threshold:.05});
    motion.observe(document.querySelector('.ai-section'));
    document.querySelectorAll('.pricing-group, .buyer-questions, .ai-steps').forEach(group => motion.observe(group));
  }

  // 재촬영 비포/애프터 드래그 슬라이더 + 전/후 점프 버튼
  document.querySelectorAll('.ba-slider').forEach(card => {
    const range = card.querySelector('input[type="range"]');
    const apply = v => {
      card.style.setProperty('--split', v + '%');
      range.value = v;
      range.setAttribute('aria-valuetext', `촬영 전 ${v}%, 촬영 후 ${100 - v}%`);
    };
    let frame;
    const stop = () => cancelAnimationFrame(frame);
    range.addEventListener('pointerdown', stop);
    range.addEventListener('input', () => { stop(); apply(Number(range.value)); });
    card.querySelectorAll('button.compare-label').forEach(btn => {
      btn.addEventListener('click', () => {
        stop();
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return apply(Number(btn.dataset.split));
        const from = Number(range.value), to = Number(btn.dataset.split), t0 = performance.now(), D = 450;
        const ease = x => 1 - Math.pow(1 - x, 3);
        const tick = now => {
          const p = Math.min(1, (now - t0) / D);
          apply(Math.round(from + (to - from) * ease(p)));
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      });
    });
  });
})();
