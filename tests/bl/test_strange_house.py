"""The time machine and the vampire are where people look for them, and they open."""
from test_stories import LIFE


def go(page, place, key):
    page.evaluate("BL.town.open()"); page.wait_for_timeout(1000); page.click(f".bl-pin[data-place={place}]"); page.wait_for_timeout(500)
    page.click(f"#blTown [data-go={key}]"); page.wait_for_timeout(900)


def test_time_machine_opens(page):
    page.evaluate(LIFE, [30, 75, 60]); go(page, "strange", "lift")
    assert "Elevator" in page.inner_text("#blStory h2") and page.errors == []
    page.evaluate("BL.story.close()"); assert page.evaluate("BL.town.rows().some(r=>['timemachine','actVamp'].includes(r.key))") is False


def test_vampire_from_town_and_for_old_vampires(page):
    page.evaluate(LIFE, [30, 75, 60]); go(page, "strange", "reddoor"); assert "Red Door" in page.inner_text("#blStory h2")
    page.evaluate("()=>{BL.story.close();BL.fang.turn('Ilona Vale','bite');delete state.blFang;state.vamp.on=true}"); go(page, "strange", "night")
    assert "Night" in page.inner_text("#blStory h2") and page.evaluate("BL.fang.on()") and page.errors == []


def test_every_new_row_has_a_real_place(page):
    assert page.evaluate("Object.entries(BL_TOWN.ACTS).filter(([k,v])=>!BL_TOWN.PLACES[v])") == []
    assert page.evaluate("(BL.townRows||[]).filter(r=>!BL_TOWN.ACTS[r[0]]).map(r=>r[0])") == []


def test_a_question_lies_on_top_of_an_open_page(page):
    page.evaluate(LIFE, [30, 75, 60]); page.evaluate("BL.story.page('x',null)")
    assert page.evaluate("()=>{const w=document.getElementById('evWrap');w.classList.add('open');const z=+getComputedStyle(w).zIndex;w.classList.remove('open');return z>+getComputedStyle(document.getElementById('blStory')).zIndex}")
