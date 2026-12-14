// The same twelve buttons power both the rail and the existing full-screen demo.
(() => {
  'use strict';
  const root = document.querySelector('#concepts');
  const rail = root.querySelector('#sample-rail');
  const cards = Array.from(rail.children);
  const groups = Array.from(root.querySelectorAll('.sample-groups button'));
  const [back, next] = root.querySelectorAll('.sample-arrows button');
  const track = root.querySelector('.sample-track');
  const count = root.querySelector('.sample-count');
  const status = root.querySelector('#sample-status');
  const index = root.querySelector('#sample-index');
  const all = root.querySelector('#sample-all');
  const small = matchMedia('(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const perGroup = cards.length / groups.length;
  const step = () => small.matches ? 1 : perGroup;
  const pad = n => String(n).padStart(2, '0');
  const offset = n => cards[n].offsetLeft - cards[0].offsetLeft;
  const label = card => card.querySelector('.sample-title').firstChild.textContent;
  let at = 0;
  let pending;
  let frame;

  function update(n) {
    at = n;
    const group = Math.floor(n / perGroup);
    const page = Math.floor(n / step());
    const total = cards.length / step();
    groups.forEach((b, i) => b.setAttribute('aria-pressed', String(i === group)));
    count.innerHTML = '<b>' + pad(page + 1) + '</b> / ' + pad(total);
    track.style.setProperty('--pages', total);
    track.style.setProperty('--page', page);
    status.textContent = (small.matches ? label(cards[n]) : groups[group].textContent)
      + ', ' + total + '개 중 ' + (page + 1) + '번째';
  }

  function go(n, instant = false) {
    const target = (n + cards.length) % cards.length;
    const first = Math.floor(target / step()) * step();
    pending = first;
    rail.scrollTo({left: offset(first), behavior: instant || reduced.matches ? 'instant' : 'smooth'});
    if (instant || reduced.matches || Math.abs(rail.scrollLeft - offset(first)) < 1) {
      pending = undefined;
      update(first);
    }
  }

  function measure() {
    frame = 0;
    const page = Math.round(rail.scrollLeft / Math.max(1, offset(step())));
    const n = Math.min(cards.length - step(), Math.max(0, page * step()));
    if (at !== n) update(n);
    if (pending === n) pending = undefined;
  }

  root.querySelector('.sample-tools').hidden = track.hidden = all.hidden = false;
  root.classList.add('has-rail');
  update(0);
  groups.forEach((b, i) => b.addEventListener('click', () => go(i * perGroup)));
  const move = dir => go((pending ?? at) + dir * step());
  back.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(measure); }, {passive:true});
  rail.addEventListener('scrollend', () => { pending = undefined; measure(); });
  for (const event of ['pointerdown', 'wheel']) {
    rail.addEventListener(event, () => { pending = undefined; }, {passive:true});
  }
  small.addEventListener('change', () => go(at, true));
  rail.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const i = cards.indexOf(e.target.closest('.sample'));
    const dest = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: cards.length - 1 }[e.key];
    if (dest === undefined) return;
    e.preventDefault();
    const n = (dest + cards.length) % cards.length;
    cards[n].focus({preventScroll:true});
    go(n);
  });
  rail.addEventListener('focusin', e => {
    const n = cards.indexOf(e.target);
    if (n >= 0 && e.target.matches(':focus-visible')) go(n, true);
  });

  // Build the overview only on request. No duplicate demo frames or IDs.
  all.addEventListener('click', () => {
    const list = index.querySelector('.sample-list');
    if (!list.childElementCount) cards.forEach((card, i) => {
      const pick = document.createElement('button');
      pick.type = 'button';
      const thumb = card.querySelector('.sample-view').cloneNode(true);
      pick.append(thumb, label(card));
      pick.addEventListener('click', () => {
        index.close();
        go(i, true);
        card.click();
      });
      list.append(pick);
    });
    index.showModal();
  });
  index.querySelector('button').addEventListener('click', () => index.close());
  index.addEventListener('click', e => {
    if (e.target !== index) return;
    const r = index.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) index.close();
  });
})();
