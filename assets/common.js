const $ = (s, r) => (r || document).querySelector(s);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https?:\/\//i.test(u || '') ? esc(u) : '#';
const FAIL = '연결하지 못했습니다. 인터넷 상태를 확인하고 다시 시도해 주세요.';

// 로그인 정보(쿠키)를 보내지 않으므로 어떤 구글 계정으로 로그인돼 있어도 똑같이 동작합니다
async function call(action, body, query) {
  const base = window.SONGDO_API;
  if (!base) return { ok: false, msg: '아직 준비 중입니다. 곧 열립니다.' };
  try {
    const r = body
      ? await fetch(base, { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action }, body)) })
      : await fetch(base + '?' + new URLSearchParams(Object.assign({ action }, query)), { credentials: 'omit' });
    return await r.json();
  } catch (e) { return { ok: false, msg: FAIL }; }
}
function say(el, r) { el.textContent = r.msg || ''; el.className = 'msg' + (r.ok ? '' : ' err'); }
async function busy(btn, label, fn) {
  const t = btn.textContent; btn.disabled = true; btn.textContent = label;
  try { return await fn(); } finally { btn.disabled = false; btn.textContent = t; }
}
