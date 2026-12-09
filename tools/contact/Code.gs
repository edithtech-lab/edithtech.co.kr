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
  // Both arguments come from fixed application messages above.
  return HtmlService.createHtmlOutput(`<!doctype html>
    <html lang="ko"><head><meta charset="utf-8"><base target="_top">
    <style>body{margin:0;padding:12vh 24px;background:#151915;color:#f3f5ee;font:16px/1.6 system-ui,sans-serif}main{max-width:520px;margin:auto}a{color:#c7ff4d}h1{line-height:1.25}</style>
    </head><body><main><p>EDITH HOUSE</p><h1>${title}</h1><p>${message}</p>
    <p><a href="${CONTACT_PAGE}">이디스하우스로 돌아가기</a></p>
    <p><a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p></main></body></html>`)
    .setTitle(title)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
