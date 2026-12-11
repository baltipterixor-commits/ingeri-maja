// Значок загрузки: цветок Narva. Ромб в центре стоит, ветви выдвигаются и уходят по кругу, как поршни.
(function () {
  const MARK = `<svg class="ldr-mark" viewBox="0 0 200 200" aria-hidden="true"><g class="ldr-flower"><path class="pist" pathLength="1" style="--i:0" d="M114.4,66.4 L138.4,42.4"/><path class="pist" pathLength="1" style="--i:1" d="M133.6,85.6 L157.6,61.6"/><path class="pist" pathLength="1" style="--i:2" d="M133.6,114.4 L157.6,138.4"/><path class="pist" pathLength="1" style="--i:3" d="M114.4,133.6 L138.4,157.6"/><path class="pist" pathLength="1" style="--i:4" d="M85.6,133.6 L61.6,157.6"/><path class="pist" pathLength="1" style="--i:5" d="M66.4,114.4 L42.4,138.4"/><path class="pist" pathLength="1" style="--i:6" d="M66.4,85.6 L42.4,61.6"/><path class="pist" pathLength="1" style="--i:7" d="M85.6,66.4 L61.6,42.4"/><path class="ring" d="M100.0,52.0 L148.0,100.0 L100.0,148.0 L52.0,100.0 Z"/><path class="core" d="M100.0,60.5 L139.5,100.0 L100.0,139.5 L60.5,100.0 Z"/><path class="eye" d="M100.0,83.0 L117.0,100.0 L100.0,117.0 L83.0,100.0 Z"/></g></svg>`;
  window.LOADER_MARK = MARK;
  if (document.documentElement.hasAttribute('data-no-loader')) return;
  const start = performance.now();
  document.addEventListener('DOMContentLoaded', () => {
    const el = document.createElement('div');
    el.className = 'loader'; el.innerHTML = MARK + '<div class="ldr-name">Дом Ингрии</div>';
    document.body.prepend(el); document.body.classList.add('is-loading');
    const hide = () => {
      const wait = 0; // на сайте значок висит только пока реально идёт загрузка
      setTimeout(() => { el.classList.add('out'); document.body.classList.remove('is-loading'); document.body.classList.add('ready'); setTimeout(() => el.remove(), 700); }, wait);
    };
    if (document.readyState === 'complete') hide(); else addEventListener('load', hide);
  });
})();
