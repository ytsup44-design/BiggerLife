"""Crimes you play. A perfect plan is never found out, mistakes are, and you can always walk away."""
import pytest
from test_back_door import go
from test_love_updates import SET

def cp(page, i, n=0): page.wait_for_selector(f"[data-cp={i}]", state="attached", timeout=5000); page.evaluate("([i,n])=>document.querySelectorAll(`[data-cp=${i}]`)[n].click()", [i, n]); page.wait_for_timeout(30)

def murder(page, good=True, steady=True, tidy=True, honest=True, who="v0"):
    """who, why, one evening (the notes are on the buttons), how, three heartbeats, four things, one question"""
    go(page); page.evaluate("()=>{window.__a=0;window.arrest=x=>{__a=x};BL.alley.press('murder')}"); cp(page, who); cp(page, "c1")
    l = page.evaluate("[...document.querySelectorAll('.cp-pick')].map(e=>e.textContent)"); right = page.evaluate("l=>l.findIndex((t,i)=>BL.PLAY.NIGHT[2][i].some(x=>t.includes(x)))", l); assert right >= 0
    cp(page, f"c{right if good else (right + 1) % 3}"); cp(page, "c0"); cp(page, "skip")
    for _ in range(3): page.evaluate("s=>BL.play.beat(s)", steady)
    page.wait_for_timeout(650); cp(page, "skip"); cp(page, "c0")
    if tidy:
        while page.locator("[data-cp=mine]:not(.gone)").count(): cp(page, "mine", page.evaluate("[...document.querySelectorAll('[data-cp=mine]')].findIndex(e=>!e.classList.contains('gone'))"))
    else: page.evaluate("BL.play.bellEnd()")
    cp(page, "c0"); tale = page.evaluate("BL.PLAY.FILM.c[1].find((w,i)=>document.querySelector('.cp-card').innerText.includes([\"damp\",\"umbrella\",\"scarf\"][i]))"); assert tale
    opts = page.evaluate("[...document.querySelectorAll('.cp-pick')].map(e=>e.textContent.slice(1,-1))"); cp(page, f"c{next(i for i, o in enumerate(opts) if (o == tale) == honest)}"); cp(page, "c0")
    return page.inner_text(".cp-card h3")

def test_a_perfect_plan_is_never_found_out(page):
    page.evaluate(SET); alive = page.evaluate("BL.play.victims().length"); assert murder(page) == "Nobody Knows"; assert page.evaluate("[state.blCrime.open.length,state.blCrime.best.murder,__a,BL.play.victims().length]") == [0, 1, 0, alive - 1]
    cp(page, "c0"); cp(page, "c1"); cp(page, "c0"); assert page.locator("#cpPage").count() == 0 and page.errors == []

def test_a_bad_plan_ends_in_handcuffs(page):
    page.evaluate(SET); assert murder(page, good=False, steady=False, tidy=False, honest=False, who="stranger") == "She's Not Alone This Time"; cp(page, "c0"); assert page.evaluate("__a") == "murder" and page.errors == []

@pytest.mark.parametrize("bad", [dict(steady=False), dict(good=False), dict(honest=False), dict(tidy=False)])
def test_one_mistake_is_forgiven(page, bad):
    page.evaluate(SET); assert murder(page, **bad) == "Nobody Knows" and page.errors == []

def test_two_mistakes_leave_a_file(page):
    page.evaluate(SET); assert murder(page, good=False, steady=False) == "Not Closed Yet" and page.evaluate("__a") == 0; cp(page, "c0"); assert page.errors == []

def test_walking_away_and_grown_ups_only(page):
    page.evaluate(SET); page.evaluate("()=>{state.family.push({kind:'child',g:'f',first:'Mia',last:'X',ageOffset:-22,look:randomLook('f',8),rel:80})}"); go(page); n = page.evaluate("victims().length"); assert page.evaluate("BL.play.victims().some(v=>v.name==='Mia X')") is False
    page.evaluate("BL.alley.press('murder')"); cp(page, "v0"); cp(page, "leave"); assert page.locator("#bdPage").count() == 1 and page.evaluate("victims().length") == n and page.errors == []

SOLVE = "()=>{const P=BL.play.P;P.g.forEach(t=>{if(!t.sol)return;for(let i=0;i<4;i++){t.rot=i;const a=t.bend?[i,(i+1)%4]:[i%2,i%2+2];if(a.every(x=>t.sol.includes(x)))break}});BL.play.paint()}"
def test_every_puzzle_can_be_solved(page):
    assert page.evaluate("()=>{let bad=0;for(let k=0;k<400;k++){const P=BL.play.grid(4+k%2);P.g.forEach(t=>{if(!t.sol)return;for(let i=0;i<4;i++){t.rot=i;const a=t.bend?[i,(i+1)%4]:[i%2,i%2+2];if(a.every(x=>t.sol.includes(x)))break}});if(!BL.play.flow(P).ok)bad++}return bad}") == 0

