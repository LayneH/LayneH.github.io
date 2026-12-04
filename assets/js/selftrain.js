/* Self-training figure (Research section, homepage).
   Two moons of points. Two are labeled (filled, ink and green); the rest are
   hollow. In rounds of growing size, each unlabeled point is filled in by its
   nearest labeled neighbour (a brief line shows who taught whom), and the
   decision boundary, a straight line when only two labels exist, bends to
   follow the data. The finished figure holds, the labels drain away, and it
   replays. Paused off screen; returning to it restarts the play. A still,
   finished frame for reduced motion. */
(function () {
  "use strict";
  var cv = document.getElementById("selftrain");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d"), root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Timing (ms). Rounds double the labeled set (2 → 4 → … → 128), so later rounds get more time.
  var INTRO = 1100, ROUND_MS = [700, 700, 750, 850, 1050, 1400], ROUNDS = ROUND_MS.length, HOLD = 6500, RESET = 1300;
  var ROUND_AT = [INTRO];
  ROUND_MS.forEach(function (d, i) { ROUND_AT.push(ROUND_AT[i] + d); });
  var RUN_END = ROUND_AT[ROUNDS], CYCLE = RUN_END + HOLD + RESET;
  var N = 64, SIGMA = 0.32, sA = N - 1, sB = 2 * N - 1;   // seeds: outer tip of each moon

  function rng(seed) {   // mulberry32
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

  // Data, and the order labels spread in: each class in turn labels the unlabeled
  // point closest to it, taught by its nearest labeled point. Seeds are tried until every point ends
  // up with its true moon's label.
  var pts, order;
  for (var sd = 11; sd < 400 && !pts; sd++) {
    var R = rng(sd), P = [];
    var gauss = function () { return Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(6.283 * R()); };
    for (var c = 0; c < 2; c++) for (var i = 0; i < N; i++) {
      var t = Math.PI * i / (N - 1);
      P.push({ x: (c ? 1 - Math.cos(t) : Math.cos(t)) + 0.075 * gauss(),
               y: (c ? 0.5 - Math.sin(t) : Math.sin(t)) + 0.075 * gauss(),
               truth: c, lab: -1, from: -1, round: 0, slot: 0 });
    }
    P[sA].lab = 0; P[sB].lab = 1;
    // The two classes take turns, so both spread at the same pace.
    var O = [], L = [sA, sB], cnt = [1, 1];
    while (L.length < P.length) {
      var cls = cnt[0] <= cnt[1] ? 0 : 1, best = -1, bd = 1e9, bf = -1;
      for (var u = 0; u < P.length; u++) if (P[u].lab < 0) {
        for (var w = 0; w < L.length; w++) {
          var q = P[L[w]];
          if (q.lab !== cls) continue;
          var d = (P[u].x - q.x) * (P[u].x - q.x) + (P[u].y - q.y) * (P[u].y - q.y);
          if (d < bd) { bd = d; best = u; bf = L[w]; }
        }
      }
      P[best].lab = cls; P[best].from = bf; O.push(best); L.push(best); cnt[cls]++;
    }
    if (P.every(function (p) { return p.lab === p.truth; })) { pts = P; order = O; }
  }
  if (!pts) return;
  order.forEach(function (idx, k) {
    var r = 1; while (k >= Math.pow(2, r + 1) - 2) r++;
    var lo = Math.pow(2, r) - 2, hi = Math.pow(2, r + 1) - 2;
    pts[idx].round = r; pts[idx].slot = (k - lo) / (hi - lo);
  });

  var W = 0, H = 0, s = 1, ox = 0, oy = 0, step = 2, gw = 0, gh = 0, F = [], near = null, buf = null;
  var ink = "24,26,22", acc = "61,107,44", mut = "95,99,88";
  function readColors() {
    function rgb(name, dflt) {
      var v = getComputedStyle(root).getPropertyValue(name).trim();
      var m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(v);
      return m ? parseInt(m[1], 16) + "," + parseInt(m[2], 16) + "," + parseInt(m[3], 16) : dflt;
    }
    ink = rgb("--heading", ink); acc = rgb("--accent", acc); mut = rgb("--muted", mut);
  }
  function X(p) { return ox + p.x * s; }
  function Y(p) { return oy - p.y * s; }

  // Soft vote of the labeled points; its zero level is the decision boundary.
  function field(lab) {
    var f = new Float64Array(gw * gh), inv = 1 / (2 * SIGMA * SIGMA);
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var x = (i * step - ox) / s, y = (oy - j * step) / s, v = 0, z = 1e-300;
      for (var n = 0; n < lab.length; n++) {
        var p = pts[lab[n]], dx = x - p.x, dy = y - p.y, k = Math.exp(-(dx * dx + dy * dy) * inv);
        v += p.lab ? k : -k; z += k;
      }
      f[j * gw + i] = v / z;
    }
    return f;
  }
  function build() {
    var rect = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, rect.width); H = Math.max(1, rect.height);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    s = Math.min((W - 20) / 3.5, (H - 20) / 2.0);
    ox = W / 2 - 0.5 * s; oy = H / 2 + 0.25 * s;
    gw = Math.ceil(W / step) + 1; gh = Math.ceil(H / step) + 1;
    F = []; buf = new Float64Array(gw * gh);
    var lab = [sA, sB], k = 0;
    for (var r = 0; r <= ROUNDS; r++) {
      while (lab.length < Math.pow(2, r + 1)) lab.push(order[k++]);
      F.push(field(lab));
    }
    // Only draw the boundary where there is data.
    near = new Uint8Array(gw * gh);
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var x = (i * step - ox) / s, y = (oy - j * step) / s;
      for (var n = 0; n < pts.length; n++) {
        var dx = x - pts[n].x, dy = y - pts[n].y;
        if (dx * dx + dy * dy < 0.17) { near[j * gw + i] = 1; break; }
      }
    }
  }
  function blend(a, b, m) { for (var i = 0; i < buf.length; i++) buf[i] = a[i] + (b[i] - a[i]) * m; return buf; }

  // Marching squares for the zero level of f, clipped to the data.
  function boundary(f) {
    ctx.beginPath();
    for (var j = 0; j < gh - 1; j++) for (var i = 0; i < gw - 1; i++) {
      if (!near[j * gw + i]) continue;
      var a = f[j * gw + i], b = f[j * gw + i + 1], c = f[(j + 1) * gw + i + 1], d = f[(j + 1) * gw + i];
      var k = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
      if (k === 0 || k === 15) continue;
      var T = [i + a / (a - b), j], Rr = [i + 1, j + b / (b - c)], B = [i + d / (d - c), j + 1], Lf = [i, j + a / (a - d)];
      var sg = { 1: [Lf, B], 2: [B, Rr], 3: [Lf, Rr], 4: [T, Rr], 5: [T, Lf, B, Rr], 6: [T, B], 7: [T, Lf],
                 8: [T, Lf], 9: [T, B], 10: [T, Rr, Lf, B], 11: [T, Rr], 12: [Lf, Rr], 13: [B, Rr], 14: [Lf, B] }[k];
      for (var e = 0; e < sg.length; e += 2) {
        ctx.moveTo(sg[e][0] * step, sg[e][1] * step); ctx.lineTo(sg[e + 1][0] * step, sg[e + 1][1] * step);
      }
    }
    ctx.stroke();
  }

  function labelTime(p) { return ROUND_AT[p.round - 1] + p.slot * ROUND_MS[p.round - 1] * 0.65; }

  function draw(t, firstCycle) {
    ctx.clearRect(0, 0, W, H);
    var drain = t > RUN_END + HOLD ? ease((t - RUN_END - HOLD) / RESET) : 0;
    var f;
    if (drain > 0) f = blend(F[ROUNDS], F[0], drain);
    else if (t <= INTRO) f = F[0];
    else if (t >= RUN_END) f = F[ROUNDS];
    else {
      var r = 0; while (t >= ROUND_AT[r + 1]) r++;
      f = blend(F[r], F[r + 1], ease((t - ROUND_AT[r]) / (0.9 * ROUND_MS[r])));
    }

    // The boundary.
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(" + mut + "," + (0.85 * (firstCycle ? ease(t / 600) : 1)).toFixed(3) + ")";
    boundary(f);

    // Who taught whom: a brief line from teacher to student.
    ctx.lineWidth = 0.8;
    pts.forEach(function (p) {
      if (p.from < 0) return;
      var age = t - labelTime(p);
      if (age < 0 || age > 700 || drain > 0) return;
      var q = pts[p.from];
      ctx.strokeStyle = "rgba(" + (p.lab ? acc : ink) + "," + (0.5 * (1 - age / 700)).toFixed(3) + ")";
      ctx.beginPath(); ctx.moveTo(X(q), Y(q)); ctx.lineTo(X(p), Y(p)); ctx.stroke();
    });

    // Points: hollow while unlabeled, filled once labeled.
    pts.forEach(function (p, idx) {
      if (idx === sA || idx === sB) return;
      var on = ease((t - labelTime(p)) / 320) * (1 - drain), x = X(p), y = Y(p);
      if (on < 1) {
        ctx.lineWidth = 0.8; ctx.strokeStyle = "rgba(" + ink + "," + (0.36 * (1 - on)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(x, y, 1.9, 0, 6.283); ctx.stroke();
      }
      if (on > 0) {
        ctx.fillStyle = "rgba(" + (p.lab ? acc : ink) + "," + (0.92 * on).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(x, y, 2.2 * (1 + 0.8 * (1 - on)), 0, 6.283); ctx.fill();
      }
    });

    // Seeds: the two given labels, with a pulse as each play begins.
    [sA, sB].forEach(function (idx) {
      var p = pts[idx], col = p.lab ? acc : ink, x = X(p), y = Y(p);
      ctx.fillStyle = "rgb(" + col + ")";
      ctx.beginPath(); ctx.arc(x, y, 2.9, 0, 6.283); ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(" + col + ",0.45)";
      ctx.beginPath(); ctx.arc(x, y, 5.6, 0, 6.283); ctx.stroke();
      var pu = t / 900;
      if (pu < 1) {
        ctx.strokeStyle = "rgba(" + col + "," + (0.45 * (1 - pu)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(x, y, 5.6 + 7 * ease(pu), 0, 6.283); ctx.stroke();
      }
    });
  }

  // Playback: loops while visible; rests (no frames) during the hold.
  var running = false, raf = 0, timer = 0, t0 = 0, tNow = 0, first = true, played = false;
  function frame(now) {
    if (!running) return;
    var t = now - t0;
    if (t >= CYCLE) { t0 += CYCLE * Math.floor(t / CYCLE); t = now - t0; first = false; }
    tNow = t; draw(t, first);
    if (t >= RUN_END + 800 && t < RUN_END + HOLD) {      // nothing moves: sleep until the reset
      timer = setTimeout(function () { timer = 0; if (running) raf = requestAnimationFrame(frame); }, RUN_END + HOLD - t);
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    var now = performance.now();
    if (!played || tNow >= RUN_END) { t0 = now; first = !played; }   // (re)start the play from the top
    else t0 = now - tNow;                                            // resume mid-play
    played = true; running = true;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    if (!running) return;
    running = false; cancelAnimationFrame(raf); clearTimeout(timer); timer = 0;
  }
  function redraw() { if (!running) draw(reduce ? RUN_END + 800 : tNow, !played); }

  readColors(); build();
  new MutationObserver(function () { readColors(); redraw(); })
    .observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  var scheme = window.matchMedia("(prefers-color-scheme: dark)");
  if (scheme.addEventListener) scheme.addEventListener("change", function () { readColors(); redraw(); });
  if ("ResizeObserver" in window) new ResizeObserver(function () { build(); redraw(); }).observe(cv);

  if (reduce) { draw(RUN_END + 800, false); return; }
  draw(0, true);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      if (e[0].isIntersecting && !document.hidden) start(); else stop();
    }, { threshold: 0.6 }).observe(cv);
  } else { start(); }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (cv.getBoundingClientRect().top < innerHeight) start();
  });
})();
