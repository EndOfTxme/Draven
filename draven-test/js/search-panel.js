(() => {
  const input = document.querySelector(".search__input");
  const overlay = document.querySelector("#search-overlay");
  if (!input || !overlay) return;

  const closeButton = overlay.querySelector(".search-panel__close");
  const clearButton = overlay.querySelector(".search-panel__clear");
  const trigger = document.querySelector(".search__trigger");
  const suggestions = overlay.querySelector(".search-panel__suggestions");
  const results = overlay.querySelector(".search-panel__results");
  const emptyMessage = overlay.querySelector(".search-panel__empty");
  const tabs = Array.from(overlay.querySelectorAll(".search-panel__tab"));
  let activeCategory = "all";

  const normalizeSearch = (value) => String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const formatPrice = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const categoryLabels = {
    tops: "Top",
    outerwear: "Outerwear",
    dresses: "Dress",
    bottoms: "Bottoms",
    accessories: "Accessories",
    footwear: "Footwear",
  };

  const createResult = (product) => {
    const result = document.createElement("a");
    result.className = "search-result";
    result.href = `product.html?id=${encodeURIComponent(product.id)}`;
    result.dataset.category = product.category;
    result.dataset.search = normalizeSearch([
      product.id,
      product.name,
      product.category,
      product.description,
    ].join(" "));

    const image = document.createElement("span");
    image.className = "search-result__image";
    image.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = product.name;
    const metadata = document.createElement("small");
    const category = categoryLabels[product.category] || "Product";
    metadata.textContent = product.isPlaceholder
      ? `${category} · Pricing coming soon`
      : `${category} · ${formatPrice.format(product.price / 100)}`;

    text.append(name, metadata);
    result.append(image, text);
    return result;
  };

  const catalog = Object.values(window.DRAVEN_PRODUCTS || {})
    .filter((product) => product?.id && product.category !== "art")
    .sort((left, right) => Number(Boolean(left.isPlaceholder)) - Number(Boolean(right.isPlaceholder)));

  let resultItems = Array.from(results.querySelectorAll(".search-result"));
  if (catalog.length) {
    resultItems.forEach((item) => item.remove());
    resultItems = catalog.map(createResult);
    resultItems.forEach((item) => results.insertBefore(item, emptyMessage));
  }

  const animateNavigation = () => {
    const content = results.hidden ? suggestions : results;
    content.classList.remove("is-changing");
    void content.offsetWidth;
    content.classList.add("is-changing");
  };

  const openPanel = () => {
    overlay.hidden = false;
    document.body.classList.add("search-open");
  };

  const closePanel = () => {
    overlay.hidden = true;
    document.body.classList.remove("search-open");
  };

  const updateResults = () => {
    const query = normalizeSearch(input.value);
    const queryWords = query ? query.split(/\s+/) : [];
    clearButton.hidden = !input.value;
    const showResults = Boolean(query) || activeCategory !== "all";
    suggestions.hidden = showResults;
    results.hidden = !showResults;

    let visibleCount = 0;
    resultItems.forEach((item) => {
      const itemSearch = normalizeSearch(item.dataset.search);
      const matchesQuery = !query || queryWords.every((word) => itemSearch.includes(word));
      const matchesCategory = activeCategory === "all" || item.dataset.category === activeCategory;
      const visible = matchesQuery && matchesCategory;
      item.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    emptyMessage.hidden = visibleCount !== 0;
  };

  trigger.addEventListener("click", () => {
    openPanel();
    window.requestAnimationFrame(() => input.focus());
  });

  input.addEventListener("focus", () => {
    openPanel();
    updateResults();
  });
  input.addEventListener("input", () => {
    openPanel();
    updateResults();
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.category;
      tabs.forEach((item) => {
        const selected = item === tab;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-selected", String(selected));
      });
      updateResults();
      animateNavigation();
    });
  });

  overlay.querySelectorAll("[data-query]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.query;
      activeCategory = "all";
      tabs.forEach((tab) => {
        const selected = tab.dataset.category === "all";
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-selected", String(selected));
      });
      updateResults();
      animateNavigation();
      input.focus();
    });
  });

  closeButton.addEventListener("click", () => {
    closePanel();
    trigger.focus();
  });
  clearButton.addEventListener("click", () => {
    input.value = "";
    activeCategory = "all";
    tabs.forEach((tab) => {
      const selected = tab.dataset.category === "all";
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
    updateResults();
    input.focus();
  });
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closePanel();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.hidden) {
      closePanel();
      input.blur();
      trigger.focus();
    }
  });
})();
