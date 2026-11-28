(() => {
  const d = (h, k = document) => k.querySelector(h);
  const L = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const l = document.documentElement;
  const n = d("#loader.cxi");

  if (n && !n.classList.contains("done")) {
    let h = false;
    try {
      h = sessionStorage.getItem("kf-seen") === "1";
      sessionStorage.setItem("kf-seen", "1");
    } catch {}
    const k = h && location.hash.length > 1;
    if (h) n.classList.add("quick");
    if ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.connection && navigator.connection.saveData)) {
      n.style.setProperty("--k", ".8");
    }
    l.classList.add("cxi-run");
    let v = false, $ = 0;
    const F = () => {
      if (v) return;
      v = true;
      clearTimeout($);
      l.classList.add("cxi-shown");
      n.classList.add("done");
      requestAnimationFrame(() => l.classList.add("cxi-open"));
      setTimeout(() => {
        l.classList.remove("cxi-run", "cxi-open");
        n.classList.add("gone");
      }, 1700);
    };
    new MutationObserver(() => {
      n.classList.contains("done") && F();
    }).observe(n, { attributes: true, attributeFilter: ["class"] });
    n.addEventListener("click", () => { A(); F(); });
    const onScrollEnter = e => {
      if (v) return;
      if (e.type === "wheel" && Math.abs(e.deltaY) < 2) return;
      removeEventListener("wheel", onScrollEnter);
      removeEventListener("touchmove", onScrollEnter);
      A(); F();
    };
    addEventListener("wheel", onScrollEnter, { passive: true });
    addEventListener("touchmove", onScrollEnter, { passive: true });
    addEventListener("keydown", b => {
      (b.key === "Escape" || b.key === "Enter" || b.key === " " || b.key === "ArrowDown" || b.key === "PageDown") && F();
    }, { once: true });

    const a = d("#cxiO", n) || d(".cxi-spark", n);
    const A = () => {
      const sc = d(".cxi-scene", n);
      if (!sc) return;
      if (a) {
        const b = a.getBoundingClientRect();
        sc.style.setProperty("--ox", b.left + b.width / 2 + "px");
        sc.style.setProperty("--oy", b.top + b.height / 2 + "px");
        const cp = d(".cxi-copy", n);
        if (cp) {
          const cr = cp.getBoundingClientRect();
          cp.style.setProperty("--ox-local", (b.left + b.width / 2 - cr.left) + "px " + (b.top + b.height / 2 - cr.top) + "px");
        }
      } else {
        sc.style.setProperty("--ox", "50%");
        sc.style.setProperty("--oy", "50%");
      }
    };
    const V = () => {
      if (!n.classList.contains("go")) {
        n.classList.add("go");
        if (k) { $ = setTimeout(F, 0); }
      }
    };
    const E = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(V);
    if (window.ResizeObserver) {
      const b = new ResizeObserver(() => { b.disconnect(); A(); E(); });
      b.observe(l);
    } else {
      A();
      E();
    }
    addEventListener("resize", A, { passive: true });
    setTimeout(V, 1e3);
  } else if (n) {
    setTimeout(() => n.classList.add("gone"), 1700);
  }
})();

// Dark mode toggle
(() => {
  const d = document.getElementById("themeBtn"), x = document.documentElement;
  if (!d) return;
  const L = () => {
    const l = x.dataset.theme === "dark";
    d.setAttribute("aria-pressed", l);
    d.setAttribute("aria-label", l ? "Switch to light mode" : "Switch to dark mode");
    const n = document.querySelector('meta[name="theme-color"]');
    n && (n.content = l ? "#0f0f11" : "#FFFFFF");
  };
  const y = l => {
    l ? (x.dataset.theme = "dark") : delete x.dataset.theme;
    try { localStorage.setItem("theme", l ? "dark" : "light"); } catch {}
    L();
    dispatchEvent(new Event("themechange"));
  };
  d.addEventListener("click", () => {
    const l = x.dataset.theme !== "dark";
    const n = d.getBoundingClientRect();
    x.style.setProperty("--tx", n.left + n.width / 2 + "px");
    x.style.setProperty("--ty", n.top + n.height / 2 + "px");
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(() => y(l)).finished.catch(() => {});
    } else {
      y(l);
    }
  });
  addEventListener("keydown", l => {
    if (l.key.toLowerCase() === "d" && l.shiftKey && !l.metaKey && !l.ctrlKey && !/input|textarea/i.test(l.target.tagName)) {
      d.click();
    }
  });
  L();
})();
