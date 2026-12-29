import pytest
SETUP = """()=>{state.lovers=[];state.exes=[];state.friends=[{first:'Juni',last:'E',g:'f',look:randomLook('f',24),ageOffset:0,rel:70}];BL.tab('people')}"""

@pytest.fixture
def near(page):
    page.evaluate(SETUP); page.wait_for_timeout(700)
    page.evaluate("document.querySelector(\"[data-key='friend:0']\").scrollIntoView({inline:'center'})"); page.wait_for_timeout(300); page.click("[data-key='friend:0']"); page.wait_for_timeout(700)
    return page

def rel(pg, d):
    pg.evaluate("d=>{state.friends[0].rel+=d}", d); pg.wait_for_timeout(400)
    return pg.evaluate("[document.getElementById('blClose').dataset.reaction, document.querySelector('#blClose .bl-fig').dataset.act]")

def test_steps_forward_with_card(near):
    text = near.inner_text(".bl-card")
    assert "Juni E" in text and "Friend, 24 years old" in text and "70%" in text
    assert near.locator("#blClose .bl-fig").get_attribute("data-act") == "wave"
    for b in near.locator(".bl-grid button").all():
        if b.is_visible(): assert b.bounding_box()["height"] >= 44

def test_reacts_both_ways(near):
    assert rel(near, 8) == ["up", "jump"]
    assert "78%" in near.inner_text(".bl-card") and "+8" in near.inner_text(".bl-stage")
    assert rel(near, -9) == ["down", "no"]

def test_every_main_button_gets_a_reaction(near):
    for a in ("talk", "time", "compliment"):
        near.evaluate("delete document.getElementById('blClose').dataset.reaction")
        near.click(f"[data-tab={'hang' if a == 'time' else 'talk'}]")
        near.click(f"[data-do={a}]"); near.wait_for_timeout(900)
        for _ in range(6):
            if near.locator("#evWrap.open button").count():
                near.locator("#evWrap.open button").first.click(); near.wait_for_timeout(700)
        assert near.evaluate("document.getElementById('blClose').dataset.reaction"), a
        near.evaluate("document.querySelectorAll('.notice-wrap').forEach(e=>e.remove())"); near.wait_for_timeout(300)
    assert near.errors == []

def test_everything_else_then_back(near):
    near.click("[data-do=more]"); near.wait_for_timeout(300)
    assert near.inner_text("#sTitle") == "FRIEND" and near.locator("#sTitle").is_visible()
    near.click("#sBack"); near.wait_for_timeout(700)
    assert near.locator(".bl-card").is_visible()
    near.click(".bl-card .bl-x"); near.wait_for_timeout(300)
    assert not near.locator("#blClose").is_visible() and near.locator("#blPeople").is_visible()
    assert not near.locator("#sTitle").is_visible() or near.evaluate("!document.getElementById('screen').classList.contains('open')")

def test_memories_are_text(near):
    near.evaluate("state.friends[0].blMem=[{a:20,t:'<img src=x>Moving day'}]")
    near.click("[data-do=memories]")
    assert "Moving day" in near.inner_text(".bl-memlist") and near.locator(".bl-memlist img").count() == 0

def test_closes_when_they_leave_your_life(near):
    near.evaluate("state.friends=[]"); near.wait_for_timeout(400)
    assert not near.locator("#blClose").is_visible()

def test_fits_small_phone(make_page):
    pg = make_page(320, 568); pg.evaluate(SETUP); pg.wait_for_timeout(700)
    pg.evaluate("document.querySelector(\"[data-key='friend:0']\").scrollIntoView({inline:'center'})"); pg.wait_for_timeout(300); pg.click("[data-key='friend:0']"); pg.wait_for_timeout(900)
    f = pg.locator("#blClose .bl-fig").bounding_box()
    assert f["height"] >= 150 and f["y"] >= 0
