(() => {
'use strict';

const brands = {
  link: '이디스링크',
  precision: '이디스정밀',
  materials: '이디스머티리얼',
  flow: '이디스플로우',
  instruments: '이디스계측',
  mobility: '이디스모빌리티',
  automation: '이디스오토메이션',
  sheet: '이디스시트',
  surface: '이디스서피스',
  fab: '이디스팹',
  check: '이디스체크',
  care: '이디스케어',
  craft: '이디스크래프트',
};
const steps = [...document.querySelectorAll('.demo-step')];
function selectStep(panelId, moveFocus = false) {
  for (const step of steps) {
    const id = step.getAttribute('aria-controls');
    const active = id === panelId;
    step.setAttribute('aria-pressed', String(active));
    document.getElementById(id).hidden = !active;
  }
  if (moveFocus) document.getElementById(panelId).querySelector('h2').focus();
}

for (const step of steps) {
  step.addEventListener('click', () => selectStep(step.getAttribute('aria-controls')));
}
for (const button of document.querySelectorAll('[data-show-panel]')) {
  button.addEventListener('click', () => selectStep(button.dataset.showPanel, true));
}

const split=document.querySelector('#photo-split');split.addEventListener('input',()=>{split.closest('.photo-compare').style.setProperty('--split',split.value+'%');split.setAttribute('aria-valuetext',`편집 전 ${split.value}%, 편집 후 ${100-Number(split.value)}%`);});
const dialog = document.querySelector('#showroom-dialog');
const frame = document.querySelector('#showroom-frame');
const offer = document.querySelector('#free-sample');
const choice = document.querySelector('#sample-choice');
const interest = document.querySelector('#interest');
const mail = offer.querySelector('.sample-mail');
const web = offer.querySelector('a[href="#contact"]');
const initialMail = mail.href;
const initialTopic = web.dataset.interest;
const embedded = document.querySelector('#embedded-demos');
const demos = embedded ? JSON.parse(embedded.textContent) : null;
let trigger, selectedOption, applying = false;

function setDesign(name) {
  const previous = selectedOption && selectedOption.selected;
  selectedOption?.remove();
  selectedOption = null;
  choice.hidden = !name;
  choice.querySelector('span').textContent = name ? '선택한 시안 · ' + name : '';
  mail.href = initialMail;
  web.dataset.interest = initialTopic;
  if (name) {
    const uri = new URL(initialMail);
    const body = uri.searchParams.get('body');
    const topic = initialTopic + ' · ' + name;
    mail.href = 'mailto:' + uri.pathname + '?subject=' + encodeURIComponent(topic)
      + '&body=' + encodeURIComponent('선택한 시안: ' + name + '\r\n' + body);
    web.dataset.interest = topic;
    selectedOption = new Option(topic,topic);
    interest.add(selectedOption);
    interest.value = topic;
  } else if (previous) interest.value = initialTopic;
}
const signal = action => document.dispatchEvent(new CustomEvent('edith-preview', {
  detail:{ action, name:brands[trigger.dataset.openDemo] }
}));
function previewMode(mobile) {
  frame.classList.toggle('mobile-preview',mobile);
  document.querySelector('#showroom-desktop').setAttribute('aria-pressed',String(!mobile));
  document.querySelector('#showroom-mobile').setAttribute('aria-pressed',String(mobile));
}
document.querySelectorAll('[data-open-demo]').forEach(btn => btn.addEventListener('click', () => {
  trigger = btn;
  const key = btn.dataset.openDemo;
  document.querySelector('#showroom-dialog-title').textContent = brands[key];
  frame.title = brands[key] + ' 가상 브랜드 시안';
  if (demos) {
    frame.removeAttribute('src');
    frame.srcdoc = demos[key];
  } else {
    frame.removeAttribute('srcdoc');
    frame.src = '/showroom/edith-house/' + key + '.html';
  }
  previewMode(false);
  dialog.showModal();
  document.body.style.overflow = 'hidden';
  signal('open');
}));
document.querySelector('#apply-design').addEventListener('click', () => {
  applying = true;
  const label = trigger.querySelector('.sample-title').firstChild.textContent.trim();
  setDesign(brands[trigger.dataset.openDemo] + ' (' + label + ')');
  signal('choose');
  dialog.close();
});
document.querySelector('#sample-clear').addEventListener('click', () => {
  setDesign('');
  offer.focus({preventScroll:true});
});
document.querySelector('#showroom-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  frame.removeAttribute('srcdoc');
  frame.src = 'about:blank';
  signal('close');
  if (applying) {
    applying = false;
    offer.focus({preventScroll:true});
    offer.scrollIntoView({block:'center'});
  } else trigger?.focus();
});
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
for (const mode of ['desktop','mobile']) {
  document.querySelector('#showroom-' + mode).addEventListener('click', () => previewMode(mode === 'mobile'));
}
})();
