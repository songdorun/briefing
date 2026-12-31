const form = $('#form'), msg = $('#msg'), again = $('#again');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const b = {}; ['category', 'place', 'title', 'content', 'contact'].forEach(k => { b[k] = $('#' + k).value.trim(); });
  if (b.title.length < 2) return say(msg, { msg: '제목을 2자 이상 입력해 주세요.' });
  if (b.content.length < 5) return say(msg, { msg: '내용을 5자 이상 입력해 주세요.' });
  const r = await busy($('button', form), '접수하는 중…', () => call('whistle', b));
  say(msg, r.ok ? { ok: true, msg: `${r.msg} 접수번호 ${r.ticket}` } : r);
  if (r.ok) { form.hidden = true; again.hidden = false; }
});
again.onclick = () => { form.reset(); form.hidden = false; again.hidden = true; msg.textContent = ''; };
