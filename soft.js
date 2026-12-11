// Переходы внутри сайта без перезагрузки. Шапка и подвал на всех страницах одинаковые, поэтому при клике по своей
// ссылке меняется только <main>: содержимое плавно уходит, подставляется нужная страница из site.js, мягко приходит.
// Шапка, шрифты, цветы и ветерок при этом не перерисовываются вовсе.
// Адрес: макет открыт как файл, а браузер не даёт менять путь у файла, поэтому страница пишется меткой –
// «Главная.html#/magazin.html». Кнопка «назад» и перезагрузка работают. На настоящем сайте будет обычный адрес.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const here = decodeURIComponent(location.pathname.split('/').pop() || 'Главная.html');
  const HOME_IDX = { home: 'Главная.html', narva: 'narva-2025.html', shop: 'magazin.html', contacts: 'kontakty.html' };
  let current = here;

  const parse = h => {                       // '#/tovar.html#ID' -> ['tovar.html', 'ID']
    if (!h || !h.startsWith('#/')) return null;
    const rest = h.slice(2), i = rest.indexOf('#');
    return i < 0 ? [decodeURIComponent(rest), ''] : [decodeURIComponent(rest.slice(0, i)), rest.slice(i + 1)];
  };

  const render = (file, arg, animate) => {
    const S = window.SITE && window.SITE[file], main = document.querySelector('main');
    if (!S || !main) return false;
    const swap = () => {
      main.innerHTML = S.m;
      document.title = S.t;
      document.body.classList.toggle('inner', file !== 'Главная.html');
      // открытый раздел в меню
      document.querySelectorAll('.navbar .menu>div.on').forEach(d => { d.classList.remove('on'); d.querySelector('a')?.removeAttribute('aria-current'); });
      if (S.s) { const a = document.querySelector(`.navbar .menu>div>a[href="${HOME_IDX[S.s]}"]`); if (a) { a.parentElement.classList.add('on'); a.setAttribute('aria-current', 'page'); } }
      window.ingeriMarkSub && window.ingeriMarkSub(file);
      window.ingeriLang && window.ingeriLang();
      window.ingeriStars && window.ingeriStars(main);
      window.ingeriLazy && window.ingeriLazy(main);
      window.ingeriPhMid && window.ingeriPhMid();
      // мобильное меню закрыть
      document.querySelector('.navbar .menu')?.classList.remove('open'); document.body.classList.remove('menu-open');
      window.ROUTE_ARG = file === 'tovar.html' ? arg : null;
      main.querySelectorAll('script').forEach(old => { const s = document.createElement('script'); s.textContent = old.textContent; old.replaceWith(s); });
      window.ingeriInitPage && window.ingeriInitPage(main);
      window.ingeriConsentApply && window.ingeriConsentApply(main);
      window.ingeriReveal && window.ingeriReveal(main);
      window.ingeriAlign && window.ingeriAlign();
      const target = arg && file !== 'tovar.html' ? document.getElementById(arg) : null;
      scrollTo({ top: target ? target.getBoundingClientRect().top + scrollY - 120 : 0, behavior: 'instant' });
      current = file;
      if (animate) { main.classList.remove('leaving'); main.classList.remove('arriving'); void main.offsetWidth; main.classList.add('arriving'); }
    };
    if (animate && !reduce) { main.classList.add('leaving'); setTimeout(swap, 170); } else swap();
    return true;
  };

  // клик по своей ссылке – меняем метку в адресе, остальное делает hashchange
  addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const h = a.getAttribute('href');
    if (/^[a-z]+:/i.test(h) || !/\.html(#.*)?$/.test(h)) return;
    const [f] = h.split('#');
    if (!window.SITE || !window.SITE[decodeURIComponent(f)]) return;          // не наша страница – обычный переход
    e.preventDefault();
    const next = '#/' + h;
    if (location.hash === next) render(...parse(next), true); else location.hash = next;
  });

  addEventListener('hashchange', () => {
    const r = parse(location.hash);
    if (r) render(r[0], r[1], true);
    else if (!location.hash && current !== here) render(here, '', true);      // «назад» до исходной страницы
  });

  // открыли сразу с меткой (перезагрузка) – показать нужную страницу без анимации
  document.addEventListener('DOMContentLoaded', () => {
    const go = () => { const r = parse(location.hash); if (r && r[0] !== here) render(r[0], r[1], false); };
    if (window.SITE) go(); else addEventListener('load', go);
  });
})();

// Текущая страница в подменю шапки – знак Ингрии (цветок) перед названием; иконок у пунктов нет.
(() => {
  const mark = file => {
    document.querySelectorAll('.menu .sub a').forEach(a => {
      const on = a.getAttribute('href') === file;
      a.classList.toggle('cur', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      const ic = a.querySelector('.cur-ic');
      if (on && !ic) a.insertAdjacentHTML('afterbegin', '<svg class="cur-ic" viewBox="0 0 236 208" aria-hidden="true"><use href="#flower"/></svg>');
      if (!on && ic) ic.remove();
    });
  };
  window.ingeriMarkSub = mark;
  const first = () => { const h = location.hash.startsWith('#/') ? decodeURIComponent(location.hash.slice(2).split('#')[0]) : decodeURIComponent(location.pathname.split('/').pop() || 'Главная.html'); mark(h); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', first); else first();
})();
