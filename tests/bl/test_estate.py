"""The house of everything you own: every floor, every button, and what happens each year."""
import re
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("""()=>{notice=()=>{};state.birthYear=1995;state.age=30;popupQueue.length=0;state.money=9e5;state.job=state.job||null;for(const n of ['Mila','Theo']){const o=makeLover({g:n==='Mila'?'f':'m',ages:[29,30]});o.first=n;o.rel=70;state.friends.push(o)}const d=BL.estate.data();d.did.knock=1}"""); return page
def txt(p): return p.evaluate("document.querySelector('#blStory')?.textContent||''")
def fine(p):
    t = txt(p); assert not re.search(r"\{\w+\}|undefined|\bnull\b|NaN|\[object", t), t[:300]
FILL = """()=>{const E=BL.estate,d=E.data();d.games.push({k:'ps2',age:12,paid0:300},{k:'n64',age:9,paid0:200,box:true});state.cars.push({make:'Falcone',model:'Rosa',type:'convertible',color:'red',base:23000,price:23000,cond:70,age:2});state.horses=[{name:'Pudding',breed:'Arabian',coat:'bay',age:4,health:90},{name:'Comma',breed:'Arabian',coat:'bay',age:4,health:90}];state.props.push(...newListings().slice(0,2));BL.riches.data().items.push({k:'gold',paid:26000,age:24},{k:'ruby',paid:64000,age:25})}"""

def test_the_tab_opens_the_house(life):
    life.evaluate("document.querySelector('#blTabs [data-bl=assets]').click()"); assert life.locator("#blStory .es-floor").count() == 8 and life.locator("#blStory .es-street .es-tile").count() == 4; fine(life)
    w = life.evaluate("()=>{const p=document.querySelector('.phone').getBoundingClientRect();return [...document.querySelectorAll('#blStory .es-floor,#blStory .es-tile')].every(e=>{const r=e.getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1})}"); assert w
    life.evaluate("document.querySelector('[data-es=oldbook]').click()"); assert life.evaluate("sTitle.textContent.toLowerCase().includes('assets')"); assert life.errors == []

def test_moods(life):
    for m, want in ((-5000, "debt"), (100, "poor"), (9e6, "gold")):
        life.evaluate("m=>{state.props.length=state.cars.length=0;state.money=m;BL.estate.open()}", m); assert life.evaluate("BL.estate.mood()") == want; fine(life)

def test_press_every_button_once(life):
    life.evaluate(FILL); pages = ["attic()", "safe()", "play()", "office()", "homes()", "shop()", "garage()", "stable()", "shares()", "view()", "lot()", "shopGames()", "pc()", "machine(0)", "car(BL.estate.cars()[0])", "home(0)", "horse(0)", "crates()", "will()", "shark()", "found()", "name('club')"]
    for p in pages:
        life.evaluate("p=>eval('BL.estate.'+p)", p); fine(life); n = life.evaluate("document.querySelectorAll('#blStory .bl-schoolbody button').length")
        for i in range(min(n, 9)):
            life.evaluate("p=>{state.money=Math.max(state.money,9e5);eval('BL.estate.'+p)}", p); life.evaluate("i=>{const b=document.querySelectorAll('#blStory .bl-schoolbody button')[i];b&&!b.disabled&&b.click()}", i); fine(life)
            assert life.evaluate("typeof state.money==='number'&&isFinite(state.money)")
            life.evaluate("()=>{BL.story.close();screen.classList.remove('open');document.querySelectorAll('.open').forEach(e=>/wrap/i.test(e.id)&&e.classList.remove('open'));if(!BL.estate.cars().length)state.cars.push({make:'Falcone',model:'Rosa',type:'convertible',color:'red',base:23000,cond:70,age:2});const d=BL.estate.data();if(!d.games.length)d.games.push({k:'ps2',age:12,paid0:300});d.biz=null}")
    assert life.errors == []

