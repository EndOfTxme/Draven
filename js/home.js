/* ======================= PRODUCTS CAROUSEL ======================= */
(() => {
  const track = document.querySelector('.products-grid');
  const prev  = document.querySelector('.products-nav__btn--prev');
  const next  = document.querySelector('.products-nav__btn--next');
  const dotsEl = document.querySelector('.products-nav__dots');
  if (!track || !prev || !next || !dotsEl) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = reduceMotion ? 'auto' : 'smooth';
  let pages = 1;

  const maxScroll = () => track.scrollWidth - track.clientWidth;

  function buildDots() {
    const cards = [...track.querySelectorAll('.product-card')];
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const firstCard = cards[0];
    const cardPitch = firstCard ? firstCard.getBoundingClientRect().width + gap : 0;
    const visibleCards = cardPitch
      ? Math.max(1, Math.round((track.clientWidth + gap) / cardPitch))
      : 1;
    pages = Math.max(1, Math.ceil(cards.length / visibleCards));
    dotsEl.innerHTML = '';
    for (let i = 0; i < pages; i++) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'products-nav__dot';
      dot.setAttribute('aria-label', `Go to page ${i + 1}`);
      dot.addEventListener('click', () => {
        const left = pages === 1 ? 0 : (maxScroll() * i) / (pages - 1);
        track.scrollTo({ left, behavior });
      });
      dotsEl.appendChild(dot);
    }
    update();
  }

  function update() {
    const max = maxScroll();
    const active = max <= 0 ? 0 : Math.round((track.scrollLeft / max) * (pages - 1));
    [...dotsEl.children].forEach((d, i) => d.classList.toggle('is-active', i === active));
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  }

  prev.addEventListener('click', () => track.scrollBy({ left: -track.clientWidth, behavior }));
  next.addEventListener('click', () => track.scrollBy({ left:  track.clientWidth, behavior }));
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', buildDots);

  buildDots();
})();

/* ======================= GALLERY ======================= */
(() => {
  const section = document.getElementById('gallery');
  if (!section) return;

  const strip = document.getElementById('gallery-strip');
  const bar = document.getElementById('gallery-progress-bar');
  const prev = document.getElementById('gallery-prev');
  const next = document.getElementById('gallery-next');
  const item = strip.querySelector('.gallery-item');

  let maxShift = 0;

  function measure() {
    maxShift = Math.max(0, strip.scrollWidth - window.innerWidth);
    // section height = one screen + the distance the strip must travel
    section.style.height = `${window.innerHeight + maxShift}px`;
    update();
  }

  function update() {
    const scrolled = window.scrollY - section.offsetTop;
    const shift = Math.min(Math.max(scrolled, 0), maxShift);
    strip.style.transform = `translate3d(${-shift}px, 0, 0)`;
    bar.style.width = maxShift ? `${(shift / maxShift) * 100}%` : '0%';
  }

  function step(direction) {
    const gap = parseFloat(getComputedStyle(item.parentElement).columnGap) || 24;
    const amount = (item ? item.offsetWidth : window.innerWidth * 0.3) + gap;
    const current = Math.min(Math.max(window.scrollY - section.offsetTop, 0), maxShift);
    const target = Math.min(Math.max(current + direction * amount, 0), maxShift);
    window.scrollTo({ top: section.offsetTop + target, behavior: 'smooth' });
  }

  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure();
})();

/* ======================= DRAGGABLE CANDLES ======================= */
(() => {
  const room = document.querySelector('.gallery-room');
  if (!room) return;

  const candles = [...room.querySelectorAll('.candle')];
  const hint = room.querySelector('.room-hint');
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  // tell the CSS where each flame is, so the light follows the candle
  function updateLights() {
    room.style.setProperty('--lr', room.offsetHeight * 0.5 + 'px');
    candles.forEach((c, i) => {
      const x = c.offsetLeft + c.offsetWidth / 2;
      const y = c.offsetTop + c.offsetHeight * 0.1;
      room.style.setProperty(`--l${i + 1}x`, x + 'px');
      room.style.setProperty(`--l${i + 1}y`, y + 'px');
    });
  }

  function moveTo(c, x, y) {
    const w = room.offsetWidth;
    const h = room.offsetHeight;
    x = clamp(x, 0, w - c.offsetWidth);
    y = clamp(y, 0, h - c.offsetHeight);
    c.style.setProperty('--x', (x / w) * 100 + '%');
    c.style.setProperty('--y', (y / h) * 100 + '%');
    updateLights();
  }

  candles.forEach((c) => {
    let grabX = 0;
    let grabY = 0;

    c.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      c.setPointerCapture(e.pointerId);
      c.classList.add('is-dragging');
      const r = room.getBoundingClientRect();
      grabX = e.clientX - r.left - c.offsetLeft;
      grabY = e.clientY - r.top - c.offsetTop;
      if (hint) hint.classList.add('is-hidden');
    });

    c.addEventListener('pointermove', (e) => {
      if (!c.classList.contains('is-dragging')) return;
      const r = room.getBoundingClientRect();
      moveTo(c, e.clientX - r.left - grabX, e.clientY - r.top - grabY);
    });

    const drop = () => c.classList.remove('is-dragging');
    c.addEventListener('pointerup', drop);
    c.addEventListener('pointercancel', drop);
    c.addEventListener('lostpointercapture', drop);

    // double-click sends the candle back to its spot
    c.addEventListener('dblclick', () => {
      c.style.removeProperty('--x');
      c.style.removeProperty('--y');
      updateLights();
    });

    // keyboard: arrow keys move the candle
    c.addEventListener('keydown', (e) => {
      const stepSize = 0.03;
      const moves = {
        ArrowLeft:  [-stepSize, 0],
        ArrowRight: [stepSize, 0],
        ArrowUp:    [0, -stepSize],
        ArrowDown:  [0, stepSize],
      };
      if (!moves[e.key]) return;
      e.preventDefault();
      moveTo(
        c,
        c.offsetLeft + moves[e.key][0] * room.offsetWidth,
        c.offsetTop + moves[e.key][1] * room.offsetHeight
      );
      if (hint) hint.classList.add('is-hidden');
    });
  });

  new ResizeObserver(updateLights).observe(room);
  window.addEventListener('load', updateLights);
  updateLights();
})();

/* ======================= REVIEWS CAROUSEL ======================= */
(() => {
  const track = document.querySelector('.reviews-track');
  if (!track) return;

  const prev = document.querySelector('.reviews-arrow--prev');
  const next = document.querySelector('.reviews-arrow--next');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // distance of one card + the gap between cards
  function step() {
    const card = track.querySelector('.review-card');
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card.offsetWidth + gap;
  }

  function updateArrows() {
    const max = track.scrollWidth - track.clientWidth - 1;
    prev.disabled = track.scrollLeft <= 0;
    next.disabled = track.scrollLeft >= max;
  }

  function scrollByCard(direction) {
    track.scrollBy({ left: direction * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  prev.addEventListener('click', () => scrollByCard(-1));
  next.addEventListener('click', () => scrollByCard(1));

  // arrow keys when the track is focused
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); scrollByCard(1); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); scrollByCard(-1); }
  });

  track.addEventListener('scroll', updateArrows, { passive: true });
  window.addEventListener('resize', updateArrows);
  updateArrows();
})();
