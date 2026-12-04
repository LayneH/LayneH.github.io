/* Site behaviour: theme toggle + teaser videos. Vanilla JS, no dependencies.
   The saved theme is applied inline in <head> so the page never flashes. */
(function () {
  "use strict";
  var root = document.documentElement;

  // ---- Header: hairline once scrolled + reading-progress line --------------
  var header = document.getElementById("site-header");
  var bar = document.getElementById("site-progress");
  if (header) {
    var queued = false;
    var paint = function () {
      queued = false;
      var y = window.scrollY || 0;
      header.classList.toggle("is-scrolled", y > 4);
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      }
    };
    var queue = function () { if (!queued) { queued = true; window.requestAnimationFrame(paint); } };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    paint();
  }

  // ---- Logo: endless zoom on hover ------------------------------------------
  // Each L is the previous one under p -> c + k(p - c), so scaling by 1/k about
  // the fixed point c maps the mark onto itself: the zoom loops without a seam.
  // On leave it finishes the current step, so it always comes to rest intact.
  var mark = document.querySelector(".brand__mark");
  if (mark && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var zg = mark.querySelector(".brand__z");
    var c = mark.getAttribute("data-fixed").split(" ").map(Number);
    var K = 0.5, STEP_MS = 1700;
    var phase = 0, running = false, leaving = false, last = 0, began = 0;
    var setScale = function (s) {
      zg.setAttribute("transform", s === 1 ? "" :
        "translate(" + c[0] + " " + c[1] + ") scale(" + s + ") translate(" + -c[0] + " " + -c[1] + ")");
    };
    var frame = function (ts) {
      if (!last) last = began = ts;
      phase += (ts - last) * Math.min(1, (ts - began) / 400) / STEP_MS; // ease in
      last = ts;
      if (phase >= 1) {
        if (leaving) { phase = 0; last = 0; running = false; setScale(1); return; }
        phase -= 1;
      }
      setScale(Math.pow(1 / K, phase));
      window.requestAnimationFrame(frame);
    };
    var zoomIn = function () { leaving = false; if (!running) { running = true; window.requestAnimationFrame(frame); } };
    var zoomOut = function () { leaving = true; };
    var brand = mark.parentNode;
    brand.addEventListener("mouseenter", zoomIn);
    brand.addEventListener("mouseleave", zoomOut);
    brand.addEventListener("focus", zoomIn);
    brand.addEventListener("blur", zoomOut);
  }

  // ---- Theme toggle --------------------------------------------------------
  var toggle = document.getElementById("theme-toggle");
  var dark = window.matchMedia("(prefers-color-scheme: dark)");
  function theme() { return root.getAttribute("data-theme") || (dark.matches ? "dark" : "light"); }
  function sync() { if (toggle) toggle.setAttribute("aria-pressed", String(theme() === "dark")); }
  if (toggle) {
    sync();
    toggle.addEventListener("click", function () {
      var next = theme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      sync();
    });
  }

  // ---- "Selected work · 03 / 08" -------------------------------------------
  // The pinned section label counts the entry you are reading.
  var counter = document.querySelector(".section__count [data-current]");
  var entries = document.querySelectorAll(".pubs--featured .pub");
  if (counter && entries.length) {
    var ticking = false;
    var update = function () {
      ticking = false;
      var line = window.innerHeight * 0.3, cur = 0;
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].getBoundingClientRect().top <= line) cur = i;
      }
      // At the very bottom the last entry can't reach the line; count it anyway
      // once it is fully on screen.
      var last = entries[entries.length - 1].getBoundingClientRect();
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2 && last.bottom <= window.innerHeight) cur = entries.length - 1;
      var txt = (cur + 1 < 10 ? "0" : "") + (cur + 1);
      if (counter.textContent !== txt) counter.textContent = txt;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("load", update);
    update();
  }

  // ---- Teaser videos ------------------------------------------------------
  // Muted loops that autoplay while on screen and pause when scrolled away, so
  // only visible teasers download and decode. Visitors who ask for reduced
  // motion (or Data Saver) get the poster frame plus native controls instead.
  var videos = document.querySelectorAll("video[data-src]");
  if (!videos.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;

  function host(v) { return v.closest(".pub") || v.parentNode; }
  function load(v) { if (!v.getAttribute("src")) v.src = v.dataset.src; }
  function play(v) {
    load(v);
    var p = v.play();
    host(v).classList.add("is-playing");
    if (p && p.catch) p.catch(function () { host(v).classList.remove("is-playing"); });
  }
  function stop(v) { if (!v.paused) v.pause(); host(v).classList.remove("is-playing"); }

  if (reduce || saveData || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(videos, function (v) { load(v); v.controls = true; });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) play(e.target); else stop(e.target); });
  }, { rootMargin: "100px 0px", threshold: 0.25 });
  Array.prototype.forEach.call(videos, function (v) { io.observe(v); });
})();
