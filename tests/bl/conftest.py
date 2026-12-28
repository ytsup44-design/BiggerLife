import functools, http.server, socketserver, threading, pathlib
import pytest
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

@pytest.fixture(scope="session")
def url():
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{srv.server_address[1]}/game.html"
    srv.shutdown()

@pytest.fixture(scope="session")
def browser():
    with sync_playwright() as p:
        b = p.chromium.launch(); yield b; b.close()

def start_life(pg, url, age=24):
    pg.goto(url)
    pg.wait_for_selector("#picker [data-g=m]", timeout=25000); pg.evaluate("window.BL_FIRST_LAND='ad'")
    pg.locator("#picker [data-g=m]").click(timeout=25000)
    pg.locator("#picker [data-i='0']").click(timeout=10000)
    pg.wait_for_function("!document.getElementById('picker') && !document.querySelector('.phone').classList.contains('picking')", timeout=25000)
    pg.wait_for_timeout(1500)
    pg.evaluate("""a=>{for(const i of ['screen','evWrap','jmWrap','hlWrap'])document.getElementById(i).classList.remove('open');
      document.getElementById('tut')?.remove(); document.getElementById('toast').classList.remove('show'); document.querySelector('.phone').classList.remove('tut-on'); if(BL.lift)BL.lift.quiet=1; state.age=a; syncProfile(); renderStats();}""", age)
    pg.wait_for_timeout(500)

@pytest.fixture
def make_page(browser, url):
    made = []
    def make(w=390, h=844, age=24, scenes=False):
        ctx = browser.new_context(viewport={"width": w, "height": h}, service_workers="block")
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "data:")) else r.abort())
        if not scenes:
            ctx.add_init_script("try{localStorage.setItem('biggerlife-scenes-off','1')}catch{}")
        pg = ctx.new_page(); pg.errors = []
        pg.on("console", lambda m: pg.errors.append(m.text) if "[bl]" in m.text else None)
        pg.on("pageerror", lambda e: pg.errors.append(str(e) + " @ " + (e.stack or "")[:400]))
        start_life(pg, url, age); made.append(ctx); return pg
    yield make
    for c in made: c.close()

@pytest.fixture
def page(make_page):
    return make_page()
