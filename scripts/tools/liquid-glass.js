/* liquid-glass.js : turns the Liquid Glass skin on, tags each full-screen menu with a theme (school / work),
   and runs a contrast guard so text is never unreadable (light text on a white box, or dark text on dark glass).
   Visual only. Off switch: open the game with ?lg=0 (saved), ?lg=1 turns it back on. */
(function () {
  "use strict";
  try {
    var q = /[?&]lg=([01])/.exec(location.search);
    if (q) localStorage.setItem("fl-lg", q[1]);
    var on = localStorage.getItem("fl-lg") !== "0";
    var root = document.documentElement;
    root.classList.toggle("lg", on);
    if (!on) return;
    var screen = document.getElementById("screen"), title = document.getElementById("sTitle");
    if (screen && title) {
      var THEMES = [
        [/school|class|college|universit|education|grade|student/i, "school"],
        [/occupation|job|career|work|employ|military|business/i, "work"],
      ];
      var apply = function () {
        var t = (title.textContent || "").trim(), theme = "";
        for (var i = 0; i < THEMES.length; i++) if (THEMES[i][0].test(t)) { theme = THEMES[i][1]; break; }
        if (theme) screen.setAttribute("data-theme", theme); else screen.removeAttribute("data-theme");
      };
      new MutationObserver(apply).observe(title, { childList: true, characterData: true, subtree: true });
      apply();
    }

    /* ---------- contrast guard ---------- */
    var LIGHT_TXT = "#f4f3ff", DARK_TXT = "#1b1646";
    function parse(c) {
      var m = /rgba?\(([^)]+)\)/.exec(c || "");
      if (!m) return null;
      var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat);
      return { r: p[0], g: p[1], b: p[2], a: p.length > 3 && !isNaN(p[3]) ? p[3] : 1 };
    }
    function lum(c) {
      var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
    }
    /* background luminance behind an element. Returns -1 when an image sits behind it (leave those alone). */
    function behind(el) {
      for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
        var cs = getComputedStyle(n);
        if (cs.backgroundImage && cs.backgroundImage !== "none" && !n.classList.contains("phone")) return -1;
        var bg = parse(cs.backgroundColor);
        if (bg && bg.a >= 0.6) return lum(bg);
        if (n.classList && n.classList.contains("phone")) break;
      }
      return 0.03;
    }
    function guard(rootEl) {
      var els = rootEl.querySelectorAll("*"), n = Math.min(els.length, 1500);
      for (var i = 0; i < n; i++) {
        var el = els[i];
        if (!el.firstChild || el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.tagName === "IMG" || el.tagName === "SVG") continue;
        var hasText = false;
        for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { hasText = true; break; }
        if (!hasText && el.tagName !== "BUTTON" && el.tagName !== "INPUT") continue;
        var cs = getComputedStyle(el), fg = parse(cs.color);
        if (!fg) continue;
        var bl = behind(el);
        if (bl < 0) continue;
        var fl = lum(fg), hi = Math.max(fl, bl), lo = Math.min(fl, bl), ratio = (hi + 0.05) / (lo + 0.05);
        if (ratio >= 3.2) { if (el.dataset.lgfix) { el.style.removeProperty("color"); delete el.dataset.lgfix; } continue; }
        el.style.setProperty("color", bl > 0.4 ? DARK_TXT : LIGHT_TXT, "important");
        el.dataset.lgfix = "1";
      }
    }
    var phone = document.querySelector(".phone") || document.body, pending = false;
    function schedule() {
      if (pending) return;
      pending = true;
      (window.requestAnimationFrame || setTimeout)(function () { pending = false; try { guard(phone); } catch (e) {} });
    }
    new MutationObserver(schedule).observe(phone, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["class"] });
    schedule();
  } catch (e) {}
})();