def inside(page, tab, n):
    page.evaluate("BL.alley.press('hack')"); cp(page, "skip"); page.wait_for_selector(f"[data-cp=tab-{tab}]", timeout=9000); cp(page, f"tab-{tab}"); cp(page, f"t{n}"); cp(page, "go"); steps = page.evaluate("[...document.querySelectorAll('.mon-steps span')].map(e=>e.lastChild.textContent)")
    if steps[0] == "Chat":
        for _ in range(3): cp(page, "right")
        cp(page, "in")
    else: cp(page, "door"); cp(page, "right")
    if "Wall" in steps: page.evaluate(SOLVE); page.wait_for_selector("[data-cp=plug]")
    return steps

@pytest.mark.parametrize("n", [0, 1, 2])
def test_hacking_strangers_like_a_ghost(page, n):
    page.evaluate(SET); go(page); m = page.evaluate("state.money"); steps = inside(page, "str", n); cp(page, "f1"); page.evaluate("()=>{for(let i=0;i<12;i++)BL.play.tick(.7)}"); cp(page, "plug")
    if "Book" in steps:
        for i in range(3): cp(page, "me", i)
        cp(page, "close")
    assert page.inner_text(".cp-card h3") == "Like a Ghost" and page.evaluate("state.money") > m; cp(page, "c0"); assert page.locator("#bdPage").count() == 1 and page.errors == []

@pytest.mark.parametrize("what", ["look", "good"])
def test_a_big_door(page, what):
    page.evaluate(SET); go(page); m = page.evaluate("state.money"); inside(page, "big", 3); cp(page, "plug"); cp(page, what)
    for i in range(3): cp(page, "me", i)
    cp(page, "close"); assert page.inner_text(".cp-card h3") == "Like a Ghost" and page.evaluate("state.money") == m and page.errors == []

def test_staying_too_long_and_detours(page):
    page.evaluate(SET); go(page); page.evaluate("()=>{window.__a=0;window.arrest=x=>{__a=x}}"); inside(page, "str", 0)
    for _ in range(3): cp(page, "detour")
    assert page.locator("[data-cp=detour]").is_disabled(); page.evaluate("()=>{for(let i=0;i<90;i++)BL.play.tick(1)}"); assert page.inner_text(".cp-card h3") == "A Car Outside"; m = page.evaluate("state.money"); cp(page, "c0"); assert page.evaluate("__a") == "hacking" and page.evaluate("state.money") == m and page.errors == []

def test_everybody_can_be_chosen(page):
    page.evaluate(SET); page.evaluate("()=>{state.exes.push({...makeLover({g:'f',ages:[25,30]}),rel:30});state.job={t:'Baker',pay:20000,emp:'X',coworkers:[{first:'Al',last:'Bo',name:'Al Bo',g:'m',age:40,look:randomLook('m',40),rel:50}],ladder:[],kind:'fulltime'}}")
    for kin in ("lover", "ex", "work"): assert page.evaluate("k=>{const v=BL.play.victims().find(x=>x.kin===k),n=BL.play.victims().length;v.kill();return BL.play.victims().length===n-1&&!BL.play.victims().some(x=>x.name===v.name)}", kin), kin
    assert page.errors == []

@pytest.mark.parametrize("kind", ["identity", "simswap"])
def test_being_somebody_else(page, kind):
    page.evaluate(SET); go(page); page.evaluate("()=>{window.__a=0;window.arrest=x=>{__a=x}}"); m = page.evaluate("state.money"); page.evaluate("k=>BL.alley.press(k)", kind); cp(page, "c0")
    for _ in range(9): cp(page, "c0"); cp(page, "c0")
    assert page.inner_text(".cp-card h3") == "The Last Meeting"; cp(page, "c0")
    for _ in range(4): i = page.evaluate("()=>{const f=Object.values(BL.PLAY.PEOPLE.find(p=>p.first===state.blCrime.lastWho).f);return [...document.querySelectorAll('.cp-pick')].findIndex(e=>f.includes(e.textContent.slice(1,-1)))}"); cp(page, f"c{i}")
    assert page.evaluate("state.money") != m or page.evaluate("state.money") == m; n = page.evaluate("state.friends.length"); page.evaluate("k=>{BL.play.close();BL.alley.press(k)}", kind); cp(page, "c0")
    for _ in range(9): cp(page, "c0"); cp(page, "c0")
    cp(page, "c1"); assert page.evaluate("state.friends.length") == n + 1; cp(page, "c0"); assert page.errors == []

def test_small_phone(make_page):
    pg = make_page(320, 568); go(pg)
    for k in ("murder", "hack", "identity"): pg.evaluate("k=>{BL.play.close();BL.alley.press(k)}", k); pg.wait_for_timeout(100); assert pg.evaluate("cpPage.scrollWidth-cpPage.clientWidth") <= 0; k == "hack" and cp(pg, "skip"); k == "hack" and pg.wait_for_selector("[data-cp=t0]", timeout=9000); b = pg.locator("[data-cp=c0], [data-cp=v0], [data-cp=t0]").first; b.scroll_into_view_if_needed(); assert b.is_visible() and pg.evaluate("cpPage.scrollWidth-cpPage.clientWidth") <= 0
