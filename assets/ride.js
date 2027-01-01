const FOCUS = ['송도역', '인하대역', '인천논현역'];   // 대시보드에 크게 보여 줄 역 (메일은 앱스 스크립트의 FOCUS)
// 역별 이용객: 번호가 붙은 묶음 하나하나를 따로 빼거나 넣을 수 있습니다
const num = v => Number(v).toLocaleString('ko-KR');
const chg = d => d == null ? '-' : d === 0 ? '변동 없음' : `<span class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}%</span>`;   // 오르면 빨강, 내리면 파랑
const won = v => num(Math.round(v / 10000)) + '만원';
const WD = '일월화수목금토';
const block = (n, title, note, body) => `<div class="rb" id="ride${n}"><h3><i>${n}</i>${title}${note ? `<small>${note}</small>` : ''}</h3>${body}</div>`;
const heat = (v, max) => { const t = max ? v / max : 0; return `background:rgb(${Math.round(240 - 229 * t)},${Math.round(245 - 154 * t)},${Math.round(253 - 42 * t)});color:${t > .52 ? '#fff' : '#1B2433'}`; };

// 송도·인하대·인천논현 대시보드
function focusHtml(b) {
  const r = b.ride, D = (r.days || []).slice(-14), M = r.month, last = D.length - 1;
  return `<div class="dash">${FOCUS.map(name => {
    const x = r.rows.find(y => y.name === name), i = r.names.indexOf(name), m = M && M.rows[i]; if (!x) return '';
    const near = k => r.names[k] ? esc(r.names[k].replace(/역$/, '')) : '', v = D.map(d => d.t[i]), top = Math.max(...v, 1), on = x.on / (x.total || 1) * 100;
    const fc = (b.congestion || []).find(c => c.name === name), hs = m ? m.on.map((a, k) => a + m.off[k]) : [], ht = Math.max(...hs, 1), busy = hs.indexOf(ht), an = M && M.annual, yr = an && an.rows[i];
    const facts = [['무료 승차', x.free == null ? '' : x.free + '%'], ['운임 수입(추정)', x.revenue ? won(x.revenue) : ''], [m ? `작년 ${M.label.replace(/.* /, '')}보다` : '', m && m.year != null ? chg(m.year) : '']].filter(f => f[1]);
    return `<article class="card"><h3>${esc(name)}</h3><div class="line"><span>${near(i - 1)}</span><span>${near(i + 1)}</span></div><div class="cin">
      <p class="lab">${esc(r.label)} 이용객</p><p class="big">${num(x.total)}<small>명</small></p><p class="lab">지난주 같은 요일보다 <b>${chg(x.diff)}</b></p>
      ${fc && fc.riders ? `<p class="fc"><span>오늘 예상</span><b>약 ${num(fc.riders)}명</b><span class="lv lv${fc.level}">${['한산', '보통', '혼잡', '매우혼잡'][fc.level]}</span></p>` : ''}
      <div class="split"><span>승차 <b>${num(x.on)}</b></span><span>하차 <b>${num(x.off)}</b></span><i style="width:${on.toFixed(1)}%"></i></div>
      ${D.length ? `<h4>최근 ${D.length}일</h4><div class="cols" role="img" aria-label="${esc(name)} 최근 ${D.length}일 이용객, 가장 많은 날 ${num(top)}명">${v.map((a, k) => `<span class="${k === last ? 'on' : D[k].hol || D[k].dow === 0 || D[k].dow === 6 ? 'off' : ''}" data-t="${D[k].d}(${WD[D[k].dow]}) ${num(a)}명"><i style="height:${(a / top * 84).toFixed(1)}px"></i><em>${WD[D[k].dow]}</em></span>`).join('')}</div>` : ''}
      ${m ? `<h4>가장 붐비는 때 <b>${M.hours[busy]}시대</b></h4><div class="cols hr" role="img" aria-label="${esc(name)} 시간대별 승하차, ${M.hours[busy]}시대가 가장 많음">${hs.map((a, k) => `<span class="${k === busy ? 'on' : ''}" data-t="${M.hours[k]}시대 ${num(a)}명"><i style="height:${(a / ht * 84).toFixed(1)}px"></i><em>${M.hours[k] % 3 === 0 ? M.hours[k] : ''}</em></span>`).join('')}</div>` : ''}
      <dl>${facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>${yr ? `<p class="yr">${esc(an.label)} 하루 평균<br>이용객 <b>${num(yr.total)}명</b>${r.fare ? `<br>운임 수입(추정) <b>${won(yr.paidOn * r.fare)}</b>` : ''}</p>` : ''}</div></article>`;
  }).join('')}</div>${M ? `<p class="muted">시간대와 작년 비교, 무료 승차 비율은 ${esc(M.label)} 자료입니다. 작년 비교는 두 달의 평일·토요일·휴일 수가 달라 생기는 차이를 보정했습니다. 막대를 누르면 숫자가 보입니다.</p>` : ''}`;
}
// 대시보드 막대: 손가락이나 마우스를 올리면 숫자를 보여 줍니다
function mountFocus() {
  document.querySelectorAll('.cols').forEach(c => {
    const t = document.createElement('div'); t.className = 'tip'; t.hidden = true; c.append(t);
    c.onpointermove = c.onpointerdown = e => { const s = e.target.closest('[data-t]'); if (!s) return; t.textContent = s.dataset.t; t.hidden = false; t.style.left = Math.max(0, Math.min(c.clientWidth - 156, s.offsetLeft + s.offsetWidth / 2 - 78)) + 'px'; };
    c.onpointerleave = () => { t.hidden = true; };
  });
}

function rideHtml(r) {
  const out = [], D = r.days || [], M = r.month, sum = d => d.t.reduce((a, b) => a + b, 0);
  const best = D.length ? D.reduce((a, d) => sum(d) > sum(a) ? d : a) : null, low = D.length ? D.reduce((a, d) => sum(d) < sum(a) ? d : a) : null;
  out.push(block(1, '한눈에 보기', r.label, `<dl class="facts"><div><dt>12개 역 이용객</dt><dd>${num(r.total)}명</dd></div><div><dt>지난주 같은 요일보다</dt><dd>${chg(r.diff)}</dd></div>${r.avg ? `<div><dt>최근 ${r.avgDays}일 평균</dt><dd>${num(r.avg)}명</dd></div><div><dt>가장 많았던 날</dt><dd>${best.d}(${WD[best.dow]}) ${num(sum(best))}명</dd></div><div><dt>가장 적었던 날</dt><dd>${low.d}(${WD[low.dow]}) ${num(sum(low))}명</dd></div>` : ''}${r.free != null ? `<div><dt>무료 승차 비율</dt><dd>${r.free}%</dd></div>` : ''}${r.revenue ? `<div><dt>하루 운임 수입 (추정)</dt><dd>약 ${won(r.revenue)}</dd></div>` : ''}</dl>`));
  const max = Math.max(...r.rows.map(x => x.total));
  out.push(block(2, '역별 승차·하차', r.label, `<div class="scroll"><table class="ride"><tr><th>역</th><th>승차</th><th>하차</th><th class="bar-h">합계</th><th>지난주 대비</th></tr>${r.rows.map(x => `<tr><td><b>${esc(x.name)}</b></td><td>${num(x.on)}</td><td>${num(x.off)}</td><td class="bar-c"><i style="width:calc((100% - 72px) * ${(x.total / max).toFixed(3)})"></i><span>${num(x.total)}</span></td><td>${chg(x.diff)}</td></tr>`).join('')}</table></div>`));
  if (D.length) {
    out.push(block(3, '날짜별 추이', `최근 ${D.length}일`, `<label class="pickst">역 고르기 <select class="t" id="dSel"><option value="-1">12개 역 합계</option>${r.names.map((n, i) => `<option value="${i}">${esc(n)}</option>`).join('')}</select></label><div class="plot" id="dPlot"></div><details><summary>표로 보기</summary><div class="scroll" id="dTab"></div></details>`));
    const g = r.names.map((_, s) => [1, 2, 3, 4, 5, 6, 0].map(w => { const x = D.filter(d => (d.hol ? 0 : d.dow) === w); return x.length ? x.reduce((a, d) => a + d.t[s], 0) / x.length : 0; }));
    out.push(block(4, '요일별 평균', '역마다 가장 붐비는 요일이 진한 색 · 공휴일은 일요일에 포함', `<div class="scroll"><table class="heat"><tr><th>역</th>${'월화수목금토일'.split('').map(x => `<th>${x}</th>`).join('')}</tr>${r.names.map((n, s) => `<tr><td><b>${esc(n)}</b></td>${g[s].map(v => `<td style="${heat(v, Math.max(...g[s]))}">${num(Math.round(v))}</td>`).join('')}</tr>`).join('')}</table></div>`));
  }
  if (M) {
    out.push(block(5, '시간대별 붐비는 정도', `${M.label} 하루 평균 · 역마다 가장 붐비는 시간이 진한 색`, `<div class="scroll"><table class="heat small"><tr><th>역</th>${M.hours.map(h => `<th>${h}시</th>`).join('')}</tr>${M.rows.map(x => { const v = x.on.map((a, i) => a + x.off[i]), m = Math.max(...v); return `<tr><td><b>${esc(x.name)}</b></td>${v.map(a => `<td style="${heat(a, m)}">${num(a)}</td>`).join('')}</tr>`; }).join('')}</table></div>`));
    out.push(block(6, '출근역일까 퇴근역일까', `${M.label} 하루 평균 · 시간대별 타는 사람과 내리는 사람`, `<label class="pickst">역 고르기 <select class="t" id="hSel">${M.rows.map((x, i) => `<option value="${i}"${x.name === '송도역' ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label><p class="lg"><span><i style="background:#0B5BD3"></i>타는 사람</span><span><i style="background:#D9680B"></i>내리는 사람</span></p><div class="plot" id="hPlot"></div><p id="hSay" class="muted"></p>`));
    const top = Math.max(...r.rows.map(x => x.free || 0)), line = (n, on, x, all) => `<tr${all ? ' class="sum"' : ''}><td><b>${esc(n)}</b></td><td>${num(on)}</td><td class="bar-c"><i style="width:calc((100% - 72px) * ${(x.free / top).toFixed(3)})"></i><span>${x.free}%</span></td><td>${num(x.paidOn)}</td>${r.revenue ? `<td><b>${won(x.revenue)}</b></td>` : ''}</tr>`;
    if (r.free != null) out.push(block(7, '무료 승차와 운임 수입', `${r.label} · 무료 비율은 ${M.label} 자료`, `<div class="scroll"><table class="ride fare"><tr><th>역</th><th>승차</th><th class="bar-h">무료 비율</th><th>유료 승차</th>${r.revenue ? '<th>수입 (추정)</th>' : ''}</tr>${line('12개 역 합계', r.rows.reduce((a, x) => a + x.on, 0), r, true)}${r.rows.map(x => line(x.name, x.on, x)).join('')}</table></div>${r.revenue ? `<p class="muted">무료 승차는 경로·장애인 등 운임 없이 탄 경우입니다. 수입은 유료 승차 인원에 1인당 ${num(r.fare)}원을 곱한 추정값이며, 거리 추가운임·환승·청소년 할인은 반영하지 않아 실제 수입과 다릅니다.</p>` : ''}`));
    const y = M.rows.filter(x => x.year != null).sort((a, b) => b.year - a.year);
    if (y.length) out.push(block(8, '작년 같은 달과 비교', `${M.label} 승하차 인원 · 평일·토요일·휴일 수 차이를 보정`, `<table class="ride two-c"><tr><th>역</th><th>작년보다</th></tr>${y.map(x => `<tr><td><b>${esc(x.name)}</b></td><td>${chg(x.year)}</td></tr>`).join('')}</table>`));
  }
  const cmp = r.compare || [], song = r.rows.find(x => x.name === '송도역');
  if (cmp.length) out.push(block(9, '다른 역과 비교', `${r.label} · 전철 교통카드 기준, KTX·일반열차 제외`, `<div class="scroll"><table class="ride cmp"><tr><th>역</th><th>이용객</th><th>승차</th><th>하차</th><th>지난주 대비</th><th>무료 승차</th><th>수입 (추정)</th><th>송도역의</th></tr>${[song].concat(cmp).filter(Boolean).map(x => `<tr${x === song ? ' class="me"' : ''}><td><b>${esc(x.name)}</b></td><td><b>${num(x.total)}</b></td><td>${num(x.on)}</td><td>${num(x.off)}</td><td>${chg(x.diff)}</td><td>${x.free == null ? '-' : x.free + '%'}</td><td>${x.revenue ? won(x.revenue) : '-'}</td><td>${x === song ? '-' : (x.total / song.total).toFixed(1) + '배'}</td></tr>`).join('')}</table></div><p class="muted">수원역은 1호선과 수인분당선, 인천역은 1호선과 수인선을 더한 숫자입니다. 부평역과 원인재역은 인천 1호선 이용객이 빠져 있습니다.</p>`));
  return out.join('') + '<p class="muted" style="margin-top:20px">교통카드 승하차 기준입니다. 날짜별 자료는 서울시가 3~4일 뒤에 공개하고, 시간대별·유무료 자료는 지난달까지 공개됩니다. 자료: 서울 열린데이터광장</p>';
}

function mountRide(r) {
  const D = r.days || [], M = r.month;
  const nice = m => { const p = Math.pow(10, Math.floor(Math.log10(m))), k = m / p; return (k <= 1 ? 1 : k <= 1.5 ? 1.5 : k <= 2 ? 2 : k <= 3 ? 3 : k <= 5 ? 5 : k <= 7.5 ? 7.5 : 10) * p; };
  const axis = (W, H, L, B, T, top) => [0, .5, 1].map(t => { const y = H - B - (H - B - T) * t; return `<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" stroke="#DDE3EC"/><text x="${L - 8}" y="${y + 5}" text-anchor="end">${num(Math.round(top * t))}</text>`; }).join('');
  if ($('#dSel')) {
    const draw = () => {
      const s = +$('#dSel').value, v = D.map(d => s < 0 ? d.t.reduce((a, b) => a + b, 0) : d.t[s]), W = Math.max(300, $('#dPlot').clientWidth), H = 270, L = 62, B = 44, T = 14, top = nice(Math.max(...v)), st = (W - L - 26) / (D.length - 1);
      const x = i => L + 6 + i * st, y = a => H - B - (H - B - T) * a / top, off = d => d.hol || d.dow === 0 || d.dow === 6;
      $('#dPlot').innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="날짜별 이용객 추이">${D.map((d, i) => off(d) ? `<rect x="${x(i) - st / 2}" y="${T}" width="${st}" height="${H - B - T}" fill="#F3F5F9"/>` : '').join('')}${axis(W, H, L, B, T, top)}<polyline fill="none" stroke="#0B5BD3" stroke-width="2.5" stroke-linejoin="round" points="${v.map((a, i) => x(i) + ',' + y(a)).join(' ')}"/>${D.map((d, i) => (W > 620 ? i % 3 === 0 : i % 7 === 0) ? `<text x="${x(i)}" y="${H - 22}" text-anchor="middle">${d.d}</text><text x="${x(i)}" y="${H - 5}" text-anchor="middle">${WD[d.dow]}</text>` : '').join('')}<g class="cur" visibility="hidden"><line y1="${T}" y2="${H - B}" stroke="#0A1F44"/><circle r="6" fill="#0B5BD3" stroke="#fff" stroke-width="2"/></g></svg><div class="tip" hidden></div>`;
      const svg = $('#dPlot svg'), cur = $('.cur', svg), tip = $('#dPlot .tip');
      svg.onpointermove = svg.onpointerdown = e => { const i = Math.max(0, Math.min(D.length - 1, Math.round((e.clientX - svg.getBoundingClientRect().left - L - 6) / st))), d = D[i]; cur.setAttribute('visibility', 'visible'); $('line', cur).setAttribute('x1', x(i)); $('line', cur).setAttribute('x2', x(i)); $('circle', cur).setAttribute('cx', x(i)); $('circle', cur).setAttribute('cy', y(v[i])); tip.hidden = false; tip.innerHTML = `${d.d} ${WD[d.dow]}요일${d.hol ? ' 공휴일' : ''}<b>${num(v[i])}명</b>`; tip.style.left = Math.min(W - 130, Math.max(0, x(i) - 60)) + 'px'; };
      svg.onpointerleave = () => { cur.setAttribute('visibility', 'hidden'); tip.hidden = true; };
      $('#dTab').innerHTML = `<table><tr><th>날짜</th><th>이용객</th></tr>${D.map((d, i) => `<tr><td>${d.d} ${WD[d.dow]}${d.hol ? ' (공휴일)' : ''}</td><td>${num(v[i])}</td></tr>`).reverse().join('')}</table>`;
    };
    $('#dSel').onchange = draw; draw(); addEventListener('resize', draw);
  }
  if ($('#hSel')) {
    const draw = () => {
      const x0 = M.rows[+$('#hSel').value], W = Math.max(300, $('#hPlot').clientWidth), H = 260, L = 52, B = 30, T = 12, top = nice(Math.max(...x0.on, ...x0.off)), st = (W - L) / M.hours.length, bw = Math.min(16, (st - 5) / 2);
      const h = v => (H - B - T) * v / top, bar = (x, v, c) => v ? `<path d="M${x} ${H - B}v${-Math.max(0, h(v) - 3)}q0 -3 3 -3h${Math.max(0, bw - 6)}q3 0 3 3v${Math.max(0, h(v) - 3)}z" fill="${c}"/>` : '';
      $('#hPlot').innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="시간대별 승하차">${axis(W, H, L, B, T, top)}${M.hours.map((k, i) => { const c = L + st * i + st / 2; return `<g><title>${k}시 타는 사람 ${num(x0.on[i])}명, 내리는 사람 ${num(x0.off[i])}명</title><rect x="${c - st / 2}" y="${T}" width="${st}" height="${H - B - T}" fill="transparent"/>${bar(c - bw - 1, x0.on[i], '#0B5BD3')}${bar(c + 1, x0.off[i], '#D9680B')}</g>${W > 620 || i % 3 === 0 ? `<text x="${c}" y="${H - 8}" text-anchor="middle">${k}시</text>` : ''}`; }).join('')}</svg>`;
      const am = a => a[2] + a[3] + a[4], on = am(x0.on), off = am(x0.off);
      $('#hSay').textContent = `${x0.name}은 아침(7~9시대)에 타는 사람 ${num(on)}명, 내리는 사람 ${num(off)}명입니다. ${on > off * 1.25 ? '사는 사람이 많은 출근 출발역에 가깝습니다.' : off > on * 1.25 ? '일하거나 공부하러 오는 도착역에 가깝습니다.' : '타고 내리는 사람이 비슷합니다.'}`;
    };
    $('#hSel').onchange = draw; draw(); addEventListener('resize', draw);
  }
}
