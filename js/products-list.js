/* Builds the cards on products.html from window.DRAVEN_PRODUCTS (js/catalog.js) */
(() => {
  const all = window.DRAVEN_PRODUCTS || [];
  const grid = document.querySelector('[data-products-grid]');
  const count = document.querySelector('[data-products-count]');
  const filters = document.querySelector('[data-products-filters]');
  if (!grid) return;

  const peso = (n) => '₱' + n.toLocaleString('en-PH');
  const label = (c) => c.charAt(0).toUpperCase() + c.slice(1);
  const categories = ['all', ...new Set(all.map((p) => p.category))];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeCategory = 'all';
  let switchTimer;
  let buttonTimer;

  function render(category, animate = false) {
    const items = category === 'all' ? all : all.filter((p) => p.category === category);

    if (count) {
      count.textContent = `${items.length} ${items.length === 1 ? 'result' : 'results'}`;
    }

    grid.innerHTML = items.map((p, index) => `
      <li class="catalog-card${animate ? ' is-entering' : ''}" style="--card-delay:${Math.min(index * 42, 252)}ms">
        <a href="product-details.html?id=${encodeURIComponent(p.id)}" data-quick-view data-product-id="${p.id}">
          <div class="catalog-card__media">
            ${p.images[0] ? `<img src="${p.images[0]}" alt="${p.name}" loading="lazy">` : ''}
          </div>
          <h2 class="catalog-card__name">${p.name}</h2>
          <p class="catalog-card__price">${peso(p.price)}</p>
        </a>
      </li>`).join('');
  }

  function switchCategory(category) {
    activeCategory = category;
    clearTimeout(switchTimer);
    if (reduceMotion.matches) {
      render(category);
      return;
    }

    grid.classList.add('is-switching');
    switchTimer = window.setTimeout(() => {
      render(activeCategory, true);
      grid.classList.remove('is-switching');
    }, 130);
  }

  if (filters) {
    filters.innerHTML = categories.map((c, i) =>
      `<button type="button" class="catalog__filter${i === 0 ? ' is-active' : ''}" data-category="${c}" aria-pressed="${i === 0}">${label(c)}</button>`
    ).join('');

    filters.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      filters.querySelectorAll('.catalog__filter').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      clearTimeout(buttonTimer);
      btn.classList.remove('is-pressed');
      if (!reduceMotion.matches) {
        void btn.offsetWidth;
        btn.classList.add('is-pressed');
        buttonTimer = window.setTimeout(() => btn.classList.remove('is-pressed'), 360);
      }
      switchCategory(btn.dataset.category);
    });
  }

  render('all');
})();
