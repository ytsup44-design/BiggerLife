"""The Love House: eight great loves from the first spark to forever, the rooms, goodbyes, finding each other again, and being found out."""
import pytest
from test_ties import WALK, me
SET = "()=>{BL.cinema.enabled=()=>false;state.age=30;state.birthYear=1996;state.lovers=[];state.spouse=null;state.blLoveHouse=null;state.money=9e8}"
def walk(page, js, n=4):
    r = page.evaluate(WALK, [js, n]); assert r[0] >= 1 and r[1] == [], (js[:80], r)

def test_every_scene(me):
    me.evaluate(SET); n = me.evaluate("""()=>{const D=BL.LHOUSE,o=[...D.SMALL,D.TWO,D.BYE,D.AGAIN];Object.values(D.G).forEach(g=>g.s.forEach(x=>o.push(x)));D.ROOM.forEach(r=>r[5].forEach(x=>o.push([r[1],r[3],x[0],x[1]])));window.AL=o;return o.length}"""); assert n > 50
    assert me.evaluate("async()=>{const m=[];for(const s of AL){const r=await fetch('../unsorted/bl/scene-'+s[1]+'.webp');if(!r.ok)m.push(s[1])}return m}") == []
    assert me.evaluate("()=>{const k=new Set();AL.forEach(s=>s[3].forEach(c=>[c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>k.add(x.replace(/[+-].*/,''))))));return [...k].filter(x=>!BL.story.fx[x]&&!['rel','tru','spk','hap','mon','res','hea','fame','sma'].includes(x))}") == []
    for i in range(n): walk(me, f"const s=AL[{i}];BL.story.play({{title:s[0],bg:s[1],who:mk(''),other:mk(''),text:s[2],choices:s[3]}})", 3)
    assert me.errors == []

@pytest.mark.parametrize("k", ["bad", "best", "rich", "rival", "widow", "artist", "taken", "summer"])
def test_a_great_love_to_the_end(me, k):
    me.evaluate(SET); me.evaluate("BL.lhouse.open()"); assert me.locator(".lh-port").count() == 8; me.evaluate("()=>{const f=BL.story.log;}")
    me.click(f"[data-lh={k}]"); me.click("[data-story=lh-meet]"); walk(me, "", 2)
    for i in range(4):
        me.evaluate("(k)=>{const z=state.blLoveHouse.g[k];BL.lhouse.love(k)}", k)
        for j in range(8):
            if me.locator("[data-story=lh-step]").count() and me.locator("[data-story=lh-step]").is_enabled(): break
            me.click("[data-story=lh-small]"); me.evaluate(WALK, ["", 2]); me.evaluate("(k)=>BL.lhouse.love(k)", k)
        assert me.evaluate("(k)=>state.blLoveHouse.g[k].step", k) == i + 1; me.click("[data-story=lh-step]"); r = me.evaluate(WALK, ["", 2]); assert r[1] == [], r
    me.evaluate("(k)=>BL.lhouse.love(k)", k); me.click("[data-story=lh-wed]"); walk(me, "", 3)
    assert me.evaluate("(k)=>[state.blLoveHouse.g[k].step,state.blLoveHouse.g[k].end]", k) == [5, "gold"] and me.evaluate("state.lovers.length") == 1 and me.errors == []

def test_rooms_goodbye_again_and_two(me):
    me.evaluate(SET); me.evaluate("()=>{const p=mk('');p.obj.intimate=true;window.PP=p.obj;BL.lhouse.up()}"); assert me.locator("[data-story^=lh-w-]").count() >= 1
    me.evaluate("BL.lhouse.rooms(BL.people.find(PP))"); assert me.locator(".lh-rooms button").count() == 8
    for r in ["dance", "dance", "confess", "confess", "game", "bath", "key", "costume", "big", "roof"]: walk(me, f"BL.lhouse.room(BL.people.find(PP),'{r}')", 1)
    me.evaluate("()=>{for(const k of ['bad','rich']){state.blLoveHouse.g[k]={o:mk('').obj,step:4,heart:80,sm:[],y:30};BL.story.keepFriend(BL.story.person(state.blLoveHouse.g[k].o))}BL.story.close()}")
    me.evaluate("BL.lhouse.two('bad','rich')"); me.evaluate(WALK, ["", 2]);
    if me.locator("[data-story=lh-t-a]").count(): me.click("[data-story=lh-t-a]")
    me.evaluate("()=>{const g=state.blLoveHouse.g;g.bad.end='';g.rich.end='';BL.lhouse.bye('rich')}"); walk(me, "", 2); assert me.evaluate("state.blLoveHouse.g.rich.end") == "bye"; walk(me, "BL.lhouse.again('rich')", 2)
    me.evaluate("()=>{state.lovers=[W=mk('').obj];state.lovers[0].main=true;BL.lhouse.wedding('bad')}"); walk(me, "", 3); assert me.errors == []
