// Куки и встроенные материалы. Сайт сам хранит только необходимое (корзина, режим, этот выбор).
// Карта Google – встроенный материал другой компании: грузится только после согласия, до этого – заглушка.
// Плашка показывается один раз; выбор можно поменять кнопкой «настройки куки» на странице конфиденциальности.
(() => {
  const KEY = 'ingeri-consent';
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem(KEY, v); } catch (e) {} apply(document); };

  const apply = root => {
    const ok = get() === 'all';
    root.querySelectorAll('.ext[data-src]').forEach(box => {
      if (ok) {
        if (box.querySelector('iframe')) return;
        box.innerHTML = `<iframe title="${box.dataset.title || ''}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${box.dataset.src}"></iframe>`;
        // гугл рисует карту под размер окна в момент загрузки; если рамка потом поменялась – подтолкнуть перерисовку
        const f = box.querySelector('iframe'); f.addEventListener('load', () => nudge(f));
      } else if (!box.querySelector('.ext-ph')) {
        box.innerHTML = '<div class="ext-ph"><p>Карта Google загрузится после вашего согласия – она может сохранять свои куки.</p>' +
          '<button type="button" class="btn btn-teal ext-ok">Показать карту</button>' +
          '<a href="https://maps.google.com/?q=Vaksali+19,+Narva" target="_blank" rel="noopener">Открыть в Google Картах</a></div>';
      }
    });
  };
  const nudge = f => { f.style.width = 'calc(100% - 1px)'; requestAnimationFrame(() => setTimeout(() => { f.style.width = ''; }, 60)); };
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => document.querySelectorAll('.ext iframe').forEach(nudge), 250); });
  window.ingeriConsentApply = apply;

  const banner = () => {
    if (document.querySelector('.cc')) return;
    const b = document.createElement('div');
    b.className = 'cc'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Куки');
    b.innerHTML = '<p>Сайт хранит у вас только необходимое: корзину и настройки. Карта Google и видео YouTube – материалы других компаний, у них свои куки. ' +
      '<a href="privatnost.html#cookies">Подробнее</a></p><div class="cc-btns"><button type="button" class="cc-min">Только необходимое</button>' +
      '<button type="button" class="btn btn-teal cc-all">Разрешить карту и видео</button></div>';
    document.body.appendChild(b);
    requestAnimationFrame(() => b.classList.add('in'));
    const close = v => { set(v); b.classList.remove('in'); setTimeout(() => b.remove(), 400); };
    b.querySelector('.cc-min').addEventListener('click', () => close('necessary'));
    b.querySelector('.cc-all').addEventListener('click', () => close('all'));
  };

  document.addEventListener('click', e => {
    if (e.target.closest('.ext-ok')) set('all');
    if (e.target.closest('.cc-open')) { try { localStorage.removeItem(KEY); } catch (err) {} apply(document); banner(); }
  });
  document.addEventListener('DOMContentLoaded', () => { apply(document); if (!get()) setTimeout(banner, 900); });
})();
