// Внутренние страницы: видео YouTube по клику, раскрытие длинных событий, фильтр магазина.
(() => {
  // видео: обложка с кнопкой, по клику – встроенный плеер (не грузим YouTube, пока не попросили)
  document.addEventListener('click', e => {
    const b = e.target.closest('.yt[data-yt]');
    if (!b) return;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.title = b.getAttribute('aria-label') || 'Видео';
    const d = document.createElement('div');
    d.className = 'yt on' + (b.classList.contains('big') ? ' big' : '');
    d.appendChild(f); b.replaceWith(d);
  });

  const reduceM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const init = root => {
  // события: длинный текст свёрнут, кнопка разворачивает; короткие – без кнопки
  root.querySelectorAll('.ev').forEach(ev => {
    const t = ev.querySelector('.ev-text'), b = ev.querySelector('.ev-more');
    if (!t || !b) return;
    requestAnimationFrame(() => { if (t.scrollHeight <= t.clientHeight + 8) { ev.classList.add('short'); } });
    // плавно: высота текста едет от свёрнутой до полной и обратно
    b.addEventListener('click', () => {
      const closed = parseFloat(getComputedStyle(document.documentElement).fontSize) * 12;
      if (!ev.classList.contains('open')) {
        t.style.maxHeight = t.clientHeight + 'px'; ev.classList.add('open');
        requestAnimationFrame(() => { t.style.maxHeight = t.scrollHeight + 'px'; });
        t.addEventListener('transitionend', function f(e) { if (e.propertyName === 'max-height') { t.style.maxHeight = 'none'; t.removeEventListener('transitionend', f); } });
        b.textContent = 'Свернуть';
      } else {
        // сворачивание «с зацепом»: высота текста и прокрутка страницы едут одним движением,
        // так что карточка остаётся под глазами, а не улетает вверх
        const from = t.scrollHeight, y0 = scrollY, top = ev.getBoundingClientRect().top;
        const y1 = top < 120 ? Math.max(0, y0 + top - 120) : y0;
        const ease = x => 1 - Math.pow(1 - x, 3), T = reduceM ? 1 : 550, t0 = performance.now();
        t.style.transition = 'none'; ev.classList.remove('open'); b.textContent = 'Читать полностью';
        const step = now => {
          const k = Math.min(1, (now - t0) / T), e = ease(k);
          t.style.maxHeight = (from + (closed - from) * e) + 'px';
          if (y1 !== y0) scrollTo(0, y0 + (y1 - y0) * e);
          if (k < 1) requestAnimationFrame(step); else t.style.transition = '';
        };
        requestAnimationFrame(step);
      }
    });
  });

  // магазин: разделы-фильтры
  const chips = root.querySelectorAll('.chips .chip');
  chips.forEach(c => c.addEventListener('click', () => {
    chips.forEach(x => x.classList.toggle('on', x === c));
    const k = c.dataset.cat;
    root.querySelectorAll('.shop.all .item').forEach(i => { i.hidden = k !== '*' && i.dataset.cat !== k; });
  }));

  // путь птицы Тсирк – стрелками. Всё в переходе идёт от одного числа – доли пройденного пути:
  // птица летит по дуге, выбранная точка плавно растёт, прежняя так же плавно уменьшается, старая соседка и её линия
  // гаснут, новая соседка и линия к ней проявляются, камера отъезжает и наезжает, лента лет едет. Без щелчков.
  root.querySelectorAll('.n-tsirk').forEach(fig => {
    const caps = JSON.parse(fig.dataset.caps), Y = caps.map(c => c.y), svg = fig.querySelector('svg'),
      nodes = [...svg.querySelectorAll('.cap')], hops = [...svg.querySelectorAll('.hop')], trail = svg.querySelector('.trail'),
      bird = svg.querySelector('.bird'), cap = fig.querySelector('.nt-cap'), nm = fig.querySelector('.nt-name'), nt = fig.querySelector('.nt-note'),
      bPrev = fig.querySelector('.nt-prev'), bNext = fig.querySelector('.nt-next'), scale = fig.querySelector('.nt-scale'),
      ticks = [...fig.querySelectorAll('.nt-ticks span')], y0 = +scale.dataset.y0, tape = fig.querySelector('.nt-ticks');
    const vb0 = [0, 0, svg.viewBox.baseVal.width, svg.viewBox.baseVal.height];
    let cur = vb0.slice(), i = Y.indexOf(2025), busy = false;
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const lerp = (a, b, e) => a + (b - a) * e;
    const tween = (T, f) => new Promise(res => { if (reduceM) { f(1); return res(); } const t0 = performance.now();
      const g = now => { const k = Math.min(1, (now - t0) / T); f(k); if (k < 1) requestAnimationFrame(g); else res(); }; requestAnimationFrame(g); });
    const K = () => cur[2] / (svg.clientWidth || 1);
    const frame = (a, b) => {
      const vis = []; for (let j = a; j <= b; j++) if (nodes[j]) vis.push([+nodes[j].dataset.x, +nodes[j].dataset.y]);
      const x0 = Math.min(...vis.map(p => p[0])), x1 = Math.max(...vis.map(p => p[0])), yA = Math.min(...vis.map(p => p[1])), yB = Math.max(...vis.map(p => p[1]));
      const ar = svg.clientWidth / (svg.clientHeight || 1);
      let w = Math.max(x1 - x0 + 220, 260), h = Math.max(yB - yA + 180, w / ar); w = Math.max(w, h * ar); if (w > vb0[2]) w = vb0[2]; h = w / ar;
      let x = (x0 + x1) / 2 - w / 2, y = (yA + yB) / 2 - h / 2;
      x = Math.min(Math.max(x, 0), vb0[2] - w); y = h >= vb0[3] ? (vb0[3] - h) / 2 : Math.min(Math.max(y, 0), vb0[3] - h);
      return [x, y, w, h];
    };
    const focus = k => {   // выбранная столица строго в центре; за краями окна суша дорисована, края растворяются в листе
      const ar = svg.clientWidth / (svg.clientHeight || 1), w = Math.min(vb0[2], 420), h = w / ar;
      return [+nodes[k].dataset.x - w / 2, +nodes[k].dataset.y - h / 2, w, h];
    };
    const view = v => { cur = v; svg.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' ')); svg.style.setProperty('--k', K().toFixed(4)); };
    const tapeAt = yr => { const cell = tape.firstElementChild.getBoundingClientRect().width, box = tape.parentElement.clientWidth;
      tape.style.transform = `translateX(${(box / 2 - (yr - y0 + .5) * cell).toFixed(1)}px)`;
      ticks.forEach(t => t.style.setProperty('--d', Math.min(1, Math.abs(+t.dataset.y - yr) / 3).toFixed(3))); };
    const perch = (x, y) => bird.setAttribute('transform', `translate(${(x + 42 * K()).toFixed(1)} ${(y + 2 * K()).toFixed(1)}) scale(${(K() * .42).toFixed(4)})`);
    // состояние точки: видимость и размер (1 – соседка, 1.6 – выбранная)
    const setNode = (j, op, sz) => { const n = nodes[j]; if (!n) return; n.style.opacity = op.toFixed(3); n.style.setProperty('--s', sz.toFixed(3)); };
    const setHop = (j, op) => { if (hops[j]) hops[j].style.opacity = op.toFixed(3); };
    const caption = k => {
      nm.textContent = caps[k].n + ', ' + caps[k].s; nt.textContent = caps[k].t;   /* год – на ленте лет */
      bPrev.title = caps[k - 1] ? caps[k - 1].y + ' · ' + caps[k - 1].n : ''; bNext.title = caps[k + 1] ? caps[k + 1].y + ' · ' + caps[k + 1].n : '';
      bPrev.disabled = !caps[k - 1]; bNext.disabled = !caps[k + 1];
      const ln = fig.querySelector('.nt-link'); ln.href = caps[k].l || '#'; ln.textContent = caps[k].l ? caps[k].lt + ' →' : ''; ln.hidden = !caps[k].l;
      nm.classList.toggle('now', !!caps[k].now);
      ticks.forEach(t => t.classList.toggle('on', +t.dataset.y === caps[k].y));
      svg.querySelectorAll('.land path').forEach(p => p.classList.toggle('focus', p.dataset.c === caps[k].c));
    };
    const place = k => {
      nodes.forEach((n, j) => { setNode(j, Math.abs(j - k) <= 1 ? 1 : 0, j === k ? 1.6 : 1); n.classList.toggle('cur', j === k); });
      hops.forEach((h, j) => { setHop(j, j === k - 1 || j === k ? 1 : 0); h.classList.toggle('past', j === k - 1); });
      caption(k); tapeAt(Y[k]); view(focus(k)); perch(+nodes[k].dataset.x, +nodes[k].dataset.y); trail.style.opacity = 0;
    };
    const go = async d => {
      const a = i, b = i + d; if (busy || !caps[b]) return; busy = true;
      const old = a - d, nw = b + d, h = hops[Math.min(a, b)], back = d < 0;
      // перелёт – квадратичная кривая hop (M p0 Q c p1); летим от a к b, линия – тот же кусок кривой от старта до птицы
      // (пунктиром нельзя: у линии толщина не зависит от масштаба, и пунктир при отъезде камеры съезжает)
      const n = h.getAttribute('d').match(/-?[\d.]+/g).map(Number);
      let P0 = [n[0], n[1]], C = [n[2], n[3]], P1 = [n[4], n[5]];
      if (back) [P0, P1] = [P1, P0];
      const at = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t];
      const cam0 = cur.slice(), camM = frame(Math.min(a, b), Math.max(a, b)), cam1 = focus(b);
      trail.setAttribute('d', `M${P0} L${P0}`); trail.style.strokeDasharray = 'none'; trail.style.opacity = 1;
      nodes[a].classList.remove('cur'); nodes[b].classList.add('cur'); hops.forEach(x => x.classList.remove('past'));
      cap.classList.add('fade'); let swapped = false;
      await tween(1500, k => {
        const e = ease(k), q0 = at(P0, C, e), q1 = at(C, P1, e), pt = at(q0, q1, e);
        // камера: ширина кадра – плавный переход от вылета к прилёту
        // плюс одна гладкая дуга отъезда (sin, не меньше четверти кадра), максимум в середине пути, к концам – ноль
        const w = lerp(cam0[2], cam1[2], e) + Math.max((cam0[2] + cam1[2]) / 8, camM[2] - (cam0[2] + cam1[2]) / 2) * Math.sin(Math.PI * e), hh = w * cam0[3] / cam0[2];
        // липкая камера: трогается позже птицы и идёт за ней с запаздыванием (плавная кривая 5-й степени),
        // к прилёту догоняет; птица в кадре свободно уходит от центра и возвращается
        const kc = Math.max(0, (k - .12) / .88), ec = kc < .5 ? 16 * kc ** 5 : 1 - Math.pow(-2 * kc + 2, 5) / 2;
        const c0 = at(P0, C, ec), c1 = at(C, P1, ec), cc = at(c0, c1, ec);
        view([cc[0] - w / 2, cc[1] - hh / 2, w, hh]);
        perch(pt[0], pt[1]);
        trail.setAttribute('d', `M${P0} Q${q0} ${pt}`);
        setNode(a, 1, lerp(1.6, 1, e)); setNode(b, 1, lerp(1, 1.6, e));
        setNode(old, 1 - e, 1); setHop(Math.min(a, old), 1 - e);
        setNode(nw, e, 1); setHop(Math.min(b, nw), e); setHop(Math.min(a, b), 1);
        tapeAt(lerp(Y[a], Y[b], e));
        if (!swapped && k > .55) { swapped = true; caption(b); cap.classList.remove('fade'); }
      });
      i = b; trail.style.opacity = 0; if (d > 0) h.classList.add('past'); else if (hops[b - 1]) hops[b - 1].classList.add('past');
      busy = false;
    };
    bPrev.addEventListener('click', () => go(-1));
    bNext.addEventListener('click', () => go(1));
    fig.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
    ticks.forEach(t => { if (!t.classList.contains('gap')) t.addEventListener('click', async () => {
      const k = Y.indexOf(+t.dataset.y); if (busy || k === i) return;
      if (Math.abs(k - i) === 1) return go(k - i);
      busy = true; svg.classList.add('swap'); await new Promise(r => setTimeout(r, 250)); i = k; place(i); await new Promise(r => setTimeout(r, 30)); svg.classList.remove('swap'); busy = false;
    }); });
    addEventListener('resize', () => { if (!busy) place(i); });
    requestAnimationFrame(() => place(i));
  });
  };
  window.ingeriInitPage = init;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => init(document)); else init(document);
})();

