// 작은 그림 모음. 메일용 그림(assets/mail/i_*.png)도 이 그림으로 만듭니다
const CLOUD = (y, c) => `<path transform="translate(0 ${y})" d="M14 37a9.5 9.5 0 0 1-1-18.9A12.5 12.5 0 0 1 36.6 17 10 10 0 0 1 35.5 37z" fill="${c}"/>`;
const ICON = {
  sun: '<g stroke="#F5A200" stroke-width="3.6" stroke-linecap="round"><path d="M24 4v5M24 39v5M4 24h5M39 24h5M9.9 9.9l3.5 3.5M34.6 34.6l3.5 3.5M9.9 38.1l3.5-3.5M34.6 13.4l3.5-3.5"/></g><circle cx="24" cy="24" r="10" fill="#F5A200"/>',
  partly: '<g stroke="#F5A200" stroke-width="3.2" stroke-linecap="round"><path d="M31 3v4M45 17h-4M41 7l-3 3M21 7l3 3"/></g><circle cx="31" cy="17" r="8" fill="#F5A200"/>' + CLOUD(5, '#A9BAD6'),
  cloud: CLOUD(-2, '#A9BAD6'),
  gray: '<path d="M22 24a8 8 0 0 1 2-15.5 10 10 0 0 1 19 2A7.5 7.5 0 0 1 41 25z" fill="#7C8DAC"/>' + CLOUD(4, '#A9BAD6'),
  rain: CLOUD(-7, '#8FA3C4') + '<g stroke="#2F7BEB" stroke-width="3.8" stroke-linecap="round"><path d="M15 35l-3 8M25 35l-3 8M35 35l-3 8"/></g>',
  snow: CLOUD(-7, '#A9BAD6') + '<g stroke="#4E97F0" stroke-width="2.6" stroke-linecap="round"><path d="M13 35v9M9 37.3l8 4.4M17 37.3l-8 4.4M30 35v9M26 37.3l8 4.4M34 37.3l-8 4.4"/></g>',
  storm: CLOUD(-7, '#7C8DAC') + '<path d="M27 25 17 37h6l-3 9 11-13h-6l4-8z" fill="#F5A200"/>',
  fog: CLOUD(-8, '#B7C4DA') + '<g stroke="#8FA3C4" stroke-width="3.6" stroke-linecap="round"><path d="M9 36h26M15 43h25"/></g>',
  people: '<circle cx="17" cy="15" r="8" fill="#0B5BD3"/><path d="M3 41c0-9 6-14 14-14s14 5 14 14z" fill="#0B5BD3"/><circle cx="34" cy="18" r="6" fill="#F5A200"/><path d="M34 41h11c0-8-4-13-11-13-1.5 0-2.8.2-4 .7 2.6 3 4 7.3 4 12.3z" fill="#F5A200"/>',
  news: '<path d="M5 8h32v30a3 3 0 0 0 3 3H9a4 4 0 0 1-4-4z" fill="#0B5BD3"/><path d="M37 17h7v20a4 4 0 0 1-7 2z" fill="#F5A200"/><path d="M11 15h20M11 33h12M11 26h12" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M26 24.5h5v10h-5z" fill="#fff"/>',
  train: '<path d="M10 9a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="#0B5BD3"/><path d="M15 10h18v11H15z" fill="#fff"/><path d="M10 25h28v4H10z" fill="#F5A200"/><path d="M16 38l-5 7M32 38l5 7M13 42h22" stroke="#0A1F44" stroke-width="3.4" stroke-linecap="round"/>',
  event: '<path d="M5 12a4 4 0 0 1 4-4h30a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#0B5BD3"/><path d="M10 18h28v21H10z" fill="#fff"/><path d="M15 4v8M33 4v8" stroke="#0A1F44" stroke-width="4" stroke-linecap="round"/><path d="M24 20.5l2.4 5 5.5.7-4 3.8 1 5.5-4.9-2.7-4.9 2.7 1-5.5-4-3.8 5.5-.7z" fill="#F5A200"/>',
  ticket: '<path d="M4 13h40v8a4 4 0 0 0 0 8v8H4v-8a4 4 0 0 0 0-8z" fill="#0B5BD3"/><path d="M30 14v22" stroke="#fff" stroke-width="2.6" stroke-dasharray="3.5 3.5"/><path d="M10 21h13M10 29h9" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M35 21v8" stroke="#F5A200" stroke-width="4" stroke-linecap="round"/>',
  shield: '<path d="M24 3 42 9v13c0 11-7.5 19-18 23C13.5 41 6 33 6 22V9z" fill="#0F7B55"/><path d="M15 24l6.5 6.5L34 18" fill="none" stroke="#fff" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>',
  pencil: '<path d="M7 6h28a3 3 0 0 1 3 3v33a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" fill="#0B5BD3"/><path d="M11 16h16M11 24h10M11 32h7" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><path d="M40 13l6 6-18 18-8 2 2-8z" fill="#F5A200"/>',
  talk: '<path d="M5 6h26a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H17l-8 7v-7H5a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z" fill="#0F7B55"/><path d="M8 14h20M8 21h13" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/><path d="M39 17h4a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4h-2v6l-7-6H22a4 4 0 0 1-4-4v-2h13a8 8 0 0 0 8-8z" fill="#F5A200"/>'
};
const ic = (k, s) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">${ICON[k] || ICON.news}</svg>`;
const SKY_IC = { '맑음': 'sun', '구름 조금': 'partly', '구름': 'cloud', '흐림': 'gray', '소나기': 'rain', '비': 'rain', '뇌우': 'storm', '눈': 'snow', '안개': 'fog' };
const topicIc = (t, sky) => /날씨|기온|한파|폭염/.test(t) ? SKY_IC[sky] || 'partly' : /이용객|승하차|혼잡/.test(t) ? 'people' : /승차권|운임|예매/.test(t) ? 'ticket' : /운행|열차|KTX|철도/.test(t) ? 'train' : /행사|축제/.test(t) ? 'event' : /안전|사고/.test(t) ? 'shield' : 'news';
