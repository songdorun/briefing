const LV = ['한산', '보통', '혼잡', '매우혼잡'], D = '일월화수목금토', app = $('#app');
const lv = n => `<span class="lv lv${n}">${LV[n]}</span>`;
const dc = (dow, hol) => dow === 0 || hol ? 'sun' : dow === 6 ? 'sat' : '';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

function newsHtml(list) {
  if (!list.length) return '<p class="muted">최근 24시간 안에 찾은 뉴스가 없습니다.</p>';
  const keys = [...new Set(list.map(n => n.key))], of = k => list.filter(n => n.key === k);
  return `<div class="chips" role="group" aria-label="키워드 고르기"><button data-g="" aria-pressed="true">전체</button>${keys.map(k => `<button data-g="${esc(k)}" aria-pressed="false">${esc(k)} ${of(k).length}</button>`).join('')}</div>
  ${keys.map(k => `<div class="ng" data-g="${esc(k)}"><h3>${esc(k)}</h3><ul class="list">${of(k).map(n => `<li><a href="${safeUrl(n.link)}" target="_blank" rel="noopener noreferrer">${esc(n.title)}</a>${n.desc ? `<p class="nd">${esc(n.desc)}</p>` : ''}<p>${n.time}${n.count > 1 ? ` · <span class="many">${n.count}건 보도</span>` : ''}</p></li>`).join('')}</ul>${of(k).length > 3 ? `<button class="lnk" data-more="1">${esc(k)} 뉴스 ${of(k).length - 3}건 더 보기</button>` : ''}</div>`).join('')}`;
}
const SH_NAME = { '주': '주간', '야': '야간', '비': '비번', '휴': '휴무' };
const dutyHtml = list => `<div class="duty">${list.map(s => `<div><span>${esc(s.title)} ${s.teams.length}조</span>${['주', '야', '비', '휴'].map(k => s.teams.filter(t => t.cells[0] === k).map(t => `<b class="d${k}">${SH_NAME[k]} ${esc(t.name)}</b>`).join('')).join('')}</div>`).join('')}</div>`;
const BANNERS = `<div class="bans">
<a class="ban b-board" href="board.html"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M14 16h84a10 10 0 0 1 10 10v34a10 10 0 0 1-10 10H46L26 88V70H14A10 10 0 0 1 4 60V26a10 10 0 0 1 10-10z" fill="#fff"/><path d="M24 36h62M24 50h40" stroke="#0F7B55" stroke-width="7" stroke-linecap="round"/><path d="M84 54h58a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10h-4v14l-18-14H84a10 10 0 0 1-10-10V64a10 10 0 0 1 10-10z" fill="#FFD66B"/><g fill="#0F7B55"><circle cx="96" cy="78" r="5"/><circle cx="113" cy="78" r="5"/><circle cx="130" cy="78" r="5"/></g></svg><span><small>익명게시판</small><b>이름 없이<br>말해요</b>의견 남기고 댓글로 이야기하기</span></a>
<a class="ban b-whistle" href="whistle.html"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M60 40h84v24h-36a34 34 0 1 1-48-24z" fill="#fff"/><circle cx="76" cy="72" r="13" fill="#C02637"/><path d="M98 40h16v12H98z" fill="#C02637"/><path d="M40 26 28 12M60 20 56 2M26 46 8 40" stroke="#FFD66B" stroke-width="7" stroke-linecap="round"/></svg><span><small>레일휘슬</small><b>위험을 보면<br>바로 알려요</b>담당자에게 메일로 바로 전달</span></a>
<a class="ban b-drill" href="https://yonghiyoon.github.io/emergency-drill/" target="_blank" rel="noopener"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M70 22a14 14 0 0 1 28 0v6H70z" fill="#FF4B3E"/><path d="M58 14 46 6M110 14l12-8M84 2v-2" stroke="#FF4B3E" stroke-width="6" stroke-linecap="round"/><rect x="38" y="28" width="92" height="74" rx="14" fill="#F4F4F0"/><rect x="50" y="40" width="68" height="30" rx="5" fill="#1B1B1B"/><rect x="38" y="78" width="92" height="7" fill="#F5A200"/><circle cx="54" cy="93" r="5" fill="#FFD23F"/><circle cx="114" cy="93" r="5" fill="#FFD23F"/><path d="M44 116l10-14M124 116l-10-14" stroke="#8A8A8A" stroke-width="6"/></svg><span><small>비상대응훈련</small><b>3D로 해 보는<br>비상 대응</b>열차를 세우고 승객을 지키는 훈련 게임</span></a>
<a class="ban b-report" href="https://songdorun.github.io/songdo/" target="_blank" rel="noopener"><svg viewBox="0 0 160 120" aria-hidden="true"><path d="M34 4v16M126 4v16" stroke="#7F93B8" stroke-width="6"/><rect x="6" y="18" width="148" height="62" rx="6" fill="#fff"/><rect x="6" y="64" width="148" height="16" fill="#F5A200"/><text x="80" y="54" text-anchor="middle" font-size="32" font-weight="800" fill="#0A1F44" font-family="inherit">송도</text><path d="M18 72h22M120 72h22" stroke="#fff" stroke-width="5"/><path d="M40 114V98M66 114V90M92 114v-12M118 114V86" stroke="#7F93B8" stroke-width="13"/></svg><span><small>업무보고 자료</small><b>한눈에 보는<br>송도역</b>송도역 현황과 업무보고 자료</span></a>
<a class="ban b-tube" href="https://www.youtube.com/@Songdo_official" target="_blank" rel="noopener"><svg viewBox="0 0 160 120" aria-hidden="true"><rect x="14" y="14" width="132" height="92" rx="24" fill="#FF0033"/><path d="M66 38v44l38-22z" fill="#fff"/></svg><span><small>송도역 유튜브</small><b>영상으로<br>만나는 송도역</b>한국철도 송도역 공식 채널</span></a>
<a class="ban b-insta" href="https://www.instagram.com/songdo_station_official/" target="_blank" rel="noopener"><svg viewBox="0 0 160 120" aria-hidden="true"><rect x="36" y="14" width="92" height="92" rx="26" fill="none" stroke="#fff" stroke-width="9"/><circle cx="82" cy="60" r="21" fill="none" stroke="#fff" stroke-width="9"/><circle cx="108" cy="34" r="6" fill="#FFD66B"/></svg><span><small>송도역 인스타그램</small><b>사진으로 보는<br>송도역 소식</b>@songdo_station_official</span></a>
<a class="ban b-mail" href="subscribe.html"><svg viewBox="0 0 160 120" aria-hidden="true"><rect x="10" y="22" width="122" height="82" rx="10" fill="#fff"/><path d="M16 32l55 40 55-40" fill="none" stroke="#0B5BD3" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 96l34-30M122 96 88 66" stroke="#B9D0F5" stroke-width="6" stroke-linecap="round"/><circle cx="130" cy="28" r="22" fill="#FFD23F"/><path d="M120 28l8 8 13-15" fill="none" stroke="#0A1F44" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg><span><small>메일 신청·해지</small><b>아침 브리핑,<br>메일로 받아요</b>주소와 확인 번호만 넣으면 신청·해지 완료</span></a>
</div>`;

