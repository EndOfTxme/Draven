(() => {
  const storageKey = "draven-cart-v1";
  const cartLink = document.querySelector(".cart-link");
  if (!cartLink) return;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);

  const readCart = () => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (!Array.isArray(stored)) return [];
      return stored.filter((item) => item && item.id && item.name).map((item) => {
        const id = String(item.id);
        const variant = id.match(/-(?:S|M|L|XL)-(?:black|wine|rubine|crimson|boho|camel|bone)$/i);
        const productId = String(item.productId || (variant ? id.slice(0, variant.index) : ""));
        const product = window.findDravenProduct?.(productId);
        return {
          id,
          productId,
          name: product?.name || String(item.name),
          size: String(item.size || "S"),
          color: String(item.color || "Camel"),
          quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
          price: Math.max(0, product ? product.price * 100 : Number(item.price) || 0),
          image: product?.images?.[0] || String(item.image || ""),
        };
      });
    } catch {
      return [];
    }
  };

  let items = readCart();
  let previousFocus = null;
  let feedbackTimer;
  let closingCart = false;
  let closeAnimationTimer = null;
  let closeAnimationEndHandler = null;
  const animationTimers = new WeakMap();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let lastRenderedCount = items.reduce((sum, item) => sum + item.quantity, 0);
  let lastRenderedSubtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let pendingQuantityChange = null;

  const replayAnimation = (element, className, duration = 560) => {
    if (!element || reduceMotion.matches) return;
    clearTimeout(animationTimers.get(element));
    element.classList.remove(className);
    void element.offsetWidth;
    element.classList.add(className);
    animationTimers.set(element, window.setTimeout(() => {
      element.classList.remove(className);
      animationTimers.delete(element);
    }, duration));
  };

  const overlay = document.createElement("div");
  overlay.className = "cart-overlay";
  overlay.id = "cart-overlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" tabindex="-1">
      <header class="cart-drawer__header">
        <h2 class="cart-drawer__title" id="cart-title">Your Cart</h2>
        <button class="cart-drawer__close" type="button" data-cart-close aria-label="Close cart"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m7 7 10 10M17 7 7 17"/></svg></button>
      </header>
      <ul class="cart-drawer__items" data-cart-items></ul>
      <div class="cart-drawer__empty" data-cart-empty hidden>Your cart is empty.</div>
      <footer class="cart-drawer__footer">
        <div class="cart-drawer__subtotal"><span>Subtotal</span><strong data-cart-subtotal>₱0.00</strong></div>
        <a class="btn btn--primary btn--block cart-drawer__checkout" data-cart-checkout href="checkout.html">Continue to checkout</a>
        <a class="cart-drawer__continue" href="products.html">Continue shopping</a>
      </footer>
    </aside>`;
  document.body.append(overlay);

  const drawer = overlay.querySelector(".cart-drawer");
  const itemsList = overlay.querySelector("[data-cart-items]");
  const emptyMessage = overlay.querySelector("[data-cart-empty]");
  const subtotalNode = overlay.querySelector("[data-cart-subtotal]");
  const checkoutLink = overlay.querySelector("[data-cart-checkout]");

  const finishClosingCart = () => {
    if (!closingCart) return;
    closingCart = false;
    window.clearTimeout(closeAnimationTimer);
    closeAnimationTimer = null;
    if (closeAnimationEndHandler) {
      drawer.removeEventListener("animationend", closeAnimationEndHandler);
      closeAnimationEndHandler = null;
    }
    overlay.hidden = true;
    overlay.classList.remove("is-closing");
    drawer.classList.remove("is-closing");
    document.body.classList.remove("cart-open");
    previousFocus?.focus();
  };

  const currencyFormat = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const formatPrice = (amount) => currencyFormat.format(amount / 100);

  const save = () => {
    localStorage.setItem(storageKey, JSON.stringify(items));
    render();
  };

  const renderCheckoutSummary = (subtotal) => {
    const list = document.querySelector("[data-cart-summary-items]");
    if (!list) return;

    list.innerHTML = items.length
      ? items.map((item) => `<li><span>${escapeHtml(item.name)} · ${escapeHtml(item.size)} · ${escapeHtml(item.color)} &times; ${item.quantity}</span><span>${formatPrice(item.price * item.quantity)}</span></li>`).join("")
      : `<li><span>Your cart is empty</span><span>${formatPrice(0)}</span></li>`;

    const totalNodes = document.querySelectorAll(".summary__total, .summary__totals dd");
    totalNodes.forEach((node, index) => {
      if (index === 0 || index === 1 || index === 3) node.textContent = formatPrice(subtotal);
    });
  };

  function render() {
    const count = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const subtotalChanged = subtotal !== lastRenderedSubtotal;
    const subtotalDirection = subtotal >= lastRenderedSubtotal ? "increasing" : "decreasing";
    const quantityChange = pendingQuantityChange;
    pendingQuantityChange = null;
    const badge = cartLink.querySelector("[data-cart-count]");
    badge.textContent = String(count);
    badge.hidden = count === 0;
    if (count !== lastRenderedCount && count > 0) replayAnimation(badge, "is-pulsing", 460);
    lastRenderedCount = count;
    cartLink.setAttribute("aria-label", count ? `View cart, ${count} ${count === 1 ? "item" : "items"}` : "View cart");
    subtotalNode.textContent = formatPrice(subtotal);
    if (subtotalChanged) replayAnimation(subtotalNode, `is-price-${subtotalDirection}`, 480);
    lastRenderedSubtotal = subtotal;
    emptyMessage.hidden = items.length !== 0;
    checkoutLink.setAttribute("aria-disabled", String(items.length === 0));
    checkoutLink.tabIndex = items.length ? 0 : -1;
    itemsList.innerHTML = items.map((item) => `
      <li class="cart-item" data-item-id="${escapeHtml(item.id)}">
        <div class="cart-item__image" aria-hidden="true">${item.image ? `<img src="${escapeHtml(item.image)}" alt="" loading="lazy">` : ""}</div>
        <div>
          <h3 class="cart-item__name">${escapeHtml(item.name)}</h3>
          <p class="cart-item__variant">Size ${escapeHtml(item.size)} · ${escapeHtml(item.color)}</p>
          <p class="cart-item__price">${formatPrice(item.price * item.quantity)}</p>
        </div>
        <div class="cart-item__actions">
          <div class="cart-item__quantity" aria-label="Quantity">
            <button type="button" data-cart-action="decrease" aria-label="Decrease quantity">−</button>
            <span class="cart-item__count">${item.quantity}</span>
            <button type="button" data-cart-action="increase" aria-label="Increase quantity">+</button>
          </div>
          <button class="cart-item__remove" type="button" data-cart-action="remove">Remove</button>
        </div>
      </li>`).join("");

    if (quantityChange) {
      const changedRow = [...itemsList.querySelectorAll("[data-item-id]")].find((row) => row.dataset.itemId === quantityChange.id);
      replayAnimation(changedRow?.querySelector(`[data-cart-action="${quantityChange.action}"]`), "is-quantity-pressed", 360);
      replayAnimation(changedRow?.querySelector(".cart-item__count"), "is-quantity-changing", 420);
      replayAnimation(changedRow?.querySelector(".cart-item__price"), `is-price-${quantityChange.direction}`, 480);
    }

    renderCheckoutSummary(subtotal);
  }

  const openCart = () => {
    window.clearTimeout(closeAnimationTimer);
    if (closeAnimationEndHandler) {
      drawer.removeEventListener("animationend", closeAnimationEndHandler);
      closeAnimationEndHandler = null;
    }
    closingCart = false;
    overlay.classList.remove("is-closing");
    drawer.classList.remove("is-closing");
    previousFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add("cart-open");
    cartLink.setAttribute("aria-expanded", "true");
    overlay.querySelector("[data-cart-close]").focus();
  };

  const closeCart = () => {
    if (overlay.hidden || closingCart) return;
    closingCart = true;
    cartLink.setAttribute("aria-expanded", "false");
    if (reduceMotion.matches) {
      finishClosingCart();
      return;
    }
    overlay.classList.add("is-closing");
    drawer.classList.add("is-closing");
    closeAnimationEndHandler = (event) => {
      if (event.target === drawer && event.animationName === "cart-drawer-out") finishClosingCart();
    };
    drawer.addEventListener("animationend", closeAnimationEndHandler);
    closeAnimationTimer = window.setTimeout(finishClosingCart, 320);
  };

  cartLink.addEventListener("click", (event) => {
    event.preventDefault();
    render();
    openCart();
  });

  overlay.addEventListener("click", (event) => {
    if (event.target.closest("[data-cart-checkout]") && items.length === 0) {
      event.preventDefault();
      return;
    }
    const closeControl = event.target.closest("[data-cart-close]");
    if (closeControl) {
      event.preventDefault();
      closeCart();
      return;
    }
    if (event.target === overlay) {
      closeCart();
      return;
    }

    const action = event.target.closest("[data-cart-action]");
    if (!action) return;
    const row = action.closest("[data-item-id]");
    const item = items.find((entry) => entry.id === row?.dataset.itemId);
    if (!item) return;

    if (action.dataset.cartAction === "remove" || (action.dataset.cartAction === "decrease" && item.quantity === 1)) {
      if (!reduceMotion.matches) {
        row.classList.add("is-removing");
        window.setTimeout(() => {
          items = items.filter((entry) => entry.id !== item.id);
          save();
        }, 300);
        return;
      }
      items = items.filter((entry) => entry.id !== item.id);
    } else if (action.dataset.cartAction === "increase" || action.dataset.cartAction === "decrease") {
      pendingQuantityChange = {
        id: item.id,
        action: action.dataset.cartAction,
        direction: action.dataset.cartAction === "increase" ? "increasing" : "decreasing",
      };
      item.quantity += action.dataset.cartAction === "increase" ? 1 : -1;
    }
    save();
  });

  document.addEventListener("keydown", (event) => {
    if (overlay.hidden) return;
    if (event.key === "Escape") {
      closeCart();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = Array.from(drawer.querySelectorAll('a[href], button:not([disabled])'));
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* Adds the product currently selected on the product page.
     alreadyThereIsFine = true: if that exact size/colour is already in the
     cart, leave its quantity alone (used by "Check out"). */
  const addSelection = (productRoot, alreadyThereIsFine = false) => {
    const catalogProduct = window.findDravenProduct?.(productRoot.dataset.productId);
    const productName = productRoot.dataset.productName || catalogProduct?.name || productRoot.querySelector(".details__title")?.textContent.trim() || "Product";
    const size = productRoot.querySelector('input[name="size"]:checked')?.value.toUpperCase() || "S";
    const color = productRoot.querySelector('input[name="color"]:checked')?.value || "camel";
    const colorName = color.charAt(0).toUpperCase() + color.slice(1);
    const productId = productRoot.dataset.productId || productName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const productPrice = Number(productRoot.dataset.productPrice) || (catalogProduct ? catalogProduct.price * 100 : 0);
    const id = `${productId}-${size}-${color}`;
    const existing = items.find((item) => item.id === id);

    if (existing) {
      if (!alreadyThereIsFine) existing.quantity += 1;
      existing.price = productPrice;
    } else {
      const product = window.findDravenProduct?.(productId);
      items.push({ id, productId, name: productName, size, color: colorName, quantity: 1, price: productPrice, image: product?.images?.[0] || "" });
    }

    save();
    return productName;
  };

  document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      const productRoot = button.closest("[data-product-purchase]") || document;
      const productName = addSelection(productRoot);
      replayAnimation(button, "is-added", 520);
      const feedback = productRoot.querySelector("[data-cart-feedback]");
      if (feedback) {
        clearTimeout(feedbackTimer);
        feedback.classList.remove("is-visible");
        feedback.textContent = "";
        requestAnimationFrame(() => {
          feedback.textContent = `${productName} added to your cart.`;
          feedback.classList.add("is-visible");
        });
        feedbackTimer = setTimeout(() => {
          feedback.classList.remove("is-visible");
          feedbackTimer = setTimeout(() => { feedback.textContent = ""; }, 240);
        }, 2600);
      }
    });
  });

  /* "Check out" on the product page: put the selection in the cart, THEN go
     to checkout (before, it just opened checkout.html with an empty cart). */
  document.querySelectorAll("[data-buy-now]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const productRoot = form.closest("[data-product-purchase]") || document;
      addSelection(productRoot, true);
      window.location.href = form.getAttribute("action") || "checkout.html";
    });
  });

  window.DRAVEN_CART = {
    ...(window.DRAVEN_CART || {}),
    getItems: () => items.map((item) => ({ ...item })),
    clear: () => {
      items = [];
      save();
    },
  };

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) {
      items = readCart();
      render();
    }
  });

  render();
})();
