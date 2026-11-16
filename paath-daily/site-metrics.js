(() => {
  'use strict';
  const id = 'G-MTEB9QLH3W';
  const key = 'paath-daily:site-metrics-consent:v1';
  const panel = document.querySelector('[data-metrics-panel]');
  if (!panel) return;
  const query = new URLSearchParams(location.search);
  const testing = query.get('qa') === '1' || !['edithtech.co.kr', 'www.edithtech.co.kr'].includes(location.hostname);
  const allowedPath = ['/paath-daily/', '/paath-daily/hanuman-chalisa-meaning/'].includes(location.pathname);
  let started = false;
  let choice;
  try { choice = localStorage.getItem(key); } catch {}

  function start() {
    if (started || testing || !allowedPath || choice !== 'granted') return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    let referrer = '';
    try { referrer = document.referrer ? new URL(document.referrer).origin : ''; } catch {}
    // Never send the reader URL, query strings, fragments, verse selections,
    // local prayer records, notes, audio or a user identifier to Analytics.
    const page = {
      page_location: location.origin + '/paath-daily/',
      page_title: 'Paath Daily public website', page_referrer: referrer
    };
    window.gtag('config', id, {
      send_page_view: false, allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_prefix: 'paath', cookie_domain: 'none', cookie_path: '/paath-daily',
      cookie_expires: 60 * 60 * 24 * 30, cookie_update: false,
      ...page
    });
    window.gtag('event', 'page_view', { send_to: id, ...page });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }

  function choose(value) {
    const wasRunning = started;
    choice = value;
    try { localStorage.setItem(key, value); } catch {}
    panel.hidden = true;
    if (value === 'granted') { start(); return; }
    window['ga-disable-' + id] = true;
    // Only this site's optional analytics cookies use the paath prefix.
    for (const entry of document.cookie.split(';')) {
      const name = entry.split('=')[0].trim();
      if (!name.startsWith('paath')) continue;
      for (const path of ['/paath-daily', '/paath-daily/']) {
        document.cookie = name + '=; Max-Age=0; Path=' + path + '; SameSite=Lax; Secure';
      }
    }
    // Unload the library as well as disabling future measurement.
    if (wasRunning) location.reload();
  }

  document.querySelectorAll('[data-metrics-choice]').forEach(button => {
    button.addEventListener('click', () => choose(button.dataset.metricsChoice));
  });
  document.querySelectorAll('[data-metrics-open]').forEach(button => {
    button.addEventListener('click', () => {
      panel.hidden = false;
      panel.querySelector('button').focus();
    });
  });
  panel.hidden = choice === 'granted' || choice === 'denied';
  start();
})();
