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

  const form = document.querySelector('#contact-form');
  const status = document.querySelector('#form-status');
  const makeInquiry = () => {
    const data = new FormData(form);
    const lines = [
      `회사명: ${data.get('company').trim()}`,
      `회신 이메일: ${data.get('email').trim()}`,
      `관심 항목: ${data.get('interest')}`,
      `홈페이지: ${data.get('website').trim() || '없음 / 미입력'}`,
      '', '주력 품목 및 필요한 작업:', data.get('message').trim()
    ];
    const checked = selections();
    if (checked.length) {
      lines.push('', '직접 체크한 홈페이지 항목:');
      checked.forEach(input => lines.push(`${input.closest('fieldset').querySelector('legend').textContent} — ${input.value}`));
    }
    return { subject: `[홈페이지 상담] ${data.get('company').trim()}`, body: lines.join('\n') };
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const {subject, body} = makeInquiry();
    const mailto = `mailto:edithtech@edithtech.co.kr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (mailto.length > 1800) {
      status.textContent = '내용이 길어 메일 앱에서 일부가 빠질 수 있습니다. ‘내용 복사하기’로 전체 내용을 복사한 뒤 위 이메일 주소로 보내주세요. 아직 발송되지 않았습니다.';
      document.querySelector('#copy-inquiry').focus();
      return;
    }
    status.textContent = '메일 앱에서 내용을 확인한 뒤 직접 발송해 주세요. 앱이 열리지 않으면 ‘내용 복사하기’를 이용해 위 이메일 주소로 보내주세요. 아직 접수 완료 상태가 아닙니다.';
    window.location.href = mailto;
  });
  document.querySelector('#copy-inquiry').addEventListener('click', async () => {
    if (!form.reportValidity()) return;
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
    const motion = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('in-view', entry.isIntersecting)), {threshold:.05});
    motion.observe(document.querySelector('.ai-section'));
  }
})();
