// Animations de curseur. Change le style avec la ligne STYLE_PAR_DEFAUT,
// ou teste à la volée en ajoutant ?cursor=network | ring | glow | trail | off à l'adresse de la page.
(function () {
  const STYLE_PAR_DEFAUT = "network";   // "network" | "ring" | "glow" | "trail" | "off"

  if (window.matchMedia("(pointer: coarse)").matches) return;                    // pas sur téléphone / tablette
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;      // respecte « réduire les animations »

  let style = STYLE_PAR_DEFAUT;
  try {
    const q = new URLSearchParams(location.search).get("cursor");
    if (q) sessionStorage.setItem("cursorStyle", q);
    style = sessionStorage.getItem("cursorStyle") || STYLE_PAR_DEFAUT;
  } catch (e) {}
  if (style === "off") return;

  const css = document.createElement("style");
  css.textContent =
    ".cur{position:fixed;left:0;top:0;pointer-events:none;z-index:9999;opacity:0;transition:opacity .3s}" +
    ".cur.on{opacity:1}" +
    ".cur-ring{width:36px;height:36px;border:1.5px solid rgba(96,165,250,.75);border-radius:50%;transition:opacity .3s,width .25s,height .25s,background .25s,border-color .25s}" +
    ".cur-ring.hot{width:64px;height:64px;background:rgba(96,165,250,.12);border-color:rgba(56,189,248,.95)}" +
    ".cur-ring.down{width:26px;height:26px;background:rgba(96,165,250,.25)}" +
    ".cur-dot{width:6px;height:6px;border-radius:50%;background:#60a5fa;box-shadow:0 0 12px #60a5fa}" +
    ".cur-glow{width:460px;height:460px;border-radius:50%;background:radial-gradient(circle,rgba(96,165,250,.22),rgba(99,102,241,.08) 45%,transparent 70%);mix-blend-mode:screen}";
  document.head.appendChild(css);

  const mouse = { x: -200, y: -200 };
  let seen = false;
  const mk = (cls) => { const d = document.createElement("div"); d.className = "cur " + cls; d.setAttribute("aria-hidden", "true"); document.body.appendChild(d); return d; };
  const place = (el, x, y) => (el.style.transform = "translate3d(" + x + "px," + y + "px,0) translate(-50%,-50%)");

  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; seen = true; }, { passive: true });
  document.addEventListener("pointerleave", () => (seen = false));

  if (style === "network") {
    // Réseau de points reliés : ils dérivent doucement, se connectent entre eux
    // et viennent former une constellation autour du curseur. Clic = onde de choc.
    // (Même animation que d'origine ; tracés groupés + grille spatiale pour plus de fluidité.)
    const dot = mk("cur-dot");
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:0";
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    let W = 0, H = 0, nodes = [];
    const LINK = 130, CURSOR_R = 200, LB = 5, CB = 6;
    function fit() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      c.width = W * d; c.height = H * d; c.style.width = W + "px"; c.style.height = H + "px";
      ctx.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.min(90, Math.round((W * H) / 17000));
      while (nodes.length < n) nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: 1.1 + Math.random() * 1.2 });
      nodes.length = n;
    }
    fit(); addEventListener("resize", fit);
    window.addEventListener("pointerdown", (e) => {
      for (const p of nodes) {
        const dx = p.x - e.clientX, dy = p.y - e.clientY, d = Math.hypot(dx, dy) || 1;
        if (d < 260) { const f = (1 - d / 260) * 7; p.vx += dx / d * f; p.vy += dy / d * f; }
      }
    });
    const linkStyle = [], curStyle = [];
    for (let i = 0; i < LB; i++) linkStyle.push("rgba(96,165,250," + (((i + .5) / LB) * 0.22).toFixed(3) + ")");
    for (let i = 0; i < CB; i++) curStyle.push("rgba(56,189,248," + (((i + .5) / CB) * 0.6).toFixed(3) + ")");
    let last = performance.now();
    function loop(now) {
      const k = Math.max(0.5, Math.min(3, (now - last) / 16.667 || 1)); last = now;
      if (document.hidden) { requestAnimationFrame(loop); return; }
      ctx.clearRect(0, 0, W, H);
      const fr = Math.pow(0.985, k), n = nodes.length;
      for (const p of nodes) {
        if (seen) {
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
          if (d < CURSOR_R && d > 40) { p.vx += dx / d * 0.012 * k; p.vy += dy / d * 0.012 * k; }
        }
        p.vx *= fr; p.vy *= fr;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp < 0.12) { p.vx += (Math.random() - .5) * .02; p.vy += (Math.random() - .5) * .02; }
        if (sp > 2.2) { p.vx *= 2.2 / sp; p.vy *= 2.2 / sp; }
        p.x += p.vx * k; p.y += p.vy * k;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      }
      const cols = Math.ceil(W / LINK) + 1, grid = new Map();
      for (let i = 0; i < n; i++) {
        const a = nodes[i], key = Math.floor(a.x / LINK) + Math.floor(a.y / LINK) * cols;
        let cell = grid.get(key); if (!cell) grid.set(key, cell = []); cell.push(i);
      }
      const lb = Array.from({ length: LB }, () => []), cb = Array.from({ length: CB }, () => []);
      for (let i = 0; i < n; i++) {
        const a = nodes[i], gx = Math.floor(a.x / LINK), gy = Math.floor(a.y / LINK);
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
          const cell = grid.get(gx + ox + (gy + oy) * cols); if (!cell) continue;
          for (const j of cell) {
            if (j <= i) continue;
            const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < LINK) lb[Math.min(LB - 1, Math.floor((1 - d / LINK) * LB))].push(a.x, a.y, b.x, b.y);
          }
        }
        if (seen) {
          const d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (d < CURSOR_R) cb[Math.min(CB - 1, Math.floor((1 - d / CURSOR_R) * CB))].push(a.x, a.y);
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < LB; i++) { const s = lb[i]; if (!s.length) continue; ctx.strokeStyle = linkStyle[i]; ctx.beginPath(); for (let q = 0; q < s.length; q += 4) { ctx.moveTo(s[q], s[q + 1]); ctx.lineTo(s[q + 2], s[q + 3]); } ctx.stroke(); }
      for (let i = 0; i < CB; i++) { const s = cb[i]; if (!s.length) continue; ctx.strokeStyle = curStyle[i]; ctx.beginPath(); for (let q = 0; q < s.length; q += 2) { ctx.moveTo(s[q], s[q + 1]); ctx.lineTo(mouse.x, mouse.y); } ctx.stroke(); }
      ctx.fillStyle = "rgba(96,165,250,.6)"; ctx.beginPath();
      for (const a of nodes) { ctx.moveTo(a.x + a.r, a.y); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); }
      ctx.fill();
      place(dot, mouse.x, mouse.y); dot.classList.toggle("on", seen);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  } else if (style === "ring") {
    const ring = mk("cur-ring"), dot = mk("cur-dot");
    let rx = mouse.x, ry = mouse.y;
    const hot = "a, button, .panel, .skill-card, .project-card, .cta-panel, .contact-card, .globe-zone";
    document.addEventListener("pointerover", (e) => ring.classList.toggle("hot", !!(e.target.closest && e.target.closest(hot))));
    window.addEventListener("pointerdown", () => ring.classList.add("down"));
    window.addEventListener("pointerup", () => ring.classList.remove("down"));
    (function loop() {
      rx += (mouse.x - rx) * 0.18; ry += (mouse.y - ry) * 0.18;
      place(ring, rx, ry); place(dot, mouse.x, mouse.y);
      ring.classList.toggle("on", seen); dot.classList.toggle("on", seen);
      requestAnimationFrame(loop);
    })();
  } else if (style === "glow") {
    const glow = mk("cur-glow");
    let gx = mouse.x, gy = mouse.y;
    (function loop() {
      gx += (mouse.x - gx) * 0.1; gy += (mouse.y - gy) * 0.1;
      place(glow, gx, gy); glow.classList.toggle("on", seen);
      requestAnimationFrame(loop);
    })();
  } else if (style === "trail") {
    const c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9999";
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    let W = 0, H = 0;
    const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; c.style.width = W + "px"; c.style.height = H + "px"; ctx.setTransform(d, 0, 0, d, 0, 0); };
    fit(); addEventListener("resize", fit);
    const pts = [];
    window.addEventListener("pointermove", (e) => pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }), { passive: true });
    (function loop() {
      const now = performance.now();
      while (pts.length && now - pts[0].t > 650) pts.shift();
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) {
        const life = 1 - (now - p.t) / 650;
        ctx.fillStyle = "rgba(96,165,250," + (life * 0.7).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, 1 + life * 5, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(loop);
    })();
  }
})();
