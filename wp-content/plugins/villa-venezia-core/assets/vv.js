/* Вилла Венеция: WhatsApp, форма, cookie + Яндекс.Метрика только после согласия */
(function () {
  var V = window.VV || {};
  var KEY = 'vv_consent';
  var ymReady = false;

  function choice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function goal(name) { if (ymReady && window.ym) window.ym(+V.metrika, 'reachGoal', name); }

  /* --- Метрика: грузится только после «Принять» --- */
  function startMetrika() {
    if (ymReady || !V.metrika) return;
    (function (m, e, t, r, i, k, a) { m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); }; m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
    window.ym(+V.metrika, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
    ymReady = true;
    watchBlocks();
  }

  /* --- Время на блоках: сколько секунд каждый блок был на экране --- */
  function watchBlocks() {
    if (!('IntersectionObserver' in window)) return;
    var blocks = document.querySelectorAll('.vv-hero, .vv-card, .wp-block-details, .wp-block-gallery, .vv-footer-menu');
    var total = {}, since = {};
    function name(el, i) {
      var h = el.querySelector('h1,h2,h3,summary,p');
      return (i + 1) + '. ' + (h ? h.textContent.trim().slice(0, 40) : el.className.split(' ')[0]);
    }
    var names = [];
    blocks.forEach(function (el, i) { names[i] = name(el, i); el.dataset.vvBlock = i; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        var i = en.target.dataset.vvBlock;
        if (en.isIntersecting) since[i] = Date.now();
        else if (since[i]) { total[i] = (total[i] || 0) + (Date.now() - since[i]); since[i] = 0; }
      });
    }, { threshold: 0.5 });
    blocks.forEach(function (el) { io.observe(el); });
    var sent = false;
    function flush() {
      if (sent) return;
      var now = Date.now(), out = {};
      Object.keys(since).forEach(function (i) { if (since[i]) { total[i] = (total[i] || 0) + (now - since[i]); since[i] = now; } });
      Object.keys(total).forEach(function (i) { var s = Math.round(total[i] / 1000); if (s > 0) out[names[i]] = s; });
      if (Object.keys(out).length) { var p = {}; p[location.pathname] = out; window.ym(+V.metrika, 'params', { 'время на блоках, сек': p }); sent = true; }
    }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
    window.addEventListener('pagehide', flush);
  }

  /* --- cookie-баннер --- */
  var box = document.getElementById('vv-cookie');
  var c = choice();
  if (c === 'accepted') startMetrika();
  else if (!c && box) box.hidden = false;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vv-cookie]');
    if (b) { setChoice(b.getAttribute('data-vv-cookie')); if (box) box.hidden = true; if (b.getAttribute('data-vv-cookie') === 'accepted') startMetrika(); return; }
    var r = e.target.closest('[data-vv-cookie-reset]');
    if (r) { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (x) {} if (box) box.hidden = false; }
  });

  /* --- Пометка «с сайта» во всех ссылках на WhatsApp --- */
  function tag() { return '— ' + (V.source || 'с сайта') + (V.page ? ', страница «' + V.page + '»' : ''); }
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (a) {
    var m = a.href.match(/[?&]text=([^&]*)/);
    if (!m) a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent('Здравствуйте!\n\n' + tag());
    else if (decodeURIComponent(m[1]).indexOf(tag()) === -1) a.href = a.href.split('?')[0] + '?text=' + encodeURIComponent(decodeURIComponent(m[1]) + '\n\n' + tag());
    a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    if (a.href.indexOf('https://wa.me/') === 0) goal('wa_click');
    else if (a.href.indexOf('tel:') === 0) goal('tel_click');
  });

  /* --- Форма «Соберите свой праздник» --- */
  document.querySelectorAll('[data-vv-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var g = f.elements.gosti.value.trim(), d = f.elements.data.value;
      if (!g || !d) { (g ? f.elements.data : f.elements.gosti).focus(); return; }
      var dd = d.split('-').reverse().join('.');
      var msg = 'Здравствуйте! Хочу собрать праздник на Вилле Венеция.\n' +
        'Повод: ' + f.elements.povod.value + '\n' +
        'Гостей: ' + g + '\n' +
        'Дата: ' + dd + '\n\n' + tag();
      goal('form_send');
      var url = 'https://wa.me/' + (V.phone || '79646032023') + '?text=' + encodeURIComponent(msg);
      var w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
    });
  });

  /* --- Первый экран: день → ночь --- */
  document.querySelectorAll('.vv-hero').forEach(function (h) {
    var night = h.querySelector('.vv-hero-night img');
    if (!night) return;
    night.loading = 'eager';
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'vv-daynight'; b.textContent = 'День / Ночь';
    b.addEventListener('click', function () { h.classList.toggle('is-night'); h.classList.add('is-manual'); });
    h.appendChild(b);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTimeout(function () { if (!h.classList.contains('is-manual')) h.classList.add('is-night'); }, 4000);
    }
  });
})();
