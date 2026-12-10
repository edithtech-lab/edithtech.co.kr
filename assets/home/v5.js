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
const dialog=document.querySelector('#showroom-dialog'),frame=document.querySelector('#showroom-frame');let trigger;
const embedded=document.querySelector('#embedded-demos');const demos=embedded?JSON.parse(embedded.textContent):null;
document.querySelectorAll('[data-open-demo]').forEach(btn=>btn.addEventListener('click',()=>{trigger=btn;const key=btn.dataset.openDemo;document.querySelector('#showroom-dialog-title').textContent=brands[key];frame.title=brands[key]+' 가상 브랜드 시안';if(demos){frame.removeAttribute('src');frame.srcdoc=demos[key];}else{frame.removeAttribute('srcdoc');frame.src='/showroom/edith-house/'+key+'.html';}frame.classList.remove('mobile-preview');document.querySelector('#showroom-desktop').setAttribute('aria-pressed','true');document.querySelector('#showroom-mobile').setAttribute('aria-pressed','false');dialog.showModal();document.body.style.overflow='hidden';}));
document.querySelector('#showroom-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.style.overflow='';frame.removeAttribute('srcdoc');frame.src='about:blank';trigger?.focus();});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
for(const mode of ['desktop','mobile'])document.querySelector('#showroom-'+mode).addEventListener('click',()=>{frame.classList.toggle('mobile-preview',mode==='mobile');document.querySelector('#showroom-desktop').setAttribute('aria-pressed',String(mode==='desktop'));document.querySelector('#showroom-mobile').setAttribute('aria-pressed',String(mode==='mobile'));});

})();
