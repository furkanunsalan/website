/* One small local enhancement file: cipher wordmark, mobile nav, custom cursor
   and animated favicon. No framework, no network, no storage. Everything is
   progressive: with JS off the links, native cursor and /icon.png stay. */
(() => {
  const fine = window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  document.documentElement.classList.add("js");

  /* ---------- cipher wordmark ---------- */
  const wordmark = document.querySelector(".wordmark");
  if (wordmark && !reduce) {
    const original = wordmark.textContent;
    const chars = "!<>-_\\/[]{}=+*^?#________01";
    let raf = 0;
    let start = 0;

    const run = () => {
      cancelAnimationFrame(raf);
      start = 0;
      const frame = (now) => {
        if (!start) start = now;
        const progress = Math.min(1, (now - start) / 500);
        const reveal = progress * original.length;
        let out = "";
        for (let i = 0; i < original.length; i++) {
          const char = original[i];
          if (char === " ") out += " ";
          else if (i < reveal - 0.5) out += char;
          else out += chars[(Math.random() * chars.length) | 0];
        }
        wordmark.textContent = out;
        if (progress < 1) raf = requestAnimationFrame(frame);
        else {
          wordmark.textContent = original;
          raf = 0;
        }
      };
      raf = requestAnimationFrame(frame);
    };

    wordmark.addEventListener("pointerenter", run);
    wordmark.addEventListener("focus", run);
  }

  /* ---------- mobile nav ---------- */
  const navToggle = document.querySelector(".nav-toggle");
  const siteHead = document.querySelector(".site-head");
  const siteNav = document.querySelector("#site-nav");
  if (navToggle && siteHead && siteNav) {
    const setOpen = (open) => {
      siteHead.dataset.open = open ? "true" : "false";
      navToggle.setAttribute("aria-expanded", String(open));
    };

    navToggle.addEventListener("click", () => {
      setOpen(siteHead.dataset.open !== "true");
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && siteHead.dataset.open === "true") {
        setOpen(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (siteHead.dataset.open === "true" && !siteHead.contains(event.target)) {
        setOpen(false);
      }
    });

    siteNav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 720 && siteHead.dataset.open === "true") setOpen(false);
    });
  }

  /* ---------- custom cursor ---------- */
  if (fine && !reduce) {
    const TEXT_FIELDS =
      "input, textarea, select, [contenteditable]:not([contenteditable='false'])";
    const ACTIONABLE = "a[href], button, [role='button'], summary, label";
    const LABELS = { view: "View", drag: "Drag" };

    const make = (tag, cls) => {
      const node = document.createElement(tag);
      node.className = cls;
      return node;
    };

    const resolveAt = (target) => {
      if (!target) return { state: "idle" };
      if (target.closest(TEXT_FIELDS)) return { state: "hide" };
      const explicit = target.closest("[data-cursor]");
      if (explicit) {
        return {
          state: explicit.dataset.cursor || "link",
          label: explicit.dataset.cursorLabel,
        };
      }
      if (target.closest("img")) return { state: "view" };
      if (target.closest(ACTIONABLE)) return { state: "link" };
      return { state: "idle" };
    };

    const root = make("div", "cursor");
    root.dataset.state = "off";
    root.setAttribute("aria-hidden", "true");
    const ring = make("div", "cursor__ring");
    const dot = make("div", "cursor__dot");
    const pill = make("div", "cursor__pill");
    const pillText = make("span", "cursor__pill-text");
    const arrow = make("span", "arw");
    arrow.textContent = "→";
    pill.append(pillText, arrow);
    root.append(ring, dot, pill);
    document.body.append(root);

    let mx = 0;
    let my = 0;
    let rx = 0;
    let ry = 0;
    let down = false;
    let primed = false;
    let raf = 0;

    const loop = () => {
      const slow = root.dataset.state === "view" || root.dataset.state === "drag";
      const ease = slow ? 0.13 : 0.18;
      rx += (mx - rx) * ease;
      ry += (my - ry) * ease;
      root.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      dot.style.transform = `translate3d(${mx - rx}px, ${my - ry}px, 0) scale(${down ? 0.6 : 1})`;
      if (Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const apply = (r) => {
      root.dataset.state = r.state;
      pillText.textContent = r.label || LABELS[r.state] || "";
    };

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!primed) {
        primed = true;
        rx = mx;
        ry = my;
        root.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
        document.documentElement.classList.add("has-cursor");
        if (root.dataset.state === "off") root.dataset.state = "idle";
      }
      kick();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", () => {
      down = true;
      kick();
    }, { passive: true });
    window.addEventListener("pointerup", () => {
      down = false;
      kick();
    }, { passive: true });
    window.addEventListener("pointerenter", () => {
      if (root.dataset.state === "off") root.dataset.state = "idle";
    });
    document.addEventListener("pointerover", (e) => apply(resolveAt(e.target)));
    document.addEventListener("pointerleave", () => {
      root.dataset.state = "off";
    });
  }

  /* ---------- animated favicon ---------- */
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let links = Array.from(document.querySelectorAll("link[rel~='icon']"));
  const originals = links.map((el) => ({ el, href: el.getAttribute("href") }));
  if (!links.length) {
    const el = document.createElement("link");
    el.rel = "icon";
    el.type = "image/png";
    document.head.append(el);
    links = [el];
  }

  const roundRect = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };
  const tile = () => {
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#0a0a0a";
    roundRect(0.5, 0.5, size - 1, size - 1, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.10)";
    ctx.lineWidth = 1;
    roundRect(0.5, 0.5, size - 1, size - 1, 7);
    ctx.stroke();
  };
  const flush = () => {
    const url = canvas.toDataURL("image/png");
    for (const l of links) l.setAttribute("href", url);
  };
  const glyphs =
    "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&@$?/\\|=+*<>{}[]~▚▞▙▟█▓▒░".split("");
  const paintGlyph = (ch) => {
    tile();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 21px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ch, size / 2, size / 2 + 1.5);
    flush();
  };
  const paintF = () => {
    tile();
    ctx.fillStyle = "#fff";
    const bar = (x, y, w, h) => {
      roundRect(x, y, w, h, 1.6);
      ctx.fill();
    };
    bar(10, 8, 4, 16);
    bar(10, 8, 12, 4);
    bar(10, 13.8, 9, 3.6);
    flush();
  };

  if (reduce) {
    paintF();
    return;
  }

  const STEP = 30;
  const SCRAMBLE = 22;
  const CYCLE = 56;
  let tick = 0;
  setInterval(() => {
    const t = tick % CYCLE;
    if (t < SCRAMBLE) {
      paintGlyph(glyphs[(Math.random() * glyphs.length) | 0]);
    } else if (t === SCRAMBLE) {
      paintF();
    }
    tick++;
  }, STEP);

  window.addEventListener("pagehide", () => {
    for (const { el, href } of originals) if (href) el.setAttribute("href", href);
  });
})();
