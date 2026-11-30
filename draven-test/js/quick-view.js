(() => {
  const dialog = document.querySelector("#quick-view");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const title = dialog.querySelector(".quick-view__title");
  const price = dialog.querySelector("[data-quick-view-price]");
  const description = dialog.querySelector("[data-quick-view-description]");
  const image = dialog.querySelector(".quick-view__image");
  const addToCartButton = dialog.querySelector("[data-add-to-cart]");
  const optionGroups = Array.from(dialog.querySelectorAll(".quick-view__group"));

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-quick-view]");
    if (!link) return;

    event.preventDefault();
    const card = link.closest(".product-card");
    const feature = link.closest(".featured-card");
    const product = window.DRAVEN_PRODUCTS?.[link.dataset.productId];
    const productName = product?.name || link.dataset.productName
      || card?.querySelector(".product-card__title")?.textContent.trim().replace(/,$/, "")
      || feature?.dataset.productName
      || "Featured item";
    const productDescription = product?.description || card?.querySelector(".product-card__text")?.textContent.trim()
      || feature?.querySelector(".featured-card__text")?.textContent.trim()
      || "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
    const productPrice = product?.price ?? (Number(link.dataset.productPrice) || 0);
    const isPlaceholder = Boolean(product?.isPlaceholder);

    dialog.dataset.productId = link.dataset.productId || productName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    dialog.dataset.productName = productName;
    dialog.dataset.productPrice = String(productPrice);
    title.textContent = productName;
    price.textContent = isPlaceholder
      ? "Pricing coming soon"
      : productPrice > 0 ? `₱${(productPrice / 100).toLocaleString("en-PH", { maximumFractionDigits: 2 })}` : "";
    description.textContent = productDescription;
    image.setAttribute("aria-label", `${productName} image placeholder`);
    optionGroups.forEach((group) => { group.hidden = isPlaceholder; });
    if (addToCartButton) {
      addToCartButton.disabled = isPlaceholder;
      addToCartButton.textContent = isPlaceholder ? "Coming soon" : "Add to cart";
    }
    dialog.querySelector('input[name="size"][value="s"]').checked = true;
    dialog.querySelector(`input[name="color"][value="${CSS.escape(product?.defaultColor || "camel")}"]`).checked = true;
    const fullDetails = dialog.querySelector("[data-quick-view-full]");
    fullDetails.href = `product.html?id=${encodeURIComponent(dialog.dataset.productId)}`;
    dialog.querySelector("[data-cart-feedback]").textContent = "";
    dialog.querySelector("[data-cart-feedback]").classList.remove("is-visible");
    dialog.showModal();
  });

  dialog.querySelector("[data-quick-view-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    const fullDetails = event.target.closest("[data-quick-view-full]");
    if (!fullDetails) return;
    const size = dialog.querySelector('input[name="size"]:checked')?.value || "s";
    const color = dialog.querySelector('input[name="color"]:checked')?.value || "camel";
    const params = new URLSearchParams({ id: dialog.dataset.productId, size, color });
    fullDetails.href = `product.html?${params.toString()}`;
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
