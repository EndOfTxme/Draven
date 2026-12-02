(() => {
  const form = document.querySelector("[data-checkout-form]");
  const confirmation = document.querySelector("[data-order-confirmation]");
  const orderHistory = document.querySelector("[data-order-history]");
  const orderList = document.querySelector("[data-order-list]");
  const errorMessage = document.querySelector("[data-checkout-error]");
  const cancelDialog = document.querySelector("[data-cancel-dialog]");
  const cancelForm = document.querySelector("[data-cancel-form]");
  if (!form || !confirmation || !orderHistory || !orderList || !cancelDialog || !cancelForm) return;

  const cartStorageKey = "draven-cart-v1";
  const orderStorageKey = "draven-orders-v1";
  const currency = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const formatPrice = (amount) => currency.format((Number(amount) || 0) / 100);
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);

  const getCartItems = () => {
    if (window.DRAVEN_CART?.getItems) return window.DRAVEN_CART.getItems();
    try {
      const saved = JSON.parse(localStorage.getItem(cartStorageKey) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  };

  const readOrders = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(orderStorageKey) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  };

  const saveOrders = (orders) => localStorage.setItem(orderStorageKey, JSON.stringify(orders));
  const dateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const addBusinessDays = (date, days) => {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    let added = 0;
    while (added < days) {
      result.setDate(result.getDate() + 1);
      if (result.getDay() !== 0 && result.getDay() !== 6) added += 1;
    }
    return result;
  };
  const formatDate = (key) => {
    const [year, month, day] = String(key).split("-").map(Number);
    if (!year || !month || !day) return "To be confirmed";
    return new Intl.DateTimeFormat("en-PH", { month: "long", day: "numeric", year: "numeric" })
      .format(new Date(year, month - 1, day));
  };

  const createOrderId = () => {
    const date = dateKey(new Date()).replaceAll("-", "");
    const token = window.crypto?.randomUUID?.().slice(0, 8).toUpperCase()
      || Math.random().toString(36).slice(2, 10).toUpperCase();
    return `DR-${date}-${token}`;
  };

  const setError = (message) => {
    errorMessage.textContent = message;
    errorMessage.hidden = !message;
  };

  const deliveryAddress = (shipping) => [
    shipping.address,
    shipping.apartment,
    [shipping.city, shipping.province].filter(Boolean).join(", "),
    [shipping.zip, shipping.country].filter(Boolean).join(" "),
  ].filter(Boolean).join(" · ");

  let currentOrder = null;
  let noticeTimer;
  let noticeExitTimer;
  let historyAnimationTimer;
  let historyRemovalTimer;

  const returnToCart = document.querySelector("[data-return-to-cart]");
  const cartLink = document.querySelector(".cart-link");
  returnToCart?.addEventListener("click", (event) => {
    if (!cartLink) return;
    event.preventDefault();
    cartLink.click();
  });

  const bindDisclosureAnimation = (details, trigger, content) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      if (details.dataset.animating === "true") return;
      const opening = !details.open;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion || typeof content.animate !== "function") {
        details.open = opening;
        return;
      }

      details.dataset.animating = "true";
      if (opening) details.open = true;
      else details.classList.add("is-closing");

      const style = window.getComputedStyle(content);
      const fullHeight = content.scrollHeight;
      const currentHeight = content.getBoundingClientRect().height;
      const paddingTop = style.paddingTop;
      const paddingBottom = style.paddingBottom;
      content.style.overflow = "hidden";

      const from = opening
        ? { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0, transform: "translateY(-6px)" }
        : { height: `${currentHeight}px`, paddingTop, paddingBottom, opacity: 1, transform: "translateY(0)" };
      const to = opening
        ? { height: `${fullHeight}px`, paddingTop, paddingBottom, opacity: 1, transform: "translateY(0)" }
        : { height: "0px", paddingTop: "0px", paddingBottom: "0px", opacity: 0, transform: "translateY(-6px)" };
      let animation;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        if (!opening) details.open = false;
        details.classList.remove("is-closing");
        content.style.removeProperty("height");
        content.style.removeProperty("padding-top");
        content.style.removeProperty("padding-bottom");
        content.style.removeProperty("overflow");
        animation?.cancel();
        delete details.dataset.animating;
      };

      try {
        animation = content.animate([from, to], {
          duration: opening ? 260 : 210,
          easing: "cubic-bezier(.4,0,.2,1)",
          fill: "both",
        });
      } catch {
        finish();
        return;
      }
      animation.finished.then(finish, finish);
    });
  };

  const orderSummary = document.querySelector(".summary");
  if (orderSummary) {
    const summaryTrigger = orderSummary.querySelector(".summary__bar");
    const summaryContent = orderSummary.querySelector(".summary__content");
    if (summaryTrigger && summaryContent) bindDisclosureAnimation(orderSummary, summaryTrigger, summaryContent);
  }

  const renderOrderHistory = ({ animate = true, skipRemovalAnimation = false } = {}) => {
    clearTimeout(historyAnimationTimer);
    clearTimeout(historyRemovalTimer);
    const orders = readOrders().filter((order) => order.status === "received").reverse();
    const existingRows = Array.from(orderList.querySelectorAll(".order-history__item"));
    const existingIds = new Set(existingRows.map((row) => row.dataset.orderId));
    const nextIds = new Set(orders.map((order) => order.id));
    const openIds = new Set(existingRows.filter((row) => row.open).map((row) => row.dataset.orderId));
    const removedRows = existingRows.filter((row) => !nextIds.has(row.dataset.orderId));
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (removedRows.length && animate && !skipRemovalAnimation && !reduceMotion) {
      removedRows.forEach((row) => row.classList.add("is-removing"));
      historyRemovalTimer = window.setTimeout(() => {
        renderOrderHistory({ animate: true, skipRemovalAnimation: true });
      }, 260);
      return;
    }

    if (!orders.length) {
      if (!orderHistory.hidden && animate && !reduceMotion) {
        orderHistory.classList.remove("is-entering", "is-leaving");
        void orderHistory.offsetWidth;
        orderHistory.classList.add("is-leaving");
        historyAnimationTimer = window.setTimeout(() => {
          orderHistory.hidden = true;
          orderList.innerHTML = "";
          orderHistory.classList.remove("is-leaving");
        }, 280);
      } else {
        orderHistory.hidden = true;
        orderList.innerHTML = "";
        orderHistory.classList.remove("is-entering", "is-leaving");
      }
      return;
    }

    const wasHidden = orderHistory.hidden;
    orderHistory.hidden = false;
    orderHistory.classList.remove("is-entering", "is-leaving");
    if (wasHidden && animate && !reduceMotion) {
      void orderHistory.offsetWidth;
      orderHistory.classList.add("is-entering");
      historyAnimationTimer = window.setTimeout(() => orderHistory.classList.remove("is-entering"), 380);
    }

    orderList.innerHTML = orders.map((order) => {
      const itemRows = (order.items || []).map((item) => `
        <li><span>${escapeHtml(item.name)} · ${escapeHtml(item.size)} · ${escapeHtml(item.color)} × ${Math.max(1, Number(item.quantity) || 1)}</span><strong>${formatPrice((Number(item.price) || 0) * (Number(item.quantity) || 1))}</strong></li>`).join("");
      const cancelButton = `<button class="btn btn--quiet" type="button" data-cancel-order aria-label="Cancel order ${escapeHtml(order.id)}">Cancel order</button>`;
      const address = escapeHtml(deliveryAddress(order.shipping || {}));
      const enters = animate && !reduceMotion && !existingIds.has(order.id) ? " is-entering" : "";
      const open = openIds.has(order.id) ? " open" : "";
      return `
        <details class="order-history__item${enters}" data-order-id="${escapeHtml(order.id)}"${open}>
          <summary class="order-history__summary">
            <span class="order-history__status">Order received</span>
            <span class="order-history__number">${escapeHtml(order.id)}</span>
            <strong>${formatPrice(order.total)}</strong>
          </summary>
          <div class="order-history__body">
            <div class="order-history__facts">
              <p><span>Estimated arrival</span><strong>${formatDate(order.arrivalStart)} – ${formatDate(order.arrivalEnd)}</strong></p>
              <p><span>Delivering to</span><strong>${address || "Address not available"}</strong></p>
              <p><span>Payment method</span><strong>${escapeHtml(order.paymentLabel || "Not specified")}</strong></p>
            </div>
            <ul class="order-history__items">${itemRows}</ul>
            <div class="order-history__actions">${cancelButton}</div>
          </div>
        </details>`;
    }).join("");

    orderList.querySelectorAll(".order-history__summary").forEach((summary) => {
      const row = summary.closest(".order-history__item");
      const body = row?.querySelector(".order-history__body");
      if (row && body) bindDisclosureAnimation(row, summary, body);
    });

    orderList.querySelectorAll("[data-cancel-order]").forEach((button) => {
      button.addEventListener("click", () => {
        const orderId = button.closest("[data-order-id]")?.dataset.orderId;
        if (orderId) openCancelDialog(orderId);
      });
    });
  };

  const hideOrderNotice = () => {
    clearTimeout(noticeTimer);
    confirmation.classList.remove("is-entering");
    confirmation.classList.add("is-leaving");
    clearTimeout(noticeExitTimer);
    noticeExitTimer = window.setTimeout(() => {
      confirmation.hidden = true;
      confirmation.classList.remove("is-leaving");
    }, 220);
  };

  const scheduleNoticeDismissal = () => {
    clearTimeout(noticeTimer);
    if (confirmation.hidden || confirmation.classList.contains("is-leaving")) return;
    noticeTimer = window.setTimeout(() => {
      if (confirmation.matches(":hover") || confirmation.contains(document.activeElement)) {
        scheduleNoticeDismissal();
        return;
      }
      hideOrderNotice();
    }, 7000);
  };

  confirmation.addEventListener("pointerenter", () => clearTimeout(noticeTimer));
  confirmation.addEventListener("pointerleave", scheduleNoticeDismissal);
  confirmation.addEventListener("focusin", () => clearTimeout(noticeTimer));
  confirmation.addEventListener("focusout", scheduleNoticeDismissal);

  const showOrderNotice = (order) => {
    clearTimeout(noticeTimer);
    clearTimeout(noticeExitTimer);
    const cancelled = order.status === "cancelled";
    confirmation.innerHTML = `
      <div class="order-confirmation__copy">
        <strong>${cancelled ? "Order cancelled" : "Order received"}</strong>
        <span>${escapeHtml(order.id)} · ${cancelled ? "No payment was processed" : `Estimated arrival ${formatDate(order.arrivalStart)} – ${formatDate(order.arrivalEnd)}`}</span>
      </div>
      <button class="order-confirmation__view" type="button" data-view-order>View order</button>
      <button class="order-confirmation__dismiss" type="button" data-dismiss-notice aria-label="Dismiss order notice">×</button>`;
    confirmation.hidden = false;
    confirmation.classList.remove("is-entering", "is-leaving");
    void confirmation.offsetWidth;
    requestAnimationFrame(() => confirmation.classList.add("is-entering"));

    confirmation.querySelector("[data-dismiss-notice]")?.addEventListener("click", hideOrderNotice);
    confirmation.querySelector("[data-view-order]")?.addEventListener("click", () => {
      const row = [...orderList.querySelectorAll("[data-order-id]")]
        .find((item) => item.dataset.orderId === order.id);
      if (row) {
        row.open = true;
        row.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      }
      hideOrderNotice();
    });
    scheduleNoticeDismissal();
  };

  function openCancelDialog(orderId) {
    currentOrder = readOrders().find((order) => order.id === orderId) || null;
    if (!currentOrder || currentOrder.status === "cancelled") return;
    cancelForm.reset();
    if (typeof cancelDialog.showModal === "function") {
      cancelDialog.showModal();
      cancelDialog.querySelector('input[name="cancel-reason"]')?.focus({ preventScroll: true });
    } else {
      cancelDialog.setAttribute("open", "");
    }
  }

  cancelDialog.querySelector("[data-cancel-dismiss]")?.addEventListener("click", () => {
    if (typeof cancelDialog.close === "function") cancelDialog.close();
    else cancelDialog.removeAttribute("open");
  });

  cancelDialog.addEventListener("click", (event) => {
    if (event.target === cancelDialog && typeof cancelDialog.close === "function") cancelDialog.close();
  });

  cancelForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!currentOrder || currentOrder.status === "cancelled" || !cancelForm.reportValidity()) return;

    const data = new FormData(cancelForm);
    const updatedOrder = {
      ...currentOrder,
      status: "cancelled",
      cancellationReason: data.get("cancel-reason"),
      cancellationNote: String(data.get("cancel-note") || "").trim(),
      cancelledAt: new Date().toISOString(),
    };
    const orders = readOrders();
    const index = orders.findIndex((order) => order.id === updatedOrder.id);
    if (index >= 0) orders[index] = updatedOrder;
    else orders.push(updatedOrder);
    saveOrders(orders);
    if (typeof cancelDialog.close === "function") cancelDialog.close();
    else cancelDialog.removeAttribute("open");
    renderOrderHistory();
    showOrderNotice(updatedOrder);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    setError("");
    if (!form.reportValidity()) return;

    const cartItems = getCartItems();
    if (!cartItems.length) {
      setError("Your cart is empty. Add a product before placing an order.");
      return;
    }

    const data = new FormData(form);
    const payment = data.get("payment");
    const paymentLabels = { card: "Card", gcash: "GCash", cod: "Cash on delivery" };
    const now = new Date();
    const order = {
      id: createOrderId(),
      status: "received",
      createdAt: now.toISOString(),
      arrivalStart: dateKey(addBusinessDays(now, 5)),
      arrivalEnd: dateKey(addBusinessDays(now, 7)),
      email: data.get("email"),
      shipping: {
        country: data.get("country"),
        firstName: data.get("first-name"),
        lastName: data.get("last-name"),
        phone: data.get("phone"),
        province: data.get("province"),
        address: data.get("address"),
        apartment: data.get("apartment") || "",
        city: data.get("city"),
        zip: data.get("zip"),
      },
      paymentMethod: payment,
      paymentLabel: paymentLabels[payment] || "Not specified",
      items: cartItems.map((item) => ({
        id: String(item.id || ""),
        productId: String(item.productId || ""),
        name: String(item.name || "Product"),
        size: String(item.size || "S"),
        color: String(item.color || ""),
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
        price: Math.max(0, Math.round(Number(item.price) || 0)),
      })),
    };
    order.subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    order.shippingCost = 0;
    order.total = order.subtotal + order.shippingCost;

    try {
      const orders = readOrders();
      orders.push(order);
      saveOrders(orders);
      if (window.DRAVEN_CART?.clear) window.DRAVEN_CART.clear();
      else localStorage.removeItem(cartStorageKey);
    } catch {
      setError("We couldn't save this order in this browser. Please check your browser storage settings and try again.");
      return;
    }

    renderOrderHistory();
    showOrderNotice(order);
  });

  renderOrderHistory();
})();
