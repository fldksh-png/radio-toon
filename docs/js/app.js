/* 라디오 레전드 사연툰 — 화면 전환·크기 맞춤·광고 */
(function () {
  'use strict';
  // 애드센스 승인 후 슬롯 ID만 채우면 광고가 켜짐. 비어 있으면 자리도 숨김.
  var AD_CFG = { client: 'ca-pub-6638542684443591', slots: { home: '', end: '', top: '', rail: '', rail2: '' } };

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
  function setupAds(root) {
    (root || document).querySelectorAll('[data-ad]').forEach(function (w) {
      var key = w.getAttribute('data-ad'), slot = AD_CFG.slots[key];
      if (!slot) return;
      var box = w.querySelector('.ad-box') || w;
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
    scaler.style.transform = 'translate(' + ((w - 390 * k) / 2) + 'px,' + ((h - 844 * k) / 2) + 'px) scale(' + k + ')';
  }
  function route() {
    var m = /^#watch\/(\d+)/.exec(location.hash);
    if (m && m[1] === '1') {
      home.hidden = true; watch.hidden = false; document.title = '화장실에서 받은 고백(?) | 라디오 레전드 사연툰';
      if (!inst) { host.innerHTML = ''; inst = DC.mount('Story', host, {}); }
      requestAnimationFrame(fit); setupAds(watch);
      if (window.gtag) gtag('event', 'story_open', { story: 1 });
    } else {
      if (inst) { inst.destroy(); inst = null; host.innerHTML = ''; }
      watch.hidden = true; home.hidden = false; document.title = '라디오 레전드 사연툰 - 화장실에서 받은 고백(?)';
    }
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(frame);
  // 본편 끝 화면 광고: 끝 화면이 그려질 때 채움
  new MutationObserver(function () { if (host.querySelector('.dc-end-ad')) setupAds(host); }).observe(host, { childList: true, subtree: true });
  setupAds(home);
  route();
})();
