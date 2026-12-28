"""Renders the 3D scenery into unsorted/bl/*.webp.  python3 art/scenes3d/build.py [--three DIR] [--out DIR] [--fast] [names...]
three.js 0.170 is needed only for building: npm i three@0.170.0 (it is not part of the game)."""
import argparse, base64, json, functools, http.server, pathlib, socketserver, threading, time
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent
a = argparse.ArgumentParser(); a.add_argument("names", nargs="*"); a.add_argument("--three", default=str(HERE / "node_modules/three")); a.add_argument("--out", default=str(HERE.parents[1] / "unsorted/bl")); a.add_argument("--fast", action="store_true"); o = a.parse_args()
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/models.json"):
            b = json.dumps(sorted(f.name for f in (HERE / "models").glob("*.gl*"))).encode(); self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b); return
        super().do_GET()
    def translate_path(self, p):
        p = p.split("?")[0]; return str(pathlib.Path(o.three) / p[7:]) if p.startswith("/three/") else str(HERE / p.lstrip("/"))
    def log_message(self, *x): pass
srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), H); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
files = ",".join(sorted(f.stem for f in HERE.glob("scenes-*.js"))); out = pathlib.Path(o.out); out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); g = b.new_page(); g.on("console", lambda m: print("  ", m.text[:300]) if m.type in ("error", "warning") and "GPU stall" not in m.text else None); g.on("pageerror", lambda e: print("  ERROR", e))
    g.goto(f"http://127.0.0.1:{srv.server_address[1]}/page.html?f={files}"); g.wait_for_function("window.ready", timeout=60000)
    for i, n in enumerate(o.names or g.evaluate("names")):
        if n.startswith("town-") or (i and i % 6 == 0): g.reload(); g.wait_for_function("window.ready", timeout=60000)
        t = time.time(); d = g.evaluate("([n,x])=>shoot(n,x)", [n, {"N": 14, "k": 0.5} if o.fast else {}]); f = out / (("" if n.startswith(("room-", "yard", "near-", "front-", "behind-", "town-")) else "scene-") + n + ".webp"); f.write_bytes(base64.b64decode(d.split(",")[1])); pins = g.evaluate("window.lastPins"); pins and (HERE / f"{n}.pins.json").write_text(json.dumps(pins)); print(f"{f.name} {f.stat().st_size // 1024} KB {time.time() - t:.0f}s", flush=True)
