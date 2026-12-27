from test_uni import clean, choose
from test_love_updates import SET
from test_marriage import KID, end
from test_words import CHECK

def test_words(page):
    assert page.evaluate("(src)=>{const D=BL.POWER;return eval(src)([...D.HARD,...D.GOODT,...D.CAMPAIGN,...Object.values(D.DAY).flat(),...D.PALACE,D.FALL])}", CHECK) == []

def test_from_council_to_president(page):
    page.evaluate(SET); page.evaluate("()=>{state.money=9e8;state.age=40;BL.power.open()}"); clean(page)
    for seat in ("council", "mayor", "president"):
        page.evaluate("()=>{BL.power.data().ran=0;BL.power.open()}"); page.click(f"[data-story=run-{seat}]"); clean(page); page.click("[data-story=party-1]")
        for i in range(3): choose(page, i % 3)
        page.evaluate("BL.power.data().camp=60") if False else None
        end(page); page.evaluate("s=>{const d=BL.power.data();d.seat=s;d.since=state.age;d.until=state.age+4}", seat)
        for i in range(page.evaluate("s=>BL.POWER.DAY[s].length", seat)): page.evaluate("()=>{BL.power.data().dayAge=0;BL.power.day()}"); choose(page, i % 3); clean(page)
        page.evaluate("()=>{BL.power.data().lawAge=0;BL.power.laws()}"); clean(page); page.locator("[data-story^=law-]").first.click(); choose(page, 0)
    page.evaluate("()=>{for(let i=0;i<5;i++){state.age++;BL.yearlyRun&&BL.yearlyRun()}}"); assert page.errors == []

def test_winning_really_wins(page):
    page.evaluate(SET); page.evaluate("()=>{state.money=9e8;state.age=40;const d=BL.power.data();d.camp=60;BL.power.count('mayor')}"); choose(page, 0); assert page.evaluate("BL.power.data().seat") == "mayor"
    page.evaluate("()=>{const d=BL.power.data();d.seat=null;d.camp=-60;BL.power.count('mayor')}"); choose(page, 0); assert page.evaluate("BL.power.data().seat") is None

def test_the_paper_and_the_way_out(page):
    page.evaluate(SET); page.evaluate("()=>{state.money=1e6;state.age=50;const d=BL.power.data();d.seat='president';d.until=54;BL.power.cancel()}"); choose(page, 2); assert page.evaluate("BL.power.data().seat") == "dictator"; page.evaluate("BL.power.open()"); clean(page)
    for i in range(3): page.evaluate("()=>{BL.power.data().dayAge=0;BL.power.day()}"); choose(page, i)
    page.evaluate("BL.power.laws()"); page.locator("[data-story^=law-]").first.click(); clean(page)
    page.evaluate("BL.power.giveback()"); choose(page, 0); assert page.evaluate("BL.power.data().seat") is None
    page.evaluate("()=>{BL.power.data().seat='dictator';BL.power.fall()}"); choose(page, 2); assert page.evaluate("()=>BL.power.data().seat===null&&state.money<9e5"); assert page.errors == []

def test_the_palace(page):
    page.evaluate(SET); page.evaluate(KID, 9); page.evaluate(KID, 12); page.evaluate("()=>{state.age=36;BL.GOD.STORY[3][1][2][1]()}"); clean(page)
    page.click("[data-story=heir]"); page.locator("[data-story=pickheir]").first.click(); clean(page); page.click("[data-story=next]"); assert page.evaluate("!!BL.power.data().heir")
    for i in range(6): page.evaluate("()=>{BL.power.data().palaceAge=0;BL.power.palace()}"); page.click("[data-story=palaceday]"); choose(page, i % 3)
    page.evaluate("BL.story.EVENTS.find(e=>e.id==='p-crown').run()"); choose(page, 1); assert page.evaluate("state.royal.rank") == "monarch"; assert page.errors == []
