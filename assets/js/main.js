/* ==========================================================================
   Jialin Mao — personal site behaviour
   Four small, independent features, each in its own initialiser:
     1. theme toggle (persisted in localStorage, respects prefers-color-scheme)
     2. mobile navigation
     3. typed headline
     4. scroll reveals + skill bars
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "jm-theme";

  /* ------------------------------------------------------------------ theme */
  function initTheme() {
    const root = document.documentElement;
    const button = document.getElementById("themeToggle");
    const stored = localStorage.getItem(STORAGE_KEY);
    // Dark is the designed default for a first visit; an explicit choice made
    // with the toggle always wins and survives a reload.
    const initial = stored === "light" || stored === "dark"
      ? stored
      : (window.matchMedia("(prefers-color-scheme: light)").matches ? "dark" : "dark");
    root.setAttribute("data-theme", initial);

    button?.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem(STORAGE_KEY, next);
    });
  }

  /* --------------------------------------------------------------- navigation */
  function initNavigation() {
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");
    if (!toggle || !menu) return;

    const close = () => {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    menu.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement) close();
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") close();
    });
  }

  /* -------------------------------------------------------------- typed text */
  function initTyping() {
    const target = document.getElementById("typed");
    if (!target) return;
    const phrases = [
      "Socket programming, packet captures and transport-protocol trade-offs.",
      "MapReduce from scratch, then Hadoop and Spark on the same corpus.",
      "Spark MLlib pipelines that are evaluated, not just trained.",
    ];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      target.textContent = phrases[0];
      return;
    }

    let phrase = 0;
    let index = 0;
    let deleting = false;

    function tick() {
      const current = phrases[phrase];
      index += deleting ? -1 : 1;
      target.innerHTML =
        current.slice(0, index).replace(/&/g, "&amp;").replace(/</g, "&lt;") +
        '<span class="caret" aria-hidden="true"></span>';

      if (!deleting && index === current.length) {
        deleting = true;
        setTimeout(tick, 2200);
        return;
      }
      if (deleting && index === 0) {
        deleting = false;
        phrase = (phrase + 1) % phrases.length;
        setTimeout(tick, 420);
        return;
      }
      setTimeout(tick, deleting ? 22 : 48);
    }
    tick();
  }

  /* ------------------------------------------------------------ scroll reveal */
  function initReveals() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -40px 0px" });

    items.forEach((item, position) => {
      item.style.transitionDelay = `${Math.min(position * 40, 240)}ms`;
      observer.observe(item);
    });
  }

  /* ------------------------------------------------------------------- year */
  function initYear() {
    const node = document.getElementById("year");
    if (node) node.textContent = String(new Date().getFullYear());
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initTyping();
    initReveals();
    initYear();
  });
})();
