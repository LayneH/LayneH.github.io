/* Site behavior: theme toggle, lazy autoplaying video, scroll-reveal, nav shadow.
   Vanilla, dependency-free. The no-flash theme setup lives inline in <head>. */
(function () {
  "use strict";
  var root = document.documentElement;

  // ---- Theme toggle -------------------------------------------------------
  var toggle = document.getElementById("theme-toggle");
  function effectiveTheme() {
    var attr = root.getAttribute("data-theme");
    if (attr) return attr;
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  if (toggle) {
    var sync = function () { toggle.setAttribute("aria-pressed", effectiveTheme() === "dark"); };
    sync();
    toggle.addEventListener("click", function () {
      var next = effectiveTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      sync();
    });
  }

  // ---- Sticky-nav shadow --------------------------------------------------
  var nav = document.getElementById("site-nav");
  if (nav) {
    var onScroll = function () { nav.classList.toggle("is-stuck", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---- Lazy autoplaying teaser videos ------------------------------------
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var vids = document.querySelectorAll("video[data-src]");
  if (vids.length) {
    if (!("IntersectionObserver" in window) || reduced || saveData) {
      // No autoplay: load the source and expose controls instead.
      Array.prototype.forEach.call(vids, function (v) {
        if (v.dataset.src) { v.src = v.dataset.src; v.controls = true; }
      });
    } else {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) {
            if (!v.src) v.src = v.dataset.src;
            var p = v.play();
            if (p && p.catch) p.catch(function () { v.controls = true; });
          } else if (v.src) {
            v.pause();
          }
        });
      }, { rootMargin: "150px 0px" });
      Array.prototype.forEach.call(vids, function (v) { vio.observe(v); });
    }
  }

  // ---- Scroll-reveal ------------------------------------------------------
  var reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window && root.classList.contains("motion-ok")) {
      var rio = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("is-visible"); obs.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.04 });
      Array.prototype.forEach.call(reveals, function (el) { rio.observe(el); });
    } else {
      Array.prototype.forEach.call(reveals, function (el) { el.classList.add("is-visible"); });
    }
  }
})();
