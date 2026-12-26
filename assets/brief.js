(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const fields = byId('brief-fields');
  const draft = byId('draft');
  const status = byId('brief-status');
  const sample = draft.textContent;
  const value = id => byId(id).value.trim();
  function update() {
    const features = [...fields.querySelectorAll('input:checked')].map(input => input.value);
    const rows = [
      ['주력 품목', value('product')], ['제품 구성', value('count')],
      ['거래처 질문', value('question')], ['필요 기능', features.join(', ')],
      ['보유 자료와 일정', value('materials')],
    ];
    const edited = rows.some(([, v]) => v);
    const paragraphs = sample.split('\n\n');
    paragraphs[1] = rows.map(([label, v]) => label + ' — ' + (v || '상담 후 결정')).join('\n');
    draft.textContent = edited ? paragraphs.join('\n\n') : sample;
    byId('draft-title').textContent = edited ? '견적 요청서' : '견적 요청서 예시';
    status.textContent = '';
  }
  fields.addEventListener('input', update);
  window.addEventListener('pageshow', update);
  byId('brief-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.textContent);
      status.textContent = '복사했습니다. 메일이나 상담 양식에 붙여넣으세요.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(draft);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = '선택된 요청서를 직접 복사하거나 TXT로 저장하세요.';
    }
  });
  byId('brief-save').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF', draft.textContent], {type: 'text/plain;charset=utf-8'}));
    link.download = '홈페이지_견적요청서.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    status.textContent = '요청서 다운로드를 시작했습니다.';
  });
  update();
  fields.hidden = false;
  document.querySelector('.brief-actions').hidden = false;
})();
