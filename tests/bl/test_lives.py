"""A Street Full of Lives: every scene reads well, every house works, secrets, houses to buy, and they live without you."""
from test_ties import WALK, me
SET = "()=>{BL.cinema.enabled=()=>false;state.age=30;state.birthYear=1996;state.lovers=[];state.spouse=null;state.blLives=null;state.money=9e8;if(state.city==null)state.city='X'}"
def walk(page, js, n=4):
    r = page.evaluate(WALK, [js, n]); assert r[0] >= 1 and r[1] == [], (js[:80], r)

def test_every_scene(me):
    me.evaluate(SET); n = me.evaluate("""()=>{const D=BL.LIVES,o=[];for(const id in D.H){const s=D.H[id];s.w.forEach(x=>o.push([id,x]));o.push([id,s.k]);s.h.forEach(x=>o.push([id,x]))}Object.values(D.EV).forEach(x=>o.push(['fire',x]));D.CAUGHT.forEach(x=>o.push(['ex',['Oh','evening',...x]]));D.GONE.forEach(x=>o.push(['rich',x]));window.AL=o;return o.length}"""); assert n > 70
    assert me.evaluate("async()=>{const m=[];for(const [,s] of AL){const r=await fetch('../unsorted/bl/scene-'+s[1]+'.webp');if(!r.ok)m.push(s[1])}return [...new Set(m)]}") == []
    bad = me.evaluate("()=>{BL.lives.db();const k=new Set();AL.forEach(([,s])=>s[3].forEach(c=>[c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>k.add(x.replace(/[+-].*/,''))))));return [...k].filter(x=>!BL.story.fx[x]&&!['rel','tru','spk','hap','mon','res','hea','fame','sma'].includes(x))}"); assert bad == []
    for i in range(n): walk(me, f"const [id,s]=AL[{i}],h=BL.lives.db().h[id];BL.story.play({{title:s[0],bg:s[1],who:BL.story.person(h.o),other:h.m?BL.story.person(h.m):null,text:s[2],choices:s[3]}})", 3)
    assert me.errors == []

def test_every_house_by_hand(me):
    me.evaluate(SET); ids = me.evaluate("BL.lives.IDS")
    me.evaluate("BL.lives.open()"); assert me.locator(".lv-pin").count() == 12
    for i in ids:
        me.evaluate("(i)=>{const h=BL.lives.db().h[i];h.heart=95;BL.lives.house(i)}", i); assert me.locator("[data-story=lv-look]").is_enabled()
        for b in ["lv-look", "lv-cake", "lv-hot", "lv-hot"]:
            me.evaluate("(i)=>BL.lives.house(i)", i); q = me.locator(f"[data-story={b}]")
            if q.count() and q.is_enabled(): q.click(); walk(me, "", 3)
        for k in ["kept", "told", "black", "help", "sell"]: me.evaluate("(i)=>{BL.lives.db().h[i].sec='';BL.lives.secret(i)}", i); me.click(f"[data-story=lv-{k}]"); walk(me, "", 1)
    assert me.evaluate("state.friends.some(o=>o.blLv&&o.intimate)") and me.errors == []

def test_houses_events_and_years(me):
    me.evaluate(SET); me.evaluate("BL.lives.house('spy')"); me.click("[data-story=lv-buy]"); me.click("[data-story=lv-own]"); me.click("[data-story=lv-tenants]"); me.click("[data-story=lv-ten-loud]"); walk(me, "", 2)
    for k in ["party", "dark", "pool", "keys"]: walk(me, f"BL.lives.party('{k}')", 3)
    r = me.evaluate("()=>{const d=BL.lives.db(),m=state.money;for(let i=0;i<60;i++){state.age++;state.birthYear--;BL.lives.sim()}return [d.news.length,state.money>m,d.news.map(x=>x.t).join(' ')]}"); assert r[0] == 14 and r[1] and "{" not in r[2] and "undefined" not in r[2], r
    me.evaluate("()=>{state.age=30;state.birthYear=1996;BL.lives.db().h.rich.gone=1;BL.lives.open()}"); me.click("[data-story=lv-gone]"); walk(me, "", 2); me.evaluate("BL.lives.fund()"); me.click("[data-story=lv-f-trees]"); walk(me, "", 1); me.evaluate("BL.lives.favor()"); walk(me, "", 1); me.evaluate("BL.lives.con('perfect')"); walk(me, "", 2); me.evaluate("BL.lives.finally(BL.story.close)"); walk(me, "", 1); assert me.errors == []

def test_only_for_grownups_and_at_the_bottom_of_town(me):
    me.evaluate(SET); me.evaluate("()=>{BL.story.close();BL.town.draw()}"); assert me.locator("[data-big=lives]").count() == 1
    me.evaluate("()=>{state.age=16;BL.town.draw()}"); assert me.locator("[data-big=lives]").count() == 0 and me.errors == []

def test_the_same_person_after_loading(me):
    me.evaluate(SET); assert me.evaluate("()=>{const d=BL.lives.db();BL.lives.kissed('fire');const c=JSON.parse(JSON.stringify(state.blLives));state.blLives=c;return BL.lives.db().h.fire.o===state.friends.find(x=>x.blLv==='fire')&&BL.lives.db().h.fire.kiss===1}")
