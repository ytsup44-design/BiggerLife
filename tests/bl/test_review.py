import pytest
from test_closeup import SETUP

def test_locked_up_people_are_out_of_reach(page):
    page.evaluate(SETUP)
    page.evaluate("state.prison={years:3,served:0,crime:'theft',name:'X',behavior:50,respect:10};BL.tab('home');BL.tab('people')"); page.wait_for_timeout(600)
    page.evaluate("document.querySelector(\"[data-key='friend:0']\").scrollIntoView({inline:'center'})"); page.wait_for_timeout(300); page.click("[data-key='friend:0']"); page.wait_for_timeout(300)
    assert not page.locator("#blClose").is_visible()
    assert not page.locator(".bl-acts").is_visible() and not page.locator(".bl-list").is_visible()
    page.evaluate("state.prison=null;state.ward={name:'W'};BL.tab('home');BL.tab('people')"); page.wait_for_timeout(400)
    assert not page.locator(".bl-acts").is_visible()

def test_money_opens_only_the_bank(page):
    page.click(".phone > .profile .money"); page.wait_for_timeout(600)
    assert page.evaluate("!!document.querySelector('#jmWrap.open,#evWrap.open')")
    assert not page.evaluate("document.getElementById('screen').classList.contains('open')")

def test_haircut_shows_on_home(page):
    page.wait_for_timeout(500)
    page.evaluate("window.f=document.querySelector('#blRoom .bl-fig');state.mod.color='#ff66aa';renderStats()"); page.wait_for_timeout(500)
    assert page.evaluate("window.f!==document.querySelector('#blRoom .bl-fig')")

def test_followup_popup_shows_over_closeup(page):
    page.evaluate(SETUP); page.wait_for_timeout(600)
    page.evaluate("document.querySelector(\"[data-key='friend:0']\").scrollIntoView({inline:'center'})"); page.wait_for_timeout(300); page.click("[data-key='friend:0']"); page.wait_for_timeout(700)
    page.evaluate("queuePopup(()=>notice('Later','More news'))")
    page.wait_for_function("document.querySelector('.notice-wrap')?.innerText.includes('More news')", timeout=5000)

def test_back_returns_to_yard_with_only_a_partner(page):
    page.evaluate("state.parents.forEach(p=>{p.dead=true;p.diedAt=20;p.diedAge=50});state.family=[];state.friends=[];state.exes=[];state.lovers=[{first:'Lov',last:'T',g:'f',look:randomLook('f',24),ageOffset:0,rel:70,main:true}];BL.tab('people')")
    page.wait_for_timeout(600); page.click("[data-key='lover:0']"); page.wait_for_timeout(600)
    page.click("[data-do=more]"); page.wait_for_timeout(400); page.click("#sBack"); page.wait_for_timeout(800)
    assert page.locator(".bl-card").is_visible()

@pytest.mark.parametrize("w,h", [(844, 390), (667, 375)])
def test_sideways_phone_keeps_controls(make_page, w, h):
    pg = make_page(w, h)
    for sel in ["#blTabs", "#ageBtn", "#blCard"]:
        b = pg.locator(sel).bounding_box()
        assert b["y"] >= 0 and b["y"] + b["height"] <= h + 1, (sel, b)
