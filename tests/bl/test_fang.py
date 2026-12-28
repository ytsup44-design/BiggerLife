"""The vampire: the bite, the hunt, the mind, the powers, the castle, four loves, the centuries, and the way back."""
import re
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{notice=()=>{};state.birthYear=1995;state.age=30;popupQueue.length=0;state.lovers.length=0;state.money=9e5}"); return page
def txt(p): return p.evaluate("document.querySelector('#blStory')?.textContent||''")
def fine(t):
    m = re.search(r".{0,60}(\{\w+\}|undefined|\bnull\b|NaN|\[object).{0,20}", t); assert not m, m.group(0)
TURN = "()=>{BL.fang.turn('Valentin Osk','bite');const d=BL.fang.data();d.rooms={gate:1,hall:1,ball:1,crypt:1,library:1,tower:1}}"

def test_the_bite_and_the_red_door(life):
    life.evaluate("()=>{Math.random=()=>.99;BL.fang.bitten();document.querySelector('#blStory [data-story=choice-1]').click();document.querySelector('#blStory [data-story=next]').click()}"); life.wait_for_selector(".film-skip"); life.evaluate("document.querySelector('.film-skip').click()"); life.wait_for_selector("#blStory .fg-bars"); assert life.evaluate("BL.fang.on()"); fine(txt(life))
    life.evaluate("()=>{BL.story.close();state.blFang=null;state.vamp=null;BL.fang.seek()}")
    for c in (0, 1, 1): life.evaluate("c=>{document.querySelector(`#blStory [data-story=choice-${c}]`).click();document.querySelector('#blStory [data-story=next]').click()}", c)
    assert not life.evaluate("BL.fang.on()"); assert life.errors == []

def test_every_page_and_line(life):
    life.evaluate(TURN)
    for f in ["open()", "hunt()", "mind()", "powers()", "castle()", "ball()", "trophies()", "hearts()", "time()", "cure()", "rename()", "rook()", "room('hall')", "kids()"]:
        life.evaluate("f=>eval('BL.fang.'+f)", f); fine(txt(life))
    r = life.evaluate("""()=>{const D=BL.FANG,T=BL.story,F=BL.fang,out=[];const run=(s)=>s[1].forEach((c,i)=>{for(const x of [.01,.99]){const m=Math.random;Math.random=()=>x;T.play({title:'t',bg:'street',text:s[0],choices:s[1]});document.querySelector(`#blStory [data-story=choice-${i}]`).click();out.push(document.querySelector('#blStory').textContent);T.close();Math.random=m}});D.GHOST.forEach(run);Object.values(D.CURE).forEach(c=>run([c[3],c[4]]));D.PREY.forEach(p=>{F.drink(p);out.push(document.querySelector('#blStory').textContent);F.tooMuch(p,'He','him','his');out.push(document.querySelector('#blStory').textContent);T.close()});Object.values(D.MIND).forEach(m=>m[1].forEach(s=>{F.words(s,1);document.querySelector('#blStory [data-story$=y]').click();out.push(document.querySelector('#blStory').textContent);T.close()}));return out}"""); [fine(t) for t in r]
    assert all(a >= 18 for a in life.evaluate("BL.FANG.PREY.map(p=>p[2])")); assert life.errors == []

def test_stare_blood_bat(life):
    life.evaluate(TURN); life.evaluate("()=>{window.__x=null;BL.fang.stare(BL.FANG.MIND.forget[1][0],x=>window.__x=x)}")
    for _ in range(400):
        if life.evaluate("window.__x!=null"): break
        life.evaluate("()=>{Math.abs(BL.fang.ring()-62)<13&&document.querySelector('[data-story=gaze]')?.click()}"); life.wait_for_timeout(25)
    assert life.evaluate("window.__x") is not None
    life.evaluate("()=>{BL.fang.blood();for(const i of [0,1,2])document.querySelector(`[data-story=mem-${i}]`).click()}"); life.wait_for_selector("[data-story=next]"); life.evaluate("BL.fang.bat()"); life.wait_for_timeout(600); life.evaluate("BL.fang.batEnd(4)"); life.wait_for_selector("[data-story=next]"); assert life.evaluate("BL.fang.data().pow.bat") == 1; assert life.errors == []

@pytest.mark.parametrize("k", ["mortal", "old", "hunter"])
def test_loves(life, k):
    for pick in (0, 1, 2):
        for r in (0.02, 0.98):
            life.evaluate("()=>{state.blFang=null;state.lovers.length=0;state.age=30}"); life.evaluate(TURN)
            out = life.evaluate("""([k,pick,r])=>{const T=BL.story;T.db().arcs.length=0;BL.fang.startLove(k);const m=Math.random;Math.random=()=>r;const out=[];let g=0;while(g++<30){const c=document.querySelectorAll('#blStory [data-story^=choice-]');if(c.length){out.push(document.querySelector('#blStory').textContent);c[Math.min(pick,c.length-1)].click();out.push(document.querySelector('#blStory').textContent);document.querySelector('#blStory [data-story=next]').click();continue}const a=T.db().arcs[0];if(!a)break;state.age=a.next;T.step(a)}Math.random=m;T.close();return out}""", [k, pick, r]); assert len(out) >= 6; [fine(x) for x in out]
            if pick == 0 and r < 0.5: assert life.evaluate("state.lovers.length") == 1
    assert life.errors == []

def test_neck_only_if_they_ask(life):
    life.evaluate(TURN); life.evaluate("()=>{const o=makeLover({g:'f',ages:[29,30]});o.rel=90;state.lovers.push(o);const p=BL.people.find(o);BL.social.mind(p).trust=10;BL.romance.model(p).spark=90;BL.fang.neck(p)}"); assert "Not Tonight" in txt(life)
    life.evaluate("()=>{const p=BL.people.find(state.lovers[0]);BL.social.mind(p).trust=80;for(let i=0;i<2;i++){BL.fang.neck(p)}BL.fang.tell(p)}"); fine(txt(life)); assert life.errors == []

def test_sleep_and_cure(life):
    life.evaluate(TURN); life.evaluate("()=>{const o=makeLover({g:'f',ages:[29,30]});o.rel=90;state.friends.push(o);window.__f=o;BL.fang.sleep(10)}"); life.wait_for_selector("#blStory [data-story=next]", timeout=60000); assert life.evaluate("state.age") == 40 and not life.evaluate("state.dead") and life.evaluate("BL.fang.on()")
    life.evaluate("()=>{state.age=300;state.stats.Health=1;die('old age')}"); assert not life.evaluate("state.dead")
    life.evaluate("()=>{const p=friendAge(__f);BL.fang.mortal();window.__d=[p,friendAge(__f),state.age,state.birthYear]}"); d = life.evaluate("__d"); assert d[0] == d[1] and d[2] == 30 and d[3] == 1995 + 270; assert not life.evaluate("BL.fang.on()"); life.evaluate("renderStats()"); assert life.errors == []
