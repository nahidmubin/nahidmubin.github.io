/* ------------------------------------------------------------
   Works pages (professional / hobby) and Certificates page:
   project count, details dialog with previous / next,
   and click-to-enlarge images.
   Uses event delegation on document, so it keeps working after
   HTMX swaps the page content in and out.
   ------------------------------------------------------------ */
(function () {
  let currentCard = null;

  /* ---------- project count shown in the page header ---------- */
  function updateCount() {
    document.querySelectorAll("[data-work-count]").forEach(function (el) {
      const n = document.querySelectorAll("[data-work-card]").length;
      el.textContent = n ? n + (n === 1 ? " project" : " projects") : "";
    });
  }
  // the professional cards are loaded later by HTMX, so update again after each swap
  document.addEventListener("htmx:afterSettle", updateCount);
  document.addEventListener("htmx:oobAfterSwap", updateCount);

  /* ---------- details dialog ---------- */
  // the cards that "previous / next" moves through: the cards in the same grid
  function cardsAround(card) {
    return Array.from(card.parentElement.querySelectorAll("[data-work-card]"));
  }

  function ensureNav(dialog) {
    let nav = dialog.querySelector("#work-dialog-nav");
    if (!nav) {
      nav = document.createElement("div");
      nav.id = "work-dialog-nav";
      nav.className = "work-dialog-nav";
      nav.innerHTML =
        '<button type="button" data-work-prev>&larr; Previous</button>' +
        "<span data-work-pos></span>" +
        '<button type="button" data-work-next>Next &rarr;</button>';
      dialog.appendChild(nav);
    }
    return nav;
  }

  function showCard(card) {
    const dialog = document.getElementById("work-dialog");
    const detail = card && card.querySelector("[data-work-detail]");
    if (!dialog || !detail) return;

    currentCard = card;
    dialog.querySelector("#work-dialog-body").innerHTML = detail.innerHTML;
    dialog.scrollTop = 0;

    const list = cardsAround(card);
    const i = list.indexOf(card);
    const nav = ensureNav(dialog);
    nav.hidden = list.length < 2;
    nav.querySelector("[data-work-prev]").disabled = i <= 0;
    nav.querySelector("[data-work-next]").disabled = i >= list.length - 1;
    nav.querySelector("[data-work-pos]").textContent = i + 1 + " / " + list.length;

    if (!dialog.open) dialog.showModal();
  }

  function step(delta) {
    if (!currentCard) return;
    const list = cardsAround(currentCard);
    const next = list[list.indexOf(currentCard) + delta];
    if (next) showCard(next);
  }

  /* ---------- full-size image viewer ---------- */
  function openViewer(img) {
    let viewer = document.getElementById("image-viewer");
    if (!viewer) {
      viewer = document.createElement("dialog");
      viewer.id = "image-viewer";
      viewer.className = "image-viewer";
      viewer.innerHTML = '<img alt="" />';
      viewer.addEventListener("click", function () {
        viewer.close();
      });
      document.body.appendChild(viewer);
    }
    const big = viewer.querySelector("img");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    viewer.showModal();
  }

  /* ---------- clicks ---------- */
  document.addEventListener("click", function (e) {
    const work = e.target.closest("[data-work]");
    if (work) {
      showCard(work.closest("[data-work-card]"));
      return;
    }

    if (e.target.closest("[data-work-prev]")) {
      step(-1);
      return;
    }
    if (e.target.closest("[data-work-next]")) {
      step(1);
      return;
    }

    const zoomable = e.target.closest("#work-dialog-body img, img[data-zoom]");
    if (zoomable) {
      openViewer(zoomable);
      return;
    }

    const closeBtn = e.target.closest("[data-dialog-close]");
    if (closeBtn) {
      const dialog = closeBtn.closest("dialog");
      if (dialog) dialog.close();
      return;
    }

    // a click on the dark backdrop lands on the <dialog> element itself
    if (e.target.tagName === "DIALOG" && e.target.classList.contains("work-dialog")) {
      e.target.close();
    }
  });

  /* ---------- keyboard: Left / Right move between works while the dialog is open ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;

    const dialog = document.getElementById("work-dialog");
    const viewer = document.getElementById("image-viewer");
    if (dialog && dialog.open && !(viewer && viewer.open)) {
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    }
  });
})();