// 오늘을 대표하는 하늘: 비·눈이 있으면 그것을, 없으면 낮에 가장 많은 하늘
const daySky = w => { const s = w.hourly.filter(h => +h.h >= 6 && +h.h <= 22).map(h => h.sky), n = k => s.filter(x => x === k).length; return ['뇌우', '눈', '비', '소나기'].find(k => s.includes(k)) || [...new Set(s)].sort((a, c) => n(c) - n(a))[0] || ''; };
const tone = t => t <= -10 ? 1 : t <= -5 ? 2 : t <= 0 ? 3 : t < 10 ? 4 : t < 20 ? 5 : t < 28 ? 6 : t < 33 ? 7 : 8;
// 게시판: 글이 없어도 자리는 항상 보입니다
const talkHtml = list => (list.length ? `<ul class="talk">${list.map(p => `<li><a href="board.html?post=${encodeURIComponent(p.id)}"><time>${esc(p.date)}</time><span><b>${esc(p.title)}${p.isNew ? ' <em>새 글</em>' : ''}</b>${p.text ? `<small>${esc(p.text)}</small>` : ''}</span><i>댓글 ${p.comments} · 좋아요 ${p.likes}</i></a></li>`).join('')}</ul>` : `<div class="empty">${ic('talk', 56)}<p><b>아직 올라온 글이 없습니다</b><br>첫 글을 남겨 주세요. 다음 날 아침 메일에도 소개됩니다.</p></div>`) + '<div class="row"><a class="btn" href="board.html">글 남기기</a><a class="btn alt" href="board.html">게시판 전체 보기</a></div>';

