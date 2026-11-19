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
  var videos = document.querySelectorAll('.pub-thumb video');
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) en.target.play().catch(function () {});
      else en.target.pause();
    });
  }, { threshold: 0.25 });
  videos.forEach(function (v) { io.observe(v); });
})();
