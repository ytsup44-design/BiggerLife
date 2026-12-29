"""Five makeovers: The Blue Hour, Four Days Away, The Gang, the divorce and pets with a character."""
import pytest
from test_ties import WALK, me
from test_hearts import wife
SET = "()=>{BL.cinema.enabled=()=>false;state.age=30;state.birthYear=1996;state.lovers=[];state.spouse=null;state.money=9e8;['blClub2','blAway','blGang','blDiv'].forEach(k=>delete state[k])}"
def walk(page, js, n=4):
    r = page.evaluate(WALK, [js, n]); assert r[0] >= 1 and r[1] == [], (js[:80], r)

def test_every_scene(me):
    me.evaluate(SET); n = me.evaluate("""()=>{const D=BL.REMAKE,o=[...D.DOOR,...D.LOO,...D.VIP,...D.AFTER,...D.SPLIT,D.KIDS,D.LASTN,...D.FREE];[D.OUT,D.TRIP,D.BETRAY,D.TELLME].forEach(l=>l.forEach(x=>o.push([x[0],x[1],x[3],x[4]])));Object.values(D.VAC).forEach(v=>v[1].forEach(x=>o.push([x[0],'beach',x[2],x[3]])));window.AL=o;return o.length}"""); assert n > 40
    assert me.evaluate("async()=>{const m=[];for(const s of [...AL.map(s=>s[1]),...BL.REMAKE.PLACE.map(x=>x[2]),...Object.values(BL.REMAKE.CH).flatMap(c=>c[2].map(x=>x[1]))]){const r=await fetch('../unsorted/bl/scene-'+s+'.webp');if(!r.ok)m.push(s)}return m}") == []
    assert me.evaluate("()=>{const k=new Set();[...AL,...Object.values(BL.REMAKE.CH).flatMap(c=>c[2])].forEach(s=>s[3].forEach(c=>[c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>k.add(x.replace(/[+-].*/,''))))));return [...k].filter(x=>!BL.story.fx[x]&&!['rel','tru','spk','hap','mon','res','hea','fame','sma'].includes(x))}") == []
    for i in range(n): walk(me, f"const s=AL[{i}];BL.story.play({{title:s[0],bg:s[1],who:mk(''),text:s[2],choices:s[3]}})", 3)
    assert me.errors == []

def test_a_whole_night(me):
    me.evaluate(SET); me.evaluate("BL.blueHour.open()"); me.click("[data-story=cb-alone]"); me.click("[data-story=choice-0]"); me.click("[data-story=next]"); me.click("[data-story=cb-p-1]")
    for i in range(5):
        t = me.inner_text(".bl-schoolcard p"); k = me.evaluate("(t)=>{const m=BL.REMAKE.SIGN.find(s=>{const [a,b]=s[0].split('{n}');return s[0].split('{n}').every(x=>t.includes(x.trim()))});return m[1]}", t); me.click(f"[data-story=cb-m-{k}]")
    assert "Everybody Else" in me.inner_text("#blStory"); me.click("[data-story=next]")
    for b in ["loo", "vip"]: me.click(f"[data-story=cb-{b}]"); me.click("[data-story=choice-1]"); me.click("[data-story=next]")
    me.click("[data-story=cb-after]"); me.click("[data-story=choice-0]"); me.click("[data-story=next]"); assert me.locator("[data-story=cb-go]").count() == 1; me.click("[data-story=cb-num]"); assert "{" not in me.inner_text("#blStory") and me.errors == []

@pytest.mark.parametrize("k", ["two", "pals", "solo", "fam"])
def test_four_days(me, k):
    wife(me) if k == "two" else me.evaluate(SET); me.evaluate("()=>{delete state.blAway;state.money=9e8;mk('');BL.away.open()}"); me.click(f"[data-story=aw-{k}]")
    if me.locator("[data-story=aw-w-0]").count(): me.click("[data-story=aw-w-0]")
    me.click("[data-story=aw-p-bali]"); me.click("[data-story=aw-r-hut]"); me.click("[data-story=next]")
    for d in range(4):
        me.click("[data-story=choice-0]"); t = me.inner_text("#blStory"); assert "{" not in t; me.click("[data-story=next]")
        if d < 3: me.click("[data-story=aw-next]")
    walk(me, "", 2) if me.locator("#blStory").count() else None
    assert me.evaluate("[!!state.blAway.on,state.blAway.log.length]") == [False, 1] and me.errors == []

def test_the_gang(me):
    me.evaluate(SET); me.evaluate("BL.gang.open()"); assert me.locator(".gg-one").count() == 4; me.click("[data-story=gg-trip]"); walk(me, "", 8)
    for i in range(8): walk(me, "BL.gang.open();(document.querySelector('[data-story=gg-bet]')||document.querySelector('[data-story=gg-out]')||document.querySelector('[data-story=gg-again]')).click()", 2)
    assert me.evaluate("[state.blGang.i,state.blGang.bi]") == [6, 2]; me.evaluate("()=>{state.blGang.sec=5;state.blGang.told=0;BL.gang.open()}"); me.click("[data-story=gg-tell]"); walk(me, "", 3); assert me.errors == []

@pytest.mark.parametrize("b", ["fight", "give", "coin"])
def test_the_divorce(me, b):
    wife(me); me.evaluate("()=>{delete state.blDiv;W.obj.married=true;state.money=9e8;BL.divorce.start()}"); me.click("[data-story=choice-0]"); me.click("[data-story=next]")
    for i in range(4): me.click(f"[data-story=dv-{b}]"); assert "{" not in me.inner_text("#blStory"); me.click("[data-story=next]")
    if me.locator("[data-story=choice-0]").count(): me.click("[data-story=choice-0]"); me.click("[data-story=next]")
    me.click("[data-story=dv-sign]"); me.wait_for_timeout(200); assert me.evaluate("!state.lovers.includes(W.obj)&&state.blDiv.done!=null")
    for i in range(4): me.evaluate("(i)=>{BL.story.close();state.age+=1;BL.divorce.free(i)}", i); walk(me, "", 2)
    assert me.errors == []

def test_pets(me):
    me.evaluate(SET); me.evaluate("()=>{state.pets=Object.keys(BL.REMAKE.CH).map((k,i)=>({name:'Pet'+k,species:'Dog',sprite:'bird1a',rel:30,health:80,happy:80,smarts:5,crazy:5,g:'m',age:2,expense:0,blCh:{k,i:0}}));BL.petlife.open()}"); assert me.locator(".pt-card").count() == 6
    for i in range(6):
        me.evaluate("(i)=>BL.petlife.one(state.pets[i])", i)
        for j in range(2): me.click("[data-story=pt-story]"); assert "{" not in me.inner_text("#blStory"); me.click("[data-story=choice-0]"); me.click("[data-story=next]")
        for b in ["friend", "lie", "jeal"]: me.click(f"[data-story=pt-{b}]"); assert "{" not in me.inner_text("#blStory"); me.click("[data-story=next]")
    assert me.errors == []
