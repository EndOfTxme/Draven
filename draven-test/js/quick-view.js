(() => {
  const dialog = document.querySelector("#quick-view");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const title = dialog.querySelector(".quick-view__title");
  const description = dialog.querySelector("[data-quick-view-description]");
  const image = dialog.querySelector(".quick-view__image");

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-quick-view]");
    if (!link) return;

    event.preventDefault();
    const card = link.closest(".product-card");
    const feature = link.closest(".featured-card");
    const productName = link.dataset.productName
      || card?.querySelector(".product-card__title")?.textContent.trim().replace(/,$/, "")
      || feature?.dataset.productName
      || "Featured item";
    const productDescription = card?.querySelector(".product-card__text")?.textContent.trim()
      || feature?.querySelector(".featured-card__text")?.textContent.trim()
      || "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";

    dialog.dataset.productId = link.dataset.productId || productName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    dialog.dataset.productName = productName;
    title.textContent = productName;
    description.textContent = productDescription;
    image.setAttribute("aria-label", `${productName} image placeholder`);
    dialog.querySelector('input[name="size"][value="s"]').checked = true;
    dialog.querySelector('input[name="color"][value="camel"]').checked = true;
    dialog.querySelector("[data-cart-feedback]").textContent = "";
    dialog.querySelector("[data-cart-feedback]").classList.remove("is-visible");
    dialog.showModal();
  });

  dialog.querySelector("[data-quick-view-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
