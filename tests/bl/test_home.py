import pytest

def test_next_year_ages_one(page):
    page.click("#ageBtn"); page.wait_for_timeout(800)
    assert page.evaluate("state.age") == 25

def test_card_shows_latest_line_as_text(page):
    page.evaluate("say('Hello <b>there</b> &lt;img src=x&gt;')"); page.wait_for_timeout(400)
    assert "Hello there" in page.inner_text("#blCard")
    assert page.locator("#blCard img").count() == 0

@pytest.mark.parametrize("w,h", [(320, 568), (390, 844), (430, 932)])
def test_everything_fits(make_page, w, h):
    pg = make_page(w, h)
    for sel in ["#blRoom", "#blRoom .bl-fig", "#blCard", "#ageBtn", "#weekBtn", ".minus", "#blTabs", "#stats", ".phone > .profile .money"]:
        b = pg.locator(sel).first.bounding_box()
        assert b and b["width"] > 0 and b["height"] > 0, sel
        assert b["x"] >= -1 and b["x"] + b["width"] <= w + 1 and b["y"] >= -1 and b["y"] + b["height"] <= h + 1, (sel, b)
    for sel in ["#blCard", "#ageBtn", "#weekBtn", ".minus", "#blTabs button"]:
        assert pg.locator(sel).first.bounding_box()["height"] >= 44, sel
    assert pg.evaluate("document.documentElement.scrollWidth") <= w

def test_prison_and_child_rooms(page):
    page.evaluate("state.age=5; renderStats()"); page.wait_for_timeout(300)
    assert page.get_attribute("#blRoom", "data-room") == "child"
    assert page.evaluate("fetch('bl/room-child.webp').then(r=>r.ok)")
