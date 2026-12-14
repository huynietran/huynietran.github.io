/* Pixel-art helpers: every sprite on the site is drawn here as crisp SVG.
   Shapes are rasterised on a tiny grid so they look like handheld sprites. */
(function () {
  const K = "#202028"; // outline

  /* ---------- colour + random utils ---------- */
  function mix(hex, t) { // t>0 lighten, t<0 darken
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const T = t > 0 ? 255 : 0, a = Math.abs(t);
    r = Math.round(r + (T - r) * a); g = Math.round(g + (T - g) * a); b = Math.round(b + (T - b) * a);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function hsl(h, s, l) {
    s /= 100; l /= 100;
    const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return "#" + ((1 << 24) | (f(0) << 16) | (f(8) << 8) | f(4)).toString(16).slice(1);
  }
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- grid -> svg ---------- */
  function svg(g, cls = "px") {
    const h = g.length, w = g[0].length; let out = "";
    for (let y = 0; y < h; y++) {
      let x = 0;
      while (x < w) {
        const c = g[y][x]; if (!c) { x++; continue; }
        let x2 = x + 1; while (x2 < w && g[y][x2] === c) x2++;
        out += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1.02" fill="${c}"/>`;
        x = x2;
      }
    }
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
  }
  function raster(w, h, fn) {
    const g = [];
    for (let y = 0; y < h; y++) { const row = []; for (let x = 0; x < w; x++) row.push(fn(x + 0.5, y + 0.5) || null); g.push(row); }
    return g;
  }
  function outline(g, col = K) {
    const o = g.map(r => r.slice());
    for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) {
      if (g[y][x]) continue;
      if ((g[y - 1] && g[y - 1][x]) || (g[y + 1] && g[y + 1][x]) || g[y][x - 1] || g[y][x + 1]) o[y][x] = col;
    }
    return o;
  }
  const draw = (w, h, fn) => svg(outline(raster(w, h, fn)));

  /* ---------- menu icons ---------- */
  const icons = {
    ball: () => draw(16, 16, (x, y) => {
      const dx = x - 8, dy = y - 8, d = Math.hypot(dx, dy);
      if (d > 6.6) return null;
      if (Math.abs(dy) < 1 || (d < 2.8 && d > 1.7)) return K;
      if (d <= 1.7) return "#f8f8f8";
      if (dy < 0) return (dx < -1.5 && dy < -3 && d < 5.4) ? "#ff9a9a" : (d > 5.2 && dx > 1 ? "#b01c28" : "#e8323a");
      return d > 5.2 && dx > 1 ? "#b8b8c8" : "#f4f4f8";
    }),
    dex: () => draw(16, 16, (x, y) => {
      if (x < 3 || x > 13 || y < 1 || y > 15) return null;
      if ((x < 4 || x > 12) && (y < 2 || y > 14)) return null;
      if (x > 5 && x < 11 && y > 3 && y < 8) return (x < 6.6 || y < 4.6) ? "#9a2848" : "#fbc4d4";
      const d = Math.hypot(x - 8, y - 11.5);
      if (d < 2.1) return d < 1 ? "#ff9ab8" : "#6a1830";
      return (x > 12 || y > 14) ? "#b02850" : "#ec4c7c";
    }),
    bag: () => draw(16, 16, (x, y) => {
      const hd = Math.hypot(x - 8, y - 6.5);
      if (y < 6 && hd > 3 && hd < 4.6) return "#b01828";
      if (y < 5.5 || y > 15 || x < 2 || x > 14) return null;
      if ((x < 3 || x > 13) && (y < 6.5 || y > 14)) return null;
      if (x > 7 && x < 9 && y > 8 && y < 11) return "#f8f8f8";
      if (y < 9) return y > 8 ? "#8a1020" : "#f24a58";
      return (x > 12.5 || y > 14) ? "#b01828" : "#e02838";
    }),
    card: () => draw(16, 16, (x, y) => {
      if (x < 1 || x > 15 || y < 3 || y > 13) return null;
      if (x > 9.5 && x < 14 && y > 5 && y < 11.5) {
        const hd = Math.hypot(x - 11.75, y - 7.4);
        if (hd < 1.4) return "#9a4a10";
        if (y > 9.6 && Math.abs(x - 11.75) < 1.9) return "#9a4a10";
        return "#fff2d8";
      }
      if (x > 2.5 && x < 8.5 && ((y > 5 && y < 6) || (y > 8 && y < 9) || (y > 10.5 && y < 11.5 && x < 6.5))) return "#fff2d8";
      return y > 12 ? "#c86e10" : "#f8a038";
    }),
    book: () => draw(16, 16, (x, y) => {
      if (x < 1 || x > 15 || y < 3 || y > 14) return null;
      if (y > 12.5) return "#5a48b8";
      if (x > 7.4 && x < 8.6) return "#5a48b8";
      if (y < 3.6 && (x < 2 || x > 14)) return null;
      if (Math.floor(y) % 2 === 0 && y > 5 && y < 12 && ((x > 2.5 && x < 6.8) || (x > 9.2 && x < 13.5))) return "#a898f0";
      return x < 8 ? "#e4dcff" : "#f6f2ff";
    }),
    gear: () => draw(16, 16, (x, y) => {
      if (Math.hypot(x - 8, y - 8) > 7) return null;
      if (x < 3 || x > 13 || y < 1 || y > 15) return null;
      if (Math.abs(y - 8) < 0.6) return "#1a7a44";
      const top = y < 8, sx = x > 4.5 && x < 11.5 && (top ? y > 2.5 && y < 6.5 : y > 9.5 && y < 13.5);
      if (sx) return "#c8f8d8";
      return (x > 12) ? "#28a058" : "#4cd084";
    }),
    x: () => draw(12, 12, (x, y) => {
      const dx = x - 6, dy = y - 6;
      if (Math.abs(dx) > 4.6 || Math.abs(dy) > 4.6) return null;
      if (Math.abs(dx - dy) < 1.3 || Math.abs(dx + dy) < 1.3) return dy > 1 ? "#c81818" : "#ff4040";
      return null;
    })
  };
  icons.options = icons.gear;

  /* ---------- bag item icons (tinted) ---------- */
  const items = {
    disc: c => draw(16, 16, (x, y) => {
      const dx = x - 8, dy = y - 8, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (d > 6.5 || d < 1.3) return null;
      if (d < 2.4) return "#e8e8f0";
      if (a < -1.6 && a > -2.6 && d > 3) return mix(c, 0.55);
      return d > 5.5 ? mix(c, -0.25) : c;
    }),
    potion: c => draw(16, 16, (x, y) => {
      if (y > 1 && y < 3 && x > 6 && x < 10) return "#8a6248";
      if (y >= 3 && y < 6 && x > 6.5 && x < 9.5) return "#dce6f0";
      const d = Math.hypot(x - 8, y - 10.5);
      if (d > 4.8) return null;
      if (y < 8) return "#e8f0f8";
      if (Math.hypot(x - 6.2, y - 9.6) < 1) return "#ffffff";
      return d > 3.8 && x > 8 ? mix(c, -0.3) : c;
    }),
    gear: c => draw(16, 16, (x, y) => {
      const dx = x - 8, dy = y - 8, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const R = Math.cos(a * 8) > 0 ? 6.6 : 5;
      if (d > R || d < 1.8) return null;
      return d < 3.2 ? mix(c, -0.3) : (dy < -2 ? mix(c, 0.3) : c);
    }),
    key: c => draw(16, 16, (x, y) => {
      const d = Math.hypot(x - 5, y - 6);
      if (d < 3.6 && d > 1.4) return y < 5 ? mix(c, 0.35) : c;
      if (y > 5 && y < 7.4 && x > 7.5 && x < 14.5) return c;
      if (x > 10 && x < 12 && y >= 7.4 && y < 10) return mix(c, -0.2);
      if (x > 13 && x < 14.6 && y >= 7.4 && y < 11) return mix(c, -0.2);
      return null;
    }),
    medal: c => draw(16, 16, (x, y) => {
      if (y < 7 && ((x > 4 && x < 7 && y > 1) || (x > 9 && x < 12 && y > 1))) return x < 8 ? "#3a70d8" : "#d83a48";
      const d = Math.hypot(x - 8, y - 10.5);
      if (d > 4.5) return null;
      return d < 2 ? mix(c, 0.45) : (y > 12 ? mix(c, -0.25) : c);
    }),
    berry: c => draw(16, 16, (x, y) => {
      if (y < 5 && x > 7 && x < 12 && y > 1.5 && Math.abs((x - 9.5) - (y - 3) * 0.6) < 1.5) return "#48a848";
      const d = Math.hypot(x - 8, y - 9.5);
      if (d > 5.3) return null;
      if (Math.hypot(x - 6, y - 7.5) < 1.2) return "#ffffff";
      return d > 4.2 && x > 8 ? mix(c, -0.3) : c;
    }),
    chip: c => draw(16, 16, (x, y) => {
      const pin = (x > 2 && x < 14 && Math.floor(x) % 2 === 1);
      if (y > 2 && y < 4 && pin) return "#c8c8d0";
      if (y > 12 && y < 14 && pin) return "#c8c8d0";
      if (x > 2 && x < 14 && y >= 4 && y <= 12) return (x > 5 && x < 11 && y > 6 && y < 10) ? mix(c, 0.4) : c;
      return null;
    }),
    scroll: c => draw(16, 16, (x, y) => {
      if (x < 2 || x > 14 || y < 3 || y > 13) return null;
      if (x < 4 || x > 12) return mix(c, -0.2);
      if (Math.floor(y) % 2 === 0 && y > 5 && y < 12 && x > 5 && x < 11) return mix(c, -0.35);
      return "#f8f0d8";
    })
  };

  /* ---------- badges ---------- */
  function inPoly(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  const shapes = {
    circle: (dx, dy) => Math.hypot(dx, dy) < 1,
    diamond: (dx, dy) => Math.abs(dx) * 0.85 + Math.abs(dy) < 1,
    hex: (dx, dy) => Math.max(Math.abs(dx) * 0.866 + Math.abs(dy) * 0.5, Math.abs(dy)) < 0.95,
    shield: (dx, dy) => Math.abs(dx) < 0.85 && dy > -0.9 && (dy < 0.1 || Math.abs(dx) < 0.85 * (1 - (dy - 0.1) / 0.9)),
    star: (dx, dy) => { const a = Math.atan2(dy, dx) + Math.PI / 2, r = Math.hypot(dx, dy); return r < 0.5 + 0.5 * Math.pow(Math.abs(Math.cos(a * 2.5)), 2.2); },
    drop: (dx, dy) => Math.hypot(dx, dy - 0.25) < 0.72 || (dy < 0.25 && Math.abs(dx) < (dy + 1) * 0.6),
    bolt: (dx, dy) => inPoly(dx, dy, [[0.25, -1], [-0.65, 0.15], [-0.05, 0.15], [-0.3, 1], [0.65, -0.2], [0.05, -0.2], [0.45, -1]]),
    leaf: (dx, dy) => { const u = (dx + dy) / 1.41, v = (dx - dy) / 1.41; return (u * u) / 1 + (v * v) / 0.3 < 1; }
  };
  function badge(shape, color, empty) {
    const S = 20, R = 8.6, f = shapes[shape] || shapes.circle;
    const g = raster(S, S, (x, y) => {
      const dx = (x - S / 2) / R, dy = (y - S / 2) / R;
      if (!f(dx, dy)) return null;
      if (empty) return "#3c4450";
      const inner = f(dx * 1.35, dy * 1.35);
      if (!inner) return dy < 0 ? mix(color, 0.2) : mix(color, -0.35);
      if (dx < -0.1 && dy < -0.1 && f(dx * 1.9 + 0.35, dy * 1.9 + 0.35)) return mix(color, 0.6);
      return color;
    });
    return svg(outline(g, empty ? "#262c34" : K));
  }

  /* ---------- generated critters (one per experience / project) ---------- */
  function critter(seed, opts = {}) {
    const r = rng(hash(seed));
    const W = 16, H = 16, hue = Math.floor(r() * 360);
    let base = hsl(hue, 55 + r() * 20, 60), dark = hsl(hue, 50, 40), light = hsl(hue, 75, 80);
    let belly = hsl((hue + 40) % 360, 60, 84);
    if (opts.mono) { // single-colour silhouette with glowing eyes (title screen)
      base = opts.mono; belly = opts.mono;
      dark = mix(opts.mono, opts.mono > "#8" ? -0.18 : 0.12);
      light = mix(opts.mono, opts.mono > "#8" ? 0.5 : 0.25);
    }
    const wx = 0.7 + r() * 0.5, wy = 0.55 + r() * 0.5;
    let g = Array.from({ length: H }, () => Array(W).fill(0));
    for (let y = 2; y < H - 1; y++) for (let x = 1; x < 8; x++) {
      const dx = (7.5 - x) / 7, dy = Math.abs(y - 8.5) / 7;
      if (r() < 1.05 - dx * wx - dy * wy) g[y][x] = 1;
    }
    const get = (x, y) => (y < 0 || y >= H || x < 0 || x >= W) ? 0 : g[y][x < 8 ? x : 15 - x];
    for (let pass = 0; pass < 2; pass++) {
      const n = g.map(row => row.slice());
      for (let y = 0; y < H; y++) for (let x = 0; x < 8; x++) {
        let c = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) c += get(x + i, y + j);
        if (g[y][x] && c < 3) n[y][x] = 0;
        if (!g[y][x] && c >= 5) n[y][x] = 1;
      }
      g = n;
    }
    // ears / horns
    if (r() < 0.6) { let top = g.findIndex(row => row.slice(0, 8).some(Boolean)); const ex = 3 + Math.floor(r() * 3);
      if (top > 1) { g[top - 1][ex] = 1; if (r() < 0.5 && top > 2) g[top - 2][ex] = 1; } }
    for (let y = 0; y < H; y++) for (let x = 0; x < 8; x++) g[y][15 - x] = g[y][x];
    // eyes
    const top = g.findIndex(row => row.some(Boolean));
    let ey = Math.min(H - 4, top + 2 + Math.floor(r() * 2)), ex = 5 + Math.floor(r() * 2);
    while (ey < H - 3 && !g[ey][ex]) ey++;
    g[ey][ex] = 2; g[ey][15 - ex] = 2;
    if (g[ey + 1][ex]) { g[ey + 1][ex] = 2; g[ey + 1][15 - ex] = 2; }
    // paint
    const col = raster(W, H, (x, y) => {
      x = Math.floor(x); y = Math.floor(y);
      const v = g[y][x]; if (!v) return null;
      if (v === 2) return opts.eye || K;
      if (!g[y + 1] || !g[y + 1][x]) return dark;
      if (!g[y - 1] || !g[y - 1][x]) return x < 8 ? light : base;
      if (Math.abs(x - 7.5) < 2.6 && y > ey + 2) return belly;
      if (x > 11 && (!g[y][x + 1])) return dark;
      return base;
    });
    return svg(outline(col, opts.line || K), "px critter");
  }

  /* ---------- trainer avatar (mirrored half-map) ---------- */
  function avatar(colors) {
    const pal = {
      k: K, c: colors.cap || "#e8403c", C: mix(colors.cap || "#e8403c", -0.3), w: "#f8f8f8",
      h: colors.hair || "#3a2a1c", s: "#f8c8a0", S: "#d89870", e: K,
      j: colors.jacket || "#3a6fd8", J: mix(colors.jacket || "#3a6fd8", -0.3), p: "#2a3450", b: "#383838"
    };
    const half = [
      "......kk", "....kkcc", "...kcccc", "..kccccw", "..kCcccw", ".kkkkkkk",
      "..khhsss", "..khseSs", "..khsess", "...kssss", "....kkss", "...kjjkk",
      "..kjjjjw", ".kjjjjjw", ".kJkjjjw", ".kskJjjw", ".kskpppp", "..kpppkk",
      "..kpppk.", "..kbbbk.", "..kkkkk."
    ];
    const g = half.map(row => { const l = row.split(""); return [...l, ...l.slice().reverse()].map(ch => ch === "." ? null : pal[ch]); });
    return svg(g, "px avatar");
  }

  window.PX = { icons, items, badge, critter, avatar, hash, mix, hsl };
})();
