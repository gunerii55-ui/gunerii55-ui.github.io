/* LivingPlan Public Interactive 60fps Photorealistic 3D Floorplan Demo */
(() => {
  const ROOMS = [
    { id: "living", name: "Living Room", box: [0.080, 0.338, 0.340, 0.875] },
    { id: "kitchen", name: "Kitchen", box: [0.080, 0.098, 0.338, 0.338] },
    { id: "hallway", name: "Entry Hall", box: [0.338, 0.098, 0.495, 0.422] },
    { id: "kids", name: "Kids Room", box: [0.556, 0.422, 0.766, 0.875] },
    { id: "master", name: "Master Bedroom", box: [0.766, 0.328, 0.968, 0.875] },
    { id: "study", name: "Study Room", box: [0.340, 0.422, 0.556, 0.875] },
    { id: "corridor", name: "Corridor", box: [0.495, 0.328, 0.766, 0.422] },
    { id: "main_bath", name: "Main Bath", box: [0.594, 0.098, 0.834, 0.328] },
    { id: "master_bath", name: "Master Bath", box: [0.834, 0.098, 0.968, 0.328] },
    { id: "wc", name: "Guest WC", box: [0.495, 0.098, 0.594, 0.328] },
  ];

  const BALCONIES = [
    [0.018, 0.102, 0.080, 0.352],
    [0.080, 0.875, 0.432, 0.965],
  ];

  const STOVE_POT = [0.146, 0.175];
  const AC_POS = [0.104, 0.420];
  const ROBOVAC_POS = [0.476, 0.222];

  const el = (id) => document.getElementById(id);
  const canvas = el("fx-canvas");
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const roomAlpha = Object.fromEntries(
    ROOMS.map((r) => [r.id, r.id === "living" || r.id === "kitchen" || r.id === "hallway" ? 1 : 0])
  );
  const roomTarget = Object.fromEntries(ROOMS.map((r) => [r.id, roomAlpha[r.id]]));

  const fxAlpha = {
    stove: 1.0,
    fridge: 1.0,
    acCool: 1.0,
    acHeat: 0.0,
    radiators: 1.0,
    tv: 1.0,
  };

  const SOURCES = {
    day: "./assets/base_day.jpg",
    nightOff: "./assets/base_night_off.jpg",
    nightOn: "./assets/base_night_on.jpg",
    stove: "./assets/layer_stove.webp",
    fridge: "./assets/layer_fridge.webp",
    ac: "./assets/layer_ac.webp",
    tv: "./assets/layer_tv.webp",
    radiators: "./assets/layer_radiators.webp",
  };

  const imgs = {};
  const totalCount = Object.keys(SOURCES).length;
  let loadedCount = 0;

  for (const [key, src] of Object.entries(SOURCES)) {
    const img = new Image();
    img.onload = () => {
      loadedCount += 1;
      if (loadedCount === totalCount) requestAnimationFrame(loop);
    };
    img.src = src;
    imgs[key] = img;
  }

  function stepEase(current, target, dt, speed = 2.4) {
    if (Math.abs(target - current) < 0.002) return target;
    const maxDelta = speed * dt;
    if (target > current) return Math.min(target, current + maxDelta);
    return Math.max(target, current - maxDelta);
  }

  function drawGlassPill(x, y, text, dotColor) {
    ctx.save();
    ctx.font = "600 12px system-ui, -apple-system, sans-serif";
    const m = ctx.measureText(text);
    const w = m.width + 28;
    const h = 23;
    ctx.fillStyle = "rgba(8, 12, 22, 0.72)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(x + 11, y + h / 2, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(248, 250, 252, 0.92)";
    ctx.fillText(text, x + 20, y + 15.5);
    ctx.restore();
  }

  function drawSteamWisps(cx, cy, t, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const count = 5;
    for (let i = 0; i < count; i++) {
      const ph = ((reducedMotion ? 0.35 : t * 0.24) + i / count) % 1;
      const envelope = Math.sin(ph * Math.PI);
      const x = cx + Math.sin(ph * 4.5 + i * 1.4) * (5 + ph * 8);
      const y = cy - ph * 34;
      const rad = 11 + ph * 19;
      const op = 0.062 * envelope * alpha;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, `rgba(240, 246, 255, ${op.toFixed(4)})`);
      grad.addColorStop(0.55, `rgba(225, 238, 255, ${(op * 0.45).toFixed(4)})`);
      grad.addColorStop(1, "rgba(225, 238, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAcCoolVapor(ax, ay, t, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const count = 6;
    for (let i = 0; i < count; i++) {
      const ph = ((reducedMotion ? 0.45 : t * 0.22) + i / count) % 1;
      const envelope = Math.sin(ph * Math.PI);
      const x = ax + 14 + ph * 118;
      const y = ay + Math.sin(ph * 3.8 + i * 1.7) * (6 + ph * 14);
      const rad = 22 + ph * 42;
      const op = 0.052 * envelope * alpha;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, rad);
      grad.addColorStop(0, `rgba(215, 242, 255, ${op.toFixed(4)})`);
      grad.addColorStop(0.55, `rgba(180, 228, 255, ${(op * 0.4).toFixed(4)})`);
      grad.addColorStop(1, "rgba(180, 228, 255, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAcHeatGlow(ax, ay, t, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const breath = reducedMotion ? 1.0 : 0.9 + 0.1 * Math.sin(t * 1.8);
    const rad = 92;
    const op = 0.135 * alpha * breath;
    const grad = ctx.createRadialGradient(ax + 14, ay, 4, ax + 34, ay, rad);
    grad.addColorStop(0, `rgba(255, 165, 86, ${op.toFixed(4)})`);
    grad.addColorStop(0.5, `rgba(255, 128, 52, ${(op * 0.45).toFixed(4)})`);
    grad.addColorStop(1, "rgba(255, 128, 52, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(ax + 24, ay, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  let prevMs = performance.now();
  let autoClock = 0;

  function loop(nowMs) {
    const dt = Math.min(0.05, (nowMs - prevMs) / 1000);
    prevMs = nowMs;
    const t = nowMs / 1000;
    const W = canvas.width;
    const H = canvas.height;

    if (el("fx-auto").checked) {
      autoClock += dt;
      const cycle = autoClock % 7.0;
      const openDesired = cycle > 1.0 && cycle < 5.0;
      if (el("fx-fridge").checked !== openDesired) {
        el("fx-fridge").checked = openDesired;
      }
    }

    fxAlpha.stove = stepEase(fxAlpha.stove, el("fx-stove").checked ? 1 : 0, dt);
    fxAlpha.fridge = stepEase(fxAlpha.fridge, el("fx-fridge").checked ? 1 : 0, dt);
    fxAlpha.acCool = stepEase(fxAlpha.acCool, el("fx-ac-cool").checked ? 1 : 0, dt);
    fxAlpha.acHeat = stepEase(fxAlpha.acHeat, el("fx-ac-heat").checked ? 1 : 0, dt);
    fxAlpha.radiators = stepEase(fxAlpha.radiators, el("fx-radiators").checked ? 1 : 0, dt);
    fxAlpha.tv = stepEase(fxAlpha.tv, el("fx-tv").checked ? 1 : 0, dt);

    const baseImg = el("fx-night").checked ? imgs.nightOff : imgs.day;
    ctx.drawImage(baseImg, 0, 0, W, H);

    for (const r of ROOMS) {
      roomAlpha[r.id] += (roomTarget[r.id] - roomAlpha[r.id]) * Math.min(1, dt * 8);
      if (roomAlpha[r.id] < 0.01) continue;
      const [x0n, y0n, x1n, y1n] = r.box;
      ctx.save();
      ctx.globalAlpha = roomAlpha[r.id];
      ctx.beginPath();
      ctx.rect(x0n * W - 3, y0n * H - 3, (x1n - x0n) * W + 6, (y1n - y0n) * H + 6);
      ctx.clip();
      ctx.drawImage(imgs.nightOn, 0, 0, W, H);
      ctx.restore();
    }

    if (fxAlpha.radiators > 0.01) {
      const breath = reducedMotion ? 1.0 : 0.89 + 0.11 * Math.sin(t * 1.4);
      ctx.save();
      ctx.globalAlpha = fxAlpha.radiators * breath;
      ctx.drawImage(imgs.radiators, 0, 0, W, H);
      ctx.restore();
    }

    if (fxAlpha.tv > 0.01) {
      const flicker = reducedMotion ? 1.0 : 0.92 + 0.08 * (0.6 * Math.sin(t * 3.7) + 0.4 * Math.cos(t * 6.3));
      ctx.save();
      ctx.globalAlpha = fxAlpha.tv * flicker;
      ctx.drawImage(imgs.tv, 0, 0, W, H);
      ctx.restore();
    }

    if (fxAlpha.acCool > 0.01) {
      ctx.save();
      ctx.globalAlpha = fxAlpha.acCool;
      ctx.drawImage(imgs.ac, 0, 0, W, H);
      ctx.restore();
      drawAcCoolVapor(AC_POS[0] * W, AC_POS[1] * H, t, fxAlpha.acCool);
    }
    if (fxAlpha.acHeat > 0.01) {
      drawAcHeatGlow(AC_POS[0] * W, AC_POS[1] * H, t, fxAlpha.acHeat);
    }

    if (fxAlpha.stove > 0.01) {
      const shimmer = reducedMotion ? 1.0 : 0.94 + 0.06 * (0.65 * Math.sin(t * 7.2) + 0.35 * Math.cos(t * 11.4));
      ctx.save();
      ctx.globalAlpha = fxAlpha.stove * shimmer;
      ctx.drawImage(imgs.stove, 0, 0, W, H);
      ctx.restore();
      drawSteamWisps(STOVE_POT[0] * W, STOVE_POT[1] * H, t, fxAlpha.stove);
    }

    if (fxAlpha.fridge > 0.01) {
      ctx.save();
      ctx.globalAlpha = fxAlpha.fridge;
      ctx.drawImage(imgs.fridge, 0, 0, W, H);
      ctx.restore();
    }

    if (el("fx-robovac").checked) {
      const vx = ROBOVAC_POS[0] * W;
      const vy = ROBOVAC_POS[1] * H;
      const p = reducedMotion ? 0.85 : 0.65 + 0.35 * Math.sin(t * 3.0);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(vx, vy, 0, vx, vy, 13);
      g.addColorStop(0, `rgba(56, 189, 248, ${(0.55 * p).toFixed(3)})`);
      g.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(vx, vy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (el("fx-rain").checked) {
      ctx.save();
      ctx.strokeStyle = "rgba(186, 224, 255, 0.28)";
      ctx.lineWidth = 1;
      for (const [bx0n, by0n, bx1n, by1n] of BALCONIES) {
        const bx0 = bx0n * W;
        const by0 = by0n * H;
        const bw = (bx1n - bx0n) * W;
        const bh = (by1n - by0n) * H;
        for (let i = 0; i < 24; i++) {
          const prog = ((reducedMotion ? 0.4 : t * 1.9) + i * 0.137) % 1;
          const rx = bx0 + ((i * 41) % Math.max(8, bw - 8)) + 4 - prog * 10;
          const ry = by0 + prog * (bh - 10) + 2;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 3.5, ry + 9);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    const pills = [];
    if (fxAlpha.stove > 0.35) pills.push(["Stove Active", "#60a5fa"]);
    if (fxAlpha.fridge > 0.35) pills.push(["Fridge Door Open", "#93c5fd"]);
    if (fxAlpha.acCool > 0.35) pills.push(["AC Cool 22°C", "#38bdf8"]);
    else if (fxAlpha.acHeat > 0.35) pills.push(["AC Heat 25°C", "#fb923c"]);
    if (fxAlpha.tv > 0.35) pills.push(["Living TV On", "#818cf8"]);
    if (fxAlpha.radiators > 0.35) pills.push(["Kombi 54°C", "#f59e0b"]);
    if (el("fx-rain").checked) pills.push(["Rain Sensor", "#7dd3fc"]);

    let px = 18;
    const py = 18;
    for (const [label, col] of pills) {
      drawGlassPill(px, py, label, col);
      ctx.save();
      ctx.font = "600 12px system-ui, -apple-system, sans-serif";
      px += ctx.measureText(label).width + 36;
      ctx.restore();
    }

    requestAnimationFrame(loop);
  }

  canvas.addEventListener("click", (e) => {
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    for (const room of ROOMS) {
      const [x0, y0, x1, y1] = room.box;
      if (nx >= x0 && nx <= x1 && ny >= y0 && ny <= y1) {
        roomTarget[room.id] = roomTarget[room.id] > 0.5 ? 0 : 1;
        break;
      }
    }
  });

  el("fx-ac-cool").addEventListener("change", () => {
    if (el("fx-ac-cool").checked) el("fx-ac-heat").checked = false;
  });
  el("fx-ac-heat").addEventListener("change", () => {
    if (el("fx-ac-heat").checked) el("fx-ac-cool").checked = false;
  });

  el("btn-all-on").addEventListener("click", () => {
    for (const r of ROOMS) roomTarget[r.id] = 1;
  });
  el("btn-all-off").addEventListener("click", () => {
    for (const r of ROOMS) roomTarget[r.id] = 0;
  });

  el("btn-copy-docker")?.addEventListener("click", async () => {
    const cmd = el("docker-cmd")?.textContent || "docker compose up -d";
    try {
      await navigator.clipboard.writeText(cmd);
      el("btn-copy-docker").textContent = "Copied!";
      setTimeout(() => { el("btn-copy-docker").textContent = "Copy Command"; }, 1800);
    } catch {
      el("btn-copy-docker").textContent = "docker compose up -d";
    }
  });
})();
