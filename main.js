// Comodex HOME — main.js (module, defer)
// Plantilla maestra. La home NO procesa pagos: los botones de comercio son
// enlaces a las landings one-product, donde vive el checkout de Stripe.

// 1 · Menú móvil
function initMobileMenu() {
  const burger = document.getElementById('btn-burger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!burger || !mobileMenu) return;

  burger.addEventListener('click', () => {
    const open = !mobileMenu.hasAttribute('hidden');
    if (open) {
      mobileMenu.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    } else {
      mobileMenu.removeAttribute('hidden');
      burger.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }
  });

  // Cerrar al pulsar un enlace del menú
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });
}

// 2 · Buscador desplegable
function initSearch() {
  const btnSearch = document.getElementById('btn-search');
  const searchPanel = document.getElementById('search-panel');
  const searchInput = document.getElementById('search-input');
  if (!btnSearch || !searchPanel || !searchInput) return;

  btnSearch.addEventListener('click', () => {
    const hidden = searchPanel.hasAttribute('hidden');
    if (hidden) {
      searchPanel.removeAttribute('hidden');
      searchInput.focus();
    } else {
      searchPanel.setAttribute('hidden', '');
    }
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && searchInput.value.trim()) {
      window.location.href = '/tienda?q=' + encodeURIComponent(searchInput.value.trim());
    }
  });
}

// 3 · Tabs del rail (filtrado por data-tab = PLACEHOLDER: todas visibles)
function initRailTabs() {
  const tabs = document.querySelectorAll('.rail-tab');
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      // PLACEHOLDER: filtrar/reordenar el track por tab.dataset.tab cuando haya datos reales.
    });
  });
}

// 4 · Flechas de carrusel — reutilizable, scroll por ancho de card+gap + disable en extremos
function bindRail(trackId, prevId, nextId, cardSelector, perPage = 1) {
  const track = document.getElementById(trackId);
  const prev = document.getElementById(prevId);
  const next = document.getElementById(nextId);
  if (!track || !prev || !next) return;

  // Paso = (ancho de una card + gap) × cards por página (medido, no fijo)
  function getStep() {
    const card = track.querySelector(cardSelector);
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
    return (card ? card.offsetWidth + gap : track.clientWidth * 0.8) * perPage;
  }

  function updateArrows() {
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= max - 1;
  }

  prev.addEventListener('click', () => track.scrollBy({ left: -getStep(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: getStep(), behavior: 'smooth' }));
  track.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows, { passive: true });
  updateArrows();
}

// 4b · Product-rail marquee: clon seamless en desktop + pausa táctil
function initProductMarquee() {
  const marquee = document.getElementById('product-marquee');
  const track = document.getElementById('product-track');
  if (!marquee || !track) return;

  const desktop = window.matchMedia('(min-width: 769px)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Solo donde corre la animación: duplicar el set una vez para que translateX(-50%) sea continuo
  if (desktop && !reduced) {
    track.innerHTML += track.innerHTML;
  }

  marquee.addEventListener('touchstart', () => { track.style.animationPlayState = 'paused'; }, { passive: true });
  marquee.addEventListener('touchend', () => { track.style.animationPlayState = 'running'; }, { passive: true });
}

// 5 · Header overlay: transparent → solid al pasar el hero (toggle `.is-stuck`)
function initStickyHeader() {
  const header = document.getElementById('site-header');
  const hero = document.querySelector('.hero');
  if (!header) return;

  // Sin hero (otras páginas): header siempre sólido
  if (!hero) { header.classList.add('is-stuck'); return; }

  const observer = new IntersectionObserver(([entry]) => {
    header.classList.toggle('is-stuck', !entry.isIntersecting);
  }, { rootMargin: '-72px 0px 0px 0px', threshold: 0 });
  observer.observe(hero);
}

// 6 · Contador de carrito (en memoria, sin localStorage)
let cartItems = 0;
function renderCart() {
  const el = document.getElementById('cart-count');
  if (el) el.textContent = cartItems;
}

// 7 · "Por qué Comodex" — count-up + reveal escalonado de stats
function initWhyStats() {
  const why = document.querySelector('.why');
  if (!why) return;

  const stats = why.querySelectorAll('.why-stat');
  if (!stats.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function formatValue(value, decimals, prefix, suffix) {
    const num = decimals > 0
      ? value.toLocaleString('es-ES', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : Math.round(value).toLocaleString('es-ES');
    return prefix + num + suffix;
  }

  function animateCount(el) {
    const target = parseFloat(el.dataset.target) || 0;
    const decimals = parseInt(el.dataset.decimals, 10) || 0;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const start = performance.now();

    function tick(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = formatValue(target * eased, decimals, prefix, suffix);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = formatValue(target, decimals, prefix, suffix);
    }
    requestAnimationFrame(tick);
  }

  function revealAll() {
    stats.forEach((stat, i) => {
      const num = stat.querySelector('.why-num');
      if (reduced) {
        stat.classList.add('revealed');
        if (num) {
          const decimals = parseInt(num.dataset.decimals, 10) || 0;
          num.textContent = formatValue(parseFloat(num.dataset.target) || 0, decimals, num.dataset.prefix || '', num.dataset.suffix || '');
        }
        return;
      }
      setTimeout(() => {
        stat.classList.add('revealed');
        if (num) animateCount(num);
      }, i * 120);
    });
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        revealAll();
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  observer.observe(why);
}

// Año dinámico del footer
function initFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}

initMobileMenu();
initSearch();
initRailTabs();
initProductMarquee();
bindRail('cat-track', 'cat-prev', 'cat-next', '.category-card', 2);
initStickyHeader();
initWhyStats();
renderCart();
initFooterYear();
