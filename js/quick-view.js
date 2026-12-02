(() => {
  const products = window.DRAVEN_PRODUCTS || [];
  if (!products.length || typeof HTMLDialogElement === "undefined") return;

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  })[character]);
  const formatPrice = (amount) => new Intl.NumberFormat("en-PH", {
    style: "currency", currency: "PHP", maximumFractionDigits: 0
  }).format(amount);

  const dialog = document.createElement("dialog");
  dialog.className = "quick-view";
  dialog.id = "quick-view";
  dialog.setAttribute("data-product-purchase", "");
  dialog.setAttribute("aria-labelledby", "quick-view-title");
  dialog.innerHTML = `
    <button class="quick-view__close" type="button" data-quick-view-close aria-label="Close quick view"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m7 7 10 10M17 7 7 17" /></svg></button>
    <div class="quick-view__layout">
      <div class="quick-view__media" data-quick-view-media></div>
      <section class="quick-view__details">
        <p class="quick-view__eyebrow">Quick view</p>
        <h2 class="quick-view__title" id="quick-view-title"></h2>
        <p class="quick-view__price" data-quick-view-price></p>
        <p class="quick-view__description" data-quick-view-description></p>
        <fieldset class="quick-view__group" data-quick-view-size-group>
          <legend>Size</legend>
          <div class="quick-view__choices" data-quick-view-sizes></div>
        </fieldset>
        <input type="radio" name="color" value="black" checked hidden>
        <div class="quick-view__actions">
          <button class="btn btn--primary btn--block" type="button" data-add-to-cart>Add to cart</button>
          <a class="btn btn--block" href="product-details.html" data-quick-view-full>View full details</a>
        </div>
        <p class="cart-feedback" data-cart-feedback role="status" aria-live="polite"></p>
      </section>
    </div>`;
  document.body.append(dialog);

  const title = dialog.querySelector(".quick-view__title");
  const price = dialog.querySelector("[data-quick-view-price]");
  const description = dialog.querySelector("[data-quick-view-description]");
  const media = dialog.querySelector("[data-quick-view-media]");
  const sizes = dialog.querySelector("[data-quick-view-sizes]");
  const colorInput = dialog.querySelector('input[name="color"]');
  const sizeGroup = dialog.querySelector("[data-quick-view-size-group]");
  const fullDetails = dialog.querySelector("[data-quick-view-full]");

  const renderProduct = (product) => {
    if (!product) return false;
    dialog.dataset.productId = product.id;
    dialog.dataset.productName = product.name;
    dialog.dataset.productPrice = String(Math.round(Number(product.price) * 100));
    title.textContent = product.name;
    price.textContent = formatPrice(product.price);
    description.textContent = product.description || "Explore this piece from the Draven collection.";
    media.replaceChildren();

    if (product.images?.[0]) {
      const image = document.createElement("img");
      image.src = product.images[0];
      image.alt = product.name;
      image.loading = "eager";
      media.append(image);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "quick-view__placeholder";
      placeholder.setAttribute("aria-hidden", "true");
      media.append(placeholder);
    }

    const productSizes = product.sizes?.length ? product.sizes : ["One size"];
    sizes.innerHTML = productSizes.map((size, index) => `
      <label class="quick-view__size-choice">
        <input type="radio" name="size" value="${escapeHtml(size.toLowerCase())}"${index === 0 ? " checked" : ""}>
        <span>${escapeHtml(size)}</span>
      </label>`).join("");
    sizeGroup.hidden = productSizes.length < 2 || productSizes[0].toLowerCase() === "one size";

    const selectedColor = product.color || "black";
    colorInput.value = selectedColor;
    colorInput.checked = true;
    fullDetails.href = `product-details.html?id=${encodeURIComponent(product.id)}`;
    const feedback = dialog.querySelector("[data-cart-feedback]");
    feedback.textContent = "";
    feedback.classList.remove("is-visible");
    return true;
  };

  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element
      ? event.target.closest("a.product-link, a[data-quick-view]")
      : null;
    if (!link) return;
    const id = link.dataset.productId || new URL(link.href, window.location.href).searchParams.get("id");
    const product = window.findDravenProduct?.(id) || products.find((item) => item.id === id);
    if (!renderProduct(product)) return;
    event.preventDefault();
    dialog.showModal();
  });

  dialog.querySelector("[data-quick-view-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
    if (event.target.closest("[data-quick-view-full]")) {
      const size = dialog.querySelector('input[name="size"]:checked')?.value || "one size";
      const color = dialog.querySelector('input[name="color"]:checked')?.value || "black";
      fullDetails.href = `product-details.html?${new URLSearchParams({ id: dialog.dataset.productId, size, color })}`;
      dialog.close();
    }
  });
})();
