// Корзина (минимально, для макета). Хранится в браузере; на настоящем сайте её держит магазин Wix через API,
// а «Перейти к оплате» уводит на защищённую страницу оплаты Wix. Данные товаров – window.GOODS_ALL из site.js.
(() => {
  const KEY = 'ingeri-cart';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const save = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} render(); };
  const eur = p => p.toFixed(2).replace('.', ',') + ' €';
  const img = (m, w) => `https://static.wixstatic.com/media/${m}/v1/fill/w_${w},h_${w},al_c,q_80/${m}`;
  const G = () => window.GOODS_ALL || {};
  const count = () => load().reduce((s, x) => s + x.q, 0);
  const total = () => load().reduce((s, x) => s + (G()[x.id] ? G()[x.id].p * x.q : 0), 0);

  const add = (id, q = 1) => {
    if (!G()[id]) return;
    const c = load(), it = c.find(x => x.id === id);
    if (it) it.q += q; else c.push({ id, q });
    save(c); toast(G()[id].n);
    document.querySelectorAll('.cart-cell .cnt, .mast-tools .cart .cnt').forEach(el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); });
  };
  // подсказка «добавлено» – не мешает выбирать дальше; корзину открывают сами
  let tst, tt;
  const toast = name => {
    if (!tst) { tst = document.createElement('div'); tst.className = 'cart-toast'; tst.setAttribute('role', 'status'); document.body.appendChild(tst);
      tst.addEventListener('click', e => { if (e.target.closest('button')) { tst.classList.remove('in'); open(); } }); }
    tst.innerHTML = `<span>В корзине: ${name}</span><button type="button">Корзина</button>`;
    tst.classList.add('in'); clearTimeout(tt); tt = setTimeout(() => tst.classList.remove('in'), 2600);
  };
  const setQ = (id, q) => { let c = load(); const it = c.find(x => x.id === id); if (!it) return; it.q = q; if (q <= 0) c = c.filter(x => x.id !== id); save(c); };

  // выезжающая корзина
  let drawer;
  const build = () => {
    drawer = document.createElement('aside');
    drawer.className = 'cart-drawer'; drawer.setAttribute('aria-label', 'Корзина');
    drawer.innerHTML = '<div class="cd-shade"></div><div class="cd-panel"><div class="cd-head"><b>Корзина</b><button type="button" class="cd-x" aria-label="Закрыть"><svg class="ic"><use href="#i-close"/></svg></button></div>' +
      '<div class="cd-list"></div><div class="cd-foot"><div class="cd-sum"><span>Итого</span><b></b></div><p class="cd-note">Доставка – при оформлении. Можно забрать бесплатно на Vaksali 19.</p>' +
      '<a class="btn btn-teal cd-go" href="oformlenie.html">Оформить заказ</a></div></div>';
    document.body.appendChild(drawer);
    drawer.querySelector('.cd-shade').addEventListener('click', close);
    drawer.querySelector('.cd-x').addEventListener('click', close);
    drawer.addEventListener('click', e => {
      const b = e.target.closest('[data-q]'); if (b) setQ(b.dataset.id, +b.dataset.q);
      if (e.target.closest('.cd-go, a[href]')) close();   // любая ссылка в корзине («В магазин», товар, оформление) – корзина сворачивается
    });
  };
  const open = flash => { if (!drawer) build(); render(flash); drawer.classList.add('open'); document.body.classList.add('cart-open'); };
  const close = () => { if (!drawer) return; drawer.classList.remove('open'); document.body.classList.remove('cart-open'); };
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  const render = flash => {
    const n = count();
    document.querySelectorAll('.cart-cell .cnt, .mast-tools .cart .cnt').forEach(el => { el.textContent = n; el.classList.toggle('has', n > 0); });
    document.querySelectorAll('.cart-cell').forEach(el => el.setAttribute('aria-label', 'Корзина, товаров: ' + n));
    if (drawer) {
      const c = load(), list = drawer.querySelector('.cd-list');
      list.innerHTML = c.length ? c.map(x => { const g = G()[x.id]; if (!g) return '';
        return `<div class="cd-item${x.id === flash ? ' flash' : ''}"><a href="tovar.html#${x.id}" class="cd-pic" style="background-image:url('${img(g.m, 160)}')"></a>` +
          `<div class="cd-info"><a href="tovar.html#${x.id}">${g.n}</a><span>${eur(g.p)}</span>` +
          `<div class="qty"><button type="button" data-id="${x.id}" data-q="${x.q - 1}" aria-label="Меньше">−</button><span>${x.q}</span><button type="button" data-id="${x.id}" data-q="${x.q + 1}" aria-label="Больше">+</button></div></div>` +
          `<button type="button" class="cd-del" data-id="${x.id}" data-q="0" aria-label="Убрать">×</button></div>`; }).join('')
        : '<div class="cd-empty"><span class="cluster c-empty" aria-hidden="true" data-stars="150,150,70,#E2C622;70,95,34,#39B8EA;238,92,30,#AF1F5E;80,228,24,#AF1F5E;236,222,40,#39B8EA"></span><p>В корзине пока пусто.</p><a class="more" href="magazin.html">В магазин<svg class="ic"><use href="#i-arrow"/></svg></a></div>';
      drawer.querySelector('.cd-sum b').textContent = eur(total());
      drawer.querySelector('.cd-foot').hidden = !c.length;
      window.ingeriStars && window.ingeriStars(list);
    }
    window.ingeriCheckoutRender && window.ingeriCheckoutRender();
  };

  // клики: значок корзины в шапке, «в корзину» в карточках магазина и на странице товара
  addEventListener('click', e => {
    if (e.target.closest('.cart-cell, .mast-tools .cart')) { e.preventDefault(); e.stopPropagation(); open(); return; }
    const plus = e.target.closest('.item .add');
    if (plus) { e.preventDefault(); e.stopPropagation(); const a = plus.closest('a.item'); const id = (a.getAttribute('href') || '').split('#')[1]; if (id) add(id); return; }
    const buy = e.target.closest('.pinfo .btn');
    if (buy) { e.preventDefault(); const id = window.ROUTE_ARG || location.hash.slice(1).split('#').pop() || Object.keys(G())[0];
      add(id, +(document.querySelector('.pinfo .qty span') || {}).textContent || 1); }
  }, true);

  window.ingeriCart = { load, save, total, eur, img, G };
  document.addEventListener('DOMContentLoaded', () => render());
  addEventListener('load', () => render());
})();
