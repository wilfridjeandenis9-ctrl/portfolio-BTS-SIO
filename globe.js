// Globe 3D en points (canvas 2D) — rotation, réaction à la souris,
// clic = dispersion, 4 clics rapides = explosion.
(function () {
  const host = document.getElementById("globe-zone");
  if (!host) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:40";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const COUNT = 340;
  let W = window.innerWidth, H = window.innerHeight;

  // Points répartis uniformément sur une sphère (spirale de Fibonacci)
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts = [];
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i / (COUNT - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = golden * i;
    pts.push({ bx: Math.cos(a) * r, by: y, bz: Math.sin(a) * r,
               ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, size: 1.5 + (i % 3) * 0.45, gold: false });
  }

  const mouse = { x: 0, y: 0, active: false, tiltX: 0, tiltY: 0 };
  let angY = 0, angX = 0.25;      // rotation
  let exploding = false, explodeT = 0, burstT = 0;
  let clicks = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  window.addEventListener("pointermove", (e) => {
    const b = host.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2);
    const dy = e.clientY - (b.top + b.height / 2);
    if (Math.hypot(dx, dy) < 0.65 * Math.max(b.width, b.height)) {
      mouse.x = dx; mouse.y = dy; mouse.active = true;
      mouse.tiltY = (dx / (b.width / 2)) * 0.02;
      mouse.tiltX = (dy / (b.height / 2)) * 0.02;
    } else {
      mouse.active = false; mouse.tiltX = 0; mouse.tiltY = 0;
    }
  }, { passive: true });

  function explode() {
    exploding = true; explodeT = 220; burstT = 360;
    for (const p of pts) {
      const s = 12 + 24 * Math.random();
      const a = Math.random() * Math.PI * 2;
      const b = (Math.random() - 0.5) * Math.PI;
      p.vx += Math.cos(a) * Math.cos(b) * s;
      p.vy += Math.sin(a) * Math.cos(b) * s;
      p.vz += Math.sin(b) * s * 0.8;
    }
  }

  host.addEventListener("click", (e) => {
    const now = performance.now();
    clicks = clicks.filter((t) => now - t < 1100);
    clicks.push(now);
    if (clicks.length >= 4) { clicks = []; explode(); return; }
    burstT = 240;
    const b = host.getBoundingClientRect();
    const cx = e.clientX - (b.left + b.width / 2);
    const cy = e.clientY - (b.top + b.height / 2);
    for (const p of pts) {
      const rx = 120 * p.bx + p.ox - 0.5 * cx;
      const ry = 120 * p.by + p.oy - 0.5 * cy;
      const rz = 120 * p.bz + p.oz;
      const d = Math.max(1, Math.hypot(rx, ry, rz));
      const f = 9 + 11 * Math.random();
      p.vx += (rx / d) * f + (Math.random() - 0.5) * 3;
      p.vy += (ry / d) * f + (Math.random() - 0.5) * 3;
      p.vz += (rz / d) * f + (Math.random() - 0.5) * 3;
    }
  });

  let lastT = performance.now();
  const BUCKETS = 14;
  const colors = ["rgba(96, 165, 250, ", "rgba(96, 165, 250, ", "rgba(56, 189, 248, "];
  let glowGrad = null, glowKey = "";

  function frame(now) {
    // Coefficient de durée : 1 à 60 Hz, identique sur écran 120/144 Hz (même vitesse, plus fluide).
    const k = Math.max(0.5, Math.min(3, (now - lastT) / 16.667 || 1));
    lastT = now;
    ctx.clearRect(0, 0, W, H);
    const b = host.getBoundingClientRect();
    if (document.hidden || b.width === 0 || b.height === 0 || (!exploding && (b.bottom < -120 || b.top > H + 120))) {
      requestAnimationFrame(frame); return;
    }
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const R = 0.37 * Math.min(b.width, b.height);

    if (exploding) { explodeT -= k; if (explodeT <= 0) exploding = false; }
    if (burstT > 0) burstT -= k;
    angY += (0.0048 + mouse.tiltY) * k;
    angX += (0.0012 + mouse.tiltX) * k;
    const cY = Math.cos(angY), sY = Math.sin(angY), cX = Math.cos(angX), sX = Math.sin(angX);
    const spring = exploding ? 0.0015 : burstT > 0 ? 0.0045 : 0.018;
    const damp = Math.pow(exploding ? 0.955 : burstT > 0 ? 0.935 : 0.87, k);

    const out = [];
    for (const p of pts) {
      const x1 = p.bx * cY - p.bz * sY;
      const z1 = p.bx * sY + p.bz * cY;
      const y2 = p.by * cX - z1 * sX;
      const z2 = p.by * sX + z1 * cX;
      const px = x1 * R, py = y2 * R, pz = z2 * R;
      let excite = exploding ? 0.8 : 0;

      if (mouse.active && !exploding) {
        const dx = px + p.ox - mouse.x, dy = py + p.oy - mouse.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 95 && d > 0.001) {
          const f = ((95 - d) / 95) * 2.5 * k;
          p.vx += (dx / d) * f; p.vy += (dy / d) * f; p.vz += 0.8 * f;
          excite = (95 - d) / 95;
        }
      }

      const kk = (exploding ? 0.0025 : spring) * k;
      p.vx += -p.ox * kk; p.vy += -p.oy * kk; p.vz += -p.oz * kk;
      p.vx *= damp; p.vy *= damp; p.vz *= damp;
      p.ox += p.vx * k; p.oy += p.vy * k; p.oz += p.vz * k;

      const X = px + p.ox, Y = py + p.oy, Z = pz + p.oz;
      const persp = Math.max(0.25, 440 / (440 - Z));
      out.push({
        x: cx + X * persp, y: cy + Y * persp, z: Z,
        alpha: Math.max(0.14, Math.min(1, 0.18 + ((Z + R) / (2 * R)) * 0.82)),
        size: p.size * persp * (1 + 0.45 * excite), excite, gold: p.gold
      });
    }

    if (!exploding) {
      const key = Math.round(cx) + "," + Math.round(cy) + "," + Math.round(R);
      if (key !== glowKey) {
        glowKey = key;
        glowGrad = ctx.createRadialGradient(cx, cy, 0.1 * R, cx, cy, 1.25 * R);
        glowGrad.addColorStop(0, "rgba(59, 130, 246, 0.18)");
        glowGrad.addColorStop(0.6, "rgba(99, 102, 241, 0.06)");
        glowGrad.addColorStop(1, "rgba(59, 130, 246, 0)");
      }
      ctx.fillStyle = glowGrad;
      ctx.beginPath(); ctx.arc(cx, cy, 1.25 * R, 0, Math.PI * 2); ctx.fill();
    }

    // Points regroupés par couleur et transparence : ~40 tracés au lieu de 340.
    const groups = new Map();
    for (const o of out) {
      if (o.x < -20 || o.x > W + 20 || o.y < -20 || o.y > H + 20) continue;
      const c = o.excite > 0.15 ? 2 : (o.gold ? 1 : 0);
      const a = Math.min(BUCKETS - 1, Math.floor(o.alpha * (c === 1 ? 0.72 : 1) * BUCKETS));
      const id = a * 3 + c;
      let arr = groups.get(id); if (!arr) groups.set(id, arr = []);
      arr.push(o);
    }
    for (const id of Array.from(groups.keys()).sort((m, n) => m - n)) {
      const c = id % 3, a = (Math.floor(id / 3) + 0.5) / BUCKETS;
      ctx.fillStyle = colors[c] + a.toFixed(3) + ")";
      ctx.beginPath();
      for (const o of groups.get(id)) { ctx.moveTo(o.x + o.size, o.y); ctx.arc(o.x, o.y, o.size, 0, Math.PI * 2); }
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
