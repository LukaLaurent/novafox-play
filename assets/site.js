(function () {
  var root = document.documentElement;
  var shared = /(^|\.)novafox\.fr$/.test(location.hostname);
  function getPref(k) {
    var m = document.cookie.match(new RegExp('(?:^|; )nf_' + k + '=([^;]*)'));
    if (m) return decodeURIComponent(m[1]);
    try { return localStorage.getItem('novafox.' + k); } catch (e) { return null; }
  }
  function setPref(k, v) {
    try { localStorage.setItem('novafox.' + k, v); } catch (e) {}
    document.cookie = 'nf_' + k + '=' + encodeURIComponent(v) + '; path=/; max-age=31536000; SameSite=Lax' + (shared ? '; domain=novafox.fr' : '') + (location.protocol === 'https:' ? '; Secure' : '');
  }

  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function theme() { var p = getPref('theme'); root.dataset.theme = p === 'light' || p === 'dark' ? p : (mq.matches ? 'dark' : 'light'); }
  theme();
  if (mq.addEventListener) mq.addEventListener('change', theme);
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { setPref('theme', root.dataset.theme === 'dark' ? 'light' : 'dark'); theme(); });
  });

  var dictEl = document.getElementById('i18n');
  var FR = dictEl ? JSON.parse(dictEl.textContent) : {};
  var EN = {};
  var nodes = document.querySelectorAll('[data-t]');
  nodes.forEach(function (el) { EN[el.dataset.t] = el.innerHTML; });
  var enTitle = document.title;
  function setLang(l) {
    root.lang = l;
    nodes.forEach(function (el) { var v = l === 'fr' ? FR[el.dataset.t] : EN[el.dataset.t]; if (v != null) el.innerHTML = v; });
    document.title = l === 'fr' && FR._title ? FR._title : enTitle;
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.classList.toggle('on', b.dataset.lang === l); b.setAttribute('aria-pressed', b.dataset.lang === l ? 'true' : 'false'); });
    document.querySelectorAll('[data-al-en]').forEach(function (el) { el.setAttribute('aria-label', l === 'fr' ? el.dataset.alFr : el.dataset.alEn); });
  }
  var saved = getPref('lang');
  setLang(saved === 'fr' || saved === 'en' ? saved : ((navigator.language || 'en').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en'));
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setPref('lang', b.dataset.lang); setLang(b.dataset.lang); }); });

  var top = document.querySelector('header.top');
  function onScroll() { if (top) top.classList.toggle('scrolled', window.scrollY > 4); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var drawer = document.getElementById('drawer');
  var opener = document.querySelector('.menubtn');
  function openDrawer(on) {
    if (!drawer) return;
    drawer.classList.toggle('on', on);
    drawer.setAttribute('aria-hidden', on ? 'false' : 'true');
    if (opener) opener.setAttribute('aria-expanded', on ? 'true' : 'false');
    document.body.style.overflow = on ? 'hidden' : '';
    if (on) { var f = drawer.querySelector('.iconbtn'); if (f) f.focus(); } else if (opener) opener.focus();
  }
  if (opener) opener.addEventListener('click', function () { openDrawer(true); });
  if (drawer) {
    drawer.querySelector('.shade').addEventListener('click', function () { openDrawer(false); });
    drawer.querySelector('[data-close]').addEventListener('click', function () { openDrawer(false); });
    drawer.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { openDrawer(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('on')) openDrawer(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860 && drawer.classList.contains('on')) openDrawer(false); });
  }

  document.querySelectorAll('.gallery').forEach(function (g) {
    var imgs = g.querySelectorAll('.main img'), btns = g.querySelectorAll('.thumbs button'), k = 0, timer = 0;
    if (imgs.length < 2) return;
    function show(i) {
      imgs[k].classList.remove('on'); if (btns[k]) btns[k].classList.remove('on');
      k = i;
      imgs[k].classList.add('on'); if (btns[k]) btns[k].classList.add('on');
    }
    function auto() { clearInterval(timer); if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(function () { show((k + 1) % imgs.length); }, 4000); }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { show(i); auto(); }); });
    g.addEventListener('mouseenter', function () { clearInterval(timer); });
    g.addEventListener('mouseleave', auto);
    auto();
  });
})();
