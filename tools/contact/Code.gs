const CONTACT_EMAIL = 'edithtech@edithtech.co.kr';
const CONTACT_PAGE = 'https://edithtech.co.kr/#contact';

function doGet() {
  return contactResult_('이디스하우스 제작 상담', '상담 내용을 작성해 주세요.');
}

function doPost(event) {
  const field = event && event.parameter || {};
  const fail = () => contactResult_('접수하지 못했습니다', '잠시 후 다시 시도하거나 이메일로 문의해 주세요.');
  const accepted = () => contactResult_('상담이 접수되었습니다', '작성하신 이메일로 답변드리겠습니다.');
  if (!event || !event.postData || event.postData.length > 24000) return fail();
  if (field.contactFax) return fail();

  const company = String(field.company || '').trim();
  const email = String(field.email || '').trim();
  const message = String(field.message || '').trim();
  const interest = String(field.interest || '').trim();
  const website = String(field.website || '').trim();
  const diagnosis = String(field.diagnosis || '').trim();
  const emailFormat = /^[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
  if (!company || company.length > 100 || email.length > 150 || !emailFormat.test(email) || !message || message.length > 2000 || interest.length > 80 || website.length > 250 || diagnosis.length > 1600) {
    return contactResult_('입력 내용을 확인해 주세요', '회사명, 회신 이메일, 상담 내용을 확인한 뒤 보내 주세요.');
  }

  const body = [
    '회사명: ' + company,
    '회신 이메일: ' + email,
    '관심 항목: ' + interest,
    '홈페이지: ' + (website || '미입력'),
    '', '상담 내용', message,
  ];
  if (diagnosis) body.push('', '홈페이지 직접 점검', diagnosis);

  const cache = CacheService.getScriptCache();
  const requestKey = 'request:' + contactDigest_(body.join('\n'));
  const senderKey = 'sender:' + contactDigest_(email.toLowerCase());
  const minuteKey = 'minute:' + Math.floor(Date.now() / 60000);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return fail();
  try {
    if (cache.get(requestKey)) return accepted();
    const senderCount = Number(cache.get(senderKey)) || 0;
    const minuteCount = Number(cache.get(minuteKey)) || 0;
    if (senderCount >= 3 || minuteCount >= 10 || MailApp.getRemainingDailyQuota() < 1) return fail();

    MailApp.sendEmail({
      to: CONTACT_EMAIL,
      replyTo: email,
      subject: '[이디스하우스] 제작 상담 접수',
      body: body.join('\n'),
    });
    cache.put(requestKey, 'accepted', 1800);
    cache.put(senderKey, String(senderCount + 1), 900);
    cache.put(minuteKey, String(minuteCount + 1), 90);
    return accepted();
  } catch {
    return fail();
  } finally {
    lock.releaseLock();
  }
}

function contactDigest_(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value));
}

function contactResult_(title, message) {
  const accepted = title === '상담이 접수되었습니다';
  const ready = title === '이디스하우스 제작 상담';
  const action = accepted ? '홈페이지로 돌아가기' : '상담 양식으로 이동';
  const destination = accepted ? 'https://edithtech.co.kr/' : CONTACT_PAGE;
  const symbol = accepted ? '<path d="m9 16 5 5 10-11"/>' : ready ? '<path d="M8 16h16m-6-6 6 6-6 6"/>' : '<path d="M16 8v10m0 4v1"/>';
  return HtmlService.createHtmlOutput(`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><base target="_top"><style>
*{box-sizing:border-box}body{margin:0;background:#141615;color:#f4f5ef;font:16px/1.6 system-ui,"Malgun Gothic",sans-serif;word-break:keep-all}
.shell{max-width:1040px;margin:auto;padding:0 clamp(22px,5vw,64px)}header,footer{padding:22px 0;border-bottom:1px solid #3f463e}
.brand{font-size:24px;font-weight:750;letter-spacing:-.065em;color:inherit;text-decoration:none}.brand span{font-weight:400}.brand i{display:inline-block;background:#c7ff4d;width:7px;height:7px;margin-left:4px;border-radius:50%}
main{min-height:65vh;display:grid;align-content:center;padding:clamp(56px,10vh,100px) 0}.mark{display:grid;place-items:center;width:72px;height:72px;border:1px solid #748652;border-radius:50%;background:radial-gradient(circle,#29371e,transparent 73%)}svg{width:40px;fill:none;stroke:#c7ff4d;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
h1{font-size:clamp(32px,5vw,58px);line-height:1.14;letter-spacing:-.055em;margin:24px 0 12px}p{margin:0;color:#c1c8bd}.actions{display:flex;flex-wrap:wrap;align-items:center;gap:20px;margin-top:30px}a{color:inherit}.primary{background:#c7ff4d;color:#172017;border-radius:6px;padding:12px 18px;text-decoration:none;font-weight:650}.email{font-size:14px;text-underline-offset:5px}footer{border:0;border-top:1px solid #3f463e;color:#aab1a7;font-size:13px}
@media(prefers-reduced-motion:no-preference){svg{animation:appear .5s ease-out}@keyframes appear{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}}
</style></head><body><div class="shell"><header><a class="brand" href="https://edithtech.co.kr/" aria-label="이디스하우스 홈">edith<span>house</span><i></i></a></header>
<main><div class="mark" aria-hidden="true"><svg viewBox="0 0 32 32">${symbol}</svg></div><h1>${title}</h1><p>${message}</p><div class="actions"><a class="primary" href="${destination}">${action} ↗</a><a class="email" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></div></main><footer>이디스하우스 · 제조업 홈페이지 제작 상담</footer></div></body></html>`)
    .setTitle(title)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
