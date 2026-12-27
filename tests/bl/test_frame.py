def test_tabs_present_and_old_nav_hidden(page):
    assert page.locator("#blTabs [data-bl]").count() == 5
    assert not page.locator(".phone .nav").is_visible()

def test_title_is_biggerlife(page):
    assert page.title() == "BiggerLife"
    assert "BitLife" not in page.inner_text("body")

def test_work_and_town_open_old_screens(page):
    for name, sel in (("work", "#blStory, #screen.open"), ("assets", "#screen.open"), ("town", "#blTown")):
        page.click(f"#blTabs [data-bl={name}]"); page.wait_for_timeout(500)
        assert page.locator(sel).count() == 1, name
        page.evaluate("document.getElementById('screen').classList.remove('open')")

def test_assets_tab_opens_assets(page):
    page.click("#blTabs [data-bl=assets]"); page.wait_for_timeout(500)
    assert "ASSETS" in page.inner_text("#sTitle").upper()

def test_first_tab_label_follows_life(page):
    page.evaluate("state.prison={years:3,served:0,crime:'theft',name:'X',behavior:50,respect:10};updateDockTab()"); page.wait_for_timeout(200)
    assert "prison" in page.inner_text("[data-bl=work]").lower()

def test_wide_window_stays_phone(make_page):
    pg = make_page(1440, 844)
    assert not pg.evaluate("document.documentElement.classList.contains('pc')")
    assert pg.evaluate("document.querySelector('.phone').offsetWidth") <= 440
