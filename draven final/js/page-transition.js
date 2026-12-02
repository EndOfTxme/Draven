(() => {
  const root = document.documentElement;
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const navigationKey = "draven-page-transition-target";
  const sitePagePath = /\/(?:home|products|product|checkout)\.html$/i;
  let navigationStarted = false;

  const canNavigateWithTransition = (url) => (
    url.origin === window.location.origin && sitePagePath.test(url.pathname)
  );

  if (!motionPreference.matches) {
    let arrivedFromSiteLink = false;
    try {
      arrivedFromSiteLink = window.sessionStorage.getItem(navigationKey) === window.location.href;
      window.sessionStorage.removeItem(navigationKey);
    } catch {
      // Storage can be unavailable in private or restricted browsing contexts.
    }

    const navigationEntry = performance.getEntriesByType("navigation")[0];
    if (arrivedFromSiteLink || navigationEntry?.type === "back_forward") {
      root.classList.add("page-transition-entering");
    }
  } else {
    try {
      window.sessionStorage.removeItem(navigationKey);
    } catch {
      // Storage can be unavailable in private or restricted browsing contexts.
    }
  }

  const navigate = (url) => {
    if (navigationStarted) return;
    navigationStarted = true;

    if (motionPreference.matches) {
      window.location.assign(url.href);
      return;
    }

    try {
      window.sessionStorage.setItem(navigationKey, url.href);
    } catch {
      // Continue with the outgoing fade even when the destination can't be marked.
    }

    root.classList.add("page-transition-leaving");
    window.setTimeout(() => window.location.assign(url.href), 160);
  };

  window.addEventListener("click", (event) => {
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
    ) return;

    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (
      !link
      || link.hasAttribute("download")
      || link.relList.contains("external")
      || (link.target && link.target.toLowerCase() !== "_self")
    ) return;

    let destination;
    try {
      destination = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (!canNavigateWithTransition(destination)) return;
    if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;

    event.preventDefault();
    navigate(destination);
  });

  window.addEventListener("submit", (event) => {
    const form = event.target;
    if (
      event.defaultPrevented
      || !(form instanceof HTMLFormElement)
      || form.method.toLowerCase() !== "get"
      || (form.target && form.target.toLowerCase() !== "_self")
    ) return;

    let destination;
    try {
      destination = new URL(form.action, window.location.href);
    } catch {
      return;
    }
    if (!canNavigateWithTransition(destination)) return;

    const query = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (typeof value === "string") query.append(name, value);
    }
    destination.search = query.toString();

    event.preventDefault();
    navigate(destination);
  });

  window.addEventListener("pagehide", () => {
    root.classList.remove("page-transition-leaving");
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted && !motionPreference.matches) {
      root.classList.remove("page-transition-leaving");
      root.classList.add("page-transition-entering");
    }
  });

  document.addEventListener("animationend", (event) => {
    if (event.target === document.body && event.animationName === "draven-page-enter") {
      root.classList.remove("page-transition-entering");
    }
  });
})();
