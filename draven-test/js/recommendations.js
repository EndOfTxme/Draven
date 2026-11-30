(() => {
  const track = document.querySelector("[data-recommendations]");
  const currentProduct = document.querySelector("[data-product-purchase]");
  const carousel = document.querySelector("#related-carousel");
  const nav = document.querySelector(".related__nav");
  if (!track || !currentProduct || !carousel || !nav) return;

  const currentProductId = currentProduct.dataset.productId;
  const products = Object.values(window.DRAVEN_PRODUCTS || {})
    .filter((product) => !product.isPlaceholder && product.price > 0 && product.id !== currentProductId);

  // Fisher–Yates gives each available product an equal chance at every position.
  for (let index = products.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [products[index], products[randomIndex]] = [products[randomIndex], products[index]];
  }

  const formatPrice = (amount) => `₱${(amount / 100).toLocaleString("en-PH", { maximumFractionDigits: 2 })}`;
  const createRecommendation = (product, index) => {
    const item = document.createElement("li");
    item.className = "carousel__item";
    item.id = `related-item-${index + 1}`;

    const link = document.createElement("a");
    link.className = "tile tile--filled related__tile";
    link.href = `product.html?id=${encodeURIComponent(product.id)}`;
    link.setAttribute("aria-label", `View ${product.name}, ${formatPrice(product.price)}`);

    const artwork = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    artwork.classList.add("arch");
    artwork.setAttribute("viewBox", "0 0 100 100");
    artwork.setAttribute("preserveAspectRatio", "none");
    artwork.setAttribute("aria-hidden", "true");
    artwork.setAttribute("focusable", "false");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#arch-tall");
    artwork.append(use);

    const info = document.createElement("span");
    info.className = "related__tile-info";
    const name = document.createElement("strong");
    name.textContent = product.name;
    const price = document.createElement("small");
    price.textContent = formatPrice(product.price);
    info.append(name, price);
    link.append(artwork, info);
    item.append(link);
    return item;
  };

  const recommendations = products.slice(0, 5);
  track.replaceChildren(...recommendations.map(createRecommendation));

  const previous = nav.querySelector(".carousel-nav__arrow--prev");
  const next = nav.querySelector(".carousel-nav__arrow--next");
  if (previous) previous.href = recommendations.length ? "#related-item-1" : "#related-carousel";
  if (next) next.href = recommendations.length ? `#related-item-${recommendations.length}` : "#related-carousel";
  nav.hidden = recommendations.length < 2;
  carousel.hidden = recommendations.length === 0;
})();
