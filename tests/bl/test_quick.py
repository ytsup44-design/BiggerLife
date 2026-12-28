"""One tap from home to the family, gang, cartel or night you belong to."""
from test_stories import LIFE


def test_buttons_come_and_go_and_open(page):
    page.evaluate(LIFE, [30, 75, 60]); page.evaluate("BL.tab('home');BL.quick.draw()"); assert page.locator("#blQuick button").count() == 0
    page.evaluate("()=>{BL.under.data().fam='dorados';BL.quick.draw()}"); page.click("#blQuick [data-quick=family]"); assert "Underworld" in page.inner_text("#blStory h2")
    page.evaluate("()=>{BL.story.close();BL.fang.turn('Ilona Vale','bite');BL.quick.draw()}"); page.click("#blQuick [data-quick=night]"); assert "Night" in page.inner_text("#blStory h2")
    page.evaluate("()=>{BL.story.close();openCrime();screen.classList.add('open')}"); page.wait_for_selector(".bl-qsign"); page.locator(".bl-qsign").first.click(); assert "Underworld" in page.inner_text("#blStory h2")
    page.evaluate("()=>{BL.story.close();BL.under.data().fam='';BL.tab('home');BL.quick.draw()}"); assert page.locator("#blQuick [data-quick=family]").count() == 0 and page.errors == []