// Галерея: список видео переключает основной плеер; фото открываются на весь экран со стрелками.
(() => {
  document.addEventListener('click', e => {
    const li = e.target.closest('.gli[data-v]'); if (!li) return;
    const box = li.closest('.gplay'), main = box.querySelector('.gmain'), v = li.dataset.v;
    box.querySelectorAll('.gli').forEach(x => x.classList.toggle('on', x === li));
    main.innerHTML = `<div class="yt on big"><iframe src="https://www.youtube-nocookie.com/embed/${v}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${li.textContent.trim()}"></iframe></div>`;
    if (innerWidth < 760) main.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  let lb, list = [], at = 0;
  const show = i => {
    at = (i + list.length) % list.length;
    const a = list[at], im = lb.querySelector('img');
    im.classList.remove('in'); im.src = a.href; im.alt = (a.querySelector('img') || {}).alt || '';
    im.onload = () => im.classList.add('in');
    lb.querySelector('.lb-n').textContent = `${at + 1} / ${list.length}`;
    lb.querySelector('.lb-c').textContent = im.alt.replace(/, фото \d+$/, '');
    const st = lb.querySelector('.lb-strip'), on = st.children[at];
    [...st.children].forEach((t, j) => t.classList.toggle('on', j === at));
    if (on) st.scrollTo({ left: on.offsetLeft - (st.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  };
  // лента миниатюр снизу: сразу видно, что есть другие фото; миниатюра – маленькая версия того же снимка
  const thumb = a => { const i = a.querySelector('img'); if (i && i.getAttribute('src')) return i.src;
    return a.href.replace(/\/v1\/fit\/w_\d+,h_\d+,q_\d+\//, '/v1/fill/w_200,h_150,al_c,q_70/'); };
  const strip = () => { const st = lb.querySelector('.lb-strip');
    st.innerHTML = list.map((a, j) => `<button type="button" data-j="${j}" aria-label="Фото ${j + 1}" style="background-image:url('${thumb(a)}')"></button>`).join('');
    st.hidden = list.length < 2; };
  const close = () => { if (!lb) return; lb.classList.remove('open'); document.documentElement.style.overflow = ''; };
  const build = () => {
    lb = document.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Просмотр фото');
    lb.innerHTML = '<img alt=""><button type="button" class="lb-x" aria-label="Закрыть">×</button>' +
      '<button type="button" class="lb-p" aria-label="Предыдущее"><svg class="ic"><use href="#i-arrow"/></svg></button>' +
      '<button type="button" class="lb-nx" aria-label="Следующее"><svg class="ic"><use href="#i-arrow"/></svg></button><div class="lb-strip"></div><div class="lb-bar"><span class="lb-c"></span><span class="lb-n"></span></div>';
    document.body.appendChild(lb);
    lb.addEventListener('click', e => {
      const t = e.target.closest('.lb-strip button'); if (t) { show(+t.dataset.j); return; }
      if (e.target.closest('.lb-p')) show(at - 1); else if (e.target.closest('.lb-nx')) show(at + 1);
      else if (e.target === lb || e.target.closest('.lb-x')) close();
    });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(at + (dx < 0 ? 1 : -1)); x0 = null; });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('.mos a, .gal a'); if (!a) return;
    e.preventDefault(); if (!lb) build();
    list = [...a.parentElement.querySelectorAll('a')];
    strip(); lb.classList.add('open'); document.documentElement.style.overflow = 'hidden'; show(list.indexOf(a));
  });
  addEventListener('keydown', e => {
    if (!lb || !lb.classList.contains('open')) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(at - 1); else if (e.key === 'ArrowRight') show(at + 1);
  });
})();

// Темы (главная, программы): клик по фото карточки открывает её набор в том же просмотре, что и галерея
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ph]'); if (!b) return;
  const a = b.parentElement.querySelector('.th-ph a'); if (a) a.click();
});

// фоновые фото блоков (data-bg) – подгружаются, когда до блока остаётся около экрана; так длинные ленты не грузят всё сразу
(function () {
  const show = el => { el.style.backgroundImage = `url('${el.dataset.bg}')`; el.removeAttribute('data-bg'); };
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); show(e.target); } }), { rootMargin: '100% 0px' });
  const lazy = (root = document) => root.querySelectorAll('[data-bg]').forEach(el => io ? io.observe(el) : show(el));
  window.ingeriLazy = lazy;
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', () => lazy()) : lazy();
})();

