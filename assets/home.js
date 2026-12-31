const LV = ['한산', '보통', '혼잡', '매우혼잡'], D = '일월화수목금토', app = $('#app');
const lv = n => `<span class="lv lv${n}">${LV[n]}</span>`;
const dc = (dow, hol) => dow === 0 || hol ? 'sun' : dow === 6 ? 'sat' : '';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

const num = v => Number(v).toLocaleString('ko-KR');
const chg = d => d == null ? '-' : `${d > 0 ? '▲' : d < 0 ? '▼' : ''} ${Math.abs(d)}%`;

function newsHtml(list) {
  if (!list.length) return '<p class="muted">최근 24시간 안에 찾은 뉴스가 없습니다.</p>';
  const keys = [...new Set(list.map(n => n.key))], of = k => list.filter(n => n.key === k);
  return `<div class="chips" role="group" aria-label="키워드 고르기"><button data-g="" aria-pressed="true">전체</button>${keys.map(k => `<button data-g="${esc(k)}" aria-pressed="false">${esc(k)} ${of(k).length}</button>`).join('')}</div>
  ${keys.map(k => `<div class="ng" data-g="${esc(k)}"><h3>${esc(k)}</h3><ul class="list">${of(k).map(n => `<li><a href="${safeUrl(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.title)}</a><p>${n.time}${n.count > 1 ? ` · <span class="many">${n.count}건 보도</span>` : ''}</p></li>`).join('')}</ul>${of(k).length > 3 ? `<button class="lnk" data-more="1">${esc(k)} 뉴스 ${of(k).length - 3}건 더 보기</button>` : ''}</div>`).join('')}`;
}
function rideHtml(r) {
  const max = Math.max(...r.rows.map(x => x.total));
  return `<p class="lead"><b>${num(r.total)}명</b>${r.diff == null ? '' : ` <span class="muted">지난주 같은 요일보다 ${chg(r.diff)}</span>`}${r.avg ? `<br><span class="muted">최근 ${r.avgDays}일 평균 ${num(r.avg)}명</span>` : ''}${r.revenue ? `<br><span class="muted">추정 운임수입 ${num(r.revenue)}원 (승차 인원 × ${num(r.fare)}원, 실제 수입과 다릅니다)</span>` : ''}</p>
  <div class="scroll"><table class="ride"><tr><th>역</th><th>승차</th><th>하차</th><th class="bar-h">합계</th><th>지난주 대비</th>${r.fare ? '<th>추정 운임</th>' : ''}</tr>${r.rows.map(x => `<tr title="${esc(x.name)} 승차 ${num(x.on)}명, 하차 ${num(x.off)}명"><td><b>${esc(x.name)}</b></td><td>${num(x.on)}</td><td>${num(x.off)}</td><td class="bar-c"><i style="width:calc((100% - 72px) * ${(x.total / max).toFixed(3)})"></i><span>${num(x.total)}</span></td><td>${chg(x.diff)}</td>${r.fare ? `<td>${num(x.revenue)}원</td>` : ''}</tr>`).join('')}</table></div>
  <p class="muted">교통카드 승하차 기준이며 3일 전 자료까지 공개됩니다. 자료: 서울 열린데이터광장</p>`;
}
const BANNERS = `<div class="bans">
<a class="ban b-board" href="board.html"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M14 16h84a10 10 0 0 1 10 10v34a10 10 0 0 1-10 10H46L26 88V70H14A10 10 0 0 1 4 60V26a10 10 0 0 1 10-10z" fill="#fff"/><path d="M24 36h62M24 50h40" stroke="#0F7B55" stroke-width="7" stroke-linecap="round"/><path d="M84 54h58a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10h-4v14l-18-14H84a10 10 0 0 1-10-10V64a10 10 0 0 1 10-10z" fill="#FFD66B"/><g fill="#0F7B55"><circle cx="96" cy="78" r="5"/><circle cx="113" cy="78" r="5"/><circle cx="130" cy="78" r="5"/></g></svg><span><small>익명게시판</small><b>이름 없이<br>말해요</b>의견 남기고 댓글로 이야기하기</span></a>
<a class="ban b-whistle" href="whistle.html"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M60 40h84v24h-36a34 34 0 1 1-48-24z" fill="#fff"/><circle cx="76" cy="72" r="13" fill="#C02637"/><path d="M98 40h16v12H98z" fill="#C02637"/><path d="M40 26 28 12M60 20 56 2M26 46 8 40" stroke="#FFD66B" stroke-width="7" stroke-linecap="round"/></svg><span><small>레일휘슬</small><b>위험을 보면<br>바로 알려요</b>담당자에게 메일로 바로 전달</span></a>
<a class="ban b-drill" href="https://yonghiyoon.github.io/emergency-drill/" target="_blank" rel="noopener"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M70 22a14 14 0 0 1 28 0v6H70z" fill="#FF4B3E"/><path d="M58 14 46 6M110 14l12-8M84 2v-2" stroke="#FF4B3E" stroke-width="6" stroke-linecap="round"/><rect x="38" y="28" width="92" height="74" rx="14" fill="#F4F4F0"/><rect x="50" y="40" width="68" height="30" rx="5" fill="#1B1B1B"/><rect x="38" y="78" width="92" height="7" fill="#F5A200"/><circle cx="54" cy="93" r="5" fill="#FFD23F"/><circle cx="114" cy="93" r="5" fill="#FFD23F"/><path d="M44 116l10-14M124 116l-10-14" stroke="#8A8A8A" stroke-width="6"/></svg><span><small>비상대응훈련</small><b>3D로 해 보는<br>비상 대응</b>열차를 세우고 승객을 지키는 훈련 게임</span></a>
<a class="ban b-report" href="https://songdorun.github.io/songdo/" target="_blank" rel="noopener"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M34 4v16M126 4v16" stroke="#7F93B8" stroke-width="6"/><rect x="6" y="18" width="148" height="62" rx="6" fill="#fff"/><rect x="6" y="64" width="148" height="16" fill="#F5A200"/><text x="80" y="54" text-anchor="middle" font-size="32" font-weight="800" fill="#0A1F44" font-family="inherit">송도</text><path d="M18 72h22M120 72h22" stroke="#fff" stroke-width="5"/><path d="M40 114V98M66 114V90M92 114v-12M118 114V86" stroke="#7F93B8" stroke-width="13"/></svg><span><small>업무보고 자료</small><b>한눈에 보는<br>송도역</b>송도역 현황과 업무보고 자료</span></a>
</div><p class="muted" style="margin-top:14px">아침마다 메일로 받고 싶거나 그만 받고 싶다면 <a href="subscribe.html">메일 신청·해지</a></p>`;

