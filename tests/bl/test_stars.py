import pytest
from test_uni import clean, choose
SET = """()=>{state.age=26;state.birthYear=2000;state.job=null;state.school=null;state.lovers=[];state.money=9e6;state.country='gb';notice=()=>{};popupQueue.length=0;BL.cinema.enabled=()=>false;Math.random0=Math.random;BL.story.db().arcs.length=0}"""

@pytest.mark.parametrize("arc,kinds,hows", [("star", ["singer", "actor", "athlete", "model"], ["accident", "backstage", "letter", "work"]), ("crown", [""] * 4, ["hidden", "ball", "uni", "arranged"])])
@pytest.mark.parametrize("last", [0, 1, 2])
def test_story_to_the_end(page, arc, kinds, hows, last):
    page.evaluate(SET)
    for kind, how in zip(kinds, hows):
        page.evaluate("()=>{state.lovers=[];BL.story.db().arcs.length=0}")
        page.evaluate("([a,k,h])=>a==='star'?BL.stars.star(k,h):BL.stars.crown(h)", [arc, kind, how])
        for i in range(6):
            choose(page, last if i == 5 else 0 if i != 2 else i % 3)
            if i < 5: page.evaluate("()=>BL.story.step(BL.story.db().arcs[0])")
        r = page.evaluate("()=>({n:state.lovers.length,a:BL.story.db().arcs.length,o:state.lovers[0]&&{s:state.lovers[0].blStar,r:state.lovers[0].blRoyal,j:state.lovers[0].job}})")
        assert r["a"] == 0
        if last == 2: assert r["n"] == 0
        else: assert r["n"] == 1 and (r["o"]["s"] if arc == "star" else r["o"]["r"])
    assert page.errors == []

def test_life_and_wedding(page):
    page.evaluate(SET)
    page.evaluate("()=>{const p=BL.story.make();p.obj.blRoyal={rank:'prince',place:'Ashford',rep:60};p.obj.blStar='singer';p.obj.celeb=true;BL.story.together(p)}")
    for i in range(page.evaluate("BL.stars.LIFE.length")):
        for c in range(3):
            page.evaluate("i=>{const l=BL.stars.LIFE[i];BL.story.play({...l[3],who:BL.story.partner()})}", i); choose(page, c)
    page.evaluate("()=>{state.lovers[0].bride=true;MARRIAGE.wed(state.lovers[0],{venue:'Church',cost:0,moon:null,eloped:false},false)}"); page.wait_for_function("()=>{popupQueue.length=0;document.querySelectorAll('.modal.open,.jcard').forEach(e=>e.remove());return document.querySelector('#blStory [data-story=choice-0]')}", timeout=15000); choose(page, 0); choose(page, 1)
    assert page.evaluate("state.royal.title").endswith("of Ashford") and page.evaluate("state.art.fame") > 40
    page.evaluate("()=>{BL.tab('work')}"); page.wait_for_timeout(300); page.evaluate("()=>{BL.tab('home');document.getElementById('ageBtn').click()}"); page.wait_for_timeout(1500)
    assert page.errors == []

def test_going_out_to_look(page):
    page.evaluate(SET); page.evaluate("()=>{BL.stars.open()}"); clean(page)
    assert page.locator("#blStory [data-story^=way-]").count() == 4
    page.evaluate("()=>{Math.random=()=>0.95}"); page.click("#blStory [data-story=way-ball]"); page.wait_for_timeout(150); page.click("#blStory [data-story=next]")
    page.evaluate("()=>{Math.random=Math.random0;BL.stars.open()}"); assert page.locator("#blStory [data-story=way-ball]").is_disabled()
    page.evaluate("()=>{BL.story.close();state.age=16;BL.stars.open()}"); assert page.locator("#blStory").count() == 0
    assert page.errors == []