// 기상특보 띠: 경보·주의보는 빨강, 예비특보는 노랑
const alertHtml = a => !a ? '' : a.fail ? '<p class="calm no">기상특보를 확인하지 못했습니다. 기상청 날씨누리에서 확인해 주세요.</p>' : a.now.length + a.pre.length + (a.off || []).length ? (a.now.length ? `<div class="warn" role="alert"><small>기상특보 발효 중 · 기상청 ${esc(a.at)} 발표</small>${a.now.map(x => `<b>${esc(x.name)} <i>${esc(x.area)}</i></b>`).join('')}</div>` : '') + (a.pre.length ? `<div class="warn pre"><small>예비특보 · 기상청 ${esc(a.at)} 발표</small>${a.pre.map(x => `<b>${esc(x.name)} <i>${esc(x.when)} · ${esc(x.area)}</i></b>`).join('')}</div>` : '') + ((a.off || []).length ? `<div class="warn off"><small>특보 해제 · 기상청 ${esc(a.at)} 발표</small>${a.off.map(x => `<b>${esc(x.name)} <i>${esc(x.area)}${x.time ? '<br>' + esc(x.time) : ''}</i></b>`).join('')}${a.made ? `<p>아래 운영 요약은 ${esc(a.made)}에 만들어 해제 전 내용일 수 있습니다.</p>` : ''}</div>` : '') : `<p class="calm">✓ 우리 지역에 발효 중인 기상특보 없음 · 기상청 ${esc(a.at)} 발표</p>`;

