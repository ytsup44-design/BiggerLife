/* NaBlooLife v2 — new frame + School screen (Phase 1 UI pilot).
   No gameplay logic changes: every card calls the same schoolAction / collegeAction
   that the old list used. Loaded last, after all core scripts. */
(() => {
  "use strict";
  const phone = document.querySelector(".phone");
  if (!phone || window.NV2_UI) return;
  window.NV2_UI = true;

  // ------------------------------------------------------------------ helpers
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pct = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
  const cityOf = () => {
    try {
      const c = COUNTRIES[state.country] || [];
      return state.city || c[1] || "";
    } catch {
      return "";
    }
  };
  const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];
  const gradeNo = () => Math.max(1, Math.min(12, (Number(state && state.age) || 6) - 5));
  const barGrad = (kind, p) =>
    kind === "grades"
      ? "linear-gradient(90deg,#ffd45c,#f2b21b)"
      : kind === "pop"
        ? "linear-gradient(90deg,#7ee08a,#34b25a)"
        : p > 60
          ? "linear-gradient(90deg,#ef8a6a,#dc4a3a)"
          : "linear-gradient(90deg,#7fd3c4,#2bb3a3)";

  // ------------------------------------------------------------------ themes are replaced
  const THEME_CLASSES = ["dark", "gold", "christmas", "rainbow", "y2018", "famous-theme", "halloween"];
  try {
    localStorage.setItem("bitlifepp-theme", "light");
  } catch {}
  const stripTheme = () => {
    THEME_CLASSES.forEach((c) => {
      if (phone.classList.contains(c)) phone.classList.remove(c);
    });
    if (!phone.classList.contains("nv2")) phone.classList.add("nv2");
  };
  stripTheme();
  new MutationObserver(stripTheme).observe(phone, { attributes: true, attributeFilter: ["class"] });

  // the theme menu entry goes away (one new look now)
  const dropThemesRow = () => {
    try {
      const row = sList.querySelector('[data-mm="themes"]');
      if (row) row.remove();
    } catch {}
  };
  try {
    new MutationObserver(dropThemesRow).observe(sList, { childList: true });
    dropThemesRow();
  } catch {}
  if (typeof window.openThemes === "function") {
    window.openThemes = function () {
      try {
        if (typeof play === "function") play("choice");
      } catch {}
      if (typeof notice === "function")
        notice("One new look", "The new design has one style now. Themes are no longer needed.", null, true);
    };
  }

  // ------------------------------------------------------------------ story bar
  const FOLD_KEY = "fl_v2_fold";
  const storyBar = document.getElementById("nvStory");
  const logEl = document.getElementById("log");
  if (storyBar && logEl) {
    let folded = false;
    try {
      folded = localStorage.getItem(FOLD_KEY) === "1";
    } catch {}
    phone.classList.toggle("nv-fold", folded);
    storyBar.addEventListener("click", () => {
      const on = !phone.classList.contains("nv-fold");
      phone.classList.toggle("nv-fold", on);
      try {
        localStorage.setItem(FOLD_KEY, on ? "1" : "0");
      } catch {}
      if (!on) logEl.scrollTop = logEl.scrollHeight;
    });
  }
  const updateStorySub = () => {
    const sub = document.getElementById("nvStorySub");
    if (!sub || !logEl) return;
    const year = logEl.querySelector(".year:last-child");
    if (!year) return;
    const h = year.querySelector("h3");
    const ps = year.querySelectorAll("p");
    const p = ps.length ? ps[ps.length - 1] : null;
    const age = h ? h.textContent.replace(/\s*\(.*\)\s*$/, "").replace(/^Age:\s*/i, "Age ") : "Age 0";
    const txt = p ? p.textContent.replace(/\s+/g, " ").trim() : "";
    sub.textContent = txt
      ? age + " · " + (txt.length > 46 ? txt.slice(0, 45).trim() + "…" : txt)
      : age + " · your life so far";
  };
  if (logEl) {
    new MutationObserver(updateStorySub).observe(logEl, { childList: true, subtree: true, characterData: true });
    updateStorySub();
  }

  // ------------------------------------------------------------------ room art (SVG, no external files)
  function roomSvg(key) {
    if (key === "middle") return `
<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="nvWM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcebfb"/><stop offset="1" stop-color="#bcd5ef"/></linearGradient>
    <linearGradient id="nvFM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2dcd0"/><stop offset="1" stop-color="#cfc8b8"/></linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#nvWM)"/>
  <rect y="192" width="400" height="9" fill="#93aecf"/>
  <rect y="198" width="400" height="102" fill="url(#nvFM)"/>
  <path d="M80 198v102M160 198v102M240 198v102M320 198v102M0 232h400M0 266h400" stroke="rgba(90,110,140,.12)" stroke-width="2"/>
  <rect x="86" y="32" width="216" height="110" rx="9" fill="#9a6b3a"/>
  <rect x="94" y="40" width="200" height="94" rx="4" fill="#3f7d5a"/>
  <g fill="none" stroke="#eaf6ee" stroke-width="2">
    <ellipse cx="138" cy="82" rx="23" ry="9" transform="rotate(28 138 82)"/>
    <ellipse cx="138" cy="82" rx="23" ry="9" transform="rotate(-28 138 82)"/>
    <path d="M196 98c0-12 6-12 6-24 0-8 12-8 12 0 0 12 6 12 6 24z"/>
    <path d="M200 86h16"/>
  </g>
  <circle cx="138" cy="82" r="4" fill="#f6c343"/>
  <circle cx="196" cy="66" r="11" fill="#f2a65a"/>
  <ellipse cx="196" cy="66" rx="18" ry="5" fill="none" stroke="#eaf6ee" stroke-width="1.6" transform="rotate(-22 196 66)"/>
  <circle cx="252" cy="70" r="3" fill="#f6c343"/><circle cx="268" cy="92" r="2" fill="#eaf6ee"/><circle cx="234" cy="102" r="2" fill="#eaf6ee"/>
  <rect x="104" y="142" width="56" height="7" rx="3" fill="#7a5230"/>
  <!-- poster -->
  <rect x="316" y="40" width="64" height="86" rx="4" fill="#ffffff" stroke="#cdd8e6" stroke-width="3"/>
  <rect x="324" y="50" width="48" height="14" rx="3" fill="#3f7d5a"/>
  <rect x="324" y="70" width="20" height="20" rx="4" fill="#f6c343"/><rect x="348" y="70" width="24" height="20" rx="4" fill="#ef7b6b"/>
  <rect x="324" y="96" width="48" height="8" rx="4" fill="#c6d8f0"/><rect x="324" y="110" width="30" height="8" rx="4" fill="#c6d8f0"/>
  <circle cx="348" cy="44" r="3" fill="#e8614a"/>
  <!-- globe -->
  <circle cx="40" cy="128" r="21" fill="#5aa9e6"/>
  <path d="M28 118c8 4 16 0 22 6 3 3 0 9-5 9-8 0-10 7-17 4-7-4-5-16 0-19zM46 140c4-6 10-4 10 2 0 4-5 6-9 4-3-2-3-4-1-6z" fill="#69c27a"/>
  <path d="M40 150v18" stroke="#7a5230" stroke-width="4"/>
  <rect x="26" y="166" width="28" height="8" rx="4" fill="#7a5230"/>
  <!-- bookshelf -->
  <rect x="8" y="170" width="74" height="82" rx="5" fill="#c98c4a"/>
  <rect x="14" y="176" width="62" height="30" rx="3" fill="#a8703a"/>
  <rect x="14" y="212" width="62" height="32" rx="3" fill="#a8703a"/>
  <g>
    <rect x="18" y="180" width="8" height="24" rx="2" fill="#ef7b6b"/><rect x="28" y="184" width="8" height="20" rx="2" fill="#5aa9e6"/><rect x="38" y="178" width="8" height="26" rx="2" fill="#f6c343"/><rect x="48" y="183" width="8" height="21" rx="2" fill="#69c27a"/><rect x="58" y="180" width="8" height="24" rx="2" fill="#9b6fd0"/>
    <rect x="18" y="216" width="10" height="26" rx="2" fill="#5aa9e6"/><rect x="30" y="220" width="10" height="22" rx="2" fill="#f6c343"/><rect x="42" y="217" width="10" height="25" rx="2" fill="#ef7b6b"/><rect x="54" y="222" width="10" height="20" rx="2" fill="#69c27a"/>
  </g>
  <!-- plant -->
  <rect x="346" y="216" width="36" height="30" rx="6" fill="#d98a5a"/>
  <g fill="#5fb374">
    <ellipse cx="364" cy="204" rx="8" ry="18"/>
    <ellipse cx="350" cy="212" rx="7" ry="15" transform="rotate(-28 350 212)"/>
    <ellipse cx="378" cy="212" rx="7" ry="15" transform="rotate(28 378 212)"/>
  </g>
  <!-- desks at the corners -->
  <rect x="-8" y="234" width="88" height="10" rx="4" fill="#b98a54"/><rect x="6" y="244" width="8" height="46" fill="#8f6535"/><rect x="62" y="244" width="8" height="46" fill="#8f6535"/>
  <rect x="320" y="234" width="88" height="10" rx="4" fill="#b98a54"/><rect x="330" y="244" width="8" height="46" fill="#8f6535"/><rect x="386" y="244" width="8" height="46" fill="#8f6535"/>
  <ellipse cx="198" cy="266" rx="128" ry="26" fill="#5b8fd9"/>
  <ellipse cx="198" cy="266" rx="110" ry="21" fill="#7fb0e8"/>
  <ellipse cx="198" cy="266" rx="90" ry="16" fill="#b7d4f5"/>
  <ellipse cx="198" cy="266" rx="68" ry="11" fill="#e8f0fb"/>
</svg>`;
    if (key === "high") return `
<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="nvWH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf0dd"/><stop offset="1" stop-color="#efdfc2"/></linearGradient>
    <linearGradient id="nvFH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2a56f"/><stop offset="1" stop-color="#c08e58"/></linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#nvWH)"/>
  <rect y="192" width="400" height="9" fill="#c9a878"/>
  <rect y="198" width="400" height="102" fill="url(#nvFH)"/>
  <path d="M0 228h400M0 258h400M0 286h400" stroke="rgba(100,65,25,.14)" stroke-width="2"/>
  <rect x="84" y="30" width="220" height="116" rx="9" fill="#7a5230"/>
  <rect x="92" y="38" width="204" height="100" rx="4" fill="#2f5d46"/>
  <g fill="none" stroke="#eaf6ee" stroke-width="2.4">
    <path d="M116 122V58M116 122H272"/>
    <path d="M124 108l32-16 28 6 34-26 40-12" stroke="#f6c343" stroke-width="3.4"/>
    <path d="M232 102l14-20 14 20z"/>
    <path d="M150 118c0-10 5-10 5-20 0-7 10-7 10 0 0 10 5 10 5 20"/>
  </g>
  <circle cx="124" cy="108" r="3.4" fill="#f6c343"/><circle cx="156" cy="92" r="3.4" fill="#f6c343"/><circle cx="246" cy="82" r="3.4" fill="#f6c343"/>
  <rect x="100" y="146" width="58" height="7" rx="3" fill="#5f3f22"/>
  <!-- poster -->
  <rect x="14" y="46" width="56" height="76" rx="4" fill="#fff" stroke="#e3d4b6" stroke-width="3"/>
  <polygon points="28,102 42,68 56,102" fill="#e8614a"/><circle cx="42" cy="64" r="7" fill="#f6c343"/>
  <rect x="24" y="108" width="36" height="7" rx="3" fill="#cfe0f5"/>
  <circle cx="42" cy="50" r="3" fill="#3b82f6"/>
  <!-- trophy cabinet -->
  <rect x="310" y="104" width="82" height="128" rx="5" fill="#c98c4a"/>
  <rect x="316" y="110" width="70" height="114" rx="3" fill="#e8f3fb"/>
  <path d="M316 148h70M316 186h70" stroke="#c98c4a" stroke-width="5"/>
  <g fill="#f6c343">
    <rect x="330" y="132" width="6" height="10"/><path d="M324 116h18v10c0 6-4 9-9 9s-9-3-9-9z"/>
    <rect x="354" y="170" width="6" height="10"/><path d="M348 154h18v10c0 6-4 9-9 9s-9-3-9-9z"/>
    <rect x="334" y="170" width="6" height="10"/><path d="M328 154h18v10c0 6-4 9-9 9s-9-3-9-9z"/>
  </g>
  <g fill="#f6c343" opacity=".95">
    <rect x="356" y="132" width="6" height="10"/><path d="M350 116h18v10c0 6-4 9-9 9s-9-3-9-9z"/>
  </g>
  <!-- teacher desk -->
  <rect x="4" y="202" width="98" height="12" rx="4" fill="#a8703a"/>
  <rect x="14" y="214" width="9" height="62" fill="#7f4f28"/><rect x="84" y="214" width="9" height="62" fill="#7f4f28"/>
  <g>
    <rect x="18" y="188" width="54" height="8" rx="3" fill="#e8614a"/><rect x="22" y="180" width="48" height="8" rx="3" fill="#5aa9e6"/><rect x="26" y="172" width="40" height="8" rx="3" fill="#f6c343"/>
  </g>
  <circle cx="88" cy="194" r="8" fill="#e8614a"/><path d="M88 186c1-5 5-6 6-8" stroke="#5b7a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <!-- desks at the corners -->
  <rect x="-8" y="236" width="86" height="10" rx="4" fill="#b98a54"/><rect x="4" y="246" width="8" height="46" fill="#8f6535"/><rect x="58" y="246" width="8" height="46" fill="#8f6535"/>
  <rect x="322" y="236" width="86" height="10" rx="4" fill="#b98a54"/><rect x="334" y="246" width="8" height="46" fill="#8f6535"/><rect x="388" y="246" width="8" height="46" fill="#8f6535"/>
  <ellipse cx="194" cy="266" rx="134" ry="26" fill="#7a5cc9"/>
  <ellipse cx="194" cy="266" rx="114" ry="21" fill="#a386e0"/>
  <ellipse cx="194" cy="266" rx="92" ry="16" fill="#d4c2f2"/>
  <ellipse cx="194" cy="266" rx="68" ry="11" fill="#f1eafc"/>
</svg>`;
    if (key === "college") return `
<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="nvWC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e3c8"/><stop offset="1" stop-color="#dfc8a2"/></linearGradient>
    <linearGradient id="nvFC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6840"/><stop offset="1" stop-color="#7d5030"/></linearGradient>
    <linearGradient id="nvSunC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffeec4"/><stop offset="1" stop-color="#ffc46b"/></linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#nvWC)"/>
  <rect y="192" width="400" height="9" fill="#b08a5c"/>
  <rect y="198" width="400" height="102" fill="url(#nvFC)"/>
  <path d="M0 228h400M0 258h400M0 286h400" stroke="rgba(40,20,5,.18)" stroke-width="2"/>
  <circle cx="140" cy="12" r="30" fill="#ffe7a8" opacity=".5"/><circle cx="262" cy="12" r="30" fill="#ffe7a8" opacity=".5"/>
  <rect x="70" y="26" width="254" height="124" rx="10" fill="#6d4a2a"/>
  <rect x="78" y="34" width="238" height="108" rx="4" fill="#39503b"/>
  <g>
    <rect x="98" y="88" width="18" height="42" rx="3" fill="#f6c343"/>
    <rect x="122" y="72" width="18" height="58" rx="3" fill="#69c27a"/>
    <rect x="146" y="98" width="18" height="32" rx="3" fill="#7fb0e8"/>
    <path d="M94 130h76" stroke="#eaf6ee" stroke-width="2"/>
    <g fill="none" stroke="#eaf6ee" stroke-width="2">
      <path d="M228 96l16-18M258 96l-16-18M228 96l30 0"/>
      <circle cx="244" cy="72" r="7"/><circle cx="220" cy="102" r="6"/><circle cx="268" cy="102" r="6"/>
      <path d="M186 128c0-10 8-10 8-20 0-7 12-7 12 0 0 10 8 10 8 20"/>
      <path d="M190 118h20"/>
    </g>
  </g>
  <rect x="78" y="152" width="58" height="7" rx="3" fill="#54371d"/>
  <!-- windows -->
  <path d="M8 140V96c0-15 10-26 23-26s23 11 23 26v44z" fill="url(#nvSunC)" stroke="#6d4a2a" stroke-width="4"/>
  <path d="M31 70v70M8 106h46" stroke="#6d4a2a" stroke-width="3"/>
  <!-- bookshelf -->
  <rect x="332" y="52" width="58" height="152" rx="5" fill="#6d4a2a"/>
  <rect x="338" y="58" width="46" height="42" rx="2" fill="#4f3319"/>
  <rect x="338" y="106" width="46" height="42" rx="2" fill="#4f3319"/>
  <rect x="338" y="154" width="46" height="42" rx="2" fill="#4f3319"/>
  <g>
    <rect x="342" y="64" width="8" height="36" rx="2" fill="#e8614a"/><rect x="352" y="70" width="8" height="30" rx="2" fill="#f6c343"/><rect x="362" y="62" width="8" height="38" rx="2" fill="#5aa9e6"/><rect x="372" y="68" width="8" height="32" rx="2" fill="#69c27a"/>
    <rect x="342" y="112" width="8" height="36" rx="2" fill="#9b6fd0"/><rect x="352" y="118" width="8" height="30" rx="2" fill="#f6c343"/><rect x="362" y="110" width="8" height="38" rx="2" fill="#e8614a"/><rect x="372" y="116" width="8" height="32" rx="2" fill="#7fb0e8"/>
    <rect x="342" y="160" width="8" height="36" rx="2" fill="#69c27a"/><rect x="352" y="166" width="8" height="30" rx="2" fill="#f6c343"/><rect x="362" y="158" width="8" height="38" rx="2" fill="#9b6fd0"/><rect x="372" y="164" width="8" height="32" rx="2" fill="#e8614a"/>
  </g>
  <!-- lectern -->
  <rect x="298" y="214" width="46" height="48" rx="4" fill="#8a5a34"/>
  <rect x="290" y="206" width="62" height="12" rx="4" fill="#a8703a"/>
  <path d="M312 206l-6-10 26-4 6 10z" fill="#fff7e2" stroke="#c9a25e" stroke-width="1.6"/>
  <!-- benches -->
  <g>
    <rect x="-8" y="222" width="86" height="12" rx="4" fill="#b07a45"/><rect x="-8" y="252" width="86" height="12" rx="4" fill="#a06e3c"/>
    <rect x="322" y="222" width="86" height="12" rx="4" fill="#b07a45"/><rect x="322" y="252" width="86" height="12" rx="4" fill="#a06e3c"/>
  </g>
  <ellipse cx="198" cy="268" rx="120" ry="22" fill="#b04a3a"/>
  <ellipse cx="198" cy="268" rx="102" ry="18" fill="#d97a4a"/>
  <ellipse cx="198" cy="268" rx="82" ry="14" fill="#f0b05a"/>
  <ellipse cx="198" cy="268" rx="60" ry="10" fill="#f5dcae"/>
</svg>`;
    // elementary (default)
    return `
<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="nvWE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dcf2e8"/><stop offset="1" stop-color="#bfe3d8"/></linearGradient>
    <linearGradient id="nvFE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eec593"/><stop offset="1" stop-color="#d8a76d"/></linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#nvWE)"/>
  <rect y="192" width="400" height="9" fill="#8fbfb0"/>
  <rect y="198" width="400" height="102" fill="url(#nvFE)"/>
  <path d="M0 228h400M0 258h400M0 286h400" stroke="rgba(120,80,30,.12)" stroke-width="2"/>
  <!-- window -->
  <rect x="12" y="46" width="62" height="78" rx="8" fill="#bfe6ff" stroke="#ffffff" stroke-width="6"/>
  <path d="M43 48v74M14 85h58" stroke="#ffffff" stroke-width="5"/>
  <circle cx="27" cy="64" r="8" fill="#ffe27a"/>
  <!-- whiteboard -->
  <rect x="88" y="34" width="218" height="112" rx="9" fill="#b47c40"/>
  <rect x="96" y="42" width="202" height="96" rx="4" fill="#f8f6ef"/>
  <polygon points="128,112 148,72 168,112" fill="#e8614a"/>
  <rect x="180" y="76" width="36" height="36" rx="4" fill="#5aa9e6"/>
  <circle cx="242" cy="94" r="18" fill="#f6c343"/>
  <rect x="264" y="86" width="34" height="24" rx="4" fill="#7fcf7a"/>
  <rect x="104" y="144" width="58" height="7" rx="3" fill="#8a5a2a"/>
  <rect x="168" y="142" width="16" height="6" rx="2" fill="#e8614a"/><rect x="188" y="142" width="16" height="6" rx="2" fill="#5aa9e6"/><rect x="208" y="142" width="16" height="6" rx="2" fill="#f6c343"/>
  <!-- cubby shelf + backpacks -->
  <rect x="302" y="128" width="90" height="104" rx="6" fill="#c98c4a"/>
  <rect x="308" y="134" width="37" height="42" rx="4" fill="#a8703a"/>
  <rect x="349" y="134" width="37" height="42" rx="4" fill="#a8703a"/>
  <rect x="308" y="182" width="37" height="42" rx="4" fill="#a8703a"/>
  <rect x="349" y="182" width="37" height="42" rx="4" fill="#a8703a"/>
  <g>
    <rect x="316" y="140" width="21" height="26" rx="5" fill="#e8614a"/><path d="M322 140c0-5 9-5 9 0" fill="none" stroke="#b6452f" stroke-width="2"/>
    <rect x="357" y="140" width="21" height="26" rx="5" fill="#f6c343"/><path d="M363 140c0-5 9-5 9 0" fill="none" stroke="#c9931b" stroke-width="2"/>
    <rect x="316" y="188" width="21" height="26" rx="5" fill="#5aa9e6"/><path d="M322 188c0-5 9-5 9 0" fill="none" stroke="#3b7fb5" stroke-width="2"/>
    <rect x="357" y="188" width="21" height="26" rx="5" fill="#9b6fd0"/><path d="M363 188c0-5 9-5 9 0" fill="none" stroke="#6f48a0" stroke-width="2"/>
  </g>
  <!-- fish tank -->
  <rect x="314" y="80" width="66" height="42" rx="7" fill="#cfeeff" stroke="#8fb3c9" stroke-width="3"/>
  <rect x="320" y="86" width="54" height="30" rx="4" fill="#9fd8f0" opacity=".55"/>
  <ellipse cx="348" cy="104" rx="11" ry="6" fill="#f58a3c"/><polygon points="357,104 366,96 366,112" fill="#f58a3c"/>
  <circle cx="343" cy="102" r="1.6" fill="#3a2a1a"/>
  <path d="M324 116c3-10 6-10 8 0M332 116c3-9 6-9 8 0" fill="none" stroke="#4fae6a" stroke-width="3" stroke-linecap="round"/>
  <circle cx="360" cy="92" r="2.4" fill="#fff"/><circle cx="356" cy="98" r="1.7" fill="#fff"/>
  <!-- rug -->
  <ellipse cx="188" cy="262" rx="152" ry="36" fill="#e86a5a"/>
  <ellipse cx="188" cy="262" rx="132" ry="30" fill="#f5a04a"/>
  <ellipse cx="188" cy="262" rx="112" ry="25" fill="#f6d365"/>
  <ellipse cx="188" cy="262" rx="92" ry="20" fill="#7fcf7a"/>
  <ellipse cx="188" cy="262" rx="72" ry="15" fill="#5aa9e6"/>
  <ellipse cx="188" cy="262" rx="52" ry="10" fill="#f7f0dc"/>
  <!-- book + ball -->
  <g transform="translate(266 266) rotate(-7)">
    <path d="M-19 0L0-4V10L-19 13Z" fill="#fff7e2"/><path d="M19 0L0-4V10L19 13Z" fill="#f1e3c4"/>
    <path d="M0-4V10" stroke="#c9a25e" stroke-width="1.3"/>
  </g>
  <circle cx="336" cy="272" r="11" fill="#e8614a"/><circle cx="332" cy="268" r="3.5" fill="#ff9a8a"/>
</svg>`;
  }

  // ------------------------------------------------------------------ scene character (avatar head + drawn body)
  function shade(hex, f) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return hex;
    const n = parseInt(m[1], 16);
    const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
    return "rgb(" + c(n >> 16) + "," + c((n >> 8) & 255) + "," + c(n & 255) + ")";
  }
  function drawChar() {
    let cv = null;
    try {
      cv = sList && sList.querySelector("canvas.v2s-ch");
    } catch {}
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const W = 360,
      H = 720;
    ctx.clearRect(0, 0, W, H);
    const lvl = cv.dataset.lvl || "elementary";
    const pal =
      {
        elementary: { shirt: "#f5c343", shirt2: "#dba725", pants: "#33406b" },
        middle: { shirt: "#3fae7a", shirt2: "#2f8e62", pants: "#2f3b5c" },
        high: { shirt: "#3b82f6", shirt2: "#2f66c4", pants: "#2b3550" },
        college: { shirt: "#7a5cc9", shirt2: "#62479f", pants: "#3a3350" },
      }[lvl] || { shirt: "#f5c343", shirt2: "#dba725", pants: "#33406b" };
    const skin = (state && state.look && state.look.skin) || "#e6b58a";
    const skinD = shade(skin, 0.88);
    const rr = (x, y, w, h, r) => {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    };
    // floor shadow
    ctx.fillStyle = "rgba(0,0,0,.16)";
    ctx.beginPath();
    ctx.ellipse(180, 676, 110, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // legs
    ctx.fillStyle = pal.pants;
    rr(128, 420, 46, 220, 20);
    ctx.fill();
    rr(186, 420, 46, 220, 20);
    ctx.fill();
    // shoes
    ctx.fillStyle = "#f5f5f5";
    rr(112, 628, 66, 40, 19);
    ctx.fill();
    rr(182, 628, 66, 40, 19);
    ctx.fill();
    ctx.fillStyle = "#394a6b";
    rr(112, 656, 66, 12, 6);
    ctx.fill();
    rr(182, 656, 66, 12, 6);
    ctx.fill();
    // sleeves
    ctx.fillStyle = pal.shirt2;
    rr(56, 252, 54, 138, 27);
    ctx.fill();
    rr(250, 252, 54, 138, 27);
    ctx.fill();
    // forearms + hands
    ctx.fillStyle = skinD;
    rr(63, 378, 40, 86, 20);
    ctx.fill();
    rr(257, 378, 40, 86, 20);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(83, 480, 21, 0, Math.PI * 2);
    ctx.arc(277, 480, 21, 0, Math.PI * 2);
    ctx.fill();
    // torso
    ctx.fillStyle = pal.shirt;
    rr(100, 232, 160, 204, 46);
    ctx.fill();
    // neckline
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.moveTo(156, 232);
    ctx.lineTo(180, 264);
    ctx.lineTo(204, 232);
    ctx.closePath();
    ctx.fill();
    // belt
    ctx.fillStyle = "#263250";
    rr(100, 412, 160, 18, 7);
    ctx.fill();
    // neck
    ctx.fillStyle = skinD;
    rr(160, 194, 40, 48, 14);
    ctx.fill();
    // head (the real avatar face)
    const head = document.querySelector(".phone > .profile canvas.avatar");
    if (head && head.width) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      try {
        ctx.drawImage(head, 85, 12, 190, 190);
      } catch {}
    }
  }
  let charTimers = [];
  function wireChar(lvl) {
    const cv = sList && sList.querySelector("canvas.v2s-ch");
    if (!cv) return;
    cv.dataset.lvl = lvl;
    charTimers.forEach((t) => clearTimeout(t));
    charTimers = [
      setTimeout(drawChar, 30),
      setTimeout(drawChar, 260),
      setTimeout(drawChar, 700),
      setTimeout(drawChar, 1500),
    ];
  }
  if (typeof renderStats === "function") {
    const _rs = renderStats;
    window.renderStats = function () {
      const out = _rs.apply(this, arguments);
      try {
        if (screen && screen.classList.contains("v2-school")) {
          requestAnimationFrame(drawChar);
          setTimeout(drawChar, 400);
        }
      } catch {}
      return out;
    };
  }

  // ------------------------------------------------------------------ School / College v2 screen
  const cardHtml = (c) => {
    const p = c.bar ? pct(c.bar[1]) : 0;
    return (
      '<button type="button" class="v2s-card' +
      (c.wide ? " wide" : "") +
      (c.danger ? " danger" : "") +
      '" data-v2a="' +
      esc(c.a) +
      '"><img class="v2s-ci" src="' +
      esc(c.ico || "") +
      '" alt=""><span class="v2s-ct"><b>' +
      esc(c.t) +
      "</b><em>" +
      esc(c.s || "") +
      "</em>" +
      (c.bar
        ? '<i class="v2s-mini"><u style="width:' +
          Math.max(p, 3) +
          "%;background:" +
          barGrad(c.bar[2], p) +
          '"></u></i>'
        : "") +
      "</span></button>"
    );
  };

  function buildHtml(e) {
    const college = !!e.college;
    const lvl = college ? "college" : /Middle/.test(e.level) ? "middle" : /High/.test(e.level) ? "high" : "elementary";
    const grade = gradeNo();
    const title = college ? e.level || "College" : (ORD[grade] || grade + "th") + " Grade";
    const city = cityOf();
    const subLine = college
      ? [e.major ? e.major + " · " + e.name : e.name, city].filter(Boolean).join(" – ")
      : [e.name, city].filter(Boolean).join(" – ");
    const prog = college ? EDU_PROGS[e.prog] || { ico: "college" } : null;
    const ico = college ? "edu/" + prog.ico + ".png" : "school/" + (e.logo || e.ico) + ".png";
    const yearsLeftN = college
      ? Math.max(1, Math.ceil((e.years || 1) - (state.age - (e.start || state.age))))
      : typeof yearsLeft === "function"
        ? yearsLeft()
        : 1;
    const leftTxt = yearsLeftN + " year" + (yearsLeftN === 1 ? "" : "s") + " left";

    const brow = (label, val, kind) => {
      const p = pct(val);
      return (
        '<span class="v2s-brow"><span>' +
        label +
        "</span><i><u style=\"width:" +
        Math.max(p, 3) +
        "%;background:" +
        barGrad(kind, p) +
        '"></u></i><b>' +
        p +
        "</b></span>"
      );
    };
    const bars =
      brow("Grades", e.grades, "grades") +
      brow("Popularity", e.popularity, "pop") +
      (college ? brow("Stress", e.stress, "stress") : "");

    const status =
      college && pct(e.stress) > 65
        ? "Feeling the pressure"
        : pct(e.grades) >= 75
          ? "A great year so far"
          : pct(e.grades) >= 50
            ? "A steady year so far"
            : pct(e.grades) >= 30
              ? "A slow year so far"
              : "A tough year so far";

    const stepIdx = college ? (e.prog === "cc" || e.prog === "uni" ? 3 : 4) : lvl === "elementary" ? 0 : lvl === "middle" ? 1 : 2;
    const steps = ["Elementary", "Middle", "High", "College", "Grad School"]
      .map(
        (l, i) =>
          '<span class="v2s-step' +
          (i === stepIdx ? " on" : "") +
          (i < stepIdx ? " done" : "") +
          '"><i></i><em>' +
          l +
          "</em></span>",
      )
      .join("");

    let pills = "";
    if (college) {
      const yrs = Math.max(1, Math.round(e.years || 4));
      const cur = Math.max(1, Math.min(yrs, state.age - (e.start || state.age) + 1));
      for (let i = 1; i <= yrs; i++) pills += '<span class="v2s-grade' + (i === cur ? " on" : "") + '">' + i + "</span>";
    } else {
      const lo = lvl === "elementary" ? 1 : lvl === "middle" ? 6 : 9;
      const hi = lvl === "elementary" ? 5 : lvl === "middle" ? 8 : 12;
      for (let i = lo; i <= hi; i++) pills += '<span class="v2s-grade' + (i === grade ? " on" : "") + '">' + i + "</span>";
    }

    const fam = (e.faculty && e.faculty[0]) || {};
    const speaker = fam.title || fam.role || (college ? "Professor" : "Teacher");
    const sayLine = {
      elementary: "Find a spot on the rug. It's time to read.",
      middle: "Open your books to chapter four. Pop quiz on Friday.",
      high: "I hope you reviewed last night's reading.",
      college: "Your term paper is due next week. Don't wait.",
    }[lvl];
    const room = { elementary: "Room 4", middle: "Room 12", high: "Room 207", college: "Hall B" }[lvl];
    const talkTxt = college ? "Talk to your professor" : "Talk to your teacher";

    // cards
    const main = [];
    if (!college) {
      main.push({ a: "info", ico: ico, t: "Academics", s: "Report card and this year's record" });
      if (e.club && typeof clubBy === "function") {
        const c = clubBy(e.club.id);
        if (c) main.push({ a: "myclub", ico: "xc/" + c[2] + ".png", t: c[1], s: "View your extracurricular activity" });
      } else if (/Middle School|High School/.test(e.level)) {
        main.push({ a: "clubs", ico: "xc/soccer.png", t: "Activities", s: "Join a club or a sports team" });
      }
      main.push({ a: "class", ico: "school/pencil.png", t: "Class", s: "Classmates and popularity", bar: ["Popularity", e.popularity, "pop"] });
      main.push({ a: "faculty", ico: "school/woman-teacher.png", t: "Faculty", s: "Interact with your teachers" });
    } else {
      main.push({ a: "info", ico: ico, t: "Academics", s: "Report card and this year's record" });
      if (e.club && typeof clubBy === "function") {
        const c = clubBy(e.club.id);
        if (c) main.push({ a: "myclub", ico: "xc/" + c[2] + ".png", t: c[1], s: "View your extracurricular activity" });
      } else {
        main.push({ a: "clubs", ico: "xc/soccer.png", t: "Activities", s: "Join a club or a sports team" });
      }
      main.push({ a: "class", ico: "edu/pencil.png", t: "Class", s: "Classmates and popularity", bar: ["Popularity", e.popularity, "pop"] });
      main.push({ a: "faculty", ico: "edu/faculty.png", t: "Faculty", s: "Interact with your professors" });
    }
    const mainHtml =
      main.map(cardHtml).join("") +
      cardHtml({
        a: "study",
        ico: college ? "edu/study.png" : "school/books.png",
        t: "Study Harder",
        s: "Put in some extra effort",
        wide: true,
      });

    const more = [];
    if (!college) {
      more.push({
        a: "change",
        ico: "school/ledger.png",
        t: "Change Schools",
        s: "Ask to go to a " + (e.type === "Public" ? "private" : "public") + " school",
      });
      if (state.job) {
        let ji = "occ/tab-job.png";
        try {
          ji = state.job.icon || (typeof jobIcon === "function" ? jobIcon(state.job) : ji) || ji;
        } catch {}
        more.push({
          a: "myjob",
          ico: ji,
          t: state.job.t || "My Job",
          s: "Your job",
          bar: ["Performance", state.job.perf == null ? 50 : state.job.perf, "pop"],
        });
      } else if (state.age >= ((typeof isOldEra === "function" && isOldEra()) ? 7 : 14)) {
        more.push({ a: "parttime", ico: "occ/parttime.png", t: "Part-Time Jobs", s: "Browse hourly job listings" });
      }
      if (state.age >= 12) more.push({ a: "gigs", ico: "occ/freelance.png", t: "Freelance Gigs", s: "Make some quick money" });
      if (typeof mods !== "undefined" && mods && mods.painting)
        more.push({ a: "paint", ico: "art/ui-palette.png", t: "Painting", s: "Paint, exhibit and sell your art" });
      more.push({ a: "nurse", ico: "school/woman-doctor.png", t: "Nurse", s: "Visit the school nurse" });
      more.push({ a: "skip", ico: "edu/skip.png", t: "Skip School", s: "Skip class and do something else" });
      more.push({ a: "drop", ico: "school/hand-waving.png", t: "Drop Out", s: "Drop out of " + e.level.toLowerCase(), danger: true, wide: true });
    } else {
      more.push({ a: "schedule", ico: "edu/schedule.png", t: "Schedule", s: "Pick your class schedule" });
      more.push({ a: "golden", ico: "school/golden-diploma.png", t: "Golden Diploma", s: "Become an overnight expert" });
      more.push({ a: "nurse", ico: "school/woman-doctor.png", t: "Nurse", s: "Visit the school nurse" });
      more.push({ a: "skip", ico: "edu/skip.png", t: "Skip School", s: "Skip class and do something else" });
      more.push({ a: "drop", ico: "edu/drop.png", t: "Drop Out", s: "Drop out of " + e.level.toLowerCase(), danger: true, wide: true });
    }
    const moreHtml = more.map(cardHtml).join("");

    const backSvg =
      '<svg viewBox="0 0 24 24"><path d="M14.5 5l-7 7 7 7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    return (
      '<div class="v2s" data-lvl="' +
      lvl +
      '">' +
      '<div class="v2s-bar"><button type="button" class="v2s-back" data-v2back aria-label="Back">' +
      backSvg +
      '</button><h2>SCHOOL</h2><span class="v2s-ver">v0.2</span></div>' +
      '<div class="v2s-scene"><div class="v2s-art">' +
      roomSvg(lvl) +
      '</div><canvas class="v2s-ch" width="360" height="720"></canvas>' +
      '<span class="v2s-room">' +
      esc(room) +
      "</span>" +
      '<button type="button" class="v2s-talk" data-v2talk>' +
      esc(talkTxt) +
      "</button>" +
      '<div class="v2s-say"><b>' +
      esc(speaker) +
      ':</b> “' +
      esc(sayLine) +
      '”</div></div>' +
      '<button type="button" class="v2s-record" data-v2a="info"><img class="v2s-ri" src="' +
      esc(ico) +
      '" alt=""><span class="v2s-rb"><span class="v2s-rt"><b>' +
      esc(title) +
      '</b><em class="v2s-pill">' +
      esc(leftTxt) +
      '</em></span><span class="v2s-rs">' +
      esc(subLine) +
      '</span><span class="v2s-rbars">' +
      bars +
      '</span><span class="v2s-rh">Tap for your student record</span></span></button>' +
      '<div class="v2s-journey"><div class="v2s-steps">' +
      steps +
      '</div><div class="v2s-grades">' +
      pills +
      '</div><div class="v2s-this"><b>THIS YEAR</b><span>' +
      esc(status) +
      "</span></div></div>" +
      '<div class="v2s-sec"><b>STUDY</b><span>1st period</span></div>' +
      '<div class="v2s-grid">' +
      mainHtml +
      "</div>" +
      '<div class="v2s-sec"><b>' +
      (college ? "CAMPUS" : "ACTIVITIES") +
      "</b><span>this year</span></div>" +
      '<div class="v2s-grid">' +
      moreHtml +
      "</div>" +
      "</div>"
    );
  }

  function renderSchoolV2(e) {
    try {
      if (typeof syncProfile === "function") syncProfile();
    } catch {}
    try {
      sTitle.textContent = "SCHOOL";
      sSub.style.display = "none";
      sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "";
      sBack.onclick = () => screen.classList.remove("open");
    } catch {}
    sList.innerHTML = buildHtml(e);
    sList.scrollTop = 0;
    screen.classList.add("v2-school");
    screen.classList.add("open");

    const back = sList.querySelector("[data-v2back]");
    back &&
      (back.onclick = () => {
        try {
          play("dismiss");
        } catch {}
        screen.classList.remove("open");
      });
    const talk = sList.querySelector("[data-v2talk]");
    talk &&
      (talk.onclick = () => {
        try {
          play("choice");
        } catch {}
        if (typeof openSchoolPerson === "function")
          openSchoolPerson("fac", 0, e.college ? window.openCollege : window.openSchool);
      });
    sList.querySelectorAll("[data-v2a]").forEach((btn) => {
      btn.onclick = () => {
        const a = btn.getAttribute("data-v2a");
        try {
          play("choice");
        } catch {}
        if (e.college) {
          if (typeof collegeAction === "function") collegeAction(a);
        } else if (typeof schoolAction === "function") schoolAction(a);
      };
    });
    const lvl = collegeLvl(e);
    wireChar(lvl);
  }
  const collegeLvl = (e) => (e.college ? "college" : /Middle/.test(e.level) ? "middle" : /High/.test(e.level) ? "high" : "elementary");

  // leave v2 mode as soon as any other screen opens
  try {
    const leaveV2 = () => {
      if (sTitle.textContent !== "SCHOOL" && screen.classList.contains("v2-school")) screen.classList.remove("v2-school");
    };
    new MutationObserver(leaveV2).observe(sTitle, { childList: true, characterData: true, subtree: true });
  } catch {}

  // wrap the two School entry points (all callers keep working)
  if (typeof window.openSchool === "function") {
    window.openSchool = function () {
      const e = state.school;
      if (!e) {
        if (typeof openOccupation === "function") return openOccupation();
        return;
      }
      return renderSchoolV2(e);
    };
  }
  if (typeof window.openCollege === "function") {
    window.openCollege = function () {
      const e = state.school;
      if (!e || !e.college) return window.openSchool && window.openSchool();
      return renderSchoolV2(e);
    };
  }
})();
