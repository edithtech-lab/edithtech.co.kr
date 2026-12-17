(() => {
  const group = document.querySelector('.jn-topics');
  if (group) {
    const buttons = [...group.querySelectorAll('button')];
    const tiles = [...document.querySelectorAll('[data-topic]')];
    const status = document.querySelector('.jn-sr');
    function filter(topic) {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === topic)));
      const matches = tiles.filter(t => !topic || t.dataset.topic === topic);
      tiles.forEach(t => {
        t.hidden = !matches.includes(t);
        t.classList.toggle('jn-cover', t === matches[0]);
      });
      status.textContent = (topic || '전체') + ' ' + matches.length + '편';
    }
    group.hidden = false;
    buttons.forEach(b => b.addEventListener('click', () => filter(b.dataset.filter)));
  }
  const toc = document.querySelector('.jn-toc');
  if (!toc) return;
  const links = [...toc.querySelectorAll('a')];
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  let current;
  function highlight() {
    const passed = sections.filter(s => s && s.getBoundingClientRect().top <= 136);
    const next = links[passed.length - 1];
    if (next === current) return;
    if (current) current.removeAttribute('aria-current');
    current = next;
    if (current) current.setAttribute('aria-current', 'location');
  }
  addEventListener('scroll', highlight, { passive: true });
  addEventListener('resize', highlight);
  highlight();
})();
