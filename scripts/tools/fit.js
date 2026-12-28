/* BiggerLife: the game fits the device by itself.
   Phones: nothing to do, the game already fills them. Tablets and computers: the whole game runs in a frame of phone size, and the frame is
   scaled up until it fills the height (or the width) of the window. Everything inside keeps working in its own pixels. */
(function () {
  "use strict";
  var root = document.documentElement, inner = /[?&]fit=1\b/.test(location.search);
  if (inner) {
    root.classList.add("bl-fit");
    /* full screen is asked for the whole stage, not only for the frame, or the scaling would be lost */
    try {
      var od = window.parent.document, or = od.documentElement, el = function () { return od.fullscreenElement || od.webkitFullscreenElement ? root : null; };
      if (window.parent !== window) ["requestFullscreen", "webkitRequestFullscreen"].forEach(function (k) { if (or[k]) root[k] = function (o) { return or[k](o); }; });
      if (window.parent !== window) ["exitFullscreen", "webkitExitFullscreen"].forEach(function (k) { if (od[k]) document[k] = function () { return od[k](); }; });
      if (window.parent !== window) ["fullscreenElement", "webkitFullscreenElement"].forEach(function (k) { Object.defineProperty(document, k, { configurable: true, get: el }); });
      if (window.parent !== window) ["fullscreenchange", "webkitfullscreenchange"].forEach(function (k) { od.addEventListener(k, function () { document.dispatchEvent(new Event(k)); }); });
    } catch (e) {}
    return;
  }
  var small = function () { return Math.min(screen.width || innerWidth, screen.height || innerHeight, 9999) <= 500; };
  if (window.top !== window.self || small() || /[?&]nofit\b/.test(location.search)) return;
  /* this page becomes only the stage; the game itself is loaded once, inside. <plaintext> turns the rest of this file into hidden text, so none of it runs twice */
  var u = function (s) { return String(new URL(s, location.href)); };
  document.write('<title>BiggerLife</title><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#1b1030"><link rel="manifest" href="' + u("manifest.webmanifest") + '"><link rel="apple-touch-icon" href="' + u("icons/apple-touch-icon.png") + '"><link rel="icon" href="' + u("icons/icon-192.png") + '"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><style>html,body{margin:0;height:100%;overflow:hidden;overscroll-behavior:none;background:#1b1030}body{background:radial-gradient(70% 90% at 50% 45%,#4b2c70,#241540 62%,#150b26)}iframe{position:fixed;border:0;transform-origin:0 0;background:#1b1030;box-shadow:0 0 70px #000b,0 0 0 3px #d9a441}iframe.full{box-shadow:none}plaintext{display:none}</style></head><body><iframe id="blFit" title="BiggerLife" allow="fullscreen; autoplay; clipboard-write; gamepad" allowfullscreen></iframe><plaintext>');
  var f = document.getElementById("blFit"), h = location.search + (location.search ? "&" : "?") + "fit=1" + location.hash;
  function fit() {
    var W = innerWidth, H = innerHeight, tall = W < H, z, w;
    /* on a tablet held upright the game may be a bit wider than a phone, so that it reaches the edges */
    if (tall) { z = Math.max(1, Math.min(H / 780, W / 390)); w = Math.min(560, W / z); }
    else { z = Math.max(1, Math.min(H / 844, W / 430)); w = Math.min(430, W / z); }
    if (W - w * z < 4) w = W / z;
    var s = f.style, x = Math.round((W - w * z) / 2);
    s.width = w + "px"; s.height = H / z + "px"; s.left = x + "px"; s.top = "0"; s.transform = z === 1 ? "none" : "scale(" + z + ")"; f.className = x < 2 ? "full" : "";
  }
  addEventListener("resize", fit); addEventListener("orientationchange", function () { setTimeout(fit, 200); });
  fit(); f.src = location.pathname + h;
  var focus = function () { try { f.contentWindow.focus(); } catch (e) {} }; f.addEventListener("load", focus); addEventListener("focus", focus);
})();