function draw(b, latest) {
  const w = b.weather, dates = b.weekly.dates;
  const sec = (id, title, note, body) => `<section id="${id}"><h2>${title}${note ? `<small>${note}</small>` : ''}</h2>${body}</section>`;
  const head = (first, ds) => `<tr><th>${first}</th>${ds.map((d, i) => `<th class="${dc(d.dow, d.hol)}">${i ? D[d.dow] : '오늘'}<br>${d.d}</th>`).join('')}</tr>`;
  const old = b.date !== today() ? `<p class="msg err">아직 오늘 브리핑이 만들어지지 않아 ${esc(b.dateText)} 내용을 보여드립니다.</p>` : '';
  app.innerHTML = `
  <header class="hero"><div class="in"><p>${esc(b.dateText)} ${esc(b.dayName)}요일${b.holiday.isHoliday ? ' · ' + esc(b.holiday.name) : ''}</p><h1>송도관리역 AI 브리핑</h1>
  ${w.ok ? `<dl class="kpi"><div><dt>기온</dt><dd>${w.minTemp}~${w.maxTemp}℃</dd></div><div><dt>체감</dt><dd>${w.feelsLike}℃</dd></div><div><dt>강수확률</dt><dd>${w.maxPop}%</dd></div><div><dt>공기질</dt><dd>${esc(w.aqiLabel)}</dd></div></dl>` : '<p style="padding-bottom:24px">날씨 정보를 가져오지 못했습니다.</p>'}</div></header>
  <div class="in">${old}
  ${sec('ai', '오늘의 운영 요약', '', `<p class="lead">${esc(b.ai.briefing)}</p><div class="two"><div><h3>안전 권고</h3><p>${esc(b.ai.safety)}</p></div><div><h3>오늘 점검할 일</h3><ul class="check">${b.ai.checklist.map(c => `<li><label><input type="checkbox"><span>${esc(c)}</span></label></li>`).join('')}</ul></div></div>`)}
  ${sec('line', '역별 혼잡도', '관할 12개 역 · 요일, 날씨, 뉴스로 계산한 예측', `<ul class="line">${b.congestion.map(c => `<li style="--c:var(--l${c.level})"><i></i><b>${esc(c.name)}</b><span class="why">${esc(c.peak.replace('피크: ', '피크 ').replace(/한산$/, '없음'))}${c.transfer ? ' · 환승' : ''}${c.base.length ? ' · ' + esc(c.base.join(', ')) : ''}${c.news.length ? ` · <em>${esc(c.news.join(', '))}</em>` : ''}</span>${lv(c.level)}</li>`).join('')}</ul>`)}
  ${sec('shift', '근무표', '오늘부터 7일', b.shifts.map(s => `<h3>${esc(s.title)} <span class="muted">${esc(s.sub)}</span></h3><div class="scroll"><table>${head('조', s.dates)}${s.teams.map(t => `<tr><td><b>${esc(t.name)}</b></td>${t.cells.map(c => `<td><span class="sh sh${esc(c)}">${esc(c)}</span></td>`).join('')}</tr>`).join('')}</table></div>`).join(''))}
  ${w.ok ? sec('weather', '날씨', b.tips.map(esc).join(' · '), `<dl class="facts"><div><dt>습도</dt><dd>${w.minHum}~${w.maxHum}%</dd></div><div><dt>바람</dt><dd>최대 ${w.maxWind}m/s</dd></div><div><dt>자외선</dt><dd>${w.maxUvi} (${esc(w.uvLabel)})</dd></div><div><dt>미세먼지</dt><dd>최고 ${w.maxPm}㎍</dd></div><div><dt>초미세먼지</dt><dd>최고 ${w.maxPm25}㎍</dd></div><div><dt>해 뜸·짐</dt><dd>${w.sunrise}·${w.sunset}</dd></div></dl>
    ${w.heat ? `<p class="msg err">체감온도 ${esc(w.heat.badge)} 단계. ${esc(w.heat.detail)}</p>` : ''}
    <div class="scroll"><table><tr><th>시</th><th>날씨</th><th>기온</th><th>체감</th><th>강수</th><th>미세먼지</th><th>바람</th></tr>${w.hourly.map(h => `<tr${h.past ? ' class="past"' : ''}><td><b>${h.h}</b></td><td>${esc(h.sky)}</td><td>${h.t}℃</td><td>${h.f}℃</td><td>${h.pop == null ? '-' : h.pop + '%'}</td><td>${h.pm == null ? '-' : h.pm}</td><td>${h.wind}m/s</td></tr>`).join('')}</table></div>`) : ''}
  ${b.ride ? sec('ride', '역별 이용객', b.ride.label + ' · 타고 내린 사람', rideHtml(b.ride)) : ''}
  ${sec('news', '키워드별 뉴스', `최근 24시간 우리 지역과 철도 소식 ${b.newsCount}건`, newsHtml(b.news))}
  ${b.impact.today.length + b.impact.next.length ? sec('impact', '혼잡에 영향을 줄 소식', '뉴스에서 찾은 행사와 이슈', `<ul class="list">${b.impact.today.concat(b.impact.next).map(h => `<li><b>${esc(h.when)} · ${esc(h.name)}</b><p>${esc(h.title)}</p><p>${esc(h.scope)} · 혼잡 점수 ${h.impact > 0 ? '+' : ''}${h.impact}</p></li>`).join('')}</ul>`) : ''}
  ${sec('week', '이번 주 혼잡 예측', '★ 는 뉴스 영향이 있는 날', `<div class="scroll"><table>${head('역', dates)}${b.weekly.rows.map(r => `<tr><td><b>${esc(r.name)}</b></td>${r.cells.map(c => `<td title="${esc(c.news.join(', '))}">${lv(c.level).replace('</span>', (c.news.length ? ' ★' : '') + '</span>')}</td>`).join('')}</tr>`).join('')}</table></div>`)}
  ${sec('cal', '월별 혼잡 달력', '12개 역 평균', `<div class="two">${b.calendar.map(m => `<div><h3>${m.y}년 ${m.m}월</h3><div class="cal">${[...D].map((x, i) => `<span class="w ${dc(i)}">${x}</span>`).join('')}${'<span></span>'.repeat(m.first)}${m.days.map(d => `<span class="lv${d.level}${d.now ? ' now' : ''}" title="${esc(d.news.join(' / '))}">${d.d}${d.news.length ? '★' : ''}</span>`).join('')}</div></div>`).join('')}</div><div class="key">${LV.map((_, i) => lv(i)).join('')}</div>`)}
  ${(b.quiz || []).length ? sec('quiz', 'KTX 대비 약관 퀴즈', '코레일 여객운송약관에서 하루 3문제 · 정답은 맨 아래에도 있습니다', b.quiz.map((q, i) => `<div class="quiz" data-q="${i}"><p class="q">${i + 1}. ${esc(q.question)}</p><div class="opts">${q.options.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="ans" role="status" hidden></div></div>`).join('')) : ''}
  ${latest.length ? sec('talk', '게시판 새 글', '', `<ul class="list">${latest.map(p => `<li><a href="board.html?post=${encodeURIComponent(p.id)}">${esc(p.title)}</a><p>${esc(p.date)} · 댓글 ${p.comments} · 좋아요 ${p.likes}</p></li>`).join('')}</ul>`) : ''}
  ${sec('more', '함께 써 주세요', '', BANNERS)}
  </div>`;
  $('#news').onclick = e => {
    const c = e.target.closest('button'); if (!c) return;
    if (c.dataset.more) { c.closest('.ng').classList.add('all'); c.remove(); return; }
    const g = c.dataset.g; document.querySelectorAll('#news .chips button').forEach(x => x.setAttribute('aria-pressed', x === c));
    document.querySelectorAll('#news .ng').forEach(x => { x.hidden = g !== '' && x.dataset.g !== g; });
  };
  if ($('#quiz')) $('#quiz').onclick = e => {
    const btn = e.target.closest('[data-k]'); if (!btn) return;
    const box = btn.closest('.quiz'), q = b.quiz[box.dataset.q], k = +btn.dataset.k, ans = $('.ans', box);
    box.querySelectorAll('[data-k]').forEach((x, i) => { x.disabled = true; if (i === q.answer) x.classList.add('right'); else if (i === k) x.classList.add('wrong'); });
    ans.innerHTML = `<b>${k === q.answer ? '정답입니다!' : '아쉬워요. 정답은 “' + esc(q.options[q.answer]) + '”입니다.'}</b><br>${esc(q.explain)} <span class="muted">${esc(q.ref)}</span>`; ans.hidden = false;
  };
}
const foot = (b, v) => { $('#answers').textContent = (b.quiz || []).length ? '약관 퀴즈 정답 (2026.8.1. 시행 약관 기준): ' + b.quiz.map((q, i) => `${i + 1}번 ${'①②③④'[q.answer]} ${q.options[q.answer]} (${q.ref})`).join(', ') : ''; $('#foot').textContent = `${b.madeAt} 생성 · 요약은 AI가 작성해 틀릴 수 있습니다${v && v.total ? ` · 오늘 ${v.today}회, 누적 ${v.total.toLocaleString()}회 접속` : ''}`; };

(async () => {
  // 오늘 이미 받아 둔 내용이 있으면 먼저 보여 주고, 뒤에서 새로 확인합니다
  let saved = null; try { saved = JSON.parse(localStorage.getItem('songdo_brief')); } catch (e) { /* 없음 */ }
  if (saved && saved.brief && saved.brief.date === today()) { draw(saved.brief, saved.latest || []); foot(saved.brief); } else saved = null;
  const r = await call('home');
  if (r.ok && r.brief) {
    if (!saved || saved.brief.madeAt !== r.brief.madeAt) draw(r.brief, r.latest);
    foot(r.brief, r.visits);
    try { localStorage.setItem('songdo_brief', JSON.stringify({ brief: r.brief, latest: r.latest })); } catch (e) { /* 무시 */ }
  } else if (!saved) app.innerHTML = `<p class="wait">${esc(r.ok ? '아직 만들어진 브리핑이 없습니다. 내일 아침에 다시 확인해 주세요.' : r.msg)}</p>`;
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
