from test_uni import clean, choose
from test_love_updates import SET
from test_words import CHECK

def test_words(page):
    assert page.evaluate("(src)=>eval(src)(Object.values(BL.GROUPS.LIST).flatMap(x=>x[4]))", CHECK) == []

def test_join_meet_and_make_a_friend(page):
    page.evaluate(SET); page.evaluate("()=>{state.birthYear=1995;BL.groups.open()}"); clean(page); n = page.evaluate("state.friends.length")
    for k in ("hike", "chess", "run", "game", "choir"):
        page.evaluate("()=>{BL.groups.data().in={};BL.groups.open()}"); page.click(f"[data-story=group-{k}]"); clean(page); page.click("[data-story=next]"); choose(page, 0)
        for i in range(3):
            page.evaluate("k=>{BL.story.close();const g=BL.groups.data().in[k];g.last=0;g.warm=i=20;BL.groups.meet(k)}".replace("i=20", "20"), k); choose(page, i)
    page.evaluate("()=>{const g=BL.groups.data().in.choir;g.last=0;g.warm=60;g.asked=0;BL.groups.meet('choir')}"); choose(page, 0); clean(page); choose(page, 0); assert page.evaluate("state.friends.length") == n + 1
    page.evaluate("BL.groups.open()"); page.click("[data-story=leave-choir]"); clean(page); assert page.errors == []
