/* Search panel. Builds its own overlay from js/catalog.js, so it works on
   every page and no page needs the search markup pasted into it.
   Load order: catalog.js first, then this file. */
(() => {
  const trigger = document.querySelector(".search__trigger");
  if (!trigger) return;

  const products = window.DRAVEN_PRODUCTS || [];
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
  const label = (c) => c.charAt(0).toUpperCase() + c.slice(1);
  const peso = (n) => "₱" + n.toLocaleString("en-PH");

  /* ---------- build the overlay (once) ---------- */
  let overlay = document.querySelector("#search-overlay");
  if (!overlay) {
    const order = ["tops", "outerwear", "dresses", "bottoms", "accessories", "footwear"];
    const categories = order.filter((c) => products.some((p) => p.category === c));

    overlay = document.createElement("div");
    overlay.className = "search-overlay";
    overlay.id = "search-overlay";
    overlay.hidden = true;
    overlay.innerHTML = `
      <section class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-panel-title">
        <label class="search-panel__search"><span class="visually-hidden">Search clothing</span>
          <svg viewBox="0 0 24 30" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="9.5" cy="9.5" r="7" stroke-width="3.2" /><path d="M14.8 15.3 22.2 26" stroke-width="3.6" stroke-linecap="round" /></svg>
          <input class="search__input" id="site-search" type="search" placeholder="Search clothes" autocomplete="off" spellcheck="false">
          <button class="search-panel__clear" type="button" aria-label="Clear search" hidden>×</button>
        </label>
        <div class="search-panel__top"><h2 id="search-panel-title">Find your next look</h2><button class="search-panel__close" type="button" aria-label="Close search">×</button></div>
        <div class="search-panel__tabs" role="tablist" aria-label="Clothing categories">
          <button class="search-panel__tab is-active" type="button" role="tab" aria-selected="true" data-category="all">All</button>
          ${categories.map((c) => `<button class="search-panel__tab" type="button" role="tab" aria-selected="false" data-category="${c}">${label(c)}</button>`).join("")}
        </div>
        <div class="search-panel__suggestions">
          <h3>Popular searches</h3>
          <div class="search-panel__trending">
            <button type="button" data-query="Lace">↗ Lace</button>
            <button type="button" data-query="Velvet">↗ Velvet</button>
            <button type="button" data-query="Boots">↗ Boots</button>
            <button type="button" data-query="Black">↗ Black</button>
          </div>
        </div>
        <div class="search-panel__results" aria-live="polite" hidden>
          <h3 class="search-panel__result-heading">Results</h3>
          ${products.map((p) => `
          <a class="search-result" href="product-details.html?id=${esc(p.id)}" data-category="${esc(p.category)}" data-search="${esc((p.name + " " + p.category + " " + p.description).toLowerCase())}">
            <span class="search-result__image" aria-hidden="true">${p.images[0] ? `<img src="${esc(p.images[0])}" alt="" style="width:100%;height:100%;object-fit:contain">` : ""}</span>
            <span><strong>${esc(p.name)}</strong><small>${esc(label(p.category))} · ${peso(p.price)}</small></span>
          </a>`).join("")}
          <p class="search-panel__empty" hidden>No matches found.</p>
        </div>
        <p class="search-panel__hint">Choose a category or type to search · Esc to close</p>
      </section>`;
    document.body.append(overlay);
  }

  /* ---------- behaviour ---------- */
  const input = overlay.querySelector(".search__input");
  const closeButton = overlay.querySelector(".search-panel__close");
  const clearButton = overlay.querySelector(".search-panel__clear");
  const suggestions = overlay.querySelector(".search-panel__suggestions");
  const results = overlay.querySelector(".search-panel__results");
  const resultItems = Array.from(overlay.querySelectorAll(".search-result"));
  const emptyMessage = overlay.querySelector(".search-panel__empty");
  const tabs = Array.from(overlay.querySelectorAll(".search-panel__tab"));
  let activeCategory = "all";

  const setActiveTab = (category) => {
    activeCategory = category;
    tabs.forEach((tab) => {
      const selected = tab.dataset.category === category;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
    });
  };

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
    const query = input.value.trim().toLowerCase();
    clearButton.hidden = !input.value;
    const showResults = Boolean(query) || activeCategory !== "all";
    suggestions.hidden = showResults;
    results.hidden = !showResults;

    let visibleCount = 0;
    resultItems.forEach((item) => {
      const matchesQuery = !query || item.dataset.search.includes(query);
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

  input.addEventListener("focus", () => { openPanel(); updateResults(); });
  input.addEventListener("input", () => { openPanel(); updateResults(); });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveTab(tab.dataset.category);
      updateResults();
      animateNavigation();
    });
  });

  overlay.querySelectorAll("[data-query]").forEach((button) => {
    button.addEventListener("click", () => {
      input.value = button.dataset.query;
      setActiveTab("all");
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
    setActiveTab("all");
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