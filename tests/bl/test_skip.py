"""Skipping years, at most two cards a year, how old you look, the age range, and love with vampires."""
import re
from test_hearts import walk, wife
from test_ties import MK, WALK, me

def until(pg, js, n=80):
    for _ in range(n):
        if pg.evaluate(js): return True
        pg.wait_for_timeout(250)
    return False

def test_hold_to_skip(me):
    me.evaluate("()=>{BL.skip.stop=()=>''}"); me.evaluate("BL.skip.menu()"); a = me.evaluate("state.age"); me.click("[data-story=sk-10]"); assert until(me, "!BL.skip.on&&!!document.querySelector('#blStory')")
    assert me.evaluate("state.age") == a + 10 and "Years Later" in me.inner_text("#blStory"); assert me.evaluate("BL.skip.best(3).length") <= 3
    for _ in range(12):
        me.evaluate("()=>{const e=document.querySelector('#evWrap.open button,.notice-wrap,#blStory [data-story=next]');e&&e.click()}"); me.wait_for_timeout(700)
    assert me.locator("#evWrap.open").count() == 0 and me.errors == []

def test_two_cards_a_year(me):
    n = me.evaluate("""async()=>{let shown=0;const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<6;i++)queuePopup(()=>jCard({title:'A card '+i,lead:'Your cousin found a hat number '+i,iconSrc:'act/love.png',choices:[['Ok',()=>{}]]}));queuePopup(()=>jCard({title:'Mom wants money',lead:'Your mother asks you for money',iconSrc:'act/love.png',choices:[['Ok',()=>{}]]}));for(let i=0;i<30;i++){await w(350);const b=document.querySelector('#evWrap.open button');if(b){shown++;b.click()}}return [shown,/hat number 4/.test(log.innerText)]}"""); assert n[0] <= 3 and n[1], n

def test_a_vampire_never_changes(me):
    me.evaluate("()=>{state.age=25;BL.fang.turn('Ada Nacht','x');state.age=95}"); assert me.evaluate("BL.myAge()") == 25
    ages = me.evaluate("()=>Array.from({length:30},()=>BL.story.make().age)"); assert min(ages) >= 18 and max(ages) <= 45, ages
    assert max(me.evaluate("()=>Array.from({length:12},()=>BL.sugar.make('them').age)")) <= 50 and max(me.evaluate("()=>Array.from({length:12},()=>BL.sugar.make('me').age)")) <= 30
    me.evaluate("BL.ages.set('date',[40,44])"); r = me.evaluate("()=>Array.from({length:12},()=>BL.app.make().age)"); assert min(r) >= 40 and max(r) <= 44, r
    me.evaluate("BL.ages.set('date',[3,9])"); assert min(me.evaluate("()=>Array.from({length:6},()=>BL.app.make().age)")) >= 18

def test_the_long_sleep(me):
    wife(me); me.evaluate("()=>{BL.fang.turn('Ada Nacht','x');BL.story.close();BL.fang.sleep(25)}"); a = me.evaluate("state.age"); assert until(me, "!BL.fang.sleeping", 160)
    assert me.evaluate("state.age") >= a + 23; me.wait_for_timeout(1500); assert me.locator("#evWrap.open").count() == 0

def test_where_have_you_been(me):
    for k in ["love", "friend", "child"]:
        for h in ["angry", "cry", "doubt", "known"]:
            assert me.evaluate("([k,h])=>BL.FANGBED.BEEN[k][h].length", [k, h]) == 2
    for i in range(6):
        wife(me); me.evaluate("()=>{BL.fang.turn('Ada Nacht','x');BL.story.close();BL.skip.begin();BL.skip.on=BL.skip.quiet=false;BL.skip.lines=[]}"); me.evaluate("i=>{W.obj.ageOffset+=i%2?40:0;W.obj.blKnows=i>3;if(i==5)W.obj.dead=true}", i); walk(me, "BL.fangBed.been(50,BL.story.close)")
    assert me.errors == []

def test_love_with_vampires(me):
    for k in ["old", "wild", "eleg"]:
        r = me.evaluate("""k=>{const p=mk('');p.obj.blFang=1;p.obj.blVk=k;const s=JSON.stringify(BL.love.scene(p,{place:'home',touches:[],outfit:'casual',safe:true}).beats);return [BL.who.of(p),/Bite|Say it/.test(s),/\\{[a-z]\\}/.test(s)]}""", k); assert r == [f"vp-{k}", True, False]
        walk(me, f"BL.who.play(mk(''),BL.WHO.K['vp-{k}'].open,{{}},BL.story.close)"); walk(me, f"BL.fangBed.meet('{k}')")
    me.evaluate("()=>{BL.story.close();BL.fang.turn('Ada Nacht','x')}"); assert me.evaluate("""()=>{const p=mk('');const b=BL.love.scene(p,{place:'home',touches:[],outfit:'casual',safe:true}).beats;return b.some(x=>/lips/.test(x.ask||''))}""")
    for _ in range(4): walk(me, "BL.fangBed.kill(mk(''),BL.story.close)")
    for i in range(2): walk(me, "BL.fangBed.scare(mk(''),'bit',BL.story.close)")
    assert me.errors == []

def test_the_next_year_button_stays_in_its_place(make_page):
    pg = make_page(age=30); r = pg.evaluate("()=>{const b=e=>{const r=e.getBoundingClientRect();return [r.left,r.right,r.top,r.bottom]};return [b(document.getElementById('ageBtn')),b(document.querySelector('#ageBtn .sk-hint')),innerWidth]}")
    (l, rt, t, bt), (hl, hr, ht, hb), w = r; assert l >= 0 and rt <= w and l <= hl and hr <= rt and hb <= bt, r
    assert pg.evaluate("()=>{const r=document.getElementById('ageBtn').getBoundingClientRect();return [.1,.5,.9].every(x=>{const e=document.elementFromPoint(r.left+r.width*x,r.top+r.height/2);return !!(e&&e.closest('#ageBtn'))})}"), "something covers it"
