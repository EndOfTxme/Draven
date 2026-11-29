(() => {
  const section = document.querySelector("#gallery");
  const strip = document.querySelector("#gallery-strip");
  const progressBar = document.querySelector("#gallery-progress-bar");
  const items = Array.from(document.querySelectorAll(".gallery-item"));
  const previous = document.querySelector("#gallery-prev");
  const next = document.querySelector("#gallery-next");
  if (!section || !strip || !progressBar || !items.length) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let maxShift = 0;
  let frameQueued = false;

  function update() {
    frameQueued = false;
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -section.getBoundingClientRect().top / scrollable));
    strip.style.transform = `translate3d(${-progress * maxShift}px, 0, 0)`;
    progressBar.style.width = `${progress * 100}%`;
  }

  function measure() {
    maxShift = Math.max(0, strip.scrollWidth - document.documentElement.clientWidth);
    section.style.height = `${window.innerHeight + maxShift}px`;
    update();
  }

  function queueUpdate() {
    if (frameQueued) return;
    frameQueued = true;
    window.requestAnimationFrame(update);
  }

  const step = () => items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : window.innerWidth * .75;
  next?.addEventListener("click", () => window.scrollBy({ top: step(), behavior: reduceMotion.matches ? "auto" : "smooth" }));
  previous?.addEventListener("click", () => window.scrollBy({ top: -step(), behavior: reduceMotion.matches ? "auto" : "smooth" }));
  window.addEventListener("scroll", queueUpdate, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  measure();
})();
