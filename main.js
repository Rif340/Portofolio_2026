(() => {
  const o = (t, e = document) => e.querySelector(t);
  const h = (t, e = document) => [...e.querySelectorAll(t)];
  const w = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const k = location.search.includes("static");
  if (k) document.body.classList.add("static");

  // Single rAF-coalesced pointer tracker for #cur ("You" pill) + .hero-light
  const L = o("#cur"), j = o("#curTag");
  const M = o("#hero"), dt = o(".hero-light", M || document);
  const finePointer = matchMedia("(pointer:fine)").matches && !w && !k;

  if (finePointer && L && j) {
    document.body.classList.add("has-cur");
    let cx = -100, cy = -100;
    let lx = 0, ly = 0, lit = false;
    let raf = 0;
    let heroRect = null;
    let lastTag = "You", lastHot = false;

    const updateRect = () => { if (M) heroRect = M.getBoundingClientRect(); };
    addEventListener("resize", updateRect, { passive: true });
    addEventListener("scroll", updateRect, { passive: true });

    const render = () => {
      raf = 0;
      L.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      if (dt && lit) {
        dt.style.transform = `translate3d(${lx}px,${ly}px,0)`;
      }
    };

    addEventListener("pointermove", e => {
      cx = e.clientX;
      cy = e.clientY;
      if (M && dt) {
        if (!heroRect) heroRect = M.getBoundingClientRect();
        if (cy >= heroRect.top && cy <= heroRect.bottom && cx >= heroRect.left && cx <= heroRect.right) {
          lx = cx - heroRect.left;
          ly = cy - heroRect.top;
          if (!lit) { lit = true; M.classList.add("lit"); }
        } else if (lit) {
          lit = false;
          M.classList.remove("lit");
        }
      }
      if (!raf) raf = requestAnimationFrame(render);
    }, { passive: true });

    document.addEventListener("mouseover", e => {
      const u = e.target.closest("[data-cur]");
      let nextTag = "You", nextHot = false;
      if (u) {
        nextTag = u.dataset.cur;
        nextHot = true;
      } else if (e.target.closest("a, button, label")) {
        nextTag = "Open";
        nextHot = true;
      }
      if (nextTag !== lastTag) { lastTag = nextTag; j.textContent = nextTag; }
      if (nextHot !== lastHot) { lastHot = nextHot; L.classList.toggle("is-hot", nextHot); }
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      cx = -100; cy = -100;
      if (lit && M) { lit = false; M.classList.remove("lit"); }
      if (!raf) raf = requestAnimationFrame(render);
    });
  }

  // Reveal hero elements after #loader.cxi opens (or immediately if no loader)
  const revealAll = () => h(".reveal").forEach(el => el.classList.add("in"));
  const loaderEl = o("#loader.cxi");
  if (loaderEl && !loaderEl.classList.contains("done")) {
    const mo = new MutationObserver(() => {
      if (loaderEl.classList.contains("done")) {
        mo.disconnect();
        setTimeout(revealAll, 180);
      }
    });
    mo.observe(loaderEl, { attributes: true, attributeFilter: ["class"] });
  } else {
    revealAll();
  }

  // Selection box dimension label (#dim)
  const it = o("#word"), ct = o("#dim");
  const H = () => {
    if (it && ct) {
      const t = it.getBoundingClientRect();
      ct.textContent = `${Math.round(t.width)} × ${Math.round(t.height)}`;
    }
  };
  H();
  document.fonts && document.fonts.ready.then(H);
  addEventListener("resize", H, { passive: true });

  // Lightweight 3D tilt on #canvas (rAF-throttled, cached rect)
  const S = o("#canvas");
  if (S && finePointer) {
    const wrap = S.parentElement;
    let cRect = null, nx = 0, ny = 0, cRaf = 0;
    const updCanvasRect = () => { cRect = wrap.getBoundingClientRect(); };
    const applyTilt = () => {
      cRaf = 0;
      S.style.transform = `rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 7).toFixed(2)}deg)`;
    };
    addEventListener("resize", updCanvasRect, { passive: true });
    addEventListener("scroll", updCanvasRect, { passive: true });
    wrap.addEventListener("pointermove", e => {
      if (!cRect) updCanvasRect();
      nx = (e.clientX - cRect.left) / cRect.width - .5;
      ny = (e.clientY - cRect.top) / cRect.height - .5;
      if (!cRaf) cRaf = requestAnimationFrame(applyTilt);
    }, { passive: true });
    wrap.addEventListener("pointerleave", () => {
      if (cRaf) { cancelAnimationFrame(cRaf); cRaf = 0; }
      S.style.transform = "";
    });
  }

  // Draggable sticky notes
  h("[data-drag]").forEach(t => {
    let e = 0, s = 0, n = 0, a = 0, d = false;
    const m = () => {
      const u = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(t.style.getPropertyValue("--t") || "");
      return u ? [+u[1], +u[2]] : [0, 0];
    };
    t.addEventListener("pointerdown", u => {
      if (u.button === 0) {
        d = true;
        t.setPointerCapture(u.pointerId);
        t.classList.add("is-dragging");
        L && L.classList.add("is-drag");
        [n, a] = m();
        e = u.clientX;
        s = u.clientY;
      }
    });
    t.addEventListener("pointermove", u => {
      if (!d) return;
      const I = n + u.clientX - e, p = a + u.clientY - s;
      t.style.setProperty("--t", `translate(${I}px, ${p}px)`);
      t.style.translate = `${I}px ${p}px`;
    });
    const b = () => {
      if (d) {
        d = false;
        t.classList.remove("is-dragging");
        L && L.classList.remove("is-drag");
      }
    };
    t.addEventListener("pointerup", b);
    t.addEventListener("pointercancel", b);
    t.addEventListener("keydown", u => {
      const [I, p] = m();
      const D = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[u.key];
      if (D) {
        u.preventDefault();
        const V = I + D[0], F = p + D[1];
        t.style.setProperty("--t", `translate(${V}px, ${F}px)`);
        t.style.translate = `${V}px ${F}px`;
      }
    });
  });

  // Zen mode toggle
  const A = o("#zenToggle"), q = o("#toast");
  let ht;
  const Ct = t => {
    if (q) {
      q.textContent = t;
      q.classList.add("show");
      clearTimeout(ht);
      ht = setTimeout(() => q.classList.remove("show"), 2200);
    }
  };
  const W = (t, e) => {
    document.body.classList.toggle("zen", t);
    A && (A.checked = t);
    try { localStorage.setItem("zen", t ? "1" : "0"); } catch {}
    e || Ct(t ? "Quiet the noise. Zen mode on." : "Back to the canvas.");
  };
  try { localStorage.getItem("zen") === "1" && W(true, true); } catch {}
  A && A.addEventListener("change", () => W(A.checked));
  addEventListener("keydown", t => {
    if (t.key.toLowerCase() === "z" && !t.metaKey && !t.ctrlKey && !/input|textarea/i.test(t.target.tagName)) {
      W(!document.body.classList.contains("zen"));
    }
  });
})();