function draw(b, latest) {
  const w = b.weather, dates = b.weekly.dates, sky = w.ok ? daySky(w) : '';
  const sec = (id, title, note, body) => `<section id="${id}"><h2>${title}${note ? `<small>${note}</small>` : ''}</h2>${body}</section>`;
  const head = (first, ds) => `<tr><th>${first}</th>${ds.map((d, i) => `<th class="${dc(d.dow, d.hol)}">${i ? D[d.dow] : '오늘'}<br>${d.d}</th>`).join('')}</tr>`;
  const old = b.date !== today() ? `<p class="msg err">아직 오늘 브리핑이 만들어지지 않아 ${esc(b.dateText)} 내용을 보여드립니다.</p>` : '';
  app.innerHTML = `
  <header class="hero"><div class="in"><div class="dl"><p>${esc(b.dateText)}<br>${esc(b.dayName)}요일${b.holiday.isHoliday ? ' · ' + esc(b.holiday.name) : ''}</p>${dutyHtml(b.shifts)}</div><h1>송도관리역 AI 브리핑</h1>
  <div id="alert">${alertHtml(b.alerts && !b.alerts.fail ? Object.assign({}, b.alerts, { now: b.alerts.cur || b.alerts.now, pre: b.alerts.curPre || b.alerts.pre }) : b.alerts)}</div>${w.ok ? `<dl class="kpi"><div class="k1">${ic(SKY_IC[sky], 72)}<div><dt>기온 · ${esc(sky)}</dt><dd>${w.minTemp}~${w.maxTemp}℃</dd></div></div><div><dt>체감</dt><dd>${w.feelsLike}℃</dd></div><div><dt>강수확률</dt><dd>${w.maxPop}%</dd></div><div><dt>공기질</dt><dd>${esc(w.aqiLabel)}</dd></div></dl>` : '<p style="padding-bottom:24px">날씨 자료를 받지 못했습니다.</p>'}${(b.dash || []).length ? `<dl class="top">${b.dash.map(c => `<div><dt>${esc(c[0])}</dt><dd>${esc(c[1])}</dd><dd class="s">${esc(c[2])}</dd></div>`).join('')}</dl>` : ''}${(b.notices || []).length ? `<div class="notice"><b>오늘의 전달사항</b>${b.notices.map(n => `<p>${esc(n)}</p>`).join('')}</div>` : ''}</div></header>
  <div class="in">${old}
  ${sec('ai', '오늘의 운영 요약', '', `${b.ai.headline ? `<p class="hl">${esc(b.ai.headline)}</p>` : ''}<p class="lead">${esc(b.ai.briefing)}</p><ul class="pts">${(b.ai.points || []).map(p => `<li>${ic(topicIc(p.topic, sky), 44)}<div><b>${esc(p.topic)}</b>${esc(p.text)}</div></li>`).join('')}<li class="safe">${ic('shield', 44)}<div><b>안전 권고</b>${esc(b.ai.safety)}</div></li></ul>`)}
  ${w.ok ? sec('weather', '시간별 날씨', '', `${b.tips.length ? `<p class="tips">${b.tips.map(t => `<span>${esc(t)}</span>`).join('')}</p>` : ''}<dl class="facts tiles"><div><dt>습도</dt><dd>${w.minHum}~${w.maxHum}%</dd></div><div><dt>바람</dt><dd>최대 ${w.maxWind}m/s</dd></div><div><dt>자외선</dt><dd>${w.uvLabel ? `${w.maxUvi} (${esc(w.uvLabel)})` : '자료 없음'}</dd></div><div><dt>미세먼지</dt><dd>${w.maxPm == null ? esc(w.aqiLabel) : `최고 ${w.maxPm}㎍`}</dd></div><div><dt>초미세먼지</dt><dd>${w.maxPm25 == null ? esc(w.aqiLabel) : `최고 ${w.maxPm25}㎍`}</dd></div><div><dt>해 뜸·짐</dt><dd>${w.sunrise}·${w.sunset}</dd></div></dl>
    ${w.heat ? `<p class="msg err">체감온도 ${esc(w.heat.badge)} 단계. ${esc(w.heat.detail)}</p>` : ''}
    <div class="scroll"><table class="wx"><tr><th>시</th><th>날씨</th><th>기온</th><th>체감</th><th>강수</th><th>미세먼지</th><th>바람</th></tr>${w.hourly.map(h => `<tr${h.past ? ' class="past"' : ''}><td><b>${h.h}</b></td><td class="sky${/비|눈|소나기|뇌우/.test(h.sky) ? ' wet' : ''}">${ic(SKY_IC[h.sky], 28)}${esc(h.sky)}</td><td class="t${tone(h.t)}"><b>${h.t}℃</b></td><td class="t${tone(h.f)}">${h.f}℃</td><td${h.pop >= 30 ? ' class="wet"' : ''}>${h.pop ? h.pop + '%' : '-'}</td><td>${h.pm == null ? '-' : h.pm}</td><td${h.wind >= 9 ? ' class="windy"' : ''}>${h.wind}m/s</td></tr>`).join('')}</table></div>`) : ''}
  ${sec('news', '키워드별 뉴스', `최근 24시간 우리 지역과 철도 소식 ${b.newsCount}건`, newsHtml(b.news))}
  ${(b.events || []).length ? sec('events', '역 주변 행사', '앞으로 30일, 우리 역 3km 안 · 한국관광공사 자료', `<ul class="list">${b.events.map(v => `<li><b>${v.on ? '진행 중 ' : ''}${esc(v.when)} · ${esc(v.title)}</b><p>${esc(v.station)}에서 약 ${v.km}km · ${esc(v.place)}</p></li>`).join('')}</ul>`) : ''}
  ${b.ride ? sec('dash', '송도·인하대·인천논현 한눈에', `${esc(b.ride.label)} · 지금 공개된 가장 최근 자료 (서울시가 3~4일 뒤 공개)`, focusHtml(b)) : ''}
  ${sec('more', '함께 써 주세요', '', BANNERS)}
  ${sec('talk', '게시판 새 글', '이름 없이 남기는 글', talkHtml(latest))}
  ${b.ride ? sec('ride', '역별 이용객', '', rideHtml(b.ride)) : ''}
  ${b.impact.today.length + b.impact.next.length ? sec('impact', '혼잡에 영향을 줄 소식', '뉴스에서 찾은 행사와 이슈', `<ul class="list">${b.impact.today.concat(b.impact.next).map(h => `<li><b>${esc(h.when)} · ${esc(h.name)}</b><p>${esc(h.title)}</p><p>${esc(h.scope)} · 혼잡 점수 ${h.impact > 0 ? '+' : ''}${h.impact}</p></li>`).join('')}</ul>`) : ''}
  ${sec('week', '이번 주 혼잡 예측', '숫자는 예상 이용객 · ★ 는 뉴스 영향이 있는 날', `<div class="scroll"><table>${head('역', dates)}${b.weekly.rows.map(r => `<tr><td><b>${esc(r.name)}</b></td>${r.cells.map(c => `<td title="${esc(c.news.join(', '))}">${lv(c.level).replace('</span>', (c.news.length ? ' ★' : '') + '</span>')}${c.riders ? `<small class="rn">${num(c.riders)}</small>` : ''}</td>`).join('')}</tr>`).join('')}</table></div>${b.basis === 'ride' ? '<p class="muted">최근 4주 같은 요일 이용객에 뉴스를 더한 예측입니다. 등급은 평일은 평일끼리, 토요일은 토요일끼리, 일요일·공휴일은 일요일끼리 비교해 평소보다 15% 넘게 많으면 혼잡, 30% 넘게 많으면 매우 혼잡, 15% 넘게 적으면 한산입니다. 공휴일 전후에는 많이 빗나갈 수 있습니다.</p>' : ''}`)}
  ${(b.quiz || []).length ? sec('quiz', '송도역 KTX 개통 대비 여객 약관 퀴즈', '코레일 여객운송약관에서 하루 3문제 · 정답은 맨 아래에도 있습니다', b.quiz.map((q, i) => `<div class="quiz" data-q="${i}"><p class="q">${i + 1}. ${esc(q.question)}</p><div class="opts">${q.options.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="ans" role="status" hidden></div></div>`).join('')) : ''}
  ${sec('shift', '근무표', '오늘부터 7일', b.shifts.map(s => `<h3>${esc(s.title)} <span class="muted">${esc(s.sub)}</span></h3><div class="scroll"><table>${head('조', s.dates)}${s.teams.map(t => `<tr><td><b>${esc(t.name)}</b></td>${t.cells.map(c => `<td><span class="sh sh${esc(c)}">${esc(c)}</span></td>`).join('')}</tr>`).join('')}</table></div>`).join(''))}
  </div>`;
  if (b.ride) { mountRide(b.ride); mountFocus(); }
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
    if (!saved || saved.brief.madeAt !== r.brief.madeAt) draw(r.brief, r.latest); else { const t = $('#talk'), h = t.firstElementChild.outerHTML; t.innerHTML = h + talkHtml(r.latest); }
    if (r.alerts) $('#alert').innerHTML = alertHtml(r.alerts);   // 지금 기상청 특보로 바꿉니다
    foot(r.brief, r.visits);
    try { localStorage.setItem('songdo_brief', JSON.stringify({ brief: r.brief, latest: r.latest })); } catch (e) { /* 무시 */ }
  } else if (!saved) app.innerHTML = `<p class="wait">${esc(r.ok ? '아직 만들어진 브리핑이 없습니다. 내일 아침에 다시 확인해 주세요.' : r.msg)}</p>`;
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
