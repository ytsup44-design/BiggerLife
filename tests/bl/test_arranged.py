"""Arranged marriages, where they're a tradition, decided by the two of you, and more scenes for cousins."""
import pytest
from test_ties import WALK, me
from test_hearts import wife
SET = "(c)=>{state.country=c;state.homeland=c;state.age=26;state.birthYear=2000;state.lovers=[];state.spouse=null;state.blAr=null;state.money=9e7;BL.cinema.enabled=()=>false}"
def walk(page, js, n=26):
    r = page.evaluate(WALK, [js, n]); assert r[0] >= 1 and r[1] == [], (js[:80], r)

def test_every_scene_reads_well(me):
    me.evaluate(SET, "ae"); n = me.evaluate("""()=>{const D=BL.ARRANGED,o=[];const add=(s)=>o.push(s);D.HINT.forEach(add);[D.TEA,D.TRAFFIC,D.MATCH].forEach(add);[D.WALK,D.CHAT,D.DINNER,D.SECRET,D.LOVE,D.KID,D.OLD,D.WRONG].forEach(l=>l.forEach(add));D.TALK.filter(x=>x[2]).forEach(x=>add(x[2]));D.PARTY.forEach(x=>add(x[2]));D.LIFE.forEach(x=>add([x[3],x[4],x[5],x[6]]));D.CZ.forEach(x=>add([x[2],x[3],x[4],x[5]]));window.AL=o;return o.length}"""); assert n > 40
    miss = me.evaluate("async()=>{const m=[];for(const s of AL){const r=await fetch('../unsorted/bl/scene-'+s[1]+'.webp');if(!r.ok&&!/^(cz|h)-/.test(s[1]))m.push(s[1])}return [...new Set(m)]}"); assert miss == [], miss
    fx = me.evaluate("()=>{const k=new Set();AL.forEach(s=>s[3].forEach(c=>[c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>k.add(x.replace(/[+-].*/,''))))));return [...k].filter(x=>!BL.story.fx[x]&&!['rel','tru','spk','hap','mon','res','hea','fame','sma','hap'].includes(x))}"); assert fx == [], fx
    for i in range(n): walk(me, f"const s=AL[{i}];state.lovers=[];state.blAr=null;BL.story.play({{title:s[0],bg:s[1],who:mk(''),text:s[2],choices:s[3]}})", 3)
    assert me.errors == []

@pytest.mark.parametrize("c", ["ae", "pk", "tr", "jp"])
def test_from_the_photo_to_the_wedding(me, c):
    me.evaluate(SET, c); assert me.evaluate("BL.arranged.trad()")
    me.evaluate("BL.arranged.look()"); assert me.locator("[data-story^=ar-by-]").count() >= 1; me.click("[data-story=ar-by-pro]"); me.wait_for_timeout(200); me.click("[data-story=next]"); me.wait_for_timeout(200)
    me.click("[data-story=ar-want-funny]"); me.click("[data-story=ar-want-warm]"); me.click("[data-story=ar-go]"); me.wait_for_timeout(200); assert me.locator(".ar-card").count() == 3
    for v in range(5): walk(me, f"state.blAr=null;const p=BL.arranged.make('funny');for(let i=0;i<60&&true;i++){{BL.arranged.begin(p);if(state.blAr.cur&&['friend','love','shy','else','traffic'][{v}]===state.blAr.cur.v)break;p.obj.first=makeLover({{g:p.g}}).first;const q=BL.people.find(p.obj);if(q)p.name=q.name;p.name=p.obj.first+' '+p.obj.last}}", 5)
    me.evaluate("()=>{BL.story.close();const p=BL.arranged.make('shy');state.blAr={cur:{o:p.obj,v:'shy',heart:80,mine:80,n:0,y:state.age,left:4,eng:26},seen:{},matched:[]};window.PO=p.obj}")
    for t in ["money", "home", "work", "rules", "tray", "split"]:
        me.evaluate("BL.arranged.plan()"); b = me.locator(f"[data-story=ar-{t}]")
        if b.is_enabled(): b.click(); walk(me, "", 3)
    me.evaluate("()=>{state.blAr.cur||(state.blAr.cur={o:PO,v:'shy',heart:80,mine:80,y:state.age,left:4,eng:26})}")
    walk(me, "BL.arranged.wedding()", 14); assert me.evaluate("[PO.married,!!PO.blAr,state.lovers.includes(PO)]") == [True, True, True]; assert me.errors == []

def test_a_no_is_a_no(me):
    me.evaluate(SET, "ae"); r = me.evaluate("""()=>{const p=BL.arranged.make('warm');state.blAr={cur:{o:p.obj,v:'shy',heart:90,mine:9,y:state.age,left:4},seen:{},matched:[]};BL.arranged.decide();return document.querySelectorAll('#blStory [data-story]').length}"""); assert r >= 3
    me.locator("#blStory button", has_text="And it's a no").first.click(); me.wait_for_timeout(200); me.locator("#blStory [data-story=next]").click(); assert me.evaluate("[state.blAr.cur,state.lovers.length]") == [None, 0]
    assert me.evaluate("(()=>{state.age=17;const a=BL.arranged.live();state.age=26;state.country=state.homeland='de';(state.parents||[]).forEach(p=>delete p.blFrom);return [a,BL.arranged.trad()]})()") == [False, False]

def test_life_afterwards_and_cousins(me):
    wife(me); me.evaluate("()=>{state.age=40;W.obj.married=true;W.obj.blAr={c:'x',love:60,a:35};state.blAr={cur:null,seen:{},matched:[]}}")
    ids = me.evaluate("BL.ARRANGED.LIFE.map(x=>x[0])")
    for i in ids: walk(me, f"if(!state.lovers.includes(W.obj))state.lovers.push(W.obj);BL.arranged.life(BL.ARRANGED.LIFE.find(x=>x[0]==='{i}'),BL.people.find(W.obj))", 4)
    me.evaluate(SET, "ae")
    got = me.evaluate("""()=>{BL.folks.fill();state.exes=[];const o=C0();return !!o;function C0(){const o=BL.cousins.list()[0]||BL.cousins.find();window.CO=(o&&o.obj)||o;return CO}}"""); assert got
    for i, s in [("joke", ""), ("asks", ""), ("wed", ""), ("finally", "told"), ("whisper", "told"), ("move", "told"), ("doctor", "married"), ("night", "married"), ("sides", "married")]:
        assert me.evaluate("([i,s])=>{if(s)CO.blCousin={s,heart:50,y:state.age,left:3,fam:50,talk:20};else delete CO.blCousin;return BL.arranged.cz(i)}", [i, s]), i
        walk(me, "", 5)
    assert me.errors == []
