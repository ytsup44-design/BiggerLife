import pytest
from test_uni import clean, choose
from test_love_updates import SET
def go(page, c=0):
    for _ in range(30):
        if page.locator("#blStory [data-story^=choice-]").count(): choose(page, c)
        elif page.locator("#blStory [data-story=next]").count(): page.click("#blStory [data-story=next]"); page.wait_for_timeout(60)
        else:
            if page.evaluate("BL.story.db().arcs.length") and not page.locator("#blStory").count(): page.evaluate("BL.story.step(BL.story.db().arcs[0])")
            else: return

@pytest.mark.parametrize("c", [0, 1])
def test_every_kind(page, c):
    page.evaluate(SET); page.evaluate("()=>{state.lovers=[];state.stats.Looks=90;BL.gold.open()}"); assert page.locator("#blStory [data-story^=join-]").count() == 2
    page.click("#blStory [data-story=join-black]"); assert page.locator("#blStory [data-story^=find-]").count() == 16 and page.locator("#blStory .fb-card").count() == 1
    for k in page.evaluate("Object.keys(BL.gold.KIND)"):
        page.evaluate("k=>{state.lovers=[];BL.story.db().arcs.length=0;BL.gold.date(k,BL.gold.make(k))}", k); go(page, c)
    assert page.errors == []

def test_the_rest(page):
    page.evaluate(SET); page.evaluate("()=>{BL.gold.join('gold')}"); assert page.locator("#blStory [data-story=find-royal]").is_disabled(); page.click("#blStory [data-story=find-dancer]"); page.wait_for_timeout(200); page.click("#blStory [data-story=sw-no]"); page.wait_for_timeout(500); assert page.locator("#blStory .fb-card").count() == 1
    page.evaluate("()=>{BL.gold.open()}"); page.click("#blStory [data-story=fb-vip]"); page.click("#blStory [data-story=upgrade]"); page.click("#blStory [data-story=party]"); go(page, 0); page.evaluate("()=>{BL.gold.open()}"); page.click("#blStory [data-story=fb-matches]"); page.click("#blStory [data-story=likes]"); page.wait_for_timeout(200)
    page.evaluate("()=>{BL.story.EVENTS.find(e=>e.id==='gold-found').run(BL.story.partner())}"); choose(page, 2)
    page.evaluate("()=>{BL.story.close();BL.app.open()}"); page.wait_for_timeout(300); page.click("[data-app=gold]"); clean(page)
    page.evaluate("()=>{BL.story.close();state.age=17;BL.gold.open()}"); assert page.locator("#blStory").count() == 0
    assert page.errors == []

def test_the_new_flutter(page):
    page.evaluate(SET); page.evaluate("()=>{state.lovers=[];state.stats.Looks=99;state.money=9e6;BL.gold.join('black')}"); page.evaluate("()=>{BL.gold.odds=()=>1}")
    for k in ["rich", "fighter", "chef", "streamer", "comedian", "writer", "tennis", "director"]:
        page.evaluate("k=>{BL.gold.open();document.querySelector('[data-story=fb-swipe]').click();document.querySelector('[data-story=find-'+k+']').click()}", k); assert page.locator("#blStory .fb-card .bl-fig").count() == 1; page.click("#blStory [data-story=sw-yes]"); page.wait_for_selector("#blStory [data-story=fb-more]"); page.click("#blStory [data-story=fb-more]")
    page.click("#blStory [data-story=fb-matches]"); assert page.locator("#blStory .fb-grid button").count() == 8; page.click("#blStory [data-story=mt-0]"); page.click("#blStory [data-story=pr-write]"); page.click("#blStory [data-story=choice-0]"); page.wait_for_timeout(150); page.click("#blStory [data-story=next]"); page.wait_for_selector("#blStory [data-story=fl-flirt]")
    for n in ["yacht", "opera", "auction", "kitchen"]:
        page.evaluate("n=>{BL.gold.open();document.querySelector('[data-story=fb-vip]').click();document.querySelector('[data-story=night-'+n+']').click()}", n); page.click("#blStory [data-story=choice-1]"); page.wait_for_timeout(120); page.click("#blStory [data-story=next]"); page.wait_for_selector("#blStory [data-story=fb-write]")
    for t in ["fb-two", "fb-me", "fb-swipe"]: page.evaluate("t=>{BL.gold.open();document.querySelector('[data-story='+t+']').click()}", t); assert page.locator("#blStory .fb-main").count() == 1
    b = page.locator("#blStory .fb-photo").bounding_box(); page.mouse.move(b["x"] + 200, b["y"] + 100); page.mouse.down(); page.mouse.move(b["x"] + 60, b["y"] + 100, steps=5); page.mouse.up(); page.wait_for_timeout(500); assert page.locator("#blStory .fb-card").count() == 1 and page.errors == []
