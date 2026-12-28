"""Ways to make the police forget you, and the chase when they don't."""
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=30;state.birthYear=1995;popupQueue.length=0;state.money=9e6;localStorage.setItem('biggerlife-roomtip','1');screen.classList.add('open');openCrime();BL.cool.add(-100);BL.cool.add(90);BL.alley.draw()}"); return page
js = lambda p, k: p.evaluate("k=>document.querySelector(`#cpPage [data-cp=\"${k}\"]`).click()", k)

def test_it_opens_from_the_crime_page(life):
    life.click("[data-bd=cool]"); assert life.locator(".cool-way").count() == 9; assert life.locator(".cool-way:not(:disabled)").count() == 9
    life.evaluate("BL.play.close()"); assert life.errors == []

@pytest.mark.parametrize("way", ["low", "town", "look", "give", "good", "fixer", "bribe", "lawyer"])
def test_every_way_cools_you_down(life, way):
    life.evaluate("Math.random=()=>0.5"); life.click("[data-bd=cool]"); js(life, f"cool-{way}")
    for _ in range(3):
        if life.locator("#cpPage.film").count(): js(life, "skip"); continue
        if "Good" == life.evaluate("(document.querySelector('#cpPage [data-cp=c0]')||{}).textContent"): break
        js(life, "c0")
    h = life.evaluate("BL.cool.heat()"); assert h <= 84, h; js(life, "c0"); assert life.locator("#cpPage").count() == 0 and life.locator("#bdPage").count() == 1
    life.click("[data-bd=cool]"); assert life.is_disabled(f"[data-cp=cool-{way}]"); assert life.errors == []

def test_burning_the_right_things(life):
    life.click("[data-bd=cool]"); js(life, "cool-burn"); life.evaluate("BL.cool.hold=true")
    for _ in range(8): life.evaluate("BL.cool.pick(BL.cool.answer())")
    assert life.evaluate("BL.cool.heat()") == 60 and "Not a Trace" in life.inner_text("#cpPage h3"); assert life.errors == []

def test_breaking_the_promise_costs(life):
    life.click("[data-bd=cool]"); js(life, "cool-low"); js(life, "skip"); js(life, "c0"); h = life.evaluate("BL.cool.heat()"); life.evaluate("BL.alley.press('nothing-like-that')"); assert life.evaluate("BL.cool.heat()") > h

def test_the_chase_can_be_won_and_lost(life):
    life.evaluate("()=>{screen.classList.remove('open');BL.cool.hold=true}"); life.wait_for_timeout(400); life.evaluate("BL.cool.chase()"); assert life.locator("#cpPage.chase .runner").count() == 1; life.evaluate("BL.cool.move(1)"); life.evaluate("BL.cool.finish(true)"); assert life.evaluate("BL.cool.heat()") == 64; js(life, "c0"); assert life.locator("#cpPage").count() == 0
    life.evaluate("()=>{window.__a=0;BL.cool.why='x';arrest=()=>{window.__a=1};BL.cool.chase();BL.cool.finish(false)}"); js(life, "skip"); assert life.evaluate("window.__a") == 1; assert life.errors == []
