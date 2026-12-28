"""Eleven crimes you play: each can be done cleanly, and each can go wrong."""
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=30;state.birthYear=1995;popupQueue.length=0;state.money=9e5;localStorage.setItem('biggerlife-roomtip','1');screen.classList.add('open');openCrime();BL.cool.add(-100);BL.job.hold=true;window.__a='';arrest=(c)=>{window.__a=c}}"); return page
js = lambda p, s="[data-cp=c0]": p.evaluate("s=>document.querySelector('#cpPage '+s).click()", s)
h3 = lambda p: p.inner_text("#cpPage h3") if p.locator("#cpPage h3").count() else ""
def on(p, r, pick="[data-cp=c0]", n=26):
    """plays on: films are skipped, games end with r, everything else takes the first choice, until it is over"""
    for _ in range(n):
        if not p.locator("#cpPage").count(): return
        if p.locator("#cpPage.film").count(): js(p, "[data-cp=skip]"); continue
        if p.locator("#cpPage.chase").count(): p.evaluate("()=>{BL.cool.hold=true;BL.cool.finish(true)}"); continue
        if p.evaluate("!!BL.job.end"): p.evaluate("r=>BL.job.end(r)", r); p.wait_for_timeout(470); continue
        js(p, pick if p.locator("#cpPage " + pick).count() else "button")
    raise AssertionError("it never ends: " + h3(p))

ALL = ["gta", "streetrace", "smuggle", "burglary", "trespass", "pickpocket", "shoplift", "porch", "vandal", "mischief"]
@pytest.mark.parametrize("id", ALL)
def test_it_can_be_done_cleanly(life, id):
    life.evaluate("Math.random=(o=>()=>.3+o()*.5)(Math.random)"); life.evaluate("id=>BL.alley.press(id)", id); on(life, 0); assert life.locator("#bdPage").count() == 1 and life.evaluate("__a") == ""; assert life.errors == []

@pytest.mark.parametrize("id", ["gta", "smuggle", "burglary", "trespass", "pickpocket", "shoplift", "porch", "vandal"])
def test_it_can_go_wrong(life, id):
    life.evaluate("id=>BL.alley.press(id)", id)
    for _ in range(26):
        if life.locator("#cpPage.film").count(): js(life, "[data-cp=skip]"); continue
        if life.evaluate("!!BL.job.end"): life.evaluate("BL.job.end(2)"); life.wait_for_timeout(470); continue
        if "Run for it" in life.inner_text("#cpPage"): break
        js(life)
    js(life, "[data-cp=c1]"); assert life.evaluate("__a") != "" and life.locator("#cpPage").count() == 0; assert life.errors == []

def test_nobody_is_ever_in_the_barn(life):
    life.evaluate("BL.alley.press('arson')"); life.evaluate("[...document.querySelectorAll('#cpPage button')].find(b=>b.textContent==='Light it').click()"); assert "Wait" == h3(life); js(life)
    for _ in range(3):
        if life.locator("#cpPage .bd-go").count(): break
        js(life)
    life.evaluate("[...document.querySelectorAll('#cpPage button')].find(b=>/All six/.test(b.textContent)).click()"); js(life, "[data-cp=skip]"); life.evaluate("[...document.querySelectorAll('#cpPage button')].find(b=>b.textContent==='Light it').click()"); js(life, "[data-cp=c2]")
    if h3(life) == "Patience": js(life)
    js(life, "[data-cp=skip]"); assert h3(life) == "Six Cats" and life.evaluate("BL.cool.heat()") == 0; assert life.errors == []

def test_the_road_can_be_driven(life):
    life.evaluate("()=>{BL.job.hold=false;window.__r=null;BL.street2.drive({title:'x',text:'y',shift:1,rival:1,len:7,max:8,gap:1.3,things:['cones'],done:r=>window.__r=r});window.__t=setInterval(()=>{const d=BL.street2.drv;d.clear();if(d.good())d.shift()},30)}")
    life.wait_for_function("window.__r!==null", timeout=40000); assert life.evaluate("__r") == 0; life.evaluate("clearInterval(__t)")
    life.evaluate("()=>{window.__r=null;BL.street2.drive({title:'x',text:'y',police:1,len:9,max:2,gap:.3,things:['cones'],done:r=>window.__r=r})}"); life.wait_for_function("window.__r!==null", timeout=60000); assert life.evaluate("__r") in (0, 1, 2) and life.errors == []

def test_what_you_paint_stays(life):
    life.evaluate("BL.alley.press('vandal')"); js(life); life.evaluate("()=>{for(let i=0;i<8;i++)BL.street2.stroke([40+i*20,100],[60+i*20,140])}"); js(life, ".cp-card>.bd-go"); life.wait_for_timeout(500); assert life.locator("#cpPage .cp-pic .wall-art").count() == 1; js(life)
    assert 500 < life.evaluate("state.blCrime.wall.u.length") < 40000; life.evaluate("()=>{screen.classList.remove('open');BL.town.open();BL.town.enter('alley')}"); assert life.locator(".wall-keep img").count() == 1 and life.errors == []

@pytest.mark.parametrize("size", [(320, 568), (1000, 740)])
def test_the_games_fit(make_page, size):
    pg = make_page(*size); pg.evaluate(SET); pg.evaluate("()=>{state.age=30;state.money=9e5;screen.classList.add('open');openCrime();BL.job.hold=true}")
    for g in ("BL.street2.drive({title:'Race',text:'Shift in the green.',shift:1,rival:1,done(){}})", "BL.street2.porch()", "(BL.street2.shoplift(),document.querySelector('#cpPage .cp-pick').click())", "(BL.street2.vandal(),document.querySelector('#cpPage .bd-go').click())", "(BL.street2.trespass(),document.querySelector('#cpPage .cp-pick').click())"):
        pg.evaluate("()=>{" + g + "}"); pg.wait_for_timeout(700); bad = pg.evaluate("[...document.querySelectorAll('#cpPage button')].filter(b=>{const r=b.getBoundingClientRect();return r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1}).map(b=>b.textContent+Math.round(b.getBoundingClientRect().bottom))"); assert bad == [], g
    assert pg.errors == []
