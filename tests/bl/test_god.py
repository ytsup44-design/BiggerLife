from test_uni import clean, choose
from test_love_updates import SET
from test_marriage import KID, end

def test_change_everything(page):
    page.evaluate(SET); page.evaluate(KID, 9); page.evaluate("BL.god.open()"); clean(page); page.click("[data-story=god-me]"); clean(page)
    page.evaluate("()=>{const i=document.querySelector('#blStory input[type=range]');i.value=3;i.oninput();i.onchange()}"); assert page.evaluate("Object.values(state.stats)[0]") == 3
    m = page.evaluate("state.money"); page.click("[data-story='cash-1000000000']"); assert page.evaluate("state.money") > m + 1e8
    page.click("[data-story=mylook]"); clean(page); page.locator("[data-story=dot]").nth(6).click(); assert page.evaluate("state.look.hair") == "#e65fa3"; page.click("[data-story=newface]")
    page.evaluate("BL.god.who()"); clean(page); page.locator("[data-story=godwho]").first.click(); clean(page); page.locator(".bl-namebox").first.fill("Zelda"); page.click("[data-story=savename]"); clean(page); assert page.evaluate("BL.people.list().some(p=>p.name.startsWith('Zelda'))")
    page.locator("[data-story^=trait-]").nth(2).click(); page.click("[data-story=theirlook]"); clean(page); page.locator("[data-story=dot]").nth(3).click(); assert page.errors == []

def test_any_job_and_any_story(page):
    page.evaluate(SET); page.evaluate("BL.god.jobs()"); clean(page); n = page.locator("[data-story=takejob]").first.inner_text().split("\n")[0]; page.locator("[data-story=takejob]").first.click(); assert page.evaluate("state.job.t") in n
    page.evaluate("BL.god.stories()"); clean(page); ids = page.evaluate("[...document.querySelectorAll('#blStory [data-story^=tale-]:not([disabled])')].map(x=>x.dataset.story)"); assert len(ids) > 4
    for i in ids: page.evaluate("BL.god.stories()"); b = page.locator(f"[data-story='{i}']"); b.is_enabled() and b.click(); page.wait_for_timeout(60); page.evaluate("()=>{BL.story.close();BL.story.db().arcs.length=0;delete state.royal}")
    assert page.errors == []
