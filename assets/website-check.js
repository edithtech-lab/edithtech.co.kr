// This tool runs locally. Never store, log or forward a visitor's product copy or answers.
(() => {
  'use strict';
  const rules = [
    ['수치·단위', /\d\s*(?:mm|cm|㎜|㎝|μm|µm|㎛|m(?:²|³|2|3)?|kg|㎏|g|t|mpa|bar|kw|rpm|°c|℃|%|톤|인치|리터)(?![a-z])/i],
    ['수량', /수량|최소\s*주문|MOQ|\d\s*(?:개(?!월|년)|세트|대분|대(?!째|학생|학|기업|출|표|비)|pcs|ea)(?![a-z])/i],
    ['납기', /납기|납품일|수령일|출고|배송일|소요\s*기간|리드\s*타임/],
    ['문의', /문의|견적|상담|연락|전화|이메일|메일로/],
  ];
  const checkCopy = value => rules.map(([label, re]) => ({label, found: re.test(value)}));
  function evaluate(items) {
    const unknown = items.filter(i => i.value === 'unknown').length;
    const no = items.filter(i => i.value === 'no').length;
    const confirmed = items.filter(i => i.value === 'yes');
    const score = confirmed.reduce((sum, item) => sum + item.weight, 0);
    const order = items.filter(i => i.value === 'no' || i.value === 'unknown')
      .sort((a, b) => Number(a.value === 'unknown') - Number(b.value === 'unknown') || b.weight - a.weight);
    return { score, no, unknown, yes: confirmed.length, count: confirmed.length + no + unknown, order };
  }
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = { checkCopy, evaluate };
    return;
  }
  const el = id => document.getElementById('wc-' + id);
  const node = (tag, text) => {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  };
  const fields = [...el('items').querySelectorAll('fieldset')];
  const copy = el('copy');
  const items = fields.map((field, index) => {
    field.id = 'wc-item-' + index;
    const link = field.querySelector('a');
    return {
      field, label: field.dataset.label, weight: Number(field.dataset.weight),
      advice: field.querySelector('.wc-advice').textContent,
      example: field.querySelector('.wc-example').textContent,
      href: link.href, link: link.textContent,
    };
  });
  const sample = '펌프용 스테인리스 축을 제작합니다. 표준 지름은 20 mm입니다. 필요한 수량과 도면을 보내 주시면 견적을 안내합니다.';
  let report = '';
  function inspect() {
    const value = copy.value.trim();
    el('count').textContent = copy.value.length.toLocaleString('ko-KR') + ' / 2,200자';
    el('demo').hidden = !!value && value !== sample;
    el('demo').textContent = value ? '예문 지우기' : '예문 써 보기';
    const markers = el('markers');
    markers.replaceChildren();
    if (!value) return [];
    const checks = checkCopy(value);
    checks.forEach(({ label, found }) => {
      const mark = node('span', label + (found ? ' 발견' : ' 확인 필요'));
      if (found) mark.className = 'found';
      markers.append(mark);
    });
    return checks.map(c => c.label + (c.found ? ' 발견' : ' 확인 필요'));
  }
  function render() {
    const markers = inspect();
    items.forEach(i => { i.value = i.field.querySelector('input:checked')?.value; });
    const { score, count, unknown, no, yes, order } = evaluate(items);
    const done = count === items.length;
    const result = done ? score + ' / 100점' : count + ' / ' + items.length + '개 응답';
    el('summary').textContent = result;
    el('progress').value = count;
    const totals = '예 ' + yes + '개 · 아니요 ' + no + '개 · 모르겠어요 ' + unknown + '개';
    el('state').textContent = count ? totals : '8개 항목을 모두 선택하면 점수와 개선 순서가 표시됩니다.';
    const next = items.find(i => !i.value);
    el('next').hidden = done;
    if (next) {
      el('next').href = '#' + next.field.id;
      el('next').textContent = next.label + ' 문항으로 이동 ↓';
    }
    el('export').hidden = !done;
    el('manual').hidden = true;
    el('manual').value = '';
    el('status').textContent = '';
    const plan = el('plan');
    plan.replaceChildren();
    report = '';
    if (!done) return;
    const heading = order.length ? '먼저 볼 항목 ' + Math.min(order.length, 3) + '가지' : '모두 확인했습니다';
    plan.append(node('h3', heading));
    const output = ['이디스하우스 | 제조업 홈페이지 자가진단', result, totals,
      '‘예’ 응답의 배점만 합산합니다. 검색 순위나 실제 노출은 측정하지 않습니다.', '',
      ...items.map(i => i.label + ' (' + i.weight + '점) — ' + ({yes:'예',no:'아니요',unknown:'모르겠어요'})[i.value])];
    if (markers.length) output.push('', '문구 점검 (배점 제외)', markers.join(' / '));
    output.push('', heading);
    if (!order.length) {
      const advice = '다른 제품 하나를 골라 휴대폰에서 사양 확인부터 문의 화면 열기까지 다시 해 보세요.';
      plan.append(node('p', advice));
      output.push(advice);
    }
    order.slice(0, 3).forEach((i, n) => {
      const title = (n + 1) + '. ' + i.label + (i.value === 'no' ? ' 개선' : ' 확인');
      const tip = node('details', '');
      tip.open = n === 0;
      const link = node('a', i.link + ' ↗');
      link.href = i.href;
      tip.append(node('summary', title), node('p', i.advice), node('blockquote', i.example), link);
      plan.append(tip);
      output.push(title, i.advice, '예문 — ' + i.example, i.href, '');
    });
    output.push('예문은 실제 제품에 맞게 수정하세요.', 'https://edithtech.co.kr/guides/website-check/');
    report = output.join('\n');
  }
  el('items').addEventListener('change', render);
  copy.addEventListener('input', render);
  el('demo').addEventListener('click', () => {
    copy.value = copy.value.trim() ? '' : sample;
    render();
    copy.focus();
  });
  el('reset').addEventListener('click', () => {
    if ((copy.value || items.some(i => i.value)) && !window.confirm('입력한 문구와 모든 응답을 지울까요?')) return;
    copy.value = '';
    fields.forEach(field => {
      field.querySelectorAll('input').forEach(input => { input.checked = false; });
      field.querySelector('details').open = false;
    });
    render();
    copy.focus();
  });
  el('clipboard').addEventListener('click', async () => {
    const current = report;
    if (!current) return;
    try {
      await navigator.clipboard.writeText(current);
      if (current === report) el('status').textContent = '진단 결과를 복사했습니다.';
    } catch {
      if (current !== report) return;
      const manual = el('manual');
      manual.value = report;
      manual.hidden = false;
      manual.select();
      el('status').textContent = '선택한 결과를 직접 복사해 주세요.';
    }
  });
  el('save').addEventListener('click', () => {
    if (!report) return;
    const url = URL.createObjectURL(new Blob(['\uFEFF', report], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.download = 'edith-house-check.txt';
    link.href = url;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  });
  render();
  document.querySelector('.wc-copybox').hidden = false;
  ['result', 'jump', 'finish'].forEach(id => { el(id).hidden = false; });
  window.addEventListener('pageshow', render);
})();
