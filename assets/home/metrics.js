// Only the agency homepage runs this tag. Never send form contents or unfiltered query strings.
(() => {
  'use strict';
  const id = 'G-5YCN0PEYBZ';
  const query = new URLSearchParams(location.search);
  const source = query.get('utm_source');
  const print = query.get('utm_medium') === 'print' && ['flyer', 'guide'].includes(source);
  // Preserve only explicitly published campaign labels. Drop all arbitrary URL text.
  const content = query.get('utm_content') || '';
  const blog = source === 'naver_blog' && query.get('utm_medium') === 'referral' &&
    query.get('utm_campaign') === 'edith_questions_01' &&
    (content === 'weekly_20261228' || /^e(?:0[1-9]|1[0-2])_(?:body_v1|banner_v4c)$/.test(content));
  const test = query.get('qr_test') === '1';
  const toggle = document.querySelector('#metrics-toggle');
  const key = 'edith-house:metrics-off';
  const blocked = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
  let disabled = !!blocked;
  try { disabled ||= localStorage.getItem(key) === 'yes'; } catch { disabled = true; }
  if (toggle && !blocked) {
    toggle.hidden = false;
    toggle.textContent = disabled ? '방문 통계 켜기' : '방문 통계 끄기';
    toggle.addEventListener('click', () => {
      try {
        localStorage.setItem(key, disabled ? 'no' : 'yes');
      } catch {
        toggle.textContent = '브라우저 저장 차단으로 통계 꺼짐';
        return;
      }
      disabled = !disabled;
      window['ga-disable-' + id] = disabled;
      toggle.textContent = disabled ? '방문 통계 켜기' : '방문 통계 끄기';
      if (!disabled) start();
    });
  }
  let ready = false;
  function gtag() { window.dataLayer.push(arguments); }
  const report = (name, params = {}) => {
    if (!ready || disabled || test) return;
    gtag('event', name, { ...params, send_to: id, print_source: print ? source : 'other' });
  };
  function start() {
    if (ready || disabled || location.hostname !== 'edithtech.co.kr' || document.visibilityState !== 'visible') return;
    ready = true;
    window.dataLayer = window.dataLayer || [];
    const page = new URL('https://edithtech.co.kr/');
    if (print && !test) {
      page.searchParams.set('utm_source', source);
      page.searchParams.set('utm_medium', 'print');
      page.searchParams.set('utm_campaign', 'complex');
      page.searchParams.set('utm_content', source === 'flyer' ? '01-general' : 'sample12');
    }
    if (blog && !test) {
      page.search = new URLSearchParams({
        utm_source: 'naver_blog', utm_medium: 'referral',
        utm_campaign: 'edith_questions_01', utm_content: content
      }).toString();
    }
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    gtag('js', new Date());
    gtag('consent', 'default', { ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' });
    gtag('config', id, {
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_expires:7776000, cookie_update:false, cookie_prefix:'edithhouse',
      page_location:page.href, page_referrer:document.referrer ? new URL(document.referrer).origin : '',
      send_page_view:!test
    });
    if (test) gtag('event', 'edith_qr_check', { send_to:id });
    else if (print) {
      report('qr_visit');
      report('qr_' + source);
    }
    document.head.appendChild(script);
  }
  start();
  document.addEventListener('visibilitychange', start);
  if (test) return;
  let design = '', visibleSince = null, seconds = 0;
  const designData = () => ({ sample_name:design || '미선택' });
  const pause = () => {
    if (visibleSince === null) return;
    seconds += (performance.now() - visibleSince) / 1000;
    visibleSince = null;
  };
  const finish = () => {
    if (!design) return;
    pause();
    report('sample_view_time', { ...designData(), preview_seconds:Math.round(seconds) });
    design = '';
    seconds = 0;
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else if (design) visibleSince = performance.now();
  });
  document.addEventListener('edith-preview', ({detail}) => {
    if (detail.action === 'open') {
      finish();
      design = detail.name;
      if (!document.hidden) visibleSince = performance.now();
      report('sample_open', designData());
    } else if (detail.action === 'choose') report('sample_select', designData());
    else if (detail.action === 'close') finish();
  });
  window.addEventListener('pagehide', finish);
  // A submission leaves this domain. Count the attempt, never infer server acceptance.
  document.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    if (link.matches('a[href^="tel:"]')) report('consult_phone_click');
    else if (link.matches('a[href="#contact"],a[href="#contact-form"]')) report('consult_link_click');
    else if (link.matches('a[href="/guides/website-check/"]')) report('check_link_click', {
      link_position: link.dataset.checkPosition === 'intro' ? 'intro' : 'diagnosis',
    });
    else if (link.matches('a[href="/guides/website-brief/"]')) report('brief_link_click');
  }, true);
  document.querySelector('#contact-form')?.addEventListener('submit', e => {
    if (!e.defaultPrevented) report('consult_submit_attempt');
  });
  if (!print) return;
  document.addEventListener('click', e => {
    const link = e.target.closest('a,button');
    if (!link) return;
    if (link.matches('a[href^="tel:"]')) report('qr_phone_click');
    else if (link.matches('.sample-mail')) {
      report('qr_email_click');
      report('qr_form_open');
    }
    else if (link.matches('#copy-sample-email')) report('qr_copy_click');
    else if (link.matches('a[href="#contact"]')) report('qr_form_open');
  }, true);
  document.querySelector('#contact-form')?.addEventListener('submit', e => {
    if (!e.defaultPrevented) report('qr_form_submit');
  });
})();
