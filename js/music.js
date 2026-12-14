/* Original chiptune background music, synthesised live with the Web Audio API.
   Two looping tracks in a handheld-RPG style (melodies written for this site):
     "title" — bright, heroic theme for the Press Start screen
     "town"  — relaxed theme for everything after it
   Notation: one token = one 8th note. "~" holds the previous note, "-" is a rest.
   Drums: k = kick, s = snare, h = hat. */
(function () {
  const bars = a => a.join(" ");
  const TRACKS = {
    title: {
      bpm: 144,
      lead: bars([
        "E5 ~ G5 C6 ~ ~ B5 C6", "D6 ~ B5 G5 ~ ~ - G5", "A5 ~ C6 E6 ~ ~ D6 C6", "A5 ~ ~ F5 ~ ~ G5 A5",
        "G5 ~ E5 C5 ~ E5 G5 C6", "B5 ~ ~ D6 ~ ~ B5 G5", "A5 ~ C6 F6 ~ E6 D6 C6", "D6 ~ ~ ~ B5 ~ G5 ~"
      ]),
      harm: bars([
        "C4 E4 G4 C5 G4 E4 C4 E4", "B3 D4 G4 B4 G4 D4 B3 D4", "A3 C4 E4 A4 E4 C4 A3 C4", "A3 C4 F4 A4 F4 C4 A3 C4",
        "C4 E4 G4 C5 G4 E4 C4 E4", "B3 D4 G4 B4 G4 D4 B3 D4", "A3 C4 F4 A4 F4 C4 A3 C4", "B3 D4 G4 B4 D5 B4 G4 D4"
      ]),
      bass: bars([
        "C3 C3 G3 C3 C4 C3 G3 C3", "G2 G2 D3 G2 G3 G2 D3 G2", "A2 A2 E3 A2 A3 A2 E3 A2", "F2 F2 C3 F2 F3 F2 C3 F2",
        "C3 C3 G3 C3 C4 C3 G3 C3", "G2 G2 D3 G2 G3 G2 D3 G2", "F2 F2 C3 F2 F3 F2 C3 F2", "G2 G2 D3 G2 G3 F3 E3 D3"
      ]),
      drum: "k h s h k k s h ".repeat(7) + "k h s h s s s s"
    },
    town: {
      bpm: 112,
      lead: bars([
        "B4 ~ D5 ~ G5 ~ F#5 G5", "E5 ~ ~ D5 B4 ~ ~ -", "C5 ~ E5 ~ G5 ~ A5 G5", "F#5 ~ ~ E5 D5 ~ ~ -",
        "B4 ~ D5 G5 ~ B5 A5 G5", "G5 ~ E5 ~ B4 ~ D5 E5", "C5 ~ E5 A5 ~ F#5 ~ E5", "G5 ~ ~ ~ ~ ~ - -"
      ]),
      harm: bars([
        "G3 B3 D4 B3 G3 B3 D4 B3", "E3 G3 B3 G3 E3 G3 B3 G3", "C4 E4 G4 E4 C4 E4 G4 E4", "D4 F#4 A4 F#4 D4 F#4 A4 F#4",
        "G3 B3 D4 B3 G3 B3 D4 B3", "E3 G3 B3 G3 E3 G3 B3 G3", "A3 C4 E4 C4 D4 F#4 A4 F#4", "G3 B3 D4 B3 G3 B3 D4 B3"
      ]),
      bass: bars([
        "G2 ~ D3 ~ G2 ~ D3 ~", "E2 ~ B2 ~ E2 ~ B2 ~", "C3 ~ G2 ~ C3 ~ G2 ~", "D3 ~ A2 ~ D3 ~ A2 ~",
        "G2 ~ D3 ~ G2 ~ D3 ~", "E2 ~ B2 ~ E2 ~ B2 ~", "A2 ~ E3 ~ D3 ~ A2 ~", "G2 ~ D3 ~ G2 ~ ~ ~"
      ]),
      drum: "k - h - s - h h ".repeat(8)
    }
  };

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freq = tok => {
    const m = /^([A-G])(#|b)?(\d)$/.exec(tok); if (!m) return 0;
    const midi = 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  };
  const parse = str => {
    const t = str.trim().split(/\s+/);
    return t.map((tok, i) => {
      if (tok === "~" || tok === "-") return null;
      let len = 1; while (t[i + len] === "~") len++;
      return { tok, f: freq(tok), len };
    });
  };
  for (const k in TRACKS) for (const v of ["lead", "harm", "bass", "drum"]) TRACKS[k][v] = parse(TRACKS[k][v]);

  let ac = null, out = null, noise = null, timer = null, current = null, step = 0, next = 0;
  let enabled = true, unlocked = false;

  function ctx() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = 0.32; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // iPhones often wake audio a moment AFTER the tap; when it really starts, line the song up again
      ac.onstatechange = () => { if (ac.state === "running") reanchor(); };
    }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }

  function tone(type, f, t, dur, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.linearRampToValueAtTime(vol * 0.6, t + 0.08);
    g.gain.setValueAtTime(vol * 0.6, Math.max(t + 0.08, t + dur - 0.03));
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  function drum(kind, t) {
    if (kind === "k") {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.15);
      return;
    }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise;
    f.type = "highpass"; f.frequency.value = kind === "h" ? 7000 : 1800;
    const d = kind === "h" ? 0.035 : 0.12, v = kind === "h" ? 0.08 : 0.2;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d + 0.01);
  }

  function reanchor() { if (timer && ac) next = ac.currentTime + 0.06; }
  function schedule() {
    if (!ac || ac.state !== "running") return;
    const tr = TRACKS[current], dur = 60 / tr.bpm / 2, n = tr.lead.length;
    if (next < ac.currentTime - 0.25) next = ac.currentTime + 0.06; // fell behind (tab paused, audio woke late)
    while (next < ac.currentTime + 0.15) {
      const L = tr.lead[step], H = tr.harm[step], B = tr.bass[step], K = tr.drum[step];
      if (L && L.f) tone("square", L.f, next, L.len * dur * 0.95, 0.1);
      if (H && H.f) tone("square", H.f, next, H.len * dur * 0.8, 0.035);
      if (B && B.f) tone("triangle", B.f, next, B.len * dur * 0.9, 0.22);
      if (K) drum(K.tok, next);
      next += dur; step = (step + 1) % n;
    }
  }
  function start() {
    stop();
    if (!enabled || !unlocked || !current) return;
    try { ctx(); } catch (e) { return; }
    step = 0; next = ac.currentTime + 0.08;
    timer = setInterval(schedule, 25); schedule();
  }
  function stop() { if (timer) clearInterval(timer); timer = null; }

  // Browsers only allow sound after the visitor interacts with the page.
  // Phones only count the END of a tap (touchend / pointerup / click), not the touch itself,
  // and iPhones can drop sound again after switching apps, so every gesture re-checks.
  let silentEl = null;
  function silentWav() { // 0.25 s of 8-bit silence
    const n = 2000, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const str = (o, t) => [...t].forEach((ch, i) => b[o + i] = ch.charCodeAt(0));
    str(0, "RIFF"); v.setUint32(4, 36 + n, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
    v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
    return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
  }
  let sessionSet = false;
  function iosPlayback() {
    // Play through the iPhone silent switch, like a game would. Set it once, before any sound exists.
    if (!sessionSet) { sessionSet = true; try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older Safari */ } }
    if (!navigator.audioSession && !silentEl) {
      // Older iPhones: a silent looping <audio> puts the page in "playback" mode.
      try {
        silentEl = new Audio(silentWav()); silentEl.loop = true; silentEl.setAttribute("playsinline", "");
        const p = silentEl.play(); if (p && p.catch) p.catch(() => { silentEl = null; });
      } catch (e) { silentEl = null; }
    }
  }
  const gesture = e => {
    if (e.type === "keydown" && (e.repeat || e.key === "Escape")) return;
    iosPlayback();
    let c; try { c = ctx(); } catch (err) { return; }
    if (c.state !== "running") {
      const r = c.resume();
      if (r && r.then) r.then(() => { if (enabled && unlocked && current && !timer) start(); else reanchor(); }, () => {});
    }
    // a tiny silent sound inside the tap fully wakes audio on iOS
    try { const b = c.createBufferSource(); b.buffer = c.createBuffer(1, 1, 22050); b.connect(c.destination); b.start(0); } catch (e) { /* ignore */ }
    if (!unlocked) { unlocked = true; start(); }
  };
  // touchend / mouseup / click / keydown are what every browser (iPhone included) accepts as "the visitor allowed sound"
  ["touchend", "mouseup", "click", "keydown"].forEach(ev => addEventListener(ev, gesture, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => {
    if (!ac) return;
    if (document.hidden) { ac.suspend(); if (silentEl) silentEl.pause(); }
    else if (enabled) { const r = ac.resume(); if (r && r.catch) r.catch(() => {}); if (silentEl) silentEl.play().catch(() => {}); }
  });

  window.Music = {
    ctx,
    play(name) { if (name === current && timer) return; current = name; start(); },
    setEnabled(on) { enabled = on; if (on) start(); else stop(); },
    get on() { return enabled; }
  };
})();
