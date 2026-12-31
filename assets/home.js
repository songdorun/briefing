const LV = ['한산', '보통', '혼잡', '매우혼잡'], D = '일월화수목금토', app = $('#app');
const lv = n => `<span class="lv lv${n}">${LV[n]}</span>`;
const dc = (dow, hol) => dow === 0 || hol ? 'sun' : dow === 6 ? 'sat' : '';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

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
  ${sec('news', '주요 뉴스', `최근 24시간 ${b.newsCount}건 중 많이 보도된 순`, b.news.length ? `<ul class="list" id="nl">${b.news.map((n, i) => `<li${i > 7 ? ' hidden' : ''}><a href="${safeUrl(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.title)}</a><p>${esc(n.desc)}</p><p>${esc(n.key)} · ${n.time}${n.count > 1 ? ` · <span class="many">${n.count}건 보도</span>` : ''}</p></li>`).join('')}</ul>${b.news.length > 8 ? '<div class="row"><button class="btn alt" id="moreNews">뉴스 더 보기</button></div>' : ''}` : '<p class="muted">최근 24시간 안에 찾은 뉴스가 없습니다.</p>')}
  ${b.impact.today.length + b.impact.next.length ? sec('impact', '혼잡에 영향을 줄 소식', '뉴스에서 찾은 행사와 이슈', `<ul class="list">${b.impact.today.concat(b.impact.next).map(h => `<li><b>${esc(h.when)} · ${esc(h.name)}</b><p>${esc(h.title)}</p><p>${esc(h.scope)} · 혼잡 점수 ${h.impact > 0 ? '+' : ''}${h.impact}</p></li>`).join('')}</ul>`) : ''}
  ${sec('week', '이번 주 혼잡 예측', '★ 는 뉴스 영향이 있는 날', `<div class="scroll"><table>${head('역', dates)}${b.weekly.rows.map(r => `<tr><td><b>${esc(r.name)}</b></td>${r.cells.map(c => `<td title="${esc(c.news.join(', '))}">${lv(c.level).replace('</span>', (c.news.length ? ' ★' : '') + '</span>')}</td>`).join('')}</tr>`).join('')}</table></div>`)}
  ${sec('cal', '월별 혼잡 달력', '12개 역 평균', `<div class="two">${b.calendar.map(m => `<div><h3>${m.y}년 ${m.m}월</h3><div class="cal">${[...D].map((x, i) => `<span class="w ${dc(i)}">${x}</span>`).join('')}${'<span></span>'.repeat(m.first)}${m.days.map(d => `<span class="lv${d.level}${d.now ? ' now' : ''}" title="${esc(d.news.join(' / '))}">${d.d}${d.news.length ? '★' : ''}</span>`).join('')}</div></div>`).join('')}</div><div class="key">${LV.map((_, i) => lv(i)).join('')}</div>`)}
  ${sec('quiz', '오늘의 외국어 퀴즈', '상황: ' + esc(b.ai.situation), b.ai.quiz.map((q, i) => `<div class="quiz" data-q="${i}"><span class="muted">${esc(q.label)} · ${esc(q.prompt)}</span><p class="q" lang="${{ en: 'en', cn: 'zh', jp: 'ko' }[q.lang]}">${esc(q.question)}</p><div class="opts">${q.options.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="ans" role="status" hidden></div></div>`).join(''))}
  ${sec('talk', '게시판과 참여', '', `${latest.length ? `<ul class="list" style="margin-bottom:18px">${latest.map(p => `<li><a href="board.html?post=${encodeURIComponent(p.id)}">${esc(p.title)}</a><p>${esc(p.date)} · 댓글 ${p.comments} · 좋아요 ${p.likes}</p></li>`).join('')}</ul>` : ''}<div class="go"><a href="whistle.html"><b>레일휘슬</b>위험요인과 개선 의견을 담당자에게 바로 전하기</a><a href="subscribe.html"><b>브리핑 메일 신청·해지</b>아침마다 메일로 받거나 그만 받기</a></div>`)}
  </div>`;
  const more = $('#moreNews'); if (more) more.onclick = () => { document.querySelectorAll('#nl [hidden]').forEach(x => { x.hidden = false; }); more.remove(); };
  $('#quiz').onclick = e => {
    const btn = e.target.closest('[data-k]'); if (!btn) return;
    const box = btn.closest('.quiz'), q = b.ai.quiz[box.dataset.q], k = +btn.dataset.k, ans = $('.ans', box);
    box.querySelectorAll('[data-k]').forEach((x, i) => { x.disabled = true; if (i === q.answer) x.classList.add('right'); else if (i === k) x.classList.add('wrong'); });
    ans.innerHTML = `<b>${k === q.answer ? '정답입니다!' : '아쉬워요. 정답은 “' + esc(q.options[q.answer]) + '”입니다.'}</b><br>${esc(q.full)}${q.pron ? `<br>발음: ${esc(q.pron)}` : ''}${q.meaning ? `<br>뜻: ${esc(q.meaning)}` : ''}<br>${esc(q.explain)}`; ans.hidden = false;
  };
}
const foot = (b, v) => { $('#foot').textContent = `${b.madeAt} 생성 · 요약과 퀴즈는 AI가 작성해 틀릴 수 있습니다${v && v.total ? ` · 오늘 ${v.today}회, 누적 ${v.total.toLocaleString()}회 접속` : ''}`; };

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
