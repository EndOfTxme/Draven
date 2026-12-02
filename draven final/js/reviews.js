(() => {
  const productRoot = document.querySelector("[data-product-purchase]");
  const form = document.querySelector("[data-review-form]");
  const list = document.querySelector("[data-review-list]");
  if (!productRoot || !form || !list) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const productId = productRoot.dataset.productId;
  if (!productId) return;

  const sampleReviews = (window.findDravenProduct?.(productId)?.sampleReviews || []).map((review) => ({
    id: String(review.id),
    author: String(review.author || "Sample customer"),
    authorId: "",
    rating: Math.min(5, Math.max(1, Math.round(Number(review.rating) || 0))),
    comment: String(review.comment || "").trim().slice(0, 1000),
    createdAt: "",
    isSample: true,
  })).filter((review) => review.comment && review.rating > 0);

  const storageKey = `draven-product-reviews-v1:${productId}`;
  const reviewerStorageKey = "draven-anonymous-reviewer-v1";
  const createId = () => globalThis.crypto?.randomUUID?.()
    || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const getReviewerId = () => {
    try {
      const savedId = localStorage.getItem(reviewerStorageKey);
      if (savedId) return savedId;
      const newId = createId();
      localStorage.setItem(reviewerStorageKey, newId);
      return newId;
    } catch {
      return createId();
    }
  };
  const reviewerId = getReviewerId();
  const emptyMessage = document.querySelector("[data-review-empty]");
  const ratingAverage = document.querySelector("[data-review-average]");
  const ratingCount = document.querySelector("[data-review-count]");
  const summaryStars = document.querySelector("[data-review-average-stars]");
  const productStars = document.querySelector("[data-product-rating-stars]");
  const status = document.querySelector("[data-review-status]");
  const deleteDialog = document.querySelector("[data-review-delete-dialog]");
  const cancelDeleteButton = document.querySelector("[data-review-delete-cancel]");
  const confirmDeleteButton = document.querySelector("[data-review-delete-confirm]");
  const commentInput = form.elements.namedItem("review-comment");
  const characterCount = document.querySelector("[data-review-character-count]");
  const ratingNote = document.querySelector("[data-review-rating-note]");
  const ratingInputs = Array.from(form.querySelectorAll('input[name="review-rating"]'));
  const ratingLabels = ratingInputs.map((input) => input.closest(".review-rating__option"));
  let pendingDeleteId = "";
  let deleteTrigger = null;

  const announceStatus = (message, success = false) => {
    if (!status) return;
    status.classList.remove("is-success");
    status.textContent = message;
    if (success && !reduceMotion.matches) {
      requestAnimationFrame(() => status.classList.add("is-success"));
    }
  };

  const readReviews = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.filter((review) => review && typeof review.comment === "string")
        .map((review) => ({
          id: String(review.id || createId()),
          author: "Anonymous User",
          // Older locally saved reviews predate reviewer IDs; associate them
          // with this browser so their author can still manage them.
          authorId: String(review.authorId || reviewerId),
          rating: Math.min(5, Math.max(1, Math.round(Number(review.rating) || 0))),
          comment: review.comment.trim().slice(0, 1000),
          createdAt: String(review.createdAt || ""),
        }))
        .filter((review) => review.rating > 0 && review.comment.length > 0);
    } catch {
      return [];
    }
  };

  const paintStars = (container, value, label) => {
    if (!container) return;
    const stars = Array.from(container.querySelectorAll("svg"));
    const filled = Math.max(0, Math.min(stars.length, Math.round(value)));
    stars.forEach((star, index) => star.classList.toggle("is-unfilled", index >= filled));
    container.setAttribute("aria-label", label);
  };

  const makeReviewStars = (value) => {
    const stars = document.createElement("div");
    stars.className = "stars review__stars";
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", `${value} out of 5 stars`);

    for (let index = 1; index <= 5; index += 1) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      if (index > value) svg.classList.add("is-unfilled");

      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", "#star");
      svg.append(use);
      stars.append(svg);
    }

    return stars;
  };

  const makeReviewItem = (review) => {
    const item = document.createElement("li");
    const article = document.createElement("article");
    article.className = "review";
    if (review.id) article.dataset.reviewId = review.id;

    const header = document.createElement("header");
    header.className = "review__head";

    const identity = document.createElement("div");
    identity.className = "review__identity";
    const author = document.createElement("h3");
    author.className = "review__title";
    author.textContent = review.author;
    identity.append(author, makeReviewStars(review.rating));

    const actions = document.createElement("div");
    actions.className = "review__actions";
    if (review.isSample) {
      const sampleLabel = document.createElement("span");
      sampleLabel.className = "review__sample-label";
      sampleLabel.textContent = "Sample review";
      actions.append(sampleLabel);
    } else {
      const date = document.createElement("time");
      date.className = "review__date";
      const timestamp = Date.parse(review.createdAt);
      if (Number.isFinite(timestamp)) {
        const dateValue = new Date(timestamp);
        date.dateTime = dateValue.toISOString();
        date.textContent = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(dateValue);
      } else {
        date.textContent = "Just now";
      }
      actions.append(date);
    }
    if (review.authorId === reviewerId) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "review__delete";
      deleteButton.type = "button";
      deleteButton.dataset.deleteReview = "true";
      deleteButton.setAttribute("aria-label", "Delete your review");
      deleteButton.textContent = "Delete";
      actions.append(deleteButton);
    }

    const comment = document.createElement("p");
    comment.textContent = review.comment;

    header.append(identity, actions);
    article.append(header, comment);
    item.append(article);
    return item;
  };

  const updateRatingChoice = (value) => {
    const rating = Number(value) || 0;
    ratingLabels.forEach((label, index) => label?.classList.toggle("is-active", index < rating));
    if (ratingNote) ratingNote.textContent = rating ? `${rating} out of 5 stars` : "Select a star rating";
  };

  const getVisibleReviews = () => [...sampleReviews, ...readReviews()];

  const render = (reviews = getVisibleReviews(), animatedReviewId = "") => {
    const average = reviews.length
      ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
      : 0;
    const starsLabel = reviews.length ? `${average.toFixed(1)} out of 5 stars` : "No reviews yet";
    paintStars(summaryStars, average, starsLabel);
    paintStars(productStars, average, starsLabel);

    if (ratingAverage) ratingAverage.textContent = `${average.toFixed(1)} Average Rating`;
    if (ratingCount) {
      ratingCount.textContent = reviews.length
        ? `Based on ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}`
        : "No reviews yet";
    }

    list.replaceChildren(...reviews
      .slice()
      .sort((first, second) => (Date.parse(second.createdAt) || 0) - (Date.parse(first.createdAt) || 0))
      .map((review) => {
        const item = makeReviewItem(review);
        if (review.id === animatedReviewId) item.querySelector(".review")?.classList.add("review--entering");
        return item;
      }));
    if (emptyMessage) emptyMessage.hidden = reviews.length > 0;
    list.hidden = reviews.length === 0;
  };

  ratingInputs.forEach((input) => input.addEventListener("change", () => updateRatingChoice(input.value)));
  ratingLabels.forEach((label) => {
    label?.addEventListener("mouseenter", () => {
      const value = label.querySelector('input[name="review-rating"]')?.value;
      if (value) ratingLabels.forEach((item, index) => item?.classList.toggle("is-active", index < Number(value)));
    });
    label?.addEventListener("mouseleave", () => {
      updateRatingChoice(form.querySelector('input[name="review-rating"]:checked')?.value);
    });
  });

  commentInput?.addEventListener("input", () => {
    if (characterCount) characterCount.value = String(commentInput.value.length);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const rating = Number(form.querySelector('input[name="review-rating"]:checked')?.value);
    const comment = String(commentInput?.value || "").trim();
    if (!rating || rating < 1 || rating > 5 || !comment) {
      announceStatus("Choose a star rating and write a comment before posting.");
      return;
    }

    const reviews = readReviews();
    reviews.push({
      id: createId(),
      author: "Anonymous User",
      authorId: reviewerId,
      rating,
      comment: comment.slice(0, 1000),
      createdAt: new Date().toISOString(),
    });

    try {
      localStorage.setItem(storageKey, JSON.stringify(reviews));
    } catch {
      announceStatus("This browser could not save the review. Check its storage settings and try again.");
      return;
    }

    form.reset();
    if (characterCount) characterCount.value = "0";
    updateRatingChoice(0);
    announceStatus("Your review has been posted.", true);
    render(getVisibleReviews(), reviews[reviews.length - 1].id);
  });

  list.addEventListener("click", (event) => {
    const deleteButton = event.target.closest("[data-delete-review]");
    if (!deleteButton) return;

    const reviewItem = deleteButton.closest("[data-review-id]");
    const reviewId = reviewItem?.dataset.reviewId;
    if (!reviewId) return;

    const reviews = readReviews();
    const review = reviews.find((item) => item.id === reviewId && item.authorId === reviewerId);
    if (!review) return;

    pendingDeleteId = reviewId;
    deleteTrigger = deleteButton;
    if (deleteDialog?.showModal) {
      deleteDialog.showModal();
    } else if (window.confirm("Delete this review? This action cannot be undone.")) {
      removeReview(reviewId);
    }
  });

  const removeReview = (reviewId) => {
    if (!reviewId) return;
    const reviews = readReviews();
    const review = reviews.find((item) => item.id === reviewId && item.authorId === reviewerId);
    if (!review) return;

    const remainingReviews = reviews.filter((item) => item.id !== reviewId || item.authorId !== reviewerId);
    try {
      localStorage.setItem(storageKey, JSON.stringify(remainingReviews));
    } catch {
      announceStatus("This browser could not delete the review. Check its storage settings and try again.");
      return;
    }

    const reviewNode = Array.from(list.querySelectorAll("[data-review-id]"))
      .find((node) => node.dataset.reviewId === reviewId);
    let removalFinished = false;
    let removalFallback;
    const finishRemoval = () => {
      if (removalFinished) return;
      removalFinished = true;
      clearTimeout(removalFallback);
      announceStatus("Your review has been deleted.", true);
      render([...sampleReviews, ...remainingReviews]);
      (list.querySelector("[data-delete-review]") || commentInput)?.focus({ preventScroll: true });
    };

    if (!reduceMotion.matches && reviewNode) {
      reviewNode.classList.add("review--removing");
      reviewNode.setAttribute("aria-busy", "true");
      const onRemovalAnimationEnd = (event) => {
        if (event.target !== reviewNode || event.animationName !== "review-item-exit") return;
        reviewNode.removeEventListener("animationend", onRemovalAnimationEnd);
        finishRemoval();
      };
      reviewNode.addEventListener("animationend", onRemovalAnimationEnd);
      removalFallback = window.setTimeout(finishRemoval, 360);
    } else {
      finishRemoval();
    }
  };

  cancelDeleteButton?.addEventListener("click", () => deleteDialog?.close("cancel"));
  confirmDeleteButton?.addEventListener("click", () => {
    const reviewId = pendingDeleteId;
    deleteDialog?.close("delete");
    pendingDeleteId = "";
    removeReview(reviewId);
  });

  deleteDialog?.addEventListener("click", (event) => {
    if (event.target === deleteDialog) deleteDialog.close("cancel");
  });

  deleteDialog?.addEventListener("close", () => {
    if (deleteTrigger?.isConnected) {
      deleteTrigger.focus();
    } else {
      (list.querySelector("[data-delete-review]") || commentInput)?.focus();
    }
    deleteTrigger = null;
    pendingDeleteId = "";
  });

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey) render();
  });

  render();
})();
