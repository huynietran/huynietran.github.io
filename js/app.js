/* Screens, navigation, sound. Content comes from data.js (window.TRAINER). */
(() => {
  "use strict";
  const D = window.TRAINER, X = window.PX;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const screen = $("#screen"), fadeEl = $("#fade");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T0 = Date.now();
  ["experience", "projects", "badges", "funFacts", "pockets", "about"].forEach(k => { if (!Array.isArray(D[k])) D[k] = []; });
  D.links = D.links || {};

  /* ---------- settings ---------- */
  const KEY = "pixel-portfolio-settings";
  const settings = Object.assign({ speed: "mid", sound: true, music: true, version: "black" },
    (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  const saveSettings = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* private mode */ } };
  const applyVersion = () => { document.body.dataset.version = settings.version; };
  applyVersion();
  window.Music.setEnabled(settings.music);

  /* ---------- small helpers ---------- */
  const TYPE_COLS = ["#f08030", "#6890f0", "#5cb850", "#e0a818", "#f05888", "#48b0c0", "#7860e0", "#a040a0", "#c03028", "#b89038", "#7888b0", "#e06848"];
  const typeColor = n => TYPE_COLS[X.hash(String(n).toLowerCase()) % TYPE_COLS.length];
  const type = n => `<span class="type" style="--t:${typeColor(n)}">${esc(n)}</span>`;
  const pad3 = n => String(n).padStart(3, "0");
  const two = n => String(n).padStart(2, "0");
  const playTime = () => { const s = Math.floor((Date.now() - T0) / 1000); return `${Math.floor(s / 60)}:${two(s % 60)}`; };
  const clock = () => { const d = new Date(); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
  const started = (() => {
    const [y, m, d] = String(D.adventureStarted || "").split("-").map(Number);
    return y ? new Date(y, (m || 1) - 1, d || 1).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—";
  })();
  const isShipped = p => /ship|done|live|complete|launch/i.test(p.status || "");
  const owned = D.projects.filter(isShipped).length;
  const sprite = (o, seed) => (o.image || o.logo) ? `<img class="shot" src="${esc(o.image || o.logo)}" alt="">` : X.critter(seed);
  const itemIcon = (it, pk) => (X.items[it.icon || pk.icon] || X.items.disc)(X.hsl(X.hash(it.name) % 360, 62, 56));
  const ext = (href, label) => href ? `<a class="pill" href="${esc(href)}" target="_blank" rel="noopener">${label} ↗</a>` : "";

  /* ---------- sound (tiny square-wave blips) ---------- */
  const SEQ = {
    move: [[1320, .03]], ok: [[988, .045], [1480, .07]], back: [[784, .045], [523, .07]],
    text: [[700, .02]], save: [[523, .08], [659, .08], [784, .08], [1047, .18]]
  };
  function beep(kind) {
    if (!settings.sound) return;
    try {
      const ac = window.Music.ctx();
      let t = ac.currentTime;
      for (const [f, d] of SEQ[kind]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "square"; o.frequency.value = f;
        g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .01); t += d;
      }
    } catch (e) { /* audio blocked */ }
  }

  /* ---------- chrome ---------- */
  const statusBar = () => `<header class="status"><span class="clock">${clock()}</span>
    <span class="ind" aria-hidden="true"><i>IR</i><i class="on">ONLINE</i><i>WIRELESS</i></span>
    <span class="sright"><button class="mus ${settings.music ? "" : "off"}" aria-label="Background music" aria-pressed="${settings.music}" title="Music on/off (M)">♪</button>
    <span class="batt" aria-hidden="true"><i></i></span></span></header>`;
  const bottomBar = (hint = "", back = true) => `<footer class="bottom"><p class="hint">${hint}</p>
    ${back ? `<button class="xbtn" data-back aria-label="Back">${X.icons.x()}</button>` : ""}</footer>`;

  /* ---------- typewriter dialog ---------- */
  let timers = [];
  function typer(el, text, done) {
    const ms = { slow: 45, mid: 22, fast: 6 }[settings.speed] || 22;
    let n = 0, id = null;
    const finish = () => { clearInterval(id); id = null; el.textContent = text; done && done(); };
    el.textContent = "";
    if (reduce) { finish(); return { skip() {}, get busy() { return false; } }; }
    id = setInterval(() => { n += 1; el.textContent = text.slice(0, n); if (n >= text.length) finish(); }, ms);
    timers.push(id);
    return { skip() { if (id) finish(); }, stop() { clearInterval(id); id = null; }, get busy() { return !!id; } };
  }
  /* fun fact values stay on one line: shrink a long one just enough to fit its box */
  function fitFacts() {
    $$(".fv", screen).forEach(v => {
      v.style.fontSize = "";
      let size = 1;
      // shrink step by step until the whole value fits (never below 60%)
      for (let n = 0; n < 6 && v.scrollWidth > v.clientWidth && size > 0.6; n++) {
        size = Math.max(0.6, size * Math.min(0.97, v.clientWidth / v.scrollWidth));
        v.style.fontSize = size + "em";
      }
    });
  }
  // refit whenever the fun fact boxes change width (window resize, layout change)
  const fitObs = "ResizeObserver" in window ? new ResizeObserver(() => fitFacts()) : null;
  function watchFacts() { const l = $(".facts", screen); if (fitObs && l) { fitObs.disconnect(); fitObs.observe(l); } }
  addEventListener("resize", () => setTimeout(fitFacts, 80));

  function dialog(box, lines, onEnd) {
    const txt = $(".dtext", box), nx = $(".dnext", box);
    let k = 0, t = null, end = onEnd;
    const line = () => { if (t) t.stop(); nx.hidden = true; t = typer(txt, lines[k], () => { nx.hidden = k >= lines.length - 1 && !end; }); };
    const advance = () => {
      if (t && t.busy) { t.skip(); return true; }
      if (k < lines.length - 1) { k++; beep("text"); line(); return true; }
      if (end) { const f = end; end = null; nx.hidden = true; f(); return true; }
      return false;
    };
    box.addEventListener("click", e => { if (!e.target.closest("a,button")) advance(); });
    line();
    return { advance, say(l, cb) { lines = l; k = 0; end = cb; line(); } };
  }

  /* ---------- list / grid navigation ---------- */
  function nav(els, { cols = 1, start = 0, onMove, onPick } = {}) {
    let i = -1;
    const set = (n, kb) => {
      if (!els.length) return;
      n = Math.max(0, Math.min(els.length - 1, n));
      if (n === i) return;
      if (kb) beep("move");
      const hadFocus = els.includes(document.activeElement);
      if (els[i]) els[i].classList.remove("sel");
      i = n; els[i].classList.add("sel");
      // keyboard focus always follows the highlight, so no stale focus ring is left behind
      if (kb || hadFocus) els[i].focus({ preventScroll: true });
      if (kb) els[i].scrollIntoView({ block: "nearest" });
      onMove && onMove(i);
    };
    els.forEach((el, k) => {
      el.addEventListener("mouseenter", () => set(k));
      el.addEventListener("focus", () => set(k));
      el.addEventListener("click", e => { if (e.target.closest(".oval")) return; set(k); beep("ok"); onPick && onPick(k); });
    });
    set(start);
    return {
      get i() { return i; }, set,
      key(k) {
        const c = i % cols;
        if (k === "up" && i - cols >= 0) set(i - cols, true);
        else if (k === "down" && i + cols < els.length) set(i + cols, true);
        else if (k === "left" && cols > 1 && c > 0) set(i - 1, true);
        else if (k === "right" && cols > 1 && c < cols - 1 && i + 1 < els.length) set(i + 1, true);
        else if (k === "ok") els[i].click();
        else return false;
        return true;
      }
    };
  }

  /* ---------- router ---------- */
  const ROUTES = { "": "landing", continue: "title", menu: "menu", experience: "party", projects: "dex", skills: "bag", about: "trainer", save: "save", options: "options" };
  let cur = {}, busy = false, lastMenu = 0, lastPocket = 0;

  function mount(view) {
    cur = view || {};
    const xb = $("[data-back]", screen);
    if (xb && !xb.dataset.wired) { xb.dataset.wired = "1"; xb.addEventListener("click", () => { beep("back"); back(); }); }
    const s = $(".sel", screen);
    if (s && !cur.noFocus) s.focus({ preventScroll: true });
  }
  function show(name, arg, flash) {
    busy = true;
    window.Music.play(name === "landing" || name === "title" ? "title" : "town");
    fadeEl.classList.toggle("flash", !!flash);
    fadeEl.classList.add("on");
    setTimeout(() => {
      timers.forEach(clearInterval); timers = [];
      screen.innerHTML = "";
      mount(VIEWS[name](arg));
      fadeEl.classList.remove("on");
      busy = false;
    }, reduce ? 0 : flash ? 450 : 170);
  }
  let flashNext = false;
  function go(h, flash) {
    if (location.hash.slice(1) === h) show(ROUTES[h], undefined, flash);
    else { flashNext = !!flash; location.hash = h; }
  }
  function back() {
    if (cur.back) return cur.back();
    const h = location.hash.slice(1);
    go(h === "continue" ? "" : h === "menu" ? "continue" : "menu");
  }
  addEventListener("hashchange", () => {
    const f = flashNext; flashNext = false;
    show(ROUTES[location.hash.slice(1)] || "landing", undefined, f);
  });

  /* music: ♪ button in the status bar, the landing-page toggle, Options, or the M key */
  function syncMusic() {
    window.Music.setEnabled(settings.music);
    $$(".mus").forEach(b => { b.classList.toggle("off", !settings.music); b.setAttribute("aria-pressed", settings.music); });
    $$(".land-mus").forEach(b => { b.textContent = `♪ MUSIC ${settings.music ? "ON" : "OFF"}`; });
    $$('.orow[data-k="music"] .oval').forEach((b, j) => b.classList.toggle("on", (j === 0) === settings.music));
  }
  function toggleMusic() { settings.music = !settings.music; saveSettings(); syncMusic(); }
  screen.addEventListener("click", e => { if (e.target.closest(".mus, .land-mus")) { e.stopPropagation(); toggleMusic(); } });
  document.addEventListener("keydown", e => { if ((e.key === "m" || e.key === "M") && !e.ctrlKey && !e.metaKey && !e.altKey) toggleMusic(); });

  const KEYMAP = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", Enter: "ok", " ": "ok", z: "ok", Z: "ok", Escape: "back", Backspace: "back", x: "back", X: "back" };
  document.addEventListener("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || busy) return;
    const k = KEYMAP[e.key]; if (!k) return;
    const a = document.activeElement;
    if ((e.key === "Enter" || e.key === " ") && a && /^(A|BUTTON)$/.test(a.tagName) && !cur.ownOk) return; // native click
    if (cur.key && cur.key(k)) { e.preventDefault(); return; }
    if (k === "back") { e.preventDefault(); beep("back"); back(); }
  });

  /* live clock + play time */
  setInterval(() => {
    $$(".clock").forEach(el => { el.textContent = clock(); });
    $$(".playtime").forEach(el => { el.textContent = playTime(); });
  }, 1000);

  /* =====================================================================
     VIEWS
     ===================================================================== */
  const VIEWS = {};

  /* ---------- 0. TITLE CARD (landing) ---------- */
  VIEWS.landing = () => {
    const dark = settings.version !== "white";
    const partner = X.critter(D.partnerSeed || D.fullName, dark
      ? { mono: "#f2f5fa", line: "#8c96a8", eye: "#56d8ff" }
      : { mono: "#30333a", line: "#08090b", eye: "#ff3a4a" });
    screen.innerHTML = `<section class="view land-view" aria-label="Title screen">
      <div class="land-glow"></div>
      <div class="land-floor" aria-hidden="true"></div>
      <div class="land-hero" aria-hidden="true">
        <div class="hero-partner">${partner}</div>
      </div>
      <h1 class="land-logo">
        <span class="logo-top">${esc(D.titleTop || D.fullName + "'s")}</span>
        <span class="logo-main">${esc(D.titleMain || "Portfolio")}</span>
        <span class="logo-sub">${esc(D.titleSub || D.major)}</span>
      </h1>
      <button class="press sel">PRESS START</button>
      <button class="land-mus">♪ MUSIC ${settings.music ? "ON" : "OFF"}</button>
      <p class="land-dev">Developed by ${esc(D.fullName)}</p>
      <p class="land-legal">Unofficial portfolio. Not affiliated with Nintendo, Game Freak, Creatures Inc. or The Pokémon Company.</p>
    </section>`;
    let gone = false;
    const startGame = () => {
      if (gone) return; gone = true;
      beep("save");
      $(".press", screen).classList.add("pressed");
      setTimeout(() => go("continue", true), reduce ? 0 : 380);
    };
    $(".land-view", screen).addEventListener("click", e => { if (!e.target.closest(".land-mus")) startGame(); });
    return {
      key(k) { if (k === "ok") { startGame(); return true; } return k === "back"; }
    };
  };

  /* ---------- 1. CONTINUE ---------- */
  VIEWS.title = () => {
    const L = D.links;
    screen.innerHTML = `<section class="view title-view">
      <div class="tmenu">
        <button class="tbox cont">
          <span class="tbox-h">CONTINUE</span>
          <span class="cont-main">
            <span class="cont-av">${X.avatar(D.avatar || {})}</span>
            <span class="cont-id"><b class="tname">${esc(D.name)}</b><span>${esc(D.school)}</span>
              <span class="dim">${esc(D.major)} · Class of ${esc(D.classOf)}</span></span>
          </span>
          <span class="cont-stats">
            <span>Badges: <b>${D.badges.length}</b></span><span>Pokédex: <b>${D.projects.length}</b></span>
            <span>Time: <b class="playtime">${playTime()}</b></span><span>Party: <b>${D.experience.length}</b></span>
          </span>
        </button>
        <button class="tbox opt">NEW GAME</button>
        <button class="tbox opt">MYSTERY GIFT</button>
      </div>
      <div class="gift" hidden>
        <p class="gift-h">MYSTERY GIFT</p>
        <p class="gift-sub">You received ${esc(D.name)}'s contact card!</p>
        <ul class="gift-list">
          ${L.email ? `<li><span>EMAIL</span><a href="mailto:${esc(L.email)}">${esc(L.email)}</a></li>` : ""}
          ${L.github ? `<li><span>GITHUB</span><a href="${esc(L.github)}" target="_blank" rel="noopener">${esc(L.github.replace(/^https?:\/\/(www\.)?/, ""))}</a></li>` : ""}
          ${L.linkedin ? `<li><span>LINKEDIN</span><a href="${esc(L.linkedin)}" target="_blank" rel="noopener">${esc(L.linkedin.replace(/^https?:\/\/(www\.)?/, ""))}</a></li>` : ""}
          ${L.resume ? `<li><span>RÉSUMÉ</span><a href="${esc(L.resume)}" target="_blank" rel="noopener">Open résumé ↗</a></li>` : ""}
        </ul>
        <button class="tbox opt gift-ok">OK</button>
      </div>
      <div class="dialog title-dlg" hidden><p class="dtext"></p><span class="dnext">▼</span></div>
      <p class="thelp">▲▼ choose · ENTER confirm · ESC back</p>
    </section>`;
    const v = $(".title-view", screen), gift = $(".gift", v), dlg = $(".title-dlg", v);
    let mode = "menu", d;
    const close = () => { gift.hidden = true; dlg.hidden = true; mode = "menu"; $$(".tbox", v)[n.i].focus({ preventScroll: true }); };
    const n = nav($$(".tmenu .tbox", v), {
      onPick(i) {
        if (i === 0) return go("menu");
        if (i === 1) {
          mode = "dlg"; dlg.hidden = false;
          const lines = [`There is already a save file for ${D.name}.`, "Choose CONTINUE to pick up the adventure!"];
          if (d) d.say(lines, close); else d = dialog(dlg, lines, close);
        }
        if (i === 2) { mode = "gift"; gift.hidden = false; $(".gift-ok", gift).focus(); }
      }
    });
    $(".gift-ok", gift).addEventListener("click", () => { beep("back"); close(); });
    return {
      ownOk: false,
      key(k) {
        if (mode === "dlg") { if (k === "ok" || k === "back") { d.advance() || close(); } return true; }
        if (mode === "gift") { if (k === "back") { beep("back"); close(); return true; } return false; }
        if (k === "back") { beep("back"); go(""); return true; }
        return n.key(k);
      }
    };
  };

  /* ---------- 2. MENU ---------- */
  const MENU = [
    { id: "experience", label: "POKÉMON", sub: "Experience", icon: "ball", hint: "Check your party of past and present roles." },
    { id: "projects", label: "POKÉDEX", sub: "Projects", icon: "dex", hint: `${D.projects.length} projects registered. ${owned} shipped.` },
    { id: "skills", label: "BAG", sub: "Skills", icon: "bag", hint: "Look through the skills packed in the Bag." },
    { id: "about", label: "TRAINER", sub: "About me", icon: "card", hint: `Check ${D.name}'s Trainer Card.` },
    { id: "save", label: "SAVE", sub: "Résumé", icon: "book", hint: "Save your progress and grab the résumé." },
    { id: "options", label: "OPTIONS", sub: "Settings", icon: "options", hint: "Text speed, sound and version." }
  ];
  VIEWS.menu = () => {
    screen.innerHTML = `<section class="view menu-view">${statusBar()}
      <nav class="body menu-body" aria-label="Main menu">
        ${MENU.map(m => `<button class="mbtn"><span class="ico">${X.icons[m.icon]()}</span>
          <span class="lbl">${m.label}<small>${m.sub}</small></span></button>`).join("")}
      </nav>${bottomBar(MENU[lastMenu].hint)}</section>`;
    const hint = $(".hint", screen);
    const n = nav($$(".mbtn", screen), { cols: 2, start: lastMenu, onMove(i) { hint.textContent = MENU[i].hint; lastMenu = i; }, onPick(i) { go(MENU[i].id); } });
    return { key: n.key, back() { go("continue"); } };
  };

  /* ---------- 3. POKéMON = experience (party) ---------- */
  VIEWS.party = (start = 0) => {
    const E = D.experience, maxLv = Math.max(1, ...E.map(e => +e.level || 1));
    const slots = E.map(e => `<button class="slot">
        <span class="slot-ico">${sprite(e, e.company + e.role)}</span>
        <span class="slot-name">${esc(e.company)}</span>
        ${e.current ? '<span class="now">NOW</span>' : ""}
        <span class="slot-role">${esc(e.role)}</span>
        <span class="slot-lv">Lv.${esc(e.level)}</span>
        <span class="slot-bar"><i>EXP</i><span class="bar"><span style="width:${Math.max(8, Math.round((+e.level || 1) / maxLv * 100))}%"></span></span></span>
      </button>`).join("") + '<div class="slot empty"></div>'.repeat(Math.max(0, 6 - E.length));
    screen.innerHTML = `<section class="view party-view">${statusBar()}
      <div class="body party-body">${slots}</div>
      ${bottomBar("Choose an experience.")}</section>`;
    const n = nav($$(".slot:not(.empty)", screen), { cols: 2, start, onPick(i) { show("summary", { i }); } });
    return { key: n.key };
  };

  VIEWS.summary = ({ i, tab = 0 }) => {
    const E = D.experience;
    let n = null;
    const info = e => `<dl class="rows">
        <div><dt>ROLE</dt><dd>${esc(e.role)}</dd></div>
        <div><dt>TYPE</dt><dd class="types">${(e.types || []).map(type).join("")}</dd></div>
        <div><dt>DATES</dt><dd>${esc(e.start)} – ${esc(e.end)}</dd></div>
        <div><dt>LOCATION</dt><dd>${esc(e.location)}</dd></div>
      </dl>
      <div class="memo"><p class="memo-h">TRAINER MEMO</p><p>${esc(e.memo)}</p></div>`;
    const moves = e => `<div class="moves">${(e.moves || []).map(m => `<button class="move">${type(m.type)}<span>${esc(m.name)}</span></button>`).join("")}</div>
      <div class="memo"><p class="memo-h">EFFECT</p><p class="mdesc"></p></div>`;
    function render() {
      const e = E[i];
      screen.innerHTML = `<section class="view sum-view">${statusBar()}
        <div class="sum-tabs">
          <button class="stab ${tab === 0 ? "on" : ""}" data-t="0">INFO</button>
          <button class="stab ${tab === 1 ? "on" : ""}" data-t="1">MOVES</button>
          <span class="grow"></span>
          <span class="pos">${i + 1}/${E.length}</span>
          <button class="arrow" data-d="-1" aria-label="Previous experience">▲</button>
          <button class="arrow" data-d="1" aria-label="Next experience">▼</button>
        </div>
        <div class="body sum-body">
          <div class="sum-left">
            <div class="stage">${sprite(e, e.company + e.role)}</div>
            <p class="sum-name">${esc(e.company)} ${e.current ? '<span class="now">NOW</span>' : ""}</p>
            <p class="sum-lv">Lv.${esc(e.level)}</p>
          </div>
          <div class="sum-right">${tab === 0 ? info(e) : moves(e)}</div>
        </div>
        ${bottomBar(tab === 0 ? "◀ ▶ switch page · ▲ ▼ switch experience" : "▲ ▼ choose a move · ◀ ▶ switch page")}</section>`;
      $$(".stab", screen).forEach(b => b.addEventListener("click", () => { tab = +b.dataset.t; beep("move"); render(); }));
      $$(".arrow", screen).forEach(b => b.addEventListener("click", () => step(+b.dataset.d)));
      n = null;
      if (tab === 1) {
        const md = $(".mdesc", screen), mv = e.moves || [];
        n = nav($$(".move", screen), { onMove(k) { md.textContent = mv[k].desc || ""; } });
      }
      mount(view);
    }
    const step = d => { i = (i + d + E.length) % E.length; beep("move"); render(); };
    const view = {
      key(k) {
        if (k === "left" || k === "right") { tab = tab ? 0 : 1; beep("move"); render(); return true; }
        if (n && (k === "up" || k === "down")) return n.key(k);
        if (k === "up") { step(-1); return true; }
        if (k === "down") { step(1); return true; }
        return false;
      },
      back() { show("party", i); }
    };
    render();
    return view;
  };

  /* ---------- 4. POKéDEX = projects ---------- */
  VIEWS.dex = (start = 0) => {
    const P = D.projects;
    screen.innerHTML = `<section class="view dex-view">${statusBar()}
      <div class="dex-head"><b>POKÉDEX</b><span class="grow"></span><span>BUILT <b>${P.length}</b></span><span>SHIPPED <b>${owned}</b></span></div>
      <div class="body dex-body">
        <div class="dex-preview">
          <div class="stage dex-stage"></div>
          <div class="dex-card"><p class="dex-no"></p><p class="dex-name"></p><p class="dex-cat"></p><p class="types dex-types"></p></div>
        </div>
        <div class="dex-list">${P.map((p, i) => `<button class="drow">
            <span class="dball">${isShipped(p) ? X.icons.ball() : ""}</span>
            <span class="dno">${pad3(i + 1)}</span><span class="dname">${esc(p.name)}</span></button>`).join("")}</div>
      </div>${bottomBar("Select a project to read its entry.")}</section>`;
    const stage = $(".dex-stage", screen), no = $(".dex-no", screen), nm = $(".dex-name", screen), cat = $(".dex-cat", screen), ty = $(".dex-types", screen);
    const n = nav($$(".drow", screen), {
      start,
      onMove(i) {
        const p = P[i];
        stage.innerHTML = sprite(p, p.name);
        no.textContent = `No.${pad3(i + 1)}`; nm.textContent = p.name;
        cat.textContent = `The ${p.category} Project`;
        ty.innerHTML = (p.types || []).map(type).join("");
      },
      onPick(i) { show("entry", i); }
    });
    return { key: n.key };
  };

  VIEWS.entry = i => {
    const P = D.projects;
    function render() {
      const p = P[i];
      screen.innerHTML = `<section class="view entry-view">${statusBar()}
        <div class="dex-head"><b>No.${pad3(i + 1)}</b><span class="ename">${esc(p.name)}</span><span class="grow"></span>
          <span class="pos">${i + 1}/${P.length}</span>
          <button class="arrow" data-d="-1" aria-label="Previous project">▲</button>
          <button class="arrow" data-d="1" aria-label="Next project">▼</button></div>
        <div class="body entry-body">
          <div class="entry-left"><div class="stage">${sprite(p, p.name)}</div><p class="types">${(p.types || []).map(type).join("")}</p></div>
          <div class="entry-right">
            <p class="ecat">The ${esc(p.category)} Project</p>
            <dl class="rows">
              <div><dt>YEAR</dt><dd>${esc(p.year)}</dd></div>
              <div><dt>STATUS</dt><dd>${isShipped(p) ? X.icons.ball() : ""}${esc(p.status)}</dd></div>
            </dl>
            <div class="dialog edesc"><p>${esc(p.desc)}</p></div>
            <p class="links">${ext(p.github, "GITHUB")}${ext(p.demo, "LIVE DEMO")}</p>
          </div>
        </div>${bottomBar("▲ ▼ browse entries")}</section>`;
      $$(".arrow", screen).forEach(b => b.addEventListener("click", () => step(+b.dataset.d)));
      mount(view);
    }
    const step = d => { i = (i + d + P.length) % P.length; beep("move"); render(); };
    const view = {
      key(k) {
        if (k === "up" || k === "left") { step(-1); return true; }
        if (k === "down" || k === "right") { step(1); return true; }
        return false;
      },
      back() { show("dex", i); }
    };
    render();
    return view;
  };

  /* ---------- 5. BAG = skills ---------- */
  VIEWS.bag = () => {
    let n = null;
    const pips = lv => `<span class="pips" aria-label="${lv} of 5">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= lv ? "f" : ""}"></i>`).join("")}</span>`;
    function render() {
      const pk = D.pockets[lastPocket] || { name: "Empty", items: [] };
      screen.innerHTML = `<section class="view bag-view">${statusBar()}
        <div class="body bag-body">
          <div class="bag-left">
            <div class="bag-art">${X.icons.bag()}</div>
            <div class="pocket-name">
              <button class="arrow" data-d="-1" aria-label="Previous pocket">◀</button>
              <b>${esc(pk.name)}</b>
              <button class="arrow" data-d="1" aria-label="Next pocket">▶</button>
            </div>
            <div class="pockets">${D.pockets.map((p, k) => `<button class="ptab ${k === lastPocket ? "on" : ""}" data-k="${k}" title="${esc(p.name)}" aria-label="${esc(p.name)}">${(X.items[p.icon] || X.items.disc)(["#f8b030", "#e85858", "#58a0f0", "#60c060", "#b070e0"][k % 5])}</button>`).join("")}</div>
          </div>
          <div class="bag-list">${pk.items.map(it => `<button class="irow"><span class="iico">${itemIcon(it, pk)}</span>
              <span class="iname">${esc(it.name)}</span>${pips(+it.level || 0)}</button>`).join("")}</div>
        </div>
        <div class="bag-desc"><span class="dico"></span><p class="ddesc"></p></div>
        ${bottomBar("◀ ▶ switch pocket")}</section>`;
      $$(".arrow", screen).forEach(b => b.addEventListener("click", () => pocket(lastPocket + +b.dataset.d)));
      $$(".ptab", screen).forEach(b => b.addEventListener("click", () => pocket(+b.dataset.k)));
      const ico = $(".dico", screen), desc = $(".ddesc", screen);
      n = nav($$(".irow", screen), { onMove(k) { const it = pk.items[k]; ico.innerHTML = itemIcon(it, pk); desc.textContent = it.desc || it.name; } });
      mount(view);
    }
    const pocket = k => { lastPocket = (k + D.pockets.length) % D.pockets.length; beep("move"); render(); };
    const view = {
      key(k) {
        if (k === "left") { pocket(lastPocket - 1); return true; }
        if (k === "right") { pocket(lastPocket + 1); return true; }
        return n ? n.key(k) : false;
      }
    };
    render();
    return view;
  };

  /* ---------- 6. TRAINER = about me ---------- */
  VIEWS.trainer = () => {
    const L = D.links;
    const slots = Array.from({ length: 8 }, (_, k) => {
      const b = D.badges[k];
      return b ? `<button class="badge" data-k="${k}" title="${esc(b.name)}">${X.badge(b.shape, b.color || "#f8c030")}<span>${esc(b.name)}</span></button>`
        : `<span class="badge empty">${X.badge(["star", "shield", "diamond", "hex", "circle", "drop", "bolt", "leaf"][k], "#000", true)}<span>???</span></span>`;
    }).join("");
    screen.innerHTML = `<section class="view trainer-view">${statusBar()}
      <div class="body tr-body">
        <div class="tr-left">
        <div class="tcard-wrap"><div class="tcard">
          <div class="tface front">
            <div class="tc-head"><b>TRAINER CARD</b><span>IDNo.${esc(D.idNo)}</span></div>
            <div class="tc-main">
              <dl class="tc-rows">
                <div><dt>NAME</dt><dd>${esc(D.fullName)}</dd></div>
                <div><dt>SCHOOL</dt><dd>${esc(D.school)}</dd></div>
                <div><dt>MAJOR</dt><dd>${esc(D.major)}</dd></div>
                <div><dt>POKÉDEX</dt><dd>${D.projects.length}</dd></div>
                <div><dt>TIME</dt><dd class="playtime">${playTime()}</dd></div>
              </dl>
              ${D.photo
                ? `<div class="tc-av photo"><img src="${esc(D.photo)}" alt="Photo of ${esc(D.fullName)}"></div>`
                : `<div class="tc-av">${X.avatar(D.avatar || {})}</div>`}
            </div>
            <p class="tc-foot">ADVENTURE STARTED <b>${esc(started)}</b></p>
          </div>
          <div class="tface back">
            <div class="tc-head"><b>BADGES</b><span>${D.badges.length}/8</span></div>
            <div class="badges">${slots}</div>
          </div>
        </div></div>
        <div class="dialog tr-dlg"><p class="dtext"></p><span class="dnext">▼</span></div>
        </div>
        <div class="tr-side">
          <button class="flip">↻ FLIP CARD</button>
          <p class="side-h">FUN FACTS</p>
          <ul class="facts">${D.funFacts.map((f, k) => `<li><button class="fact" data-k="${k}"><span class="fl">${esc(f.label)}</span><span class="fv ${f.value ? "" : "unk"}">${esc(f.value || "???")}</span></button></li>`).join("")}</ul>
          <p class="links">${ext(L.github, "GITHUB")}${ext(L.linkedin, "LINKEDIN")}${L.email ? `<a class="pill" href="mailto:${esc(L.email)}">EMAIL</a>` : ""}</p>
          ${L.email ? `<p class="mail">${esc(L.email)}</p>` : ""}
        </div>
      </div>
      ${bottomBar("◀ ▶ flip card · ENTER next")}</section>`;
    const card = $(".tcard", screen);
    const flip = () => { card.classList.toggle("flipped"); beep("move"); };
    fitFacts(); watchFacts(); document.fonts && document.fonts.ready.then(fitFacts);
    const tail = () => d.say(["Tip: flip the card to see badges, or pick a fun fact."], null);
    const d = dialog($(".tr-dlg", screen), D.about.length ? D.about : ["..."], tail);
    $(".flip", screen).addEventListener("click", flip);
    card.addEventListener("click", e => { if (!e.target.closest(".badge")) flip(); });
    $$(".badge[data-k]", screen).forEach(b => b.addEventListener("click", () => { const x = D.badges[+b.dataset.k]; beep("ok"); d.say([`${x.name}: ${x.desc}`], null); }));
    $$(".fact", screen).forEach(b => b.addEventListener("click", () => {
      const x = D.funFacts[+b.dataset.k]; beep("ok");
      // each fact's own dialogue (one or more lines); falls back to "Label: value"
      const own = [].concat(x.say || []).map(l => String(l).trim()).filter(Boolean);
      d.say(own.length ? own : [x.value ? `${x.label}: ${x.value}` : `${x.label}: ??? That one's still a secret!`], null);
    }));
    return {
      noFocus: true, ownOk: false,
      key(k) {
        if (k === "left" || k === "right") { flip(); return true; }
        if (k === "ok") { d.advance(); return true; }
        return false;
      }
    };
  };

  /* ---------- 7. SAVE = résumé ---------- */
  VIEWS.save = () => {
    screen.innerHTML = `<section class="view save-view">${statusBar()}
      <div class="body save-body">
        <div class="save-info">
          <p class="tname">${esc(D.name)}</p>
          <p class="dim">${esc(D.school)}</p>
          <dl><div><dt>Badges</dt><dd>${D.badges.length}</dd></div><div><dt>Pokédex</dt><dd>${D.projects.length}</dd></div>
          <div><dt>Time</dt><dd class="playtime">${playTime()}</dd></div></dl>
        </div>
        <div class="choice" hidden><button class="cbtn">YES</button><button class="cbtn">NO</button></div>
        <div class="dialog save-dlg"><p class="dtext"></p><span class="dnext">▼</span>
          ${D.links.resume ? `<a class="pill resume" href="${esc(D.links.resume)}" target="_blank" rel="noopener" hidden>OPEN RÉSUMÉ ↗</a>` : ""}</div>
      </div>${bottomBar("")}</section>`;
    const choice = $(".choice", screen), res = $(".resume", screen);
    let n = null, stage = "ask";
    const d = dialog($(".save-dlg", screen), ["Would you like to save your progress?"], null);
    // show YES/NO once the question is typed
    const wait = setInterval(() => {
      if ($(".dtext", screen).textContent.endsWith("?")) {
        clearInterval(wait); choice.hidden = false;
        n = nav($$(".cbtn", choice), {
          onPick(k) {
            choice.hidden = true; n = null;
            if (k === 1) return go("menu");
            stage = "saving";
            d.say(["Saving... Don't turn off the power."], null);
            const t = setTimeout(() => {
              beep("save"); stage = "done";
              d.say([`${D.name} saved the game!`, D.links.resume ? "The résumé is ready. Open it below." : "Want a copy? Reach out from the Trainer Card!"], null);
              if (res) { res.hidden = false; }
            }, reduce ? 200 : 1500);
            timers.push(t);
          }
        });
        $$(".cbtn", choice)[0].focus({ preventScroll: true });
      }
    }, 60);
    timers.push(wait);
    return {
      noFocus: true,
      key(k) {
        if (n) return n.key(k);
        if (k === "ok") { d.advance(); return true; }
        return stage === "saving";
      }
    };
  };

  /* ---------- 8. OPTIONS ---------- */
  const OPTS = [
    { k: "speed", label: "TEXT SPEED", vals: ["slow", "mid", "fast"], names: ["SLOW", "MID", "FAST"], desc: "Choose how fast dialog text appears." },
    { k: "music", label: "MUSIC", vals: [true, false], names: ["ON", "OFF"], desc: "Background music. Press M anywhere to toggle it." },
    { k: "sound", label: "SOUND FX", vals: [true, false], names: ["ON", "OFF"], desc: "Turn the menu blips on or off." },
    { k: "version", label: "VERSION", vals: ["black", "white"], names: ["BLACK", "WHITE"], desc: "Play on a Black or a White console." }
  ];
  VIEWS.options = () => {
    screen.innerHTML = `<section class="view opt-view">${statusBar()}
      <div class="body opt-body">${OPTS.map(o => `<div class="orow" data-k="${o.k}" tabindex="0"><span class="olabel">${o.label}</span>
        <span class="ovals">${o.vals.map((v, j) => `<button class="oval ${settings[o.k] === v ? "on" : ""}" data-j="${j}">${o.names[j]}</button>`).join("")}</span></div>`).join("")}
      </div>
      <div class="dialog opt-dlg"><p class="odesc"></p></div>
      ${bottomBar("◀ ▶ change · ▲ ▼ choose")}</section>`;
    const rows = $$(".orow", screen), desc = $(".odesc", screen);
    const setVal = (r, j) => {
      const o = OPTS[r]; j = (j + o.vals.length) % o.vals.length;
      settings[o.k] = o.vals[j]; saveSettings(); applyVersion(); syncMusic();
      $$(".oval", rows[r]).forEach((b, x) => b.classList.toggle("on", x === j));
      beep("move");
    };
    const idx = r => OPTS[r].vals.indexOf(settings[OPTS[r].k]);
    rows.forEach((row, r) => $$(".oval", row).forEach(b => b.addEventListener("click", () => setVal(r, +b.dataset.j))));
    const n = nav(rows, { onMove(r) { desc.textContent = OPTS[r].desc; }, onPick(r) { setVal(r, idx(r) + 1); } });
    return {
      ownOk: true,
      key(k) {
        if (k === "left") { setVal(n.i, idx(n.i) - 1); return true; }
        if (k === "right") { setVal(n.i, idx(n.i) + 1); return true; }
        return n.key(k);
      }
    };
  };

  /* boot */
  document.title = `${D.name} · ${D.major} portfolio`;
  show(ROUTES[location.hash.slice(1)] || "landing");
})();
