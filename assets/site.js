/* Brae showcase page: theme switch, pipeline diagram, current-section marker. No network, no tracking.
   The page reads in full without this file; it only adds the interactions. */
(function () {
  "use strict";
  var root = document.documentElement;
  var KEY = "brae-showcase-theme";

  function stored() { try { return window.localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { window.localStorage.setItem(KEY, v); } catch (e) { /* private window: keep going */ } }

  var theme = stored() === "light" ? "light" : "dark";
  root.setAttribute("data-theme", theme);
  root.classList.add("js");

  var STEPS = [
    { who: "Agent seat", lane: "Agents build and review", text: "Maps every code path and test before any code is written, so the builder and the reviewer work from the same spec." },
    { who: "Agent seat", lane: "Agents build and review", text: "Builds to the spec. Money-boundary changes currently go through the interim approval gate." },
    { who: "Agent seat, a different model", lane: "Agents build and review", text: "Every build is reviewed by a different model from the one that built it." },
    { who: "Automated", lane: "Checks and rehearsal", text: "Automated tests run on the change." },
    { who: "Rehearsal on a copy", lane: "Checks and rehearsal", text: "A full run on a copy of production. Release scripts are rehearsed end to end before they touch the real thing." },
    { who: "Human (interim)", lane: "Interim gate and deploy", text: "Current interim human sign-off on money-boundary changes while the autonomous AI-agent trust system and fail-safes are built." },
    { who: "Release scripts", lane: "Interim gate and deploy", text: "The deploy is split into stages, and each stage leaves recorded proof." },
    { who: "Staged rollout (interim)", lane: "Interim gate and deploy", text: "Each stage runs in order with verification checks; interim human execution until the autonomous trust system replaces it." },
    { who: "Check on production", lane: "Live check", text: "Probes check the first live cycle after the deploy." }
  ];

  function ready(fn) {
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", fn); } else { fn(); }
  }

  ready(function () {
    /* theme */
    var tbtn = document.getElementById("theme");
    function paint() {
      root.setAttribute("data-theme", theme);
      if (tbtn) {
        tbtn.setAttribute("aria-pressed", theme === "light" ? "true" : "false");
        tbtn.querySelector(".t").textContent = theme === "light" ? "dark mode" : "light mode";
      }
    }
    if (tbtn) {
      tbtn.hidden = false;
      tbtn.addEventListener("click", function () { theme = theme === "light" ? "dark" : "light"; store(theme); paint(); });
    }
    paint();

    /* pipeline */
    var nodes = Array.prototype.slice.call(document.querySelectorAll(".pnode"));
    var panel = document.getElementById("ppanel");
    if (nodes.length === STEPS.length && panel) {
      var cur = 0;
      var el = {
        step: panel.querySelector(".step"), title: panel.querySelector("h3"), text: panel.querySelector(".ptext"),
        who: panel.querySelector(".pwho"), lane: panel.querySelector(".plane")
      };
      var select = function (i, focus) {
        cur = (i + nodes.length) % nodes.length;
        nodes.forEach(function (n, k) { n.setAttribute("aria-pressed", k === cur ? "true" : "false"); });
        el.step.textContent = "Step " + (cur + 1) + " of " + nodes.length;
        el.title.textContent = nodes[cur].querySelector(".lbl").textContent;
        el.text.textContent = STEPS[cur].text;
        el.who.textContent = STEPS[cur].who;
        el.lane.textContent = STEPS[cur].lane;
        if (focus) { nodes[cur].focus(); }
      };
      nodes.forEach(function (n, i) {
        n.addEventListener("click", function () { select(i, false); });
        n.addEventListener("keydown", function (ev) {
          if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { ev.preventDefault(); select(i + 1, true); }
          if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { ev.preventDefault(); select(i - 1, true); }
        });
      });
      var prev = document.getElementById("pprev"), next = document.getElementById("pnext");
      if (prev) { prev.addEventListener("click", function () { select(cur - 1, false); }); }
      if (next) { next.addEventListener("click", function () { select(cur + 1, false); }); }
      select(0, false);
    }

    /* mark the section in view in the top navigation */
    var links = Array.prototype.slice.call(document.querySelectorAll(".top nav a[href^='#']"));
    if ("IntersectionObserver" in window && links.length) {
      var byId = {};
      links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) { return; }
          links.forEach(function (a) { a.removeAttribute("aria-current"); });
          var a = byId[en.target.id];
          if (a) { a.setAttribute("aria-current", "true"); }
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) { io.observe(s); } });
    }
  });
})();
