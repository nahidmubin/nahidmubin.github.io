/* ------------------------------------------------------------
   Navbar behaviour: mobile menu, "Works" dropdown, active link highlight
   ------------------------------------------------------------ */
(function () {
  const menuBtn = document.getElementById("menu-btn");
  const menu = document.getElementById("mobile-menu");
  const dropdown = document.querySelector(".nav-dropdown");          // desktop "Works" dropdown
  const mobileSub = document.getElementById("mobile-works-sub");     // mobile "Works" submenu

  /* ---------- mobile menu ---------- */
  function setMenu(open) {
    menu.classList.toggle("hidden", !open);
    menuBtn.setAttribute("aria-expanded", String(open));
    if (!open) setMobileSub(false);
  }

  function setMobileSub(open) {
    if (!mobileSub) return;
    mobileSub.classList.toggle("hidden", !open);
    const toggle = document.querySelector("[data-mobile-toggle]");
    if (toggle) toggle.setAttribute("aria-expanded", String(open));
  }

  menuBtn.addEventListener("click", function () {
    setMenu(menu.classList.contains("hidden"));
  });

  /* ---------- desktop "Works" dropdown ---------- */
  // Hover and keyboard focus open it with CSS. A click (touch screens) toggles it here.
  function closeDropdown(suppressHover) {
    if (!dropdown) return;
    dropdown.classList.remove("is-open");
    const toggle = dropdown.querySelector("[data-nav-group]");
    toggle.setAttribute("aria-expanded", "false");
    if (suppressHover) {
      // the mouse is still over the menu: keep it closed until the mouse leaves
      dropdown.classList.add("suppress");
      if (dropdown.contains(document.activeElement)) document.activeElement.blur();
    } else {
      dropdown.classList.remove("suppress");
    }
  }

  if (dropdown) {
    dropdown.addEventListener("mouseleave", function () {
      dropdown.classList.remove("suppress");
    });
  }

  /* ---------- active link highlight ---------- */
  function setActive(page) {
    // .nav-link: top-level links and the "Works" group toggle (lit for any page starting with "works")
    // .nav-sub: the Professional / Hobby options inside the Works dropdown
    document.querySelectorAll(".nav-link, .nav-sub").forEach(function (el) {
      const on = Boolean(
        el.dataset.page === page ||
        (el.dataset.navGroup && page.indexOf(el.dataset.navGroup) === 0)
      );
      el.classList.toggle("is-active", on);
      if (on) {
        el.setAttribute("aria-current", "page");
      } else {
        el.removeAttribute("aria-current");
      }
    });
  }

  /* ---------- clicks ---------- */
  document.addEventListener("click", function (e) {
    // the "Works" toggle in the navbar: only opens / closes the options
    const groupToggle = e.target.closest("[data-nav-group]");
    if (groupToggle) {
      if (groupToggle.hasAttribute("data-mobile-toggle")) {
        setMobileSub(mobileSub.classList.contains("hidden"));
      } else if (dropdown) {
        dropdown.classList.remove("suppress");
        const open = dropdown.classList.toggle("is-open");
        groupToggle.setAttribute("aria-expanded", String(open));
      }
      return;
    }

    // a click anywhere else closes the dropdown
    if (dropdown && !e.target.closest(".nav-dropdown")) closeDropdown(false);

    // Any element with data-page (nav links, dropdown options AND the buttons inside pages)
    const target = e.target.closest("[data-page]");
    if (!target) return;

    const page = target.dataset.page;
    setActive(page);
    setMenu(false);
    // only hold the menu closed when the click was inside it (the mouse is still over it);
    // after a click elsewhere the mouse is not over the menu, so it must open normally again
    closeDropdown(Boolean(e.target.closest(".nav-dropdown")));

    // stop the typing animation when we leave the home page
    if (page !== "home" && window.typedHero) {
      window.typedHero.destroy();
      window.typedHero = null;
    }

    window.scrollTo({ top: 0 });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDropdown(false);
  });

  setActive("home");
})();
