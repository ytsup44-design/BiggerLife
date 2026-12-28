"""One Phone Call: every lawyer, every way out, and prison still works when it goes wrong."""
import pytest
from test_crime_play import cp
from test_love_updates import SET

def start(page, crime="burglary", hi=5, dp="false", money=9e6): page.evaluate(SET); page.evaluate("([c,h,d,m])=>{state.birthYear=1995;state.age=30;state.money=m;state.prison=null;BL.story.close();screen.classList.remove('open');window.__v=0;const v=window.verdict;window.verdict=(e,t)=>{__v=t;return v(e,t)};charges({crime:c,lo:1,hi:h,dp:d==='true',lean:0})}", [crime, hi, dp, money]); page.wait_for_selector("#cpPage")

def good(page, right=True):
    for _ in range(3):
        good = page.evaluate("BL.LAW.ASK.map(q=>q[1])"); opts = page.evaluate("[...document.querySelectorAll('.cp-pick')].map(e=>e.textContent)"); cp(page, f"c{next(i for i, o in enumerate(opts) if (o in good) == right)}"); cp(page, "c0")
    for _ in range(2): cp(page, "right" if right else "wrong"); cp(page, "c0")

def way(page, k): page.evaluate("k=>document.querySelector('.cp-pick.'+k).click()", k)

@pytest.mark.parametrize("who", ["plum", "dunn", "sharpe", "marty", "self"])
def test_every_lawyer_can_get_it_thrown_out(page, who):
    start(page); cp(page, who); cp(page, "c0"); good(page); assert page.inner_text(".cp-card h3") == "The Way Out"; way(page, "back"); way(page, "drop"); assert page.inner_text(".cp-card h3") == "Case Dismissed"; cp(page, "c0")
    assert page.evaluate("[!!state.prison,document.querySelectorAll('#cpPage').length,state.blLaw.won]") == [False, 0, 1] and page.errors == []

def test_jury_and_guilty(page):
    start(page, "murder", 40, "true"); cp(page, "plum"); cp(page, "c0"); good(page, False); page.evaluate("Math.random=()=>.97"); way(page, "jury")
    for _ in range(3): way(page, "ko"); cp(page, "c0")
    assert page.inner_text(".cp-card h3") == "Guilty"; cp(page, "c0"); page.wait_for_timeout(1500); assert page.evaluate("__v") == "not"; page.evaluate("()=>{if(!state.prison)document.querySelector('#jmWrap.open button, #evWrap.open button').click()}"); page.wait_for_timeout(600); assert page.evaluate("!!state.prison") and page.errors == []

def test_deals(page):
    start(page); cp(page, "marty"); cp(page, "c0"); good(page); way(page, "deal"); cp(page, "c0"); assert page.inner_text(".cp-card h3") == "The Orange Vest"; cp(page, "c0"); assert not page.evaluate("!!state.prison")
    start(page, "bank robbery", 15); cp(page, "sharpe"); cp(page, "c0"); good(page); way(page, "deal"); cp(page, "c0"); page.wait_for_timeout(200); assert page.evaluate("__v") == "guilty" and page.errors == []

def test_golf_and_paying_later(page):
    start(page); page.evaluate("Math.random=()=>.1"); cp(page, "marty"); cp(page, "c0"); 
    while page.locator(".cp-pick.golf").count() == 0: page.evaluate("()=>(document.querySelector('[data-cp=right]')||document.querySelector('[data-cp=c0]')).click()"); page.wait_for_timeout(20)
    way(page, "golf"); cp(page, "c0"); assert page.inner_text(".cp-card h3") == "A Hole in One"; cp(page, "c0")
    start(page, money=100); cp(page, "sharpe"); cp(page, "c0"); assert page.evaluate("state.blLaw.debt") > 0 and page.evaluate("state.money") == 100 and page.errors == []

def test_old_times_keep_the_old_way(page):
    page.evaluate(SET); page.evaluate("()=>{state.era='1800s';state.age=30}"); assert page.evaluate("isOldEra()"); page.evaluate("charges({crime:'burglary',lo:1,hi:5,dp:false,lean:0})"); page.wait_for_timeout(100); assert page.locator("#cpPage").count() == 0

def test_files_are_fair(page): assert page.evaluate("BL.LAW.FILE.every(f=>f[0].length===4&&f[1].length&&f[1].length<4&&f[1].every(i=>i<4))")
