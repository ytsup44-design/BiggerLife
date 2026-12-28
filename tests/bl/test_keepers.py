"""Every building has somebody who remembers you. And the old menus are shelves."""
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=30;state.birthYear=1995;popupQueue.length=0;localStorage.setItem('biggerlife-roomtip','1')}"); return page

def test_every_building_has_somebody(life):
    r = life.evaluate("()=>Object.keys(BL_TOWN.PLACES).filter(id=>!BL.KEEPERS[id])"); assert r == [], r
    bad = life.evaluate("""()=>{const out=[],C=BL.clothes;for(const [id,d] of Object.entries(BL.KEEPERS)){const f=BL.keepers.figure(id);if(!f.querySelector('svg'))out.push(id);if(!C.TOPS[d[4].top.type])out.push(id+' top '+d[4].top.type);if(C.LOWS&&!C.LOWS[d[4].bottom.type])out.push(id+' low '+d[4].bottom.type);if(d[6].length!==3||!d[7].length)out.push(id+' lines');for(const [t,c] of d[7]){if(c.length<2)out.push(id+' choices');for(const x of c)for(const fx of [x[3],x[5]])if(fx)for(const p of fx.split(' ')){const k=p.replace(/[+-].*/,'');if(!BL.story.fx[k]&&!/^(hap|hea|sma|loo|mon|craft)$/.test(k))out.push(id+' '+p)}}}return out}"""); assert bad == [], bad

def test_they_get_to_know_you(life):
    life.evaluate("BL.town.open()"); life.wait_for_timeout(300); life.evaluate("BL.town.enter('gym')"); assert life.locator(".bl-keepcard").count() == 1 and life.locator("#blTown .bl-keeper").count() == 1
    seen = []
    for y in range(8):
        life.evaluate("y=>{state.age=30+y;BL.town.enter('gym')}", y); life.evaluate("()=>{BL.story.close();document.querySelector('[data-story=keeper]').click()}"); seen.append(life.inner_text("#blStory .bl-schoolcard p"))
        life.click("[data-story=keep-0]"); life.click("[data-story=next]"); assert life.is_disabled("[data-story=keeper]")
    assert life.evaluate("BL.keepers.stage('gym')") == 2 and len(set(seen)) >= 4 and life.errors == []

def test_menus_are_shelves(life):
    for f in ("openAssets", "openActivities", "openMindBodyAct", "openPets"):
        life.evaluate("f=>{screen.classList.add('open');window[f]()}", f); life.wait_for_timeout(350); assert life.evaluate("screen.classList.contains('bl-shelves')"), f
        assert life.evaluate("[...sList.querySelectorAll('.row[data-sh]')].filter(r=>r.offsetParent&&(t=>t.scrollWidth>t.clientWidth+3)(r.querySelector('.t'))).length") == 0
        gone = life.evaluate("[...sList.querySelectorAll('img[data-ico]')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)"); assert gone == [], gone
    assert life.locator(".bl-arttop .host").count() == 1 and life.errors == []

def test_a_shelf_still_opens_its_page(life):
    life.evaluate("()=>{screen.classList.add('open');openActivities()}"); life.wait_for_timeout(300); life.click("#sList .row:has-text('Mind & Body')"); life.wait_for_timeout(300); assert life.inner_text("#sTitle").upper().startswith("MIND"); assert life.errors == []

def test_only_three_buttons_at_home(life):
    life.evaluate("BL.tab('home')"); life.wait_for_timeout(1000); r = life.evaluate("[...document.querySelectorAll('#blRoom button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().left>300&&b.id!=='blCard').map(b=>b.id)"); assert sorted(r) == ["blMail", "blPhoneBtn", "modMenuFab"], r
    life.click("#blPhoneBtn"); assert life.locator("[data-story=app-flutter]").count() == 1

@pytest.mark.parametrize("size", [(320, 568), (1000, 740)])
def test_shelves_on_other_screens(make_page, size):
    pg = make_page(*size); pg.evaluate(SET); pg.evaluate("()=>{state.age=30;screen.classList.add('open');openActivities()}"); pg.wait_for_timeout(500)
    assert pg.evaluate("[...document.querySelectorAll('.row[data-sh] .t')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().left<-1||e.getBoundingClientRect().right>innerWidth+1)).length") == 0; assert pg.errors == []
