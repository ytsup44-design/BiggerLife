import pytest
def test_tabs_present_and_old_nav_hidden(page):
    assert page.locator("#blTabs [data-bl]").count() == 5
    assert not page.locator(".phone .nav").is_visible()

def test_title_is_biggerlife(page):
    assert page.title() == "BiggerLife"
    assert "BitLife" not in page.inner_text("body")

def test_work_and_town_open_old_screens(page):
    for name, sel in (("work", "#blStory, #screen.open"), ("assets", "#blStory, #screen.open"), ("town", "#blTown")):
        page.click(f"#blTabs [data-bl={name}]"); page.wait_for_timeout(500)
        assert page.locator(sel).count() == 1, name
        page.evaluate("document.getElementById('screen').classList.remove('open');BL.story.close()")

def test_assets_tab_opens_assets(page):
    page.click("#blTabs [data-bl=assets]"); page.wait_for_timeout(500)
    assert page.locator("#blStory header h2, #screen.open").count() >= 1

def test_first_tab_label_follows_life(page):
    page.evaluate("state.prison={years:3,served:0,crime:'theft',name:'X',behavior:50,respect:10};updateDockTab()"); page.wait_for_timeout(200)
    assert "prison" in page.inner_text("[data-bl=work]").lower()

@pytest.mark.parametrize("w,h", [(1440, 900), (2560, 1300), (1366, 660), (820, 1180), (1180, 820), (768, 1024)])
def test_big_screens_scale_the_whole_game(browser, url, w, h):
    ctx = browser.new_context(viewport={"width": w, "height": h}, service_workers="block"); ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "data:")) else r.abort())
    pg = ctx.new_page(); errors = []; pg.on("pageerror", lambda e: errors.append(str(e))); pg.goto(url); f = pg.frame_locator("#blFit"); f.locator("#picker [data-g=m]").click(timeout=25000); f.locator("#picker [data-i='0']").click(timeout=15000); pg.wait_for_timeout(2500)
    b = pg.locator("#blFit").bounding_box(); assert abs(b["height"] - h) < 2 and b["x"] >= -1 and b["x"] + b["width"] <= w + 1 and abs(b["x"] * 2 + b["width"] - w) < 3
    assert b["width"] >= min(w, h * 0.5) - 3; assert pg.locator("iframe").count() == 1 and errors == []
    inner = pg.frames[1]; assert inner.evaluate("document.querySelector('.phone').offsetWidth===innerWidth && document.documentElement.scrollWidth<=innerWidth+1 && document.querySelectorAll('iframe').length===0")
    inner.evaluate("()=>{const b=document.createElement('button');b.id='fsb';b.style.cssText='position:fixed;inset:0;z-index:99999';b.onclick=()=>document.documentElement.requestFullscreen();document.body.append(b)}"); f.locator('#fsb').click(); pg.wait_for_timeout(400); assert pg.evaluate('document.fullscreenElement===document.documentElement') and inner.evaluate('!!document.fullscreenElement'); inner.evaluate('document.exitFullscreen()')
    pg.set_viewport_size({"width": 900, "height": 700}); pg.wait_for_timeout(200); assert abs(pg.locator("#blFit").bounding_box()["height"] - 700) < 2; ctx.close()

def test_phone_has_no_frame(make_page):
    assert make_page(390, 844).locator("#blFit").count() == 0
