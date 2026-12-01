/* Self-improvement field (homepage intro background).
   A field of points stands in for a model's outputs. The whole field settles at
   once, in soft patches, as the noise shrinks and structure emerges; once a
   pattern is learned it eases into a richer one, open-endedly. No sweep line,
   no readout: it should feel ambient.
   Decorative only: paused off screen / in background tabs, and a still frame for
   visitors who prefer reduced motion. */
(function () {
  "use strict";
  var cv = document.getElementById("loop");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Target families; generation g uses GENS[g % 3], varied and enriched with g.
  var GENS = [
    { rows: 5, amp: 0.00, freq: 0.0, harm: 0.00 },
    { rows: 6, amp: 0.11, freq: 1.1, harm: 0.00 },
    { rows: 7, amp: 0.09, freq: 1.7, harm: 0.035 }
  ];
  var LEARN_MS = 7600, HOLD_MS = 2200, STEPS = 5;
  var SIGMA0 = 0.24, DECAY = 0.52;

  var W = 0, H = 0, dpr = 1, N = 0, pts = [];
  var accent = "#3d6b2c", faint = "#8b8f84", rgb = "61,107,44";
  var phase = "learn", gen = 0, phaseStart = 0, startSig = 0.24;
  var running = false, raf = 0, colorTick = 0, pausedAt = 0;

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    accent = (cs.getPropertyValue("--accent") || accent).trim() || accent;
    faint = (cs.getPropertyValue("--faint") || faint).trim() || faint;
    var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(accent);
    if (m) rgb = parseInt(m[1], 16) + "," + parseInt(m[2], 16) + "," + parseInt(m[3], 16);
  }
  function gauss() {
    var u = 1 - Math.random(), v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function spec(g) {
    var G = GENS[g % GENS.length], k = Math.floor(g / GENS.length);
    return { rows: G.rows, amp: G.amp || (k ? 0.05 : 0), freq: (G.freq || 0.8) * (1 + 0.18 * Math.min(k, 4)),
             harm: G.harm + 0.012 * Math.min(k, 4), phase: g * 0.9 };
  }
  function target(g, i) {
    var G = spec(g), rows = G.rows, cols = Math.ceil(N / rows);
    var r = i % rows, c = Math.floor(i / rows);
    var u = (c + 0.5) / cols, v = (r + 0.5) / rows;
    var y = v + G.amp * Math.sin(2 * Math.PI * G.freq * u + r * 0.55 + G.phase) +
            G.harm * Math.sin(2 * Math.PI * 4.3 * u - r * 0.9 + G.phase);
    return { u: u, v: y, r: r, c: c };
  }
  function level(k) { return SIGMA0 * Math.pow(DECAY, k); }

  function setup() {
    var rect = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(Math.min(560, Math.max(160, W / 2.6)));
    if (n !== N || !pts.length) {
      N = n; pts = [];
      for (var i = 0; i < N; i++) {
        pts.push({ ox: gauss(), oy: gauss(), sig: SIGMA0, goal: SIGMA0, x: Math.random(), y: Math.random(), ph: Math.random() * 6.283, delay: 0 });
      }
    }
    retarget();
  }
  function retarget() {
    var a = Math.random() * 6.283, f = 0.7 + Math.random() * 0.8;
    for (var i = 0; i < N; i++) {
      var t = target(gen, i), p = pts[i];
      p.tu = t.u; p.tv = t.v; p.r = t.r; p.c = t.c;
      // Soft, spatially-correlated timing: the field learns in patches, not in a line.
      p.delay = 0.42 * (0.5 + 0.5 * Math.sin(6.283 * f * t.u + a + t.r * 0.7)) + 0.18 * Math.random();
    }
  }
  function newGeneration(g) {
    gen = g; retarget();
    // A richer target: the field partly unlearns and refines itself again.
    startSig = g === 0 ? SIGMA0 : level(1);
    for (var i = 0; i < N; i++) { pts[i].goal = startSig; pts[i].ox = gauss(); pts[i].oy = gauss(); }
  }

  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  function step(now) {
    var t = now - phaseStart;
    if (phase === "learn") {
      var prog = t / LEARN_MS;
      for (var i = 0; i < N; i++) {
        var p = pts[i], local = ease((prog - p.delay) / (1 - 0.6));
        p.goal = startSig * Math.pow(DECAY, STEPS * local);
      }
      if (prog >= 1) { phase = "hold"; phaseStart = now; }
    } else if (phase === "hold" && t >= HOLD_MS) {
      newGeneration(gen + 1); phase = "learn"; phaseStart = now;
    }
    for (var k = 0; k < N; k++) {
      var p = pts[k];
      p.sig += (p.goal - p.sig) * 0.05;
      var wob = 0.0035 * Math.sin(now / 900 + p.ph);
      var dx = p.tu + p.sig * p.ox * 0.55, dy = p.tv + p.sig * p.oy + wob;
      p.x += (dx - p.x) * 0.05; p.y += (dy - p.y) * 0.05;
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var px = 0, py = 28, iw = W, ih = H - 2 * py;
    var rows = spec(gen).rows;
    // Structure appears as neighbouring points become well learned: a segment is
    // drawn only between two settled neighbours, so lines grow where it has settled.
    var rowPts = [];
    for (var r = 0; r < rows; r++) rowPts.push([]);
    for (var i = 0; i < N; i++) { var p = pts[i]; if (p.r < rows) rowPts[p.r].push(p); }
    ctx.lineWidth = 1;
    ctx.strokeStyle = accent;
    for (r = 0; r < rows; r++) {
      var arr = rowPts[r]; if (arr.length < 2) continue;
      arr.sort(function (m, n) { return m.c - n.c; });
      for (var j = 1; j < arr.length; j++) {
        var a = 1 - Math.min(1, Math.max(arr[j - 1].sig, arr[j].sig) / (SIGMA0 * 0.3));
        if (a <= 0.03) continue;
        ctx.globalAlpha = 0.34 * a;
        ctx.beginPath();
        ctx.moveTo(px + arr[j - 1].x * iw, py + arr[j - 1].y * ih);
        ctx.lineTo(px + arr[j].x * iw, py + arr[j].y * ih);
        ctx.stroke();
      }
    }
    // Points.
    ctx.fillStyle = accent;
    for (i = 0; i < N; i++) {
      p = pts[i];
      ctx.globalAlpha = 0.3 + 0.6 * (1 - Math.min(1, p.sig / SIGMA0));
      ctx.beginPath(); ctx.arc(px + p.x * iw, py + p.y * ih, 1.6, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    if (!running) return;
    if (now - colorTick > 1000) { readColors(); colorTick = now; }
    step(now); draw();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    if (pausedAt) phaseStart += performance.now() - pausedAt;   // resume where we left off
    running = true; pausedAt = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (!running) return;
    running = false; pausedAt = performance.now(); cancelAnimationFrame(raf);
  }

  readColors(); setup();
  if (reduce) {
    // Still frame: a learned second-generation pattern.
    newGeneration(1);
    for (var i = 0; i < N; i++) { var p = pts[i]; p.sig = p.goal = level(4); p.x = p.tu + p.sig * p.ox * 0.55; p.y = p.tv + p.sig * p.oy; }
    draw();
    return;
  }
  phaseStart = performance.now();
  if ("ResizeObserver" in window) new ResizeObserver(function () { setup(); if (!running) draw(); }).observe(cv);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { if (e[0].isIntersecting && !document.hidden) start(); else stop(); }).observe(cv);
  } else { start(); }
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
})();