/* Значок раздела в шапке на телефоне (цветок .ph-sprout, логотип Narva .emb): по центру между
   верхом заглавных букв строки пути и базовой линией заголовка (последней строки, если их две) –
   отступ сверху равен отступу снизу. Меряем по шрифту и отдаём CSS переменной --ph-mid;
   без скрипта – как раньше. */
(function () {
  var NARROW = '(max-width: 47.5rem)';
  var ctx = document.createElement('canvas').getContext('2d');
  function metrics(el) {
    var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
    ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var m = ctx.measureText('ГДН');
    var lh = parseFloat(cs.lineHeight);
    return { asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent, cap: m.actualBoundingBoxAscent,
             lh: isNaN(lh) ? fs * 1.2 : lh, pt: parseFloat(cs.paddingTop), pb: parseFloat(cs.paddingBottom) };
  }
  // базовая линия строки, у которой известен верх строчного блока
  function baseline(lineTop, m) { return lineTop + (m.lh - (m.asc + m.desc)) / 2 + m.asc; }
  function mid() {
    document.querySelectorAll('.inner .page-head .wrap').forEach(function (w) {
      var h = w.querySelector('h1');
      if (!h || !matchMedia(NARROW).matches) { w.classList.remove('ph-mid'); return; }
      var c = w.querySelector('.crumbs') || h, wr = w.getBoundingClientRect();
      var mc = metrics(c), mh = metrics(h);
      var cr = c.getBoundingClientRect(), hr = h.getBoundingClientRect();
      var capTop = baseline(cr.top + mc.pt, mc) - mc.cap;
      var base = baseline(hr.bottom - mh.pb - mh.lh, mh);
      w.style.setProperty('--ph-mid', ((capTop + base) / 2 - wr.top) + 'px');
      var emb = w.querySelector('.emb');
      if (emb) w.style.setProperty('--emb-w', emb.getBoundingClientRect().width + 'px');
      w.classList.add('ph-mid');
    });
  }
  window.ingeriPhMid = mid;
  var t;
  addEventListener('resize', function () { clearTimeout(t); t = setTimeout(mid, 120); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mid); else mid();
  addEventListener('load', mid);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(mid);
})();
