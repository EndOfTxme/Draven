/* Fills product-details.html with the product picked by ?id=... in the URL.
   Data comes from window.DRAVEN_PRODUCTS (js/catalog.js).
   Optional ?size=m&color=black in the URL pre-selects those options. */
(() => {
  const catalog = window.DRAVEN_PRODUCTS || [];
  const params = new URLSearchParams(location.search);
  const p = window.findDravenProduct?.(params.get('id')) || catalog[0];
  if (!p) return;

  const peso = (n) => '₱' + n.toLocaleString('en-PH');

  document.title = `${p.name} — Draven`;

  // the cart and reviews scripts read these attributes
  const details = document.querySelector('[data-product-purchase]');
  if (details) {
    details.dataset.productId = p.id;
    details.dataset.productName = p.name;
    details.dataset.productPrice = String(p.price * 100);   // cart stores centavos
  }

  const title = document.getElementById('product-title');
  const price = document.querySelector('.details__price');
  const text = document.querySelector('.details__text');
  if (title) title.textContent = p.name;
  if (price) price.textContent = peso(p.price);
  if (text) text.textContent = p.description;

  // sizes (the first options row on the page is Size)
  const sizeRow = document.querySelector('.options__group .options__row');
  if (sizeRow) {
    const wanted = (params.get('size') || '').toLowerCase();
    const values = p.sizes.map((s) => s.toLowerCase());
    const checked = values.includes(wanted) ? wanted : values[0];
    sizeRow.innerHTML = p.sizes.map((s) => `
      <label class="option">
        <input class="option__input visually-hidden" type="radio" name="size" value="${s.toLowerCase()}"${s.toLowerCase() === checked ? ' checked' : ''}>
        <span class="option__box">${s}</span>
      </label>`).join('');
  }

  // colour: ?color=... wins, then the product's own default, else the page default
  const color = (params.get('color') || p.color || '').toLowerCase();
  if (color) {
    const input = document.querySelector(`input[name="color"][value="${CSS.escape(color)}"]`);
    if (input) input.checked = true;
  }

  // gallery (products with no images keep the placeholder tiles)
  const track = document.querySelector('.gallery__track');
  if (track && p.images.length) {
    track.innerHTML = p.images.map((src, i) => `
      <li class="carousel__item gallery__tile" id="gallery-frame-${i + 1}">
        <img class="gallery__image" src="${src}" alt="${p.name}, view ${i + 1}">
      </li>`).join('');

    const counter = document.querySelector('.gallery__counter');
    if (counter) counter.textContent = `1/${p.images.length}`;

    const nextArrow = document.querySelector('.gallery__nav .carousel-nav__arrow--next');
    if (nextArrow) nextArrow.setAttribute('href', `#gallery-frame-${p.images.length}`);
  }

  // "More from this collection": a random pick of the other products
  // (a new shuffle on every page load; the current product is left out)
  const relatedTrack = document.querySelector('#related-carousel .carousel__track');
  if (relatedTrack) {
    const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[c]);
    const others = catalog.filter((x) => x.id !== p.id && x.images.length);

    // Fisher-Yates shuffle
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }
    const picks = others.slice(0, 6);   // change 6 to show more or fewer

    if (picks.length) {
      relatedTrack.innerHTML = picks.map((x, i) => `
        <li class="carousel__item" id="related-item-${i + 1}">
          <a class="related__card" href="product-details.html?id=${esc(x.id)}">
            <div class="tile tile--filled">
              <svg class="arch" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><use href="#arch-tall" /></svg>
              <img src="${esc(x.images[0])}" alt="${esc(x.name)}" loading="lazy">
            </div>
            <span class="related__name">${esc(x.name)}</span>
          </a>
        </li>`).join('');

      const relNext = document.querySelector('.related__nav .carousel-nav__arrow--next');
      if (relNext) relNext.setAttribute('href', `#related-item-${picks.length}`);
    }
  }
})();