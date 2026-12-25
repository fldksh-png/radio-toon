/* 라디오 레전드 사연툰 — 화면 전환·크기 맞춤·광고 */
(function () {
  'use strict';
  // 폰 '글꼴 크기' 설정(웹뷰 글씨 확대) 보정: 실제 글씨 배율을 재서 --tz로 되돌림
  (function () {
    try {
      var d = document.createElement('div');
      d.style.cssText = 'position:absolute;left:-9999px;top:0;font-size:100px;line-height:1;white-space:nowrap;font-family:sans-serif';
      d.textContent = '가';
      document.documentElement.appendChild(d);
      var r = d.getBoundingClientRect().height / 100;
      d.remove();
      if (r > 1.04 && r < 3) document.documentElement.style.setProperty('--tz', (1 / r).toFixed(3));
    } catch (e) {}
  })();
  // 애드센스 승인 후 슬롯 ID만 채우면 광고가 켜짐. 비어 있으면 자리도 숨김.
  var AD_CFG = { client: 'ca-pub-6638542684443591', slots: { feed: '', home: '', end: '', top: '', rail: '', rail2: '' } };

  function fillAd(box, slot, format) {
    if (!slot || box.__ad) return false;
    box.__ad = 1;
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle'; ins.style.display = 'block';
    ins.setAttribute('data-ad-client', AD_CFG.client); ins.setAttribute('data-ad-slot', slot);
    if (format) ins.setAttribute('data-ad-format', format); else { ins.setAttribute('data-ad-format', 'auto'); ins.setAttribute('data-full-width-responsive', 'true'); }
    box.appendChild(ins);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    return true;
  }
  // 애드센스 승인 전에는 자사 게임 홍보(하우스 광고)로 자리를 채움
  var HOUSE = [
    { url: 'https://office-villain.cocoranggames.com/', logo: '<svg viewBox="0 0 64 64" width="40" height="40" aria-hidden="true"><path d="M24 18v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5" fill="none" stroke="#1b1b1b" stroke-width="3.5"/><rect x="7" y="18" width="50" height="37" rx="7" fill="#8b5a3c" stroke="#1b1b1b" stroke-width="3.5"/><path d="M7 32h50" stroke="#1b1b1b" stroke-width="3"/><rect x="27" y="29" width="10" height="7" rx="2" fill="#ffd23f" stroke="#1b1b1b" stroke-width="2.5"/><path d="M12 23h8" stroke="#b07a55" stroke-width="2.5" stroke-linecap="round"/><path d="M39 6L25 35h10l-6 24L48 27H38l6-21z" fill="#ffd23f" stroke="#1b1b1b" stroke-width="3.5" stroke-linejoin="round"/><path d="M38 12l-6 13" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M50 8l4-3M54 14h5M8 10L4 7" stroke="#1b1b1b" stroke-width="2.5" stroke-linecap="round"/></svg>', go: '참교육 하러 가기', title: '직장 빌런 퇴치소', desc: '오늘도 날 빡치게 한 그분, 연타로 참교육', bg: '#2B2D42', fg: '#fff', ac: '#FFD23F' },
    { url: 'https://power.cocoranggames.com/', emoji: '🏫', title: '우리학교 전투력 측정기', desc: '우리 학교 전투력은 전국 몇 등?', bg: '#1D4ED8', fg: '#fff', ac: '#FFD23F' },
    { url: 'https://mallang.cocoranggames.com/', emoji: '🐾', title: '말랑마을 심리테스트', desc: '나랑 닮은 말랑이는 누구?', bg: '#FFE4EC', fg: '#111', ac: '#FF4F7B' }
  ];
  var hi = Math.floor(Math.random() * HOUSE.length);
  function house(w, box, key) {
    if (box.__house) return; box.__house = 1;
    var h = key === 'home' ? HOUSE[0] : HOUSE[hi++ % HOUSE.length], a = document.createElement('a');
    a.href = h.url; a.target = '_blank'; a.rel = 'noopener'; a.className = 'house house-' + key;
    a.style.background = h.bg; a.style.color = h.fg;
    a.innerHTML = (h.logo ? '<span class="h-emo h-logo">' + h.logo + '</span>' : '<span class="h-emo">' + h.emoji + '</span>') + '<span class="h-txt"><b>' + h.title + '</b><small>' + h.desc + '</small></span><span class="h-go" style="background:' + h.ac + ';color:#111">' + (h.go || '하러 가기') + '</span>';
    a.addEventListener('click', function () { if (window.gtag) gtag('event', 'house_ad_click', { slot: key, game: h.title }); });
    box.appendChild(a);
    var lab = w.querySelector('.ad-label'); if (lab) lab.textContent = '코코랑 게임즈의 다른 게임';
    w.classList.add('on');
    if (w.classList.contains('dc-end-ad')) { w.style.display = 'flex'; var l2 = w.querySelector('span'); if (l2) l2.textContent = '코코랑 게임즈의 다른 게임'; }
  }
  function setupAds(root) {
    (root || document).querySelectorAll('[data-ad]').forEach(function (w) {
      var key = w.getAttribute('data-ad'), slot = AD_CFG.slots[key];
      var box = w.querySelector('.ad-box') || w;
      if (!slot) {
        if (key === 'home') { house(w, box, key); return; }
        // 승인 전: 자리만 잡아두고 비워둠
        w.classList.add('on', 'ad-empty');
        if (w.classList.contains('dc-end-ad')) w.style.display = 'flex';
        return;
      }
      fillAd(box, slot, key === 'top' ? 'horizontal' : '');
      w.classList.add('on');
      if (w.classList.contains('dc-end-ad')) w.style.display = 'flex';
    });
  }

  // 카카오 공유: JavaScript 키(웹 공개용). 등록한 도메인에서만 작동
  try { if (window.Kakao && !Kakao.isInitialized()) Kakao.init('bb1a1a3d8ee8cede7702ae68f72f31b6'); } catch (e) {}

  var home = document.getElementById('home'), watch = document.getElementById('watch');
  var host = document.getElementById('story'), frame = watch.querySelector('.frame'), scaler = watch.querySelector('.scaler');
  var inst = null;

  function fit() {
    var w = frame.clientWidth, h = frame.clientHeight;
    if (!w || !h) return;
    var k = Math.min(w / 390, h / 844);
    // zoom은 글씨를 실제 크기로 다시 그려서 transform scale보다 선명함 (지원 안 하면 기존 방식)
    if ('zoom' in scaler.style) { scaler.style.transform = ''; scaler.style.zoom = k; scaler.style.left = ((w - 390 * k) / 2 / k) + 'px'; scaler.style.top = ((h - 844 * k) / 2 / k) + 'px'; }
    else scaler.style.transform = 'translate(' + ((w - 390 * k) / 2) + 'px,' + ((h - 844 * k) / 2) + 'px) scale(' + k + ')';
  }
  var STORIES = { '1': ['Story', '화장실에서 받은 고백(?)'], '2': ['Story2', '층간소음 맘충을 이긴 아저씨의 말빨'], '3': ['Story3', '밤 11시, 우리 집에 뛰러 온 아랫집 아줌마'] }, curId = null;
  function route() {
    var m = /^#watch\/(\d+)/.exec(location.hash), sid = m && STORIES[m[1]] ? m[1] : null;
    if (inst && curId !== sid) { inst.destroy(); inst = null; host.innerHTML = ''; }
    if (sid) {
      home.hidden = true; watch.hidden = false; document.title = STORIES[sid][1] + ' | 라디오 레전드 사연툰';
      if (!inst) { host.innerHTML = ''; inst = DC.mount(STORIES[sid][0], host, {}); curId = sid; }
      requestAnimationFrame(fit); setupAds(watch);
      if (window.gtag) gtag('event', 'story_open', { story: Number(sid) });
    } else {
      curId = null;
      watch.hidden = true; home.hidden = false; document.title = '라디오 레전드 사연툰 - 화장실에서 받은 고백(?)';
    }
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(frame);
  // 본편 끝 화면 광고: 끝 화면이 그려질 때 채움
  new MutationObserver(function () { if (host.querySelector('.dc-end-ad')) { setupAds(host); if (inst && !inst.__ended) { inst.__ended = 1; if (window.gtag) gtag('event', 'story_end', { story: Number(curId) || 1 }); } } }).observe(host, { childList: true, subtree: true });
  // 검색·분류 칩
  var cat = '', q = document.getElementById('q');
  function filt() {
    var t = (q.value || '').trim(), n = 0;
    home.querySelectorAll('.grid .card').forEach(function (c) {
      var soon = c.classList.contains('soon');
      var ok = soon ? (!cat && !t) : ((!cat || (c.dataset.cat || '').indexOf(cat) >= 0) && (!t || c.textContent.indexOf(t) >= 0));
      c.classList.toggle('hide', !ok); if (ok) n++;
    });
    home.querySelector('.empty').hidden = n > 0;
  }
  home.querySelectorAll('.chip').forEach(function (b) {
    b.addEventListener('click', function () {
      home.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      cat = b.dataset.cat; filt();
    });
  });
  q.addEventListener('input', filt);
  home.querySelector('.sopen').addEventListener('click', function () { home.classList.add('searching'); q.focus(); });
  q.addEventListener('blur', function () { if (!q.value) home.classList.remove('searching'); });
  home.querySelector('.sbtn').addEventListener('click', function () { filt(); q.blur(); });
  home.querySelector('.sbox').addEventListener('submit', function (e) { e.preventDefault(); filt(); q.blur(); });
  // 로고·홈 탭: 시청 중이면 홈으로, 홈이면 새로고침해서 맨 위부터
  document.querySelectorAll('a.logo, nav a[href="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      window.scrollTo(0, 0);
      location.href = location.pathname;
      if (!location.hash || location.hash === '#') location.reload();
    });
  });
  // 사연 제보: 메일 앱 대신 사이트 안 제보 창
  var tip = document.getElementById('tipModal'), tipMsg = tip.querySelector('.tipmsg');
  var FORM = '[사연툰 제보]\n제목(한 줄):\n분류(연애/화장실/학교/직장/이웃/가족/기타):\n사연 내용:\n\n닉네임(비우면 익명):\n※ 보낸 사연은 각색되어 사연툰으로 공개될 수 있어요.';
  function copy(t, ok) { var done = function () { tipMsg.textContent = ok; }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () { prompt('복사해서 쓰세요', t); }); else { prompt('복사해서 쓰세요', t); } }
  document.querySelectorAll('#home a[href^="mailto:"]').forEach(function (a) {
    if (/subject=/.test(a.getAttribute('href')) === false) return;
    a.addEventListener('click', function (e) { e.preventDefault(); tipMsg.textContent = ''; tip.hidden = false; if (window.gtag) gtag('event', 'tip_open'); });
  });
  document.querySelectorAll('a[href*="forms.gle"]').forEach(function (a) { a.addEventListener('click', function () { if (window.gtag) gtag('event', 'tip_open'); }); });
  tip.addEventListener('click', function (e) { if (e.target === tip || e.target.closest('.tipx')) tip.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tip.hidden = true; });
  tip.querySelector('[data-copy="mail"]').addEventListener('click', function () { copy('cocoranggames@gmail.com', '메일 주소 복사했어요!'); });
  tip.querySelector('[data-copy="form"]').addEventListener('click', function () { copy(FORM, '양식 복사 완료! 메일 본문에 붙여넣어 주세요 ✍️'); });
  setupAds(home);
  route();
})();
