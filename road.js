/* Hero road: drag to reshape the ground, the truck drives over it. */
(() => {
  "use strict";
  const cv = document.getElementById("road");
  if (!cv || !cv.getContext) return;
  const c = cv.getContext("2d"), STEP = 5, ROAD = 24;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0, S = 1, h = [], goal = [], driving = !calm, visible = true, raf = 0, last = 0;
  const truck = { x: 0, v: 130, back: { y: 0, vy: 0 }, front: { y: 0, vy: 0 }, body: 0, spin: 0 };

  const base = () => H * 0.62;
  const clampY = (y) => Math.max(H * 0.26, Math.min(H - 112, y));
  const at = (arr, x) => {
    const f = Math.max(0, Math.min(arr.length - 1.001, x / STEP)), i = Math.floor(f);
    return arr[i] + (arr[i + 1] - arr[i]) * (f - i);
  };
  const smooth = (n) => {
    while (n--) { const p = goal.slice(); for (let i = 1; i < p.length - 1; i++) goal[i] = (p[i - 1] + 2 * p[i] + p[i + 1]) / 4; }
  };
  const bump = (cx, height, width) => {
    for (let i = 0; i < goal.length; i++) goal[i] = clampY(goal[i] - height * Math.exp(-(((i * STEP - cx) / width) ** 2)));
  };
  const reset = () => {
    goal = Array.from({ length: Math.ceil(W / STEP) + 2 }, () => base());
    bump(W * 0.7, H * 0.2, Math.max(70, W * 0.085));
    bump(W * 0.42, -H * 0.05, W * 0.07);
  };
  const settle = () => { const w = 27 * S; truck.back.y = at(h, truck.x - w); truck.front.y = at(h, truck.x + w); truck.back.vy = truck.front.vy = 0; truck.body = (truck.back.y + truck.front.y) / 2; };

  function resize() {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return;
    const newWidth = Math.abs(r.width - W) >= 1, oldBase = base();
    W = r.width; H = r.height; S = W < 600 ? 1 : 1.35;
    cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    if (newWidth) { reset(); truck.x = W * 0.22; }
    else goal = goal.map((y) => clampY(y + base() - oldBase));
    h = goal.slice(); settle(); draw();
  }

  function update(dt) {
    let moving = false;
    for (let i = 0; i < h.length; i++) { const k = goal[i] - h[i]; if (Math.abs(k) > 0.2) { h[i] += k * Math.min(1, dt * 14); moving = true; } }
    if (!driving) { if (moving) settle(); return moving; }
    const w = 27 * S;
    const slope = (truck.front.y - truck.back.y) / (2 * w);
    truck.v = Math.max(55, Math.min(300, truck.v + (110 - truck.v * 0.8 + slope * 240) * dt));
    truck.x += truck.v * dt;
    truck.spin += truck.v * dt / (9 * S);
    if (truck.x > W + 90 * S) { truck.x = -90 * S; truck.v = 130; settle(); }
    for (const [wheel, off] of [[truck.back, -w], [truck.front, w]]) {
      const old = wheel.y;
      wheel.vy += 900 * dt; wheel.y += wheel.vy * dt;
      const g = at(h, truck.x + off);
      if (wheel.y >= g) { wheel.y = g; wheel.vy = Math.max(-330, Math.min(60, (g - old) / dt)); }
    }
    truck.body += ((truck.back.y + truck.front.y) / 2 - truck.body) * Math.min(1, dt * 24);
    return true;
  }

  const ground = (off) => { c.beginPath(); c.moveTo(0, h[0] + off); for (let i = 1; i < h.length; i++) c.lineTo(i * STEP, h[i] + off); };
  const box = (x, y, w, hh, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, hh, r) : c.rect(x, y, w, hh); c.fill(); };

  function drawTruck() {
    const w = 27, dy = truck.front.y - truck.back.y;
    c.save(); c.translate(truck.x, truck.body); c.scale(S, S); c.rotate(Math.atan2(dy, 2 * w * S));
    c.fillStyle = "#262c31"; box(-48, -18, 94, 7, 2);
    c.fillStyle = "#fff"; box(-50, -58, 62, 41, 4);
    c.fillStyle = "#0b6b4a"; box(-50, -29, 62, 6, 0);
    c.font = "800 13px Overpass, Arial"; c.fillText("GC", -29, -37);
    c.fillStyle = "#d93a26"; c.beginPath(); c.moveTo(15, -14); c.lineTo(15, -48); c.quadraticCurveTo(15, -52, 19, -52); c.lineTo(33, -52); c.lineTo(42, -34); c.lineTo(50, -31); c.lineTo(50, -14); c.closePath(); c.fill();
    c.fillStyle = "#d3eaf3"; c.beginPath(); c.moveTo(22, -46); c.lineTo(31, -46); c.lineTo(37, -33); c.lineTo(22, -33); c.closePath(); c.fill();
    c.fillStyle = "#ffc72c"; box(46, -26, 4, 6, 1);
    c.restore();
    for (const [wheel, off] of [[truck.back, -w * S], [truck.front, w * S]]) {
      c.save(); c.translate(truck.x + off, wheel.y - 9 * S); c.scale(S, S); c.rotate(truck.spin);
      c.fillStyle = "#1c2226"; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
      c.fillStyle = "#cfd6da"; c.beginPath(); c.arc(0, 0, 4.5, 0, 7); c.fill();
      c.fillStyle = "#1c2226"; c.fillRect(-4, -0.8, 8, 1.6);
      c.restore();
    }
  }

  function draw() {
    c.clearRect(0, 0, W, H);
    // distant hills
    [["#b9dcdc", 0.34, 0.07, 0.0052, 0], ["#9ccbbd", 0.47, 0.055, 0.0083, 2]].forEach(([col, y, a, f, p]) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, H * (y + a * Math.sin(x * f + p) + a * 0.5 * Math.sin(x * f * 2.3 + p)));
      c.lineTo(W, H); c.fill();
    });
    // trees stand on the ground, so they rise and sink with it
    [0.06, 0.1, 0.34, 0.53, 0.57, 0.86, 0.94].forEach((p, i) => {
      const x = p * W, y = at(h, x) + 4, t = (34 + (i * 17) % 24) * S;
      c.fillStyle = "#5b4a3a"; c.fillRect(x - 2, y - 12, 4, 12);
      c.fillStyle = "#2f8463";
      for (let k = 0; k < 3; k++) { const top = y - 10 - t + k * t * 0.27, half = t * (0.17 + k * 0.08); c.beginPath(); c.moveTo(x, top); c.lineTo(x + half, top + t * 0.46); c.lineTo(x - half, top + t * 0.46); c.fill(); }
    });
    ground(0); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fillStyle = "#06402d"; c.fill();
    c.lineJoin = "round";
    ground(ROAD / 2); c.strokeStyle = "#3a4147"; c.lineWidth = ROAD; c.stroke();
    ground(ROAD / 2); c.strokeStyle = "#ffc72c"; c.lineWidth = 3.5; c.setLineDash([24, 20]); c.stroke(); c.setLineDash([]);
    drawTruck();
  }

  function frame(t) {
    raf = 0;
    let left = Math.min(0.05, (t - last) / 1000 || 0.016), busy = false; last = t;
    while (left > 0) { busy = update(Math.min(left, 1 / 120)) || busy; left -= 1 / 120; }
    draw();
    if (busy) wake();
  }
  const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

  // Drawing
  let pen = null;
  const point = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: clampY(e.clientY - r.top) }; };
  cv.addEventListener("pointerdown", (e) => { pen = point(e); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => {
    if (!pen) return;
    const q = point(e), a = Math.min(pen.x, q.x), b = Math.max(pen.x, q.x);
    for (let i = Math.max(0, Math.floor(a / STEP)); i <= Math.min(goal.length - 1, Math.ceil(b / STEP)); i++) {
      const k = b - a < 1 ? 1 : Math.max(0, Math.min(1, (i * STEP - pen.x) / (q.x - pen.x)));
      goal[i] = pen.y + (q.y - pen.y) * k;
    }
    smooth(3); pen = q; wake();
  });
  const lift = () => { if (pen) { pen = null; smooth(24); wake(); } };
  cv.addEventListener("pointerup", lift);
  cv.addEventListener("pointercancel", lift);

  // Buttons
  const btn = (id, fn) => document.getElementById(id).addEventListener("click", fn);
  const label = () => { document.getElementById("drive").textContent = driving ? "Stop truck" : "Start truck"; };
  btn("hill", () => { bump(W * (0.15 + Math.random() * 0.75), H * 0.2, Math.max(55, W * 0.05)); wake(); });
  btn("flat", () => { goal.fill(base()); wake(); });
  btn("drive", () => { driving = !driving; label(); last = performance.now(); wake(); });
  label();
  document.getElementById("roadControls").hidden = false;

  new ResizeObserver(() => { resize(); wake(); }).observe(cv);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = performance.now(); wake(); } }).observe(cv);
  if (document.fonts) document.fonts.ready.then(() => W && draw());
  resize(); wake();
})();
