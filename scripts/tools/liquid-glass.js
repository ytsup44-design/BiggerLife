/* liquid-glass.js : turns the Liquid Glass skin on and tags each full-screen menu with a theme (school / work).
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
    if (!screen || !title) return;
    var THEMES = [
      [/school|class|college|universit|education|grade|student/i, "school"],
      [/occupation|job|career|work|employ|military|business/i, "work"],
    ];
    function apply() {
      var t = (title.textContent || "").trim(), theme = "";
      for (var i = 0; i < THEMES.length; i++) if (THEMES[i][0].test(t)) { theme = THEMES[i][1]; break; }
      if (theme) screen.setAttribute("data-theme", theme); else screen.removeAttribute("data-theme");
    }
    new MutationObserver(apply).observe(title, { childList: true, characterData: true, subtree: true });
    apply();
  } catch (e) {}
})();
