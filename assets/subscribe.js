const ask = $('#ask'), conf = $('#confirm'), msg = $('#msg');
let req = null;
if (new URLSearchParams(location.search).get('want') === 'off') $('[value=off]').checked = true;
function step(two) { ask.hidden = two; conf.hidden = !two; if (two) $('#code').focus(); }
ask.addEventListener('submit', async e => {
  e.preventDefault();
  req = { email: $('#email').value.trim(), want: $('[name=want]:checked').value };
  if (!/^\S+@\S+\.\S+$/.test(req.email)) return say(msg, { msg: '이메일 주소를 다시 확인해 주세요.' });
  const r = await busy($('button', ask), '보내는 중…', () => call('subRequest', req));
  say(msg, r); if (r.ok) step(true);
});
conf.addEventListener('submit', async e => {
  e.preventDefault();
  const r = await busy($('button', conf), '확인하는 중…', () => call('subConfirm', Object.assign({ code: $('#code').value.trim() }, req)));
  say(msg, r); if (r.ok) { conf.hidden = true; }
});
$('#back').onclick = () => { $('#code').value = ''; msg.textContent = ''; step(false); };
