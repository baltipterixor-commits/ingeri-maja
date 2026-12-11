// Узор Narva 2025: плитки – точный фрагмент оригинала pattern.png (img/orn/*.png),
// тихие варианты перекрашены попиксельно со сглаживанием. Здесь – только одиночные звёзды
// (контур снят с оригинала) для «кучек» в углах.
(function () {
  const STAR = 'M27.4,0.2 L27.4,26.8 L0.2,27.3 L0.2,35.5 L14.4,49.6 L0.2,64.3 L0.2,72.4 L27.4,73.0 L27.4,100.2 L35.0,100.2 L49.7,85.5 L64.9,100.2 L72.5,100.2 L72.5,73.5 L73.6,72.4 L100.2,72.4 L100.2,64.8 L85.6,50.2 L99.7,36.0 L100.2,27.9 L73.6,27.3 L72.5,26.2 L72.5,0.2 L64.9,0.2 L50.2,14.8 L35.0,0.2 Z M35.6,11.6 L50.2,25.7 L64.9,11.6 L65.4,34.9 L88.8,35.5 L74.7,49.6 L88.8,64.3 L64.9,65.4 L64.9,88.7 L50.2,74.6 L35.6,88.7 L35.0,65.4 L11.1,64.3 L25.2,50.7 L25.2,49.6 L11.1,35.5 L35.0,34.9 Z';
  const draw = (root = document) => {
    edges();
    setTimeout(watch);
    root.querySelectorAll('[data-stars]').forEach(el => {
      if (el.querySelector('svg')) return;
      // data-stars="x,y,размер,цвет;…" в системе 300×300
      let s = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 300' width='100%' height='100%'>";
      el.dataset.stars.split(';').forEach((t, i) => {
        const [x, y, R, c] = t.split(','), k = (2 * R) / 100;
        s += `<g class='st' style='--i:${i}'><g transform='translate(${x - R},${y - R}) scale(${k})'><path fill='${c}' fill-rule='evenodd' d='${STAR}'/></g></g>`;
      });
      el.innerHTML = s + '</svg>';
    });
  };
  // кучки звёзд на краю листа: в правом нижнем углу основного блока и на боковых краях длинных страниц
  // через полтора экрана, попеременно справа и слева; половина кучки – на фоне за листом
  const CEN = '150,150,78,#E2C622;52,92,34,#FFFFFF;238,58,42,#39B8EA;80,238,28,#39B8EA;236,236,40,#FFFFFF;150,36,16,#E2C622';
  const mirror = d => d.split(';').map(t => { const a = t.split(','); a[0] = 300 - a[0]; return a.join(','); }).join(';');
  function edges() {
    const main = document.querySelector('main'); if (!main) return;
    main.querySelectorAll('.c-edge').forEach(x => x.remove());
    const secs = [...main.querySelectorAll(':scope > section')]; if (!secs.length) return;
    // кучка кладётся внутрь блока: край листа её и обрезает, «за лист» уходит примерно половина
    const put = (sec, x, y, sz, d, side) => { const r = sec.getBoundingClientRect();
      sec.insertAdjacentHTML('beforeend', `<span class="cluster c-edge c-${side}" aria-hidden="true" style="width:${sz}px;height:${sz}px;left:${Math.round(x - r.left)}px;top:${Math.round(y - r.top)}px" data-stars="${d}"></span>`); };
    const gutter = sec => { const w = sec.querySelector(':scope > .wrap') || sec.firstElementChild, r = sec.getBoundingClientRect(), q = w.getBoundingClientRect(), c = getComputedStyle(w);
      return Math.min(q.left + parseFloat(c.paddingLeft) - r.left, r.right - (q.right - parseFloat(c.paddingRight))); };
    // угол: последний большой блок (узкая полоса контактов внизу не в счёт)
    let end = secs[secs.length - 1]; if (end.matches('.thin') && secs.length > 1) end = secs[secs.length - 2];
    const E = end.getBoundingClientRect(), cs = innerWidth >= 760 ? 150 : 104;
    put(end, E.right - cs * .62, E.bottom - cs * .62, cs, CEN, 'r');
    if (innerWidth < 760) return;
    const body = secs.filter(x => !x.matches('.hero, .n25, .page-head'));
    // шаг подгоняется так, чтобы ряд кончался ровно в углу: последняя боковая – слева, перед ней справа и т. д.
    const y0 = secs[0].getBoundingClientRect().top + innerHeight * .9, yE = E.bottom - cs * .3;
    const n = Math.round((yE - y0) / (innerHeight * 1.4)), step = n > 0 ? (yE - y0) / n : 0;
    for (let k = 0; k < n; k++) {
      const y = y0 + k * step, right = (n - k) % 2 === 0;
      const sec = body.find(x => { const r = x.getBoundingClientRect(); return y > r.top + 90 && y < r.bottom - 90; });
      if (!sec) continue;
      const ss = Math.min(130, gutter(sec) * 1.5); if (ss < 70) continue;
      const r = sec.getBoundingClientRect(), top = Math.max(r.top + 6, Math.min(y - ss / 2, r.bottom - ss - 6));
      put(sec, right ? r.right - ss * .5 : r.left - ss * .5, top, ss, right ? CEN : mirror(CEN), right ? 'r' : 'l');
    }
  }
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  const watch = () => document.querySelectorAll('.c-edge:not(.in)').forEach(el => io ? io.observe(el) : el.classList.add('in'));
  // лист меняет высоту (картинки, шрифты, раскрытые тексты) – переставить; уже показанные кучки не прячутся снова
  let rt, H = 0;
  const relayout = () => { clearTimeout(rt); rt = setTimeout(() => {
    const m = document.querySelector('main'); if (!m) return;
    const h = m.offsetHeight + 'x' + innerWidth; if (h === H) return; H = h;
    draw();
    document.querySelectorAll('.c-edge').forEach(el => { if (el.getBoundingClientRect().top < innerHeight) { el.classList.add('in', 'now'); } });
  }, 250); };
  addEventListener('resize', relayout); addEventListener('load', relayout);
  'ResizeObserver' in window && addEventListener('DOMContentLoaded', () => { const m = document.querySelector('main'); m && new ResizeObserver(relayout).observe(m); });
  window.ingeriStars = draw;   // для страниц, открытых без перезагрузки, и для появляющихся блоков (корзина)
  window.addEventListener('DOMContentLoaded', () => draw());
})();
