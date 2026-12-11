// Движение: уплотнение шапки при прокрутке, появление блоков, лёгкий наклон карточек за курсором.
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  const onScroll = () => {
    document.body.classList.toggle('is-scrolled', scrollY > 40);
    if (!reduce && !raf) raf = requestAnimationFrame(() => { document.body.style.setProperty('--bgy', (scrollY * 0.6).toFixed(1) + 'px'); raf = 0; });
  };
  addEventListener('scroll', onScroll, { passive: true });

  // инерция прокрутки колесом мыши: страница догоняет цель плавно (как Lenis); тач и клавиатура – родные
  if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let target = scrollY, cur = scrollY, running = false;
    const max = () => document.documentElement.scrollHeight - innerHeight;
    const step = () => {
      cur += (target - cur) * 0.085;
      if (Math.abs(target - cur) < 0.4) { cur = target; running = false; }
      scrollTo(0, cur);
      if (running) requestAnimationFrame(step);
    };
    addEventListener('wheel', e => {
      if (e.ctrlKey) return;                       // зум страницы не трогаем
      e.preventDefault();
      if (!running) { target = cur = scrollY; }
      target = Math.max(0, Math.min(max(), target + e.deltaY * (e.deltaMode === 1 ? 40 : 1)));
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: false });
    addEventListener('scroll', () => { if (!running) target = cur = scrollY; }, { passive: true });
  }

  // диагональ шапки продолжает срез фото: та же прямая, продлённая вверх через меню
  const alignCut = () => {
    const ph = document.querySelector('.hero .photo'), mast = document.querySelector('.mast'), nav = document.querySelector('.navbar');
    if (!mast || innerWidth < 760) { mast && mast.style.removeProperty('--dx0'); mast && mast.style.removeProperty('--dx1'); return; }
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), m = mast.getBoundingClientRect();
    let r;
    if (ph) r = ph.getBoundingClientRect();
    else {   // на странице без первого экрана считаем, где было бы фото главной, – шапка везде одинаковая
      const W = m.width, col2 = Math.max(28 * rem, W / 2.3), nb = nav ? nav.getBoundingClientRect().bottom : m.bottom;
      const h = Math.max(30 * rem, innerHeight - m.height - (nav ? nav.offsetHeight : 0));
      r = { right: m.left + W - col2, top: nb, height: h };
    }
    const cut = rem * 5;                                   // срез фото – 5rem по низу
    const slope = cut / r.height;                          // смещение вправо на пиксель вверх
    const x0 = r.right + slope * (r.top - m.top) - m.left, x1 = r.right + slope * (r.top - m.bottom) - m.left;
    mast.style.setProperty('--dx0', Math.round(x0) + 'px'); mast.style.setProperty('--dx1', Math.round(x1) + 'px');
    // цветы шапки – на постоянном расстоянии (4rem) левее низа диагонали, от длины названия не зависят
    const g = mast.querySelector(':scope > .garden'), br = mast.querySelector('.brand');
    if (g) { const gl = Math.round(x1 - g.offsetWidth - 4 * rem); g.style.left = gl + 'px';
      // на узкой шапке, где цветам не хватает места до названия, не показываем их (раньше там они просвечивали поверх)
      g.style.visibility = br && m.left + gl < br.getBoundingClientRect().right + rem ? 'hidden' : ''; }
  };
  window.ingeriAlign = alignCut;
  addEventListener('resize', alignCut);
  addEventListener('load', alignCut);

  addEventListener('DOMContentLoaded', () => {
    alignCut();
    onScroll();
    // мобильное меню: затухание внизу, пока есть что прокручивать
    const menuEl = document.querySelector('.navbar .menu');
    if (menuEl) { const endChk = () => menuEl.classList.toggle('at-end', menuEl.scrollTop + menuEl.clientHeight >= menuEl.scrollHeight - 4);
      menuEl.addEventListener('scroll', endChk, { passive: true }); new MutationObserver(() => requestAnimationFrame(endChk)).observe(menuEl, { attributes: true, attributeFilter: ['class'] }); }
    // телефон: шапка уезжает при прокрутке вниз и возвращается при прокрутке вверх (не при открытом меню)
    const mastEl = document.querySelector('.mast'); let lastY = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY, dy = y - lastY; lastY = y;
      if (!mastEl || innerWidth > 760 || document.body.classList.contains('menu-open')) { mastEl && mastEl.classList.remove('hide'); return; }
      if (y < 80 || dy < -4) mastEl.classList.remove('hide'); else if (dy > 4) mastEl.classList.add('hide');
    }, { passive: true });
    // цветы в подвале начинают расти, когда подвал показался
    const foot = document.querySelector('.foot');
    if (foot) new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { foot.classList.add('grow'); o.disconnect(); } }), { threshold: .35 }).observe(foot);
    // ветерок: граница блока – как мука. Когда мышь пересекает границу блока (с любой стороны, и снизу тоже),
    // один раз срывается порыв: две-три волнистые белые струйки и пара листиков влетают в блок с места пересечения
    // по ходу мыши и гаснут. Сила, длина и число листьев немного зависят от скорости мыши.
    // Шапка – поле между логотипом и косой линией клина, подвал – его прямоугольник.
    // Цветы блока чуть клонятся по направлению порыва и мягко возвращаются.
    const sprouts = [...document.querySelectorAll('.sprout')];
    if (sprouts.length && matchMedia('(pointer:fine)').matches && !reduce) {
      const hosts = [...new Set(sprouts.map(s => s.closest('.mast, .foot')).filter(Boolean))].map(el => {
        const cv = document.createElement('canvas'); cv.className = 'breeze'; cv.setAttribute('aria-hidden', 'true');
        el.appendChild(cv);
        return { el, cv, cx: cv.getContext('2d'), leaves: [], gusts: [], trail: [], wind: 0, px: null, py: null,
          accL: 0, accG: 0, diag: el.matches('.mast'), x0: 0,
          fl: sprouts.filter(s => s.closest('.mast, .foot') === el).map(s => ({ s, cur: 0 })) };
      });
      const dpr = Math.min(2, devicePixelRatio || 1);
      const size = h => { const r = h.el.getBoundingClientRect(); h.w = r.width; h.h = r.height;
        h.cv.width = Math.round(r.width * dpr); h.cv.height = Math.round(r.height * dpr);
        if (h.diag) {
          const wr = h.el.querySelector('.wr') || h.el.querySelector('.wr-solid'), cs = getComputedStyle(h.el);
          const wrr = wr ? wr.getBoundingClientRect() : r, off = wrr.left - r.left;
          const px = v => v.trim().endsWith('%') ? parseFloat(v) / 100 * wrr.width : parseFloat(v);
          h.xt = off + px(cs.getPropertyValue('--dx0') || '79%'); h.xb = off + px(cs.getPropertyValue('--dx1') || '72%');
          const br = h.el.querySelector('.brand'); h.x0 = br ? br.getBoundingClientRect().right - r.left : 0;   // логотип не трогаем
        } };
      const sizeAll = () => hosts.forEach(size); sizeAll(); addEventListener('resize', () => setTimeout(sizeAll, 50)); addEventListener('load', sizeAll);
      const xd = (h, y) => h.xt + (h.xb - h.xt) * (y / h.h);
      const edge = (h, x, y) => {
        if (h.diag) { const ex = xd(h, y); return { x: ex, y, d: ex - x, nx: -1, ny: 0 }; }
        const c = [{ x: 0, y, d: x, nx: 1, ny: 0 }, { x: h.w, y, d: h.w - x, nx: -1, ny: 0 }, { x, y: 0, d: y, nx: 0, ny: 1 }, { x, y: h.h, d: h.h - y, nx: 0, ny: -1 }];
        return c.sort((p, q) => p.d - q.d)[0];
      };
      // частицы порыва: три вида – лист с черешком, кленовый лист, снежинка; sx – «переворот» (сжатие по ширине)
      const MAPLE = [[0,-1],[.18,-.55],[.5,-.75],[.42,-.3],[.95,-.42],[.7,-.05],[.85,.2],[.38,.18],[.3,.48],[0,.3],
        [-.3,.48],[-.38,.18],[-.85,.2],[-.7,-.05],[-.95,-.42],[-.42,-.3],[-.5,-.75],[-.18,-.55]];
      const leaf = (c, l) => {
        c.save(); c.translate(l.x, l.y); c.rotate(l.r);
        c.fillStyle = curCol; c.strokeStyle = curCol; c.lineCap = 'round';
        if (l.kind === 1) {                                 // кленовый лист: пять лопастей и черешок
          const S = l.s * 1.25; c.scale(1, l.sx);
          c.beginPath(); MAPLE.forEach(([x, y], i) => i ? c.lineTo(x * S, y * S) : c.moveTo(x * S, y * S)); c.closePath(); c.fill();
          c.lineWidth = 1.1; c.beginPath(); c.moveTo(0, .3 * S); c.lineTo(.05 * S, .95 * S); c.stroke();
        } else if (l.kind === 2) {                          // снежинка: шесть лучей с веточками, не переворачивается
          const S = l.s * .95; c.lineWidth = 1.1;
          for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(S, 0);
            c.moveTo(S * .55, 0); c.lineTo(S * .8, -S * .22); c.moveTo(S * .55, 0); c.lineTo(S * .8, S * .22); c.stroke(); }
        } else {                                            // лист с черешком
          const L = l.s, W = l.s * .55; c.scale(1, l.sx);
          c.beginPath(); c.moveTo(-L, 0); c.bezierCurveTo(-L * .55, -W * 1.15, L * .35, -W, L, 0); c.bezierCurveTo(L * .35, W, -L * .55, W * 1.15, -L, 0); c.fill();
          c.lineWidth = 1.2; c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(-L * 1.3, W * .2, -L * 1.5, W * .5); c.stroke();
        }
        c.restore(); };
      // струя-вихрь («запечённая» анимация с зоной свободы): частица летит от границы по ходу мыши, её скорость
      // гаснет, а закрутка растёт – линия идёт прямо и сворачивается в завиток. Голова растёт, хвост с задержкой
      // подбирается следом. Свобода: направление, скорость, сила и знак закрутки, шум – каждый порыв чуть другой.
      const stepGust = (g, f60) => {
        if (g.t < 0 || g.t > g.grow) return;
        for (let i = 0; i < 2; i++) {                        // два подшага на кадр – завиток гладкий
          const tt = g.t, s = g.s0 * Math.exp(-tt / g.tau), w = g.sg * g.w0 * (1 - Math.exp(-tt / g.tau2)) - g.sg * (g.pre || 0) * Math.max(0, 1 - tt / (g.pt || 1)) + Math.sin(tt * g.nf + g.ph) * g.nz;   // pre – встречный изгиб до завитка
          g.a += w * f60 * .5; g.x += Math.cos(g.a) * s * f60 * .5; g.y += Math.sin(g.a) * s * f60 * .5;
          g.p.push([g.x, g.y]);
        }
      };
      const gust = (c, g) => {
        const P = g.p, n = P.length; if (n < 3) return;
        const tail = g.t > g.hold ? Math.min(n - 1, Math.floor((g.t - g.hold) / g.fade * n)) : 0;
        const m = n - tail; if (m < 3) return;
        c.save(); c.strokeStyle = curCol; c.lineCap = 'round'; c.lineJoin = 'round';   // непрозрачно на отдельном слое – стыки шагов не копятся пятнами
        for (let i = tail + 1; i < n; i++) {
          const u = (i - tail) / m;                            // толщина: тонкий хвост, полный в середине, сходит на нет к голове
          c.lineWidth = Math.max(.3, g.w * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), .8));
          c.beginPath(); c.moveTo(P[i - 1][0], P[i - 1][1]); c.lineTo(P[i][0], P[i][1]); c.stroke();
        }
        c.restore(); };
      let run = false, last = 0, curCol = '#fff';   // цвет ветра – из --breeze блока (по умолчанию белый)
      const tick = now => {
        let alive = false;
        const dt = Math.min(.05, last ? (now - last) / 1000 : 1 / 60), f60 = dt * 60; last = now;   // по реальному времени
        hosts.forEach(h => {
          const c = h.cx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, h.w, h.h);
          curCol = getComputedStyle(h.el).getPropertyValue('--breeze').trim() || '#fff';   // читаем каждый кадр – тема может смениться
          if (h.diag) { c.save(); c.beginPath(); c.moveTo(h.x0, 0); c.lineTo(h.xt, 0); c.lineTo(h.xb, h.h); c.lineTo(h.x0, h.h); c.closePath(); c.clip(); }
          h.gusts = h.gusts.filter(g => (g.t += dt) < g.hold + g.fade);
          if (h.gusts.length) {                             // струи рисуем на слой целиком, слой кладём с общей прозрачностью
            if (!h.lay) { h.lay = document.createElement('canvas'); h.lc = h.lay.getContext('2d'); }
            if (h.lay.width !== h.cv.width || h.lay.height !== h.cv.height) { h.lay.width = h.cv.width; h.lay.height = h.cv.height; }
            const lc = h.lc; lc.setTransform(dpr, 0, 0, dpr, 0, 0); lc.clearRect(0, 0, h.w, h.h);
            h.gusts.forEach(g => { stepGust(g, f60); gust(lc, g); });
            c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .32; c.drawImage(h.lay, 0, 0); c.restore();
          }
          h.leaves = h.leaves.filter(l => (l.t += dt) < l.life);
          h.leaves.forEach(l => { if (l.t < 0) return;
            const dmp = Math.pow(.965, f60); l.vx *= dmp; l.vy = l.vy * dmp + .025 * f60; l.ph += l.fq * f60;
            if (l.gx !== undefined && l.t < l.gt) { const g = l.gp * Math.sin(Math.PI * l.t / l.gt) * f60; l.vx += l.gx * g; l.vy += l.gy * g; }   // порыв подхватывает
            l.x += (l.vx + Math.cos(l.ph * .7) * .35) * f60; l.y += (l.vy + Math.sin(l.ph) * .45) * f60;   // порхает, а не летит по линейке
            l.r += (l.vr * (l.kind === 2 ? .4 : 1) + Math.sin(l.ph) * .03) * f60; l.vr *= Math.pow(.985, f60); l.sx = .35 + .65 * Math.abs(Math.cos(l.ph * .8)) * Math.sign(Math.cos(l.ph * .8) || 1);  // кувыркается, но не в ниточку
            const k = l.t / l.life; c.globalAlpha = Math.min(1, l.t / .08) * (1 - k * k) * .95; leaf(c, l); c.globalAlpha = 1;
          });
          if (h.diag) c.restore();
          h.wind *= Math.pow(.965, f60);
          h.fl.forEach(f => {
            f.imp = (f.imp || 0) * Math.pow(.982, f60);
            const tgt = Math.max(-9, Math.min(9, h.wind * .75 + f.imp));   // цветы отвечают заметно: по ветру и от места порыва
            f.cur += (tgt - f.cur) * (1 - Math.pow(1 - .09, f60));
            f.s.style.setProperty('--lean', f.cur.toFixed(2) + 'deg');
            if (Math.abs(f.cur) > .02 || Math.abs(tgt) > .02) alive = true;
          });
          if (h.leaves.length || h.gusts.length) alive = true;
        });
        run = alive; if (run) requestAnimationFrame(tick);
      };
      const kick = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
      const inside = (h, x, y) => y >= 0 && y <= h.h && (h.diag ? x >= h.x0 && x <= xd(h, y) : x >= 0 && x <= h.w);
      // сторона, через которую вошли: ближайшая к точке входа граница области, нормаль смотрит внутрь
      const side = (h, x, y) => {
        const c = [{ x, y: 0, d: y, nx: 0, ny: 1 }, { x, y: h.h, d: h.h - y, nx: 0, ny: -1 }];
        if (h.diag) { const ex = xd(h, y); c.push({ x: h.x0, y, d: x - h.x0, nx: 1, ny: 0 }, { x: ex, y, d: ex - x, nx: -1, ny: 0 }); }
        else c.push({ x: 0, y, d: x, nx: 1, ny: 0 }, { x: h.w, y, d: h.w - x, nx: -1, ny: 0 });
        return c.sort((p, q) => p.d - q.d)[0];
      };
      const burst = (h, x, y, vx, vy) => {
        const sp = Math.hypot(vx, vy);                       // px/мс
        if (sp < .05) return;
        const E = side(h, x, y), k = Math.min(1, sp / 2.5);  // 0..1 – «немного» от скорости
        let ux = vx / sp, uy = vy / sp;
        if (ux * E.nx + uy * E.ny < .25) { ux = ux * .5 + E.nx * .5; uy = uy * .5 + E.ny * .5; const l = Math.hypot(ux, uy); ux /= l; uy /= l; }
        const px = -uy, py = ux, ng = 2 + (k > .4 ? 1 : 0) + (k > .8 ? 1 : 0), base = Math.atan2(uy, ux), sg0 = Math.random() < .5 ? 1 : -1;
        // каскад: каждая следующая струя стартует с накопленной случайной задержкой, у каждой свой момент
        // закрутки и своя жизнь – завихряются и гаснут по очереди, вразнобой, без «стены»
        const order = [...Array(ng).keys()].sort(() => Math.random() - .5);
        let delay = 0;
        for (let i = 0; i < ng; i++) {                       // соседние струи крутятся навстречу
          const off = (order[i] - (ng - 1) / 2) * (12 + 8 * k) + (Math.random() - .5) * 8;
          const st = delay; delay += .1 + Math.random() * .18;
          // длина пути до завитка у каждой своя: сила (s0) и затухание (tau) разбросаны широко, старт сдвинут вдоль хода,
          // а перед завитком струя может изогнуться волной в обратную сторону – как на эскизе, разные дуги и S-образы
          const reach = .55 + Math.pow(Math.random(), 1.4) * 2, lead = Math.random() * 40 * k;
          h.gusts.push({ x: E.x + px * off + E.nx * 2 + ux * lead, y: E.y + py * off + E.ny * 2 + uy * lead, a: base + (Math.random() - .5) * .5, p: [],
            s0: (2.6 + 3 * k) * reach, tau: .2 + Math.random() * .45,
            w0: .12 + Math.random() * .13, tau2: .15 + Math.random() * .5, sg: order[i] % 2 ? -sg0 : sg0,
            pre: (Math.random() < .55 ? 1 : 0) * (.03 + Math.random() * .04), pt: .12 + Math.random() * .2,
            nz: .015 + Math.random() * .02, nf: 7 + Math.random() * 7, ph: Math.random() * 6.3,
            w: 1.3 + 1.3 * k + Math.random() * .5, t: -st, grow: 1.1 + .2 * k, hold: .45 + .15 * k + Math.random() * .45, fade: .4 + Math.random() * .35 });
        }
        // листья вдогонку: срываются по одному с нарастающей задержкой, стартуют медленно, ветер их подхватывает
        // и разгоняет вслед за струями, потом отпускает – а не вылетают разом, как дробь
        const nl = 1 + Math.round(3 * k);
        let ld = .12 + Math.random() * .1;
        for (let i = 0; i < nl && h.leaves.length < 8; i++) {
          const sx = E.x + px * (Math.random() - .5) * 40, sy = E.y + py * (Math.random() - .5) * 40;
          h.leaves.push({ x: sx + E.nx * 4, y: sy + E.ny * 4, vx: ux * .4 + (Math.random() - .5) * .4, vy: uy * .4 + (Math.random() - .5) * .4,
            gx: ux, gy: uy, gp: (.09 + .1 * k) * (.8 + Math.random() * .4), gt: .35 + Math.random() * .25,
            r: Math.random() * 6.3, vr: (Math.random() - .5) * .12, ph: Math.random() * 6.3, fq: .12 + Math.random() * .1, sx: 1,
            s: 5 + Math.random() * 3, t: -ld, life: 1.2 + Math.random() * .6, kind: Math.floor(Math.random() * 3) });
          ld += .14 + Math.random() * .22;
        }
        h.wind = Math.max(-12, Math.min(12, ux * (4 + 8 * k)));
        const rr = h.el.getBoundingClientRect();
        h.fl.forEach(f => {                                  // ближние к порыву цветы отталкивает от места пересечения
          const b = f.s.getBoundingClientRect(), fx = b.left + b.width / 2 - rr.left, fy = b.top + b.height * .3 - rr.top;
          const d = Math.hypot(fx - E.x, fy - E.y), fall = Math.max(0, 1 - d / 320);
          f.imp = (f.imp || 0) + Math.sign(fx - E.x || ux) * (5 + 8 * k) * fall;
        });
        kick();
      };
      let lx = null, ly = null, lt = 0;
      addEventListener('pointermove', e => {
        const t = performance.now();
        hosts.forEach(h => {
          const r = h.el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
          const was = lx !== null && inside(h, lx - r.left, ly - r.top), now = inside(h, x, y);
          if (now && !was && lx !== null) { const dt = Math.max(8, t - lt); burst(h, x, y, (e.clientX - lx) / dt, (e.clientY - ly) / dt); }
        });
        lx = e.clientX; ly = e.clientY; lt = t;
      }, { passive: true });
    }
    if (reduce) return;
    // появление: заголовки разделов, карточки по очереди, блоки
    const groups = [['.sec-head', 0], ['.cards > *', 0.07], ['.shop > *', 0.07], ['.tabs > *', 0.05], ['.house .grid > *', 0.1], ['.n25 .panel', 0]];
    const setupReveal = root => groups.forEach(([sel, step]) => root.querySelectorAll(sel).forEach((el, i) => {
      el.classList.add('reveal'); el.style.setProperty('--d', (step * (i % 4)).toFixed(2) + 's'); io.observe(el);
    }));
    window.ingeriReveal = root => setupReveal(root);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const t = e.target; t.classList.add('in', 'shown'); io.unobserve(t); setTimeout(() => t.classList.remove('reveal', 'in'), 700 + parseFloat(t.style.getPropertyValue('--d') || 0) * 1000); } }), { rootMargin: '0px 0px -12% 0px' });
    setupReveal(document);
  });
})();
