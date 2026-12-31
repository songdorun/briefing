const list = $('#list'), msg = $('#msg'), write = $('#write');
let sort = 'new', page = 1, want = new URLSearchParams(location.search).get('post');
const liked = () => { try { return JSON.parse(localStorage.getItem('songdo_likes') || '{}'); } catch (e) { return {}; } };
const setLiked = (k, on) => { const o = liked(); if (on) o[k] = 1; else delete o[k]; try { localStorage.setItem('songdo_likes', JSON.stringify(o)); } catch (e) { /* 저장 못 해도 동작 */ } };
const likeBtn = (kind, id, n) => { const on = !!liked()[kind + ':' + id]; return `<button class="${kind === 'post' ? 'btn alt sm' : 'lnk'}" data-like="${kind}" data-id="${esc(id)}" aria-pressed="${on}">${on ? '♥' : '♡'} 좋아요 ${n}</button>`; };
const mini = (cls, ph) => `<form class="mini ${cls}"><input class="t" name="content" maxlength="500" aria-label="${ph}" placeholder="${ph}"><input class="t" name="pw" inputmode="numeric" maxlength="4" aria-label="삭제용 숫자 4자리" placeholder="숫자 4자리"><button class="btn sm">등록</button></form>`;

async function load() {
  const r = await call('posts', null, { page, sort });
  if (!r.ok || r.error) { list.innerHTML = `<p class="wait">${esc(r.msg || r.error)}</p>`; return; }
  page = r.page;
  list.innerHTML = r.posts.map(p => `<article class="post" data-post="${esc(p.id)}"><button aria-expanded="false"><b>${esc(p.title)}</b><span class="muted">${esc(p.date)} · 댓글 ${p.comments} · 좋아요 ${p.likes} · 조회 ${p.views}</span></button>
    <div class="more" hidden><div class="body">${esc(p.content)}</div>${likeBtn('post', p.id, p.likes)} <button class="lnk" data-del="post" data-id="${esc(p.id)}">글 삭제</button><h3>댓글</h3><div class="cms"></div>${mini('cadd', '댓글 쓰기')}</div></article>`).join('') || '<p class="wait">아직 글이 없습니다. 첫 글을 남겨 주세요.</p>';
  $('#pager').innerHTML = r.totalPages > 1 ? `<button class="btn alt sm" data-pg="-1" ${page <= 1 ? 'disabled' : ''}>이전</button><span style="align-self:center">${page} / ${r.totalPages}</span><button class="btn alt sm" data-pg="1" ${page >= r.totalPages ? 'disabled' : ''}>다음</button>` : '';
  if (want) { const el = list.querySelector(`[data-post="${CSS.escape(want)}"]`); want = null; if (el) { toggle(el); el.scrollIntoView({ block: 'center' }); } }
}
async function comments(el) {
  const box = $('.cms', el), r = await call('comments', null, { post: el.dataset.post });
  if (!r.ok || r.error) { box.innerHTML = `<p class="muted">${esc(r.msg || r.error)}</p>`; return; }
  const one = (c, re) => `<div class="cm${re ? ' re' : ''}"><p${c.deleted ? ' class="muted"' : ''}>${esc(c.content)}</p><span class="muted">${esc(c.date)}</span> ${c.deleted ? '' : likeBtn('comment', c.id, c.likes) + (re ? '' : `<button class="lnk" data-reply="${esc(c.id)}">답글</button>`) + `<button class="lnk" data-del="comment" data-id="${esc(c.id)}">삭제</button>`}</div>`;
  box.innerHTML = r.comments.map(c => one(c) + c.replies.map(x => one(x, true)).join('')).join('') || '<p class="muted">아직 댓글이 없습니다.</p>';
}
function toggle(el) {
  const more = $('.more', el), open = more.hidden; more.hidden = !open;
  $('button', el).setAttribute('aria-expanded', open);
  if (open && !el.dataset.seen) { el.dataset.seen = 1; comments(el); call('postView', { id: el.dataset.post }); }
}
list.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const el = b.closest('.post');
  if (b.parentNode === el) return toggle(el);
  const d = b.dataset;
  if (d.like) {
    const k = d.like + ':' + d.id, on = !liked()[k]; b.disabled = true;
    const r = await call('like', { kind: d.like, id: d.id, on }); b.disabled = false;
    if (r.ok) { setLiked(k, on); b.setAttribute('aria-pressed', on); b.textContent = `${on ? '♥' : '♡'} 좋아요 ${r.value}`; } else say(msg, r);
  } else if (d.reply && !$('.radd', b.closest('.cm'))) {
    b.closest('.cm').insertAdjacentHTML('beforeend', mini('radd', '답글 쓰기')); const f = $('.radd', b.closest('.cm')); f.dataset.parent = d.reply; $('input', f).focus();
  } else if (d.del) {
    const pw = prompt('삭제하면 되돌릴 수 없습니다. 글을 쓸 때 정한 숫자 4자리를 입력해 주세요.'); if (!pw) return;
    const r = await call(d.del + 'Delete', { id: d.id, pw }); say(msg, r); msg.scrollIntoView({ block: 'center' });
    if (r.ok) d.del === 'post' ? load() : comments(el);
  }
});
list.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, el = f.closest('.post');
  const r = await busy($('button', f), '등록 중…', () => call('commentAdd', { post: el.dataset.post, parent: f.dataset.parent || '', content: f.content.value.trim(), pw: f.pw.value.trim() }));
  if (r.ok) { f.reset(); comments(el); msg.textContent = ''; } else { say(msg, r); alert(r.msg); }
});
$('#pager').addEventListener('click', e => { const g = e.target.dataset.pg; if (g) { page += +g; load(); scrollTo(0, 0); } });
$('.tabs').addEventListener('click', e => { if (!e.target.dataset.sort) return; sort = e.target.dataset.sort; page = 1; document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-pressed', b === e.target)); load(); });
const show = on => { write.hidden = !on; $('#open').hidden = on; if (on) $('#title').focus(); };
$('#open').onclick = () => show(true); $('#close').onclick = () => show(false);
write.addEventListener('submit', async e => {
  e.preventDefault();
  const r = await busy($('button', write), '등록 중…', () => call('postAdd', { title: $('#title').value.trim(), content: $('#content').value.trim(), pw: $('#pw').value.trim() }));
  say(msg, r); if (r.ok) { write.reset(); show(false); page = 1; load(); }
});
load();
