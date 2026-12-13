// Language toggle (EN / 中文), remembered in localStorage
(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-set-lang]');

  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang === 'zh' ? 'zh-CN' : 'en');
    localStorage.setItem('lang', lang);
    buttons.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set-lang') === lang);
    });
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang')); });
  });
  setLang(root.getAttribute('data-lang') || 'en');
})();

// WeChat ID popover
(function () {
  var btn = document.getElementById('wechat-btn');
  var pop = document.getElementById('wechat-pop');
  if (!btn || !pop) return;
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    pop.classList.toggle('show');
  });
  document.addEventListener('click', function () { pop.classList.remove('show'); });
})();

// Only play thumbnail videos while they are on screen
(function () {
  var videos = document.querySelectorAll('.pub-thumb video, .demo-media video');
  // Demo clips play a little faster than real time
  document.querySelectorAll('.demo-media video').forEach(function (v) {
    var setRate = function () { v.defaultPlaybackRate = 1.5; v.playbackRate = 1.5; };
    setRate();
    v.addEventListener('loadedmetadata', setRate);
  });
  if (!('IntersectionObserver' in window)) {
    videos.forEach(function (v) { v.play().catch(function () {}); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) en.target.play().catch(function () {});
      else en.target.pause();
    });
  }, { threshold: 0.25 });
  videos.forEach(function (v) { io.observe(v); });
})();

// Video popups: links with data-video-open="<dialog id>" open a <dialog> player
(function () {
  document.querySelectorAll('[data-video-open]').forEach(function (link) {
    var dlg = document.getElementById(link.getAttribute('data-video-open'));
    if (!dlg || typeof dlg.showModal !== 'function') return; // fall back to opening the file
    var video = dlg.querySelector('video');
    link.addEventListener('click', function (e) {
      e.preventDefault();
      dlg.showModal();
      video.play().catch(function () {});
    });
    dlg.querySelector('.video-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { video.pause(); });
  });
})();
