/* BiggerLife birth: the Earth turns, the camera falls towards the country you are born in. Uses the game's own world map. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const phone = document.querySelector(".phone");
  const place = () => {
    const c = COUNTRIES[state.country] || [];
    return { name: c[0] || "", city: state.city || c[1] || "" };
  };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  async function earth() {
    try { await Promise.race([glLoad(), new Promise((_, no) => setTimeout(() => no(new Error("map took too long")), 6000))]); } catch (e) { return void console.info("birth: no map", e && e.message); }
    const at = glPointOf(state.country);
    if (!at) return;
    const root = BL.el("section", "earth");
    root.id = "blCinema";
    root.dataset.scene = "earth";
    const cv = BL.el("canvas"), where = BL.el("div", "bl-where"), cloud = BL.el("div", "bl-cloud"), flag = BL.el("img");
    flag.alt = "";
    flag.src = `flags/${state.country}.png`;
    flag.onerror = () => flag.remove();
    const { name, city } = place();
    where.append(flag, BL.el("b", "", name), BL.el("span", "", `${city ? `${city}, ` : ""}${state.birthYear}`));
    root.append(cv, where, cloud);
    phone.append(root);

    const W = phone.clientWidth, H = phone.clientHeight, q = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * q; cv.height = H * q;
    const g = cv.getContext("2d");
    g.scale(q, q);
    const feat = glFeatureOf(state.country);
    /* big countries stay in view, small ones come close */
    const span = feat ? Math.max(0.045, Math.sqrt(d3.geoArea(feat))) : 0.045;
    const r0 = Math.min(W, H) * 0.36, r1 = Math.min(3400, (W * 0.42) / span);
    const land = { type: "FeatureCollection", features: glFeat }, globe = { type: "Sphere" };
    const proj = d3.geoOrthographic().clipAngle(90).translate([W / 2, H * 0.44]);
    const path = d3.geoPath(proj, g);
    const stars = Array.from({ length: 120 }, (_, i) => [((i * 73.7) % 100) / 100, ((i * 41.3) % 100) / 100, 0.4 + (i % 5) * 0.3]);
    const clouds = Array.from({ length: 46 }, (_, i) => [((i * 97) % 360) - 180, ((i * 53) % 130) - 65, 2 + (i % 5) * 1.6]);
    const COLORS = ["#6fb36a", "#86bf72", "#a3c77e", "#c9c18a", "#7fb98a"];

    const draw = (lon, lat, r, t, pulse) => {
      const cx = W / 2, cy = H * 0.44;
      g.fillStyle = "#03050d"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#fff";
      stars.forEach(([x, y, s]) => { g.globalAlpha = 0.35 + s * 0.3; g.fillRect(x * W, y * H, s, s); });
      g.globalAlpha = 1;
      const halo = g.createRadialGradient(cx, cy, r * 0.94, cx, cy, r * 1.16);
      halo.addColorStop(0, "rgba(120,190,255,.6)"); halo.addColorStop(1, "rgba(120,190,255,0)");
      g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, r * 1.16, 0, 7); g.fill();
      proj.rotate([-lon, -lat]).scale(r);
      const sea = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
      sea.addColorStop(0, "#4aa3dc"); sea.addColorStop(0.6, "#1f6fb0"); sea.addColorStop(1, "#0c3566");
      g.fillStyle = sea; g.beginPath(); path(globe); g.fill();
      if (r < 700) { g.fillStyle = "#7cb872"; g.beginPath(); path(land); g.fill(); g.strokeStyle = "rgba(30,70,40,.35)"; g.lineWidth = 0.6; g.stroke(); }
      else glFeat.forEach((f, i) => { g.fillStyle = COLORS[i % COLORS.length]; g.beginPath(); path(f); g.fill(); g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 1; g.stroke(); });
      if (feat && pulse > 0) { g.globalAlpha = pulse; g.fillStyle = "#ffd34d"; g.beginPath(); path(feat); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
      if (r < 1100) {
        g.fillStyle = "#fff";
        clouds.forEach(([x, y, s]) => {
          const p = [x + t * 3, y];
          if (d3.geoDistance(p, [lon, lat]) > 1.35) return;
          const [a, b] = proj(p), k = (r / 130) * s;
          g.globalAlpha = 0.3 * Math.max(0, 1 - r / 1100);
          g.beginPath(); g.ellipse(a, b, k * 2.6, k, 0.3, 0, 7); g.ellipse(a + k * 1.6, b - k * 0.5, k * 1.6, k * 0.8, 0, 0, 7); g.fill();
        });
        g.globalAlpha = 1;
      }
      /* the night side gives the ball its depth */
      const shade = g.createRadialGradient(cx - r * 0.45, cy - r * 0.45, r * 0.3, cx, cy, r * 1.02);
      shade.addColorStop(0, "rgba(255,255,255,.14)"); shade.addColorStop(0.55, "rgba(0,0,20,.05)"); shade.addColorStop(1, `rgba(0,0,25,${r < 700 ? 0.72 : 0.2})`);
      g.fillStyle = shade; g.beginPath(); g.arc(cx, cy, Math.min(r, 4000), 0, 7); g.fill();
      if (pulse > 0.4) {
        const [a, b] = proj(at), y = b - Math.abs(Math.sin(t * 4)) * 8;
        g.fillStyle = "#e2453c"; g.strokeStyle = "#fff"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(a, y); g.bezierCurveTo(a - 20, y - 22, a - 13, y - 42, a, y - 42); g.bezierCurveTo(a + 13, y - 42, a + 20, y - 22, a, y); g.fill(); g.stroke();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(a, y - 27, 5, 0, 7); g.fill();
      }
    };

    const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const TURN = still ? 0 : 2.4, FALL = still ? 0 : 3, STAY = 2.2, total = TURN + FALL + STAY;
    await new Promise((done) => {
      let t = 0, last = performance.now(), over = false;
      const finish = () => { if (!over) { over = true; done(); } };
      /* a tap jumps to the country, a second one goes on */
      root.onclick = () => { if (t < TURN + FALL) t = TURN + FALL; else finish(); };
      const tick = (now) => {
        if (over) return;
        t += Math.min(0.1, (now - last) / 1000);
        last = now;
        const a = TURN ? Math.min(1, t / (TURN + FALL * 0.7)) : 1, z = FALL ? Math.max(0, Math.min(1, (t - TURN) / FALL)) : 1;
        const spin = (1 - ease(a)) * 250;
        try { draw(at[0] - spin, at[1] * ease(a) + 12 * (1 - ease(a)), r0 * (r1 / r0) ** ease(z), t, Math.max(0, (z - 0.6) / 0.4) * 0.85); } catch (e) { console.warn("[bl] earth", e); return finish(); }
        where.classList.toggle("on", z > 0.75);
        if (t > total) return finish();
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      /* if the tab sleeps, the story still goes on */
      setTimeout(finish, (total + 6) * 1000);
    });
    cloud.classList.add("on");
    await new Promise((r) => setTimeout(r, 560));
    root.remove();
  }
  BL.birth = { earth: () => earth().catch((e) => { console.warn("[bl] earth", e); document.querySelector("#blCinema.earth")?.remove(); }) };
})();
