(() => {
  "use strict";

  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  /* ---------- 1. Two-state dark mode toggle (follows system by default) ---------- */
  const themeBtn = document.getElementById("theme-toggle");

  function getStoredScheme() {
    try {
      const val = localStorage.getItem("color-scheme");
      return val === "dark" || val === "light" ? val : null;
    } catch (_) {
      return null;
    }
  }

  function applyScheme(scheme) {
    if (metaScheme) {
      metaScheme.content = scheme ?? "light dark";
    }
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const systemScheme = darkQuery.matches ? "dark" : "light";
      const currentRendered = getStoredScheme() ?? systemScheme;
      const target = currentRendered === "dark" ? "light" : "dark";

      try {
        if (target === systemScheme) {
          localStorage.removeItem("color-scheme");
          applyScheme(null);
        } else {
          localStorage.setItem("color-scheme", target);
          applyScheme(target);
        }
      } catch (_) {
        applyScheme(target === systemScheme ? null : target);
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key === "color-scheme") {
        applyScheme(getStoredScheme());
      }
    });
  }

  /* ---------- 2. Responsive navbar (ResizeObserver + native Popover) ---------- */
  const header = document.querySelector(".site-header");
  const headerInner = document.querySelector(".header-inner");
  const siteMenu = document.getElementById("site-menu");

  if (header && headerInner && siteMenu) {
    let lastWidth = 0;

    function syncNavbar() {
      const currentWidth = header.clientWidth;
      const isWideNow = header.classList.contains("is-wide");

      // While collapsed, only remeasure when width grows to prevent thrash
      if (!isWideNow && lastWidth > 0 && currentWidth <= lastWidth) {
        lastWidth = currentWidth;
        return;
      }
      lastWidth = currentWidth;

      const wasOpen =
        siteMenu.hasAttribute("popover") &&
        typeof siteMenu.matches === "function" &&
        siteMenu.matches(":popover-open");

      header.classList.add("is-measuring", "is-wide");
      siteMenu.removeAttribute("popover");

      const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth + 1;

      if (!fitsInline) {
        header.classList.remove("is-wide");
        siteMenu.setAttribute("popover", "auto");
        if (wasOpen && typeof siteMenu.showPopover === "function") {
          try {
            siteMenu.showPopover();
          } catch (_) {}
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    }

    // Close mobile popover when an in-page link is clicked
    siteMenu.addEventListener("click", (event) => {
      const link = event.target.closest("a[href^='#']");
      if (
        link &&
        siteMenu.hasAttribute("popover") &&
        typeof siteMenu.hidePopover === "function"
      ) {
        try {
          siteMenu.hidePopover();
        } catch (_) {}
      }
    });

    const ro = new ResizeObserver(() => syncNavbar());
    ro.observe(header);
    ro.observe(siteMenu);
    syncNavbar();
  }

  /* ---------- 3. Accessible tablist widgets (Hero Layer Inspector & Contract Tabs) ---------- */
  function initTablist(tablist) {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    if (tabs.length === 0) return;

    function activateTab(nextTab, moveFocus = false) {
      tabs.forEach((tab) => {
        const selected = tab === nextTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        const panelId = tab.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !selected;
      });
      if (moveFocus) nextTab.focus();
    }

    tablist.addEventListener("click", (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab && tabs.includes(tab)) activateTab(tab);
    });

    tablist.addEventListener("keydown", (event) => {
      const current = document.activeElement;
      const idx = tabs.indexOf(current);
      if (idx === -1) return;

      const isVertical = tablist.getAttribute("aria-orientation") === "vertical";
      const prevKey = isVertical ? "ArrowUp" : "ArrowLeft";
      const nextKey = isVertical ? "ArrowDown" : "ArrowRight";

      if (event.key === nextKey) {
        event.preventDefault();
        activateTab(tabs[(idx + 1) % tabs.length], true);
      } else if (event.key === prevKey) {
        event.preventDefault();
        activateTab(tabs[(idx - 1 + tabs.length) % tabs.length], true);
      } else if (event.key === "Home") {
        event.preventDefault();
        activateTab(tabs[0], true);
      } else if (event.key === "End") {
        event.preventDefault();
        activateTab(tabs[tabs.length - 1], true);
      }
    });
  }

  document.querySelectorAll('[role="tablist"]').forEach(initTablist);

  /* ---------- 4. Copy code snippet buttons with polite live announcement ---------- */
  const announcer = document.getElementById("live-announcer");

  document.querySelectorAll("[data-copy-target]").forEach((button) => {
    button.addEventListener("click", async () => {
      const targetId = button.getAttribute("data-copy-target");
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;

      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        const label = button.querySelector("[data-copy-label]");
        const original = label ? label.textContent : button.textContent;
        if (label) label.textContent = "Copied";
        button.setAttribute("data-copied", "true");
        if (announcer) announcer.textContent = "Copied snippet to clipboard.";

        window.setTimeout(() => {
          if (label) label.textContent = original;
          button.removeAttribute("data-copied");
          if (announcer) announcer.textContent = "";
        }, 1800);
      } catch (_) {
        if (announcer) announcer.textContent = "Copy failed. Select and copy manually.";
      }
    });
  });
})();