def test_buy_a_house_and_rent_it(life):
    life.evaluate("()=>{state.money=5e8;state.props.length=0;BL.estate.view();document.querySelector('[data-es=view-0]').click()}")
    for _ in range(3): life.evaluate("document.querySelector('[data-story=nextroom]').click()")
    for _ in range(40):
        if life.locator("[data-story=paycash]").count(): break
        life.evaluate("document.querySelector('[data-story=more]').click()")
    life.evaluate("document.querySelector('[data-story=paycash]').click()"); assert life.evaluate("state.props.length") == 1 and life.evaluate("state.props[0].home") is True
    life.evaluate("()=>{BL.estate.tenant(0);document.querySelector('[data-story=ten-0]').click()}"); assert life.evaluate("state.props[0].blT.pay>0"); life.evaluate("()=>{openProperties()}"); assert life.errors == []

def test_auction_flea_business_and_race(life):
    life.evaluate("()=>{BL.estate.auction()}")
    for _ in range(40):
        fine(life)
        if life.locator("[data-story=next]").count(): break
        life.evaluate("(document.querySelector('[data-story=au-bid]:not(:disabled)')||document.querySelector('[data-story=au-wait]')||document.querySelector('[data-story=au-out]')).click()")
    assert life.locator("[data-story=next]").count()
    life.evaluate("()=>{BL.estate.flea();const g=document.querySelector('.es-blanket');g.children[+g.dataset.gem].click();g.children[+g.dataset.gem].click()}"); assert "museum" in txt(life)
    life.evaluate("()=>{BL.estate.name('cafe');document.querySelector('.es-input').value='Zaza';document.querySelector('.es-input').oninput();document.querySelector('[data-story=nail]').click();BL.estate.hire();document.querySelector('[data-story=hire-0]').click();BL.estate.shop()}"); assert "Zaza" in txt(life) and life.evaluate("BL.estate.data().biz.staff.length") == 1
    for k in ("cafe", "club", "fashion", "games"):
        for s in range(2):
            for c in range(3):
                life.evaluate("([k,s,c])=>{const e=BL.ESTATE.DAY[k][s];BL.story.play({title:'x',bg:BL.ESTATE.BIZ[k][1],text:e[0],choices:e[1]});const b=document.querySelector(`#blStory [data-story=choice-${c}]`);b&&b.click()}", [k, s, c]); fine(life)
    life.evaluate("()=>{state.horses=[{name:'Pudding',breed:'Arabian',coat:'bay',age:4,health:90}];BL.estate.race(0)}")
    for _ in range(160):
        if life.locator("[data-story=next]").count(): break
        life.evaluate("()=>{const x=BL.estate.dot();Math.abs(x-.5)<.13&&document.querySelector('[data-story=hup]')?.click()}"); life.wait_for_timeout(70)
    life.wait_for_selector("[data-story=next]", timeout=40000); assert life.errors == []

def test_debt_shark_and_shares(life):
    life.evaluate(FILL); life.evaluate("()=>{state.money=-90000;const e=BL.story.EVENTS.find(e=>e.id==='es-debt');BL.estate.data().warn=2;e.run(e.when())}"); fine(life); n = life.evaluate("state.cars.length+BL.estate.data().games.length"); life.evaluate("document.querySelector('#blStory [data-story=choice-0]').click()"); assert life.evaluate("state.cars.length+BL.estate.data().games.length") == n - 1
    life.evaluate("()=>{state.money=1e5;BL.estate.shark();document.querySelector('[data-story=\"shark-2000\"]').click();state.age+=2;const e=BL.story.EVENTS.find(e=>e.id==='es-shark');e.run(e.when());document.querySelector('#blStory [data-story=choice-0]').click()}"); assert life.evaluate("state.blShark") is None
    life.evaluate("()=>{BL.estate.shares();document.querySelector('[data-story=buy-0]').click()}"); assert life.evaluate("BL.estate.data().shares[0]") > 0; v = life.evaluate("()=>{const o=[];for(let i=0;i<6;i++)for(let a=0;a<90;a++)o.push(BL.estate.shareAt(i,a));return [Math.min(...o),Math.max(...o)]}"); assert v[0] > 0 and v[1] < 1e7; assert life.errors == []
