/* Draven - checkout page behaviour
   (the cart totals and item list are filled in by cart.js) */
(() => {
  const form = document.querySelector(".checkout-form");
  if (!form) return;

  const status = form.querySelector("[data-form-status]");
  const inputs = [...form.querySelectorAll(".field__input")];

  // "Return to cart" opens the cart drawer instead of leaving the page
  const back = document.querySelector("[data-return-to-cart]");
  const cartLink = document.querySelector(".cart-link");
  if (back && cartLink) {
    back.addEventListener("click", (event) => {
      event.preventDefault();
      cartLink.click();
    });
  }

  // clear the red outline as soon as the person fixes a field
  inputs.forEach((input) => {
    input.addEventListener("input", () => {
      if (input.checkValidity()) input.removeAttribute("aria-invalid");
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const invalid = inputs.filter((input) => !input.checkValidity());
    inputs.forEach((input) => {
      if (invalid.includes(input)) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    });

    if (invalid.length) {
      status.textContent = "Please complete the highlighted fields.";
      invalid[0].focus();
      return;
    }

    status.textContent = "";
    // TODO: send the person to your shipping step here, e.g.
    // window.location.href = "shipping.html";
  });
})();