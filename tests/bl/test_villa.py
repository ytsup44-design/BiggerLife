import pytest
from test_uni import clean, choose
from test_love_updates import SET

@pytest.mark.parametrize("c", [0, 1, 2, 0, 1])
def test_a_whole_summer(page, c):
    page.evaluate(SET); page.evaluate("()=>{state.stats.Looks=80;BL.villa.start()}"); choose(page, 1)
    for i in range(60):
        if not page.locator("#blStory").count(): break
        if page.locator("#blStory [data-story=skipgame]").count(): page.click("#blStory [data-story=skipgame]")
        elif page.locator("#blStory [data-story^=with-]").count(): page.locator("#blStory [data-story^=with-]").nth(0).click()
        elif page.locator("#blStory [data-story^=choice-]").count(): choose(page, min(c, page.locator("#blStory [data-story^=choice-]").count() - 1))
        elif page.locator("#blStory [data-story=next]").count(): clean(page); page.click("#blStory [data-story=next]")
        page.wait_for_timeout(60)
    assert not page.locator("#blStory").count() and page.evaluate("state.art.fame") > 0 and page.evaluate("state.lovers.length") <= 1
    assert page.errors == []

def test_every_scene(page):
    page.evaluate(SET); page.evaluate("()=>{BL.villa.g={pub:50}}")
    for k in page.evaluate("Object.keys(BL.villa.CAST)"):
        for i in (0, 1):
            for c in range(3): page.evaluate("([k,i])=>{const s=BL.villa.CAST[k][2][i];BL.story.play({title:'x',bg:'villa',who:BL.story.partner(),text:s[0],choices:s[1]})}", [k, i]); choose(page, c)
    assert page.errors == []
