(() => {
  const products = window.DRAVEN_PRODUCTS || {};
  const params = new URLSearchParams(window.location.search);
  const product = products[params.get("id")] || products["nocturne-dress"];
  const details = document.querySelector("[data-product-purchase]");
  if (!product || !details) return;

  details.dataset.productId = product.id;
  details.dataset.productName = product.name;
  details.dataset.productPrice = String(product.price);
  details.dataset.productPlaceholder = String(Boolean(product.isPlaceholder));
  document.querySelector("#product-title").textContent = product.name;
  document.querySelector(".details__price").textContent = product.isPlaceholder
    ? "Pricing coming soon"
    : `₱${(product.price / 100).toLocaleString("en-PH", { maximumFractionDigits: 2 })}`;
  document.querySelector(".details__text").textContent = product.description;
  const optionsForm = details.querySelector(".options");
  const placeholderNote = details.querySelector("[data-product-availability]");
  if (optionsForm) optionsForm.hidden = Boolean(product.isPlaceholder);
  if (placeholderNote) placeholderNote.hidden = !product.isPlaceholder;
  document.title = `${product.name} — Draven`;

  if (product.isPlaceholder) return;

  if (optionsForm) {
    optionsForm.addEventListener("submit", (event) => {
      const addProduct = window.DRAVEN_CART?.addProduct;
      if (!addProduct || !addProduct(details, { showFeedback: false })) {
        event.preventDefault();
      }
    });
  }

  const selectedSize = params.get("size") || "s";
  const selectedColor = params.get("color") || product.defaultColor;
  const sizeInput = details.querySelector(`input[name="size"][value="${CSS.escape(selectedSize)}"]`);
  const colorInput = details.querySelector(`input[name="color"][value="${CSS.escape(selectedColor)}"]`);
  if (sizeInput) sizeInput.checked = true;
  if (colorInput) colorInput.checked = true;
})();
