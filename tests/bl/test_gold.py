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
    page.click("#blStory [data-story=join-black]"); assert page.locator("#blStory [data-story^=find-]").count() == 7
    for k in page.evaluate("Object.keys(BL.gold.KIND)"):
        page.evaluate("k=>{state.lovers=[];BL.story.db().arcs.length=0;BL.gold.date(k,BL.gold.make(k))}", k); go(page, c)
    assert page.errors == []

def test_the_rest(page):
    page.evaluate(SET); page.evaluate("()=>{BL.gold.join('gold')}"); assert page.locator("#blStory [data-story=find-royal]").is_disabled(); page.click("#blStory [data-story=find-dancer]"); page.wait_for_timeout(200); page.click("#blStory [data-story=sw-no]")
    page.evaluate("()=>{BL.gold.open()}"); page.click("#blStory [data-story=upgrade]"); page.click("#blStory [data-story=party]"); go(page, 0); page.evaluate("()=>{BL.gold.open()}"); page.click("#blStory [data-story=likes]"); page.wait_for_timeout(200)
    page.evaluate("()=>{BL.story.EVENTS.find(e=>e.id==='gold-found').run(BL.story.partner())}"); choose(page, 2)
    page.evaluate("()=>{BL.story.close();BL.app.open()}"); page.wait_for_timeout(300); page.click("[data-app=gold]"); clean(page)
    page.evaluate("()=>{BL.story.close();state.age=17;BL.gold.open()}"); assert page.locator("#blStory").count() == 0
    assert page.errors == []
