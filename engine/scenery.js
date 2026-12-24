/* ============================================================
   SCENERY: sky, stars, ridges and weather.
   All colours come from the theme files.
   ============================================================ */

const Scenery = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (s) => document.querySelector(s);
  const W = 1600, H = 1000;

  /* Same numbers every time, so the mountain never changes shape */
  const random = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* Roughens a line of points by repeated midpoint displacement */
  function roughen(points, rounds, amount, rnd) {
    for (let r = 0; r < rounds; r++) {
      const out = [points[0]];
      for (let i = 1; i < points.length; i++) {
        const [ax, ay] = points[i - 1], [bx, by] = points[i];
        const d = Math.hypot(bx - ax, by - ay) * amount;
        out.push([(ax + bx) / 2 + (rnd() - 0.5) * d, (ay + by) / 2 + (rnd() - 0.5) * d], points[i]);
      }
      points = out;
    }
    return points;
  }
  const path = (pts) => "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z";
  const closed = (pts) => [...pts, [W + 200, H * 3], [-200, H * 3]];

  function drawRidges() {
    const svg = $(".ridges");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMax slice");

    const far = roughen([[-200, 640], [120, 520], [330, 610], [560, 500], [760, 600], [1300, 560], [1480, 470], [1800, 620]], 5, 0.26, random(11));

    /* The peak: left slope catches the light, right slope is in shade */
    const rnd = random(29);
    const top = [985, 130];
    const left = roughen([[130, 1010], [430, 720], [610, 610], [790, 350], [880, 285], top], 5, 0.2, rnd);
    const right = roughen([top, [1070, 265], [1160, 330], [1330, 600], [1500, 690], [1830, 1010]], 5, 0.2, rnd);
    const spine = roughen([top, [1005, 260], [950, 400], [1040, 560], [940, 740], [1010, 1010]], 4, 0.25, rnd);
    const light = [...left, ...spine, [1010, H * 3], [130, H * 3]];
    const shade = [...right, [1830, H * 3], [1010, H * 3], ...[...spine].reverse()];

    /* Snow: the top of each face, ending in ragged gullies */
    const snowOn = (edge, line, seed) => {
      const pick = random(seed);
      const outer = edge.filter((p) => p[1] < line), inner = spine.filter((p) => p[1] < line + 30);
      const a = inner[inner.length - 1], b = edge === left ? outer[0] : outer[outer.length - 1];
      let teeth = [a], t = 0, down = true;
      while ((t += 0.07 + pick() * 0.13) < 0.95) {
        const depth = down ? 18 + pick() ** 2 * 150 : -(12 + pick() * 46);
        teeth.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + depth]);
        down = !down;
      }
      teeth = roughen([...teeth, b], 3, 0.24, pick);
      return edge === left ? [...outer, ...inner, ...teeth] : [...outer, ...teeth.reverse(), ...inner.reverse()];
    };

    const mid = roughen([[-200, 800], [180, 690], [420, 790], [700, 830], [1010, 770], [1280, 820], [1530, 700], [1800, 790]], 5, 0.22, random(5));
    const near = roughen([[-200, 900], [240, 930], [560, 890], [900, 950], [1260, 900], [1800, 930]], 5, 0.18, random(83));

    const layer = (name, drop, inner) => `<g class="ridge" data-drop="${drop}">${inner}</g>`;
    svg.innerHTML =
      layer("far", 120, `<path class="r-far" d="${path(closed(far))}"/>`) +
      layer("peak", 900, `<path class="r-shade" d="${path(shade)}"/><path class="r-light" d="${path(light)}"/><path class="r-snow" d="${path(snowOn(left, 390, 17))}"/><path class="r-snow-shade" d="${path(snowOn(right, 330, 64))}"/>`) +
      layer("mid", 420, `<path class="r-mid" d="${path(closed(mid))}"/>`) +
      layer("near", 380, `<path class="r-near" d="${path(closed(near))}"/>`);
  }

  function drawStars() {
    const c = $(".stars"), rnd = random(7), dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    const g = c.getContext("2d");
    g.scale(dpr, dpr);
    const n = Math.round((innerWidth * innerHeight) / 6500);
    for (let i = 0; i < n; i++) {
      const y = rnd() ** 1.5 * innerHeight * 0.8;
      g.globalAlpha = (0.25 + rnd() * 0.75) * (1 - y / innerHeight);
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(rnd() * innerWidth, y, 0.4 + rnd() ** 4 * 1.3, 0, 7); g.fill();
    }
  }

  /* p runs from 0 at the foot of the page to 1 at the top */
  function climb(p) {
    $(".sky-summit").style.opacity = p;
    $(".dim").style.opacity = Math.min(0.5, p * 9) * Math.min(1, Math.max(0, (1 - p) * 5));
    document.querySelectorAll(".ridge").forEach((g) => {
      g.setAttribute("transform", `translate(0 ${(g.dataset.drop * p).toFixed(1)})`);
    });
  }

  /* ---------- Weather ---------- */
  let flakes = [], kind = "none", colour = "#fff", frame = 0, last = 0, g, size = [0, 0];

  function readTheme() {
    const css = getComputedStyle(document.documentElement);
    const get = (n) => css.getPropertyValue(n).trim();
    kind = get("--weather") || "none";
    colour = get("--weather-color") || "#fff";
    const wide = Math.min(1, 0.35 + innerWidth / 2000);
    const amount = kind === "none" || calm.matches ? 0 : Math.min(200, parseFloat(get("--weather-amount")) || 0) * wide;
    flakes = Array.from({ length: Math.round(amount) }, () => ({
      x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7, w: Math.random() * 6.3,
    }));
    const c = $(".weather"), dpr = Math.min(devicePixelRatio || 1, 2);
    size = [innerWidth, innerHeight];
    c.width = size[0] * dpr; c.height = size[1] * dpr;
    g = c.getContext("2d"); g.scale(dpr, dpr);
    cancelAnimationFrame(frame);
    if (flakes.length) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  function tick(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    const [w, h] = size;
    g.clearRect(0, 0, w, h);
    g.fillStyle = g.strokeStyle = colour;
    for (const f of flakes) {
      f.w += dt;
      if (kind === "rain") {
        f.y += dt * (0.9 + f.z); f.x -= dt * 0.06;
        g.globalAlpha = 0.16 + f.z * 0.2; g.lineWidth = f.z * 1.3;
        g.beginPath(); g.moveTo(f.x * w, f.y * h); g.lineTo(f.x * w + 2 * f.z, f.y * h - 26 * f.z); g.stroke();
      } else {
        const up = kind === "embers" ? -1 : 1;
        f.y += up * dt * 0.045 * (0.5 + f.z); f.x += Math.sin(f.w * 0.7) * dt * 0.012;
        g.globalAlpha = kind === "embers" ? (0.35 + 0.35 * Math.sin(f.w * 3)) * f.z : 0.2 + f.z * 0.45;
        g.beginPath(); g.arc(f.x * w, f.y * h, f.z * 2.1, 0, 7); g.fill();
      }
      if (f.y > 1.04) { f.y = -0.03; f.x = Math.random(); }
      if (f.y < -0.04) { f.y = 1.03; f.x = Math.random(); }
      if (f.x < -0.02) f.x = 1.02;
    }
    frame = requestAnimationFrame(tick);
  }

  /* ---------- Contour-map card back, drawn once and reused ---------- */
  function contourSymbol() {
    const rnd = random(41), waves = [2, 3, 5].map((k) => [k, rnd() * 6.3, 0.17 / k]);
    let d = "";
    for (let ring = 1; ring <= 11; ring++) {
      const pts = [];
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const wobble = waves.reduce((s, [k, o, m]) => s + Math.sin(a * k + o + ring * 0.13) * m, 1);
        const r = ring * 8.2 * wobble;
        pts.push([58 + ring * 0.9 + Math.cos(a) * r * 0.86, 62 + ring * 2.4 + Math.sin(a) * r * 1.18]);
      }
      d += path(pts);
    }
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="contours" viewBox="0 0 120 206" preserveAspectRatio="xMidYMid slice"><path d="${d}" fill="none" stroke="currentColor" stroke-width=".9"/><path d="M58 55l6 10h-12z" fill="currentColor"/></symbol></svg>`;
  }

  drawRidges(); drawStars();
  document.body.insertAdjacentHTML("afterbegin", contourSymbol());
  let wait;
  addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(() => { drawStars(); readTheme(); }, 200); });
  calm.addEventListener("change", readTheme);

  return { climb, readTheme };
})();
