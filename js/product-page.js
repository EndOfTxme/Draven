(() => {
  const products = window.DRAVEN_PRODUCTS || {};
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");

  // Only use the default product when the URL has no ?id= at all.
  // If the id is not in this list (for example the New Arrivals products),
  // do nothing, so product-detail.js (which reads catalog.js) keeps its result.
  const product = requestedId ? products[requestedId] : products["nocturne-dress"];
  const details = document.querySelector("[data-product-purchase]");
  if (!product || !details) return;

  details.dataset.productId = product.id;
  details.dataset.productName = product.name;
  details.dataset.productPrice = String(product.price);
  document.querySelector("#product-title").textContent = product.name;
  document.querySelector(".details__price").textContent = `₱${(product.price / 100).toLocaleString("en-PH", { maximumFractionDigits: 2 })}`;
  document.querySelector(".details__text").textContent = product.description;
  document.title = `${product.name} — Draven`;

  const selectedSize = params.get("size") || "s";
  const selectedColor = params.get("color") || product.defaultColor;
  const sizeInput = details.querySelector(`input[name="size"][value="${CSS.escape(selectedSize)}"]`);
  const colorInput = details.querySelector(`input[name="color"][value="${CSS.escape(selectedColor)}"]`);
  if (sizeInput) sizeInput.checked = true;
  if (colorInput) colorInput.checked = true;
})();