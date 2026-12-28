"""A whole life in another time: being born there, staying there, the decades changing, meeting people, going out, old rules, and no cameras yet."""
import re
import pytest
from test_fang import life, txt, fine  # noqa: F401

KEYS = {"y1800": 1870, "y1920": 1925, "y1940": 1943, "y1950": 1955, "y1970": 1975, "y1980": 1985, "y1990": 1995, "future": 2120, "egypt": 0, "rome": 0, "knight": 0, "pirate": 0}
IN = """([k,y])=>{BL.story.close();state.lovers.length=0;state.age=25;const b=BL.era.born(k);state.blThen=b.then||null;state.era=b.era||null;state.birthYear=b.then?1852:y-25;BL.era.refresh()}"""

@pytest.mark.parametrize("k", list(KEYS))
def test_every_time_has_its_own_life(life, k):
    life.evaluate(IN, [k, KEYS[k]]); assert life.evaluate("BL.era.key()") == k; life.evaluate("BL.era.open()"); fine(txt(life))
    n = life.evaluate("k=>[BL.ERALIFE.DO[k].length,BL.ERALIFE.MEET[k].length]", k); assert n[0] >= 3 and n[1] >= 2 and life.locator("[data-era^=do-]").count() == n[0]
    for i in range(n[0]):
        for c in range(2):
            for r in (0.01, 0.99):
                life.evaluate("([i,c,r])=>{state.blEraLife.left=9;const m=Math.random;BL.era.go(i,null,()=>BL.era.open());Math.random=()=>r;document.querySelector(`[data-story=choice-${c}]`).click();Math.random=m}", [i, c, r]); fine(txt(life))
    for i in range(n[1]):
        for c in range(2): life.evaluate("([k,i,c])=>{state.blEraLife.left=9;BL.era.meetWay(BL.ERALIFE.MEET[k][i],()=>BL.era.open());document.querySelector(`[data-story=choice-${c}]`).click()}", [k, i, c]); fine(txt(life))
    assert life.evaluate("k=>{const p=BL.era.stranger();p.obj.since=state.age;return [...Array(30)].map(()=>BL.voices.say(p,'bed')).filter(t=>BL.ERALIFE.BED[k][0].includes(t)||BL.ERALIFE.BED[k][0].some(x=>t&&x.slice(0,12)===t.slice(0,12))).length}", k) > 3
    assert life.errors == []

def test_stay_for_good_and_come_home(life):
    life.evaluate("()=>{state.money=1e6;BL.lift.ride=f=>f();const o=makeLover({g:'f',ages:[28,29]});state.friends.push(o);window.__n=state.friends.length;BL.lift.data().n=2;BL.lift.go('y1940');state.blEra.blend=1;BL.lift.stayPage()}")
    life.evaluate("document.querySelector('[data-story=alone]').click()"); fine(txt(life)); y = life.evaluate("[state.birthYear+state.age,BL.era.key(),!!state.blEra,state.friends.length,state.money>0,state.money<2e5]"); assert 1941 <= y[0] <= 1945 and y[1:] == ["y1940", False, 0, True, True]
    life.evaluate("()=>{BL.story.close();state.age+=12;BL.era.refresh()}"); assert life.evaluate("BL.era.key()") == "y1950"
    life.evaluate("BL.lift.open()"); assert re.search(r"Home: 2037", txt(life)); life.evaluate("()=>{document.querySelector('[data-story=gohome]').click();document.querySelector('[data-story=alone]').click()}"); fine(txt(life))
    assert life.evaluate("[state.birthYear,state.age,state.friends.length===__n,BL.era.key()]") == [1995, 42, True, None] and life.errors == []

def test_ancient_life_keeps_counting(life):
    life.evaluate("()=>{BL.lift.ride=f=>f();BL.lift.data().n=2;BL.lift.go('egypt');BL.lift.stayPage();document.querySelector('[data-story=alone]').click();BL.story.close()}"); y = life.evaluate("BL.era.year()"); assert -1252 <= y <= -1238
    life.evaluate("state.age+=50"); life.wait_for_timeout(1500); assert life.evaluate("BL.era.year()") == y + 50 and life.evaluate("BL.era.key()") == "egypt" and life.evaluate("state.birthYear+state.age") < 1900 and life.errors == []

def test_nothing_too_soon(life):
    life.evaluate(IN, ["y1950", 1955]); assert life.evaluate("[BL.era.tooSoon('','Dating App'),BL.era.tooSoon('hack','Hacking'),BL.era.tooSoon('burglary','Burglary'),isModernText('She texted me')]") == [True, True, False, True]
    life.evaluate("()=>{openLove();screen.classList.add('open')}"); life.wait_for_timeout(300); t = life.evaluate("sList.innerText"); assert "Dating App" not in t and "Find Somebody" in t
    life.evaluate("()=>{BL.story.close();state.birthYear=1995;state.age=30;BL.era.refresh();openLove()}"); life.wait_for_timeout(300); assert "Dating App" in life.evaluate("sList.innerText") and life.errors == []

def test_crime_is_easier_the_older_the_time(life):
    l = [life.evaluate("y=>{state.era=null;state.blThen=null;state.birthYear=y-30;state.age=30;return BL.era.danger()}", y) for y in (1905, 1930, 1955, 1975, 1980, 2020)]
    assert l == sorted(l) and l[0] < 0.6 and l[-1] == l[-2] == 1
    assert life.evaluate("()=>{state.birthYear=1870;state.era='1800s';state.age=20;let free=0;for(let i=0;i<60;i++){arrest('burglary');if(!state.prison)free++;state.prison=null;document.querySelectorAll('.notice-wrap').forEach(e=>e.remove())}return free}") > 10

def test_old_rules(life):
    life.evaluate(IN, ["y1940", 1943]); life.evaluate("()=>{const o=makeLover({g:'f',ages:[24,25]});o.rel=90;state.lovers.push(o);BL.wedding.propose(BL.people.find(o))}"); assert "First, the Parents" in txt(life)
    life.evaluate("()=>{Math.random=()=>.01;document.querySelector('[data-story=choice-0]').click();document.querySelector('[data-story=next]').click()}"); assert "Where do you ask" in txt(life)
    life.evaluate("()=>{for(const id of ['er-gossip','er-scandal','er-walkup']){state.blScandal=state.age;const e=BL.story.EVENTS.find(e=>e.id===id);e.run(BL.story.partner())}}"); fine(txt(life)); assert life.errors == []

def test_born_in_another_time(make_page):
    pg = make_page(); pg.evaluate("()=>{window.__p=null;const d={};BL.era.choose(d,'y1980');window.__p=[d.year,d.era,BL.era.tiles(d).split('nl-time ').length>0,BL.era.born('rome').then.key]}"); assert pg.evaluate("__p") == [1971, None, True, "rome"]
    pg.evaluate("()=>startLifeHere({g:'f',first:'Ada',last:'Stone',country:'us',look:{...randomLook('f',5)},birthYear:1932})"); pg.wait_for_timeout(1500)
    assert pg.evaluate("[state.birthYear,state.first||'Ada',BL.era.key()]")[0::2] == [1932, "y1920"] and pg.errors == []
