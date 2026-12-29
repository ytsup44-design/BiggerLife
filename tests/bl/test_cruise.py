"""The cruise: every scene, whole trips from booking to the last port, the diamond, and the endings."""
import pytest
from test_ties import WALK, me
from test_hearts import wife
SET = "()=>{BL.cinema.enabled=()=>false;state.age=30;state.birthYear=1996;state.lovers=[];state.spouse=null;state.blCruise=null;state.money=9e8}"
def walk(page, js, n=4):
    r = page.evaluate(WALK, [js, n]); assert r[0] >= 1 and r[1] == [], (js[:80], r)

def test_every_scene(me):
    me.evaluate(SET); me.evaluate("BL.cruise.go({cab:'suite',com:'alone',route:'r0'})")
    n = me.evaluate("""()=>{const D=BL.CRUISE,o=[];Object.values(D.DAY).forEach(x=>o.push(x.slice(1)));Object.values(D.LOVE).forEach(l=>l.forEach(x=>o.push(x)));Object.values(D.COMP).forEach(l=>l.forEach(x=>o.push(x)));window.AL=o;return o.length}""")
    assert me.evaluate("async()=>{const m=[];for(const s of [...AL.map(s=>s[1]),...Object.values(BL.CRUISE.PORT).map(x=>x[0])]){const r=await fetch('../unsorted/bl/scene-'+s+'.webp');if(!r.ok)m.push(s)}return m}") == []
    assert me.evaluate("()=>{const k=new Set();AL.forEach(s=>s[3].forEach(c=>[c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>k.add(x.replace(/[+-].*/,''))))));return [...k].filter(x=>!BL.story.fx[x]&&!['rel','tru','spk','hap','mon','res','hea','fame','sma'].includes(x))}") == []
    for i in range(n): walk(me, f"const s=AL[{i}];BL.story.play({{title:s[0],bg:s[1],who:mk(''),text:s[2],choices:s[3]}})", 3)
    assert me.errors == []

TRIP = """async([com,k])=>{const w=(t)=>new Promise(r=>setTimeout(r,t)),q=(s)=>document.querySelector(s),C=BL.cruise;let bad=[];
 for(let i=0;i<150&&state.blCruise.on;i++){const t=q('#blStory')?q('#blStory').innerText:'';if(/undefined|NaN|\\{[na]\\}/.test(t))bad.push(t.slice(0,200));
  const c=state.blCruise.on;if(c)Object.keys(c.heart).forEach(x=>c.heart[x]=90);
  const b=q('#blStory [data-story=cr-l-'+k+']:not(:disabled)')||q('#blStory [data-story=cr-star]:not(:disabled)')&&!c.solved&&c.clue>3&&q('[data-story=cr-star]')||q('#blStory [data-story=cr-com]:not(:disabled)')||q('#blStory [data-story=cr-day]')||q('#blStory [data-story=cr-next]')||q('#blStory [data-story=cr-e-'+k+']')||q('#blStory [data-story=cr-a-none]')||q('#blStory [data-story=next]')||[...document.querySelectorAll('#blStory .bl-storybody button,#blStory button')].filter(x=>!x.disabled&&x.dataset.story!=='back')[0];
  if(b)b.click();await w(12)}return [state.blCruise.on?state.blCruise.on.day:'done',bad,state.blCruise.log.length]}"""
@pytest.mark.parametrize("com,k,r", [("alone", "cap", 0), ("pal", "str", 1), ("fam", "thief", 2), ("alone", "cap", 3)])
def test_a_whole_trip(me, com, k, r):
    me.evaluate(SET); me.evaluate("([com,r])=>{const p=com==='pal'?mk(''):com==='fam'?BL.people.list().find(p=>p.kind==='parent'):null;state.lovers=[];BL.cruise.go({cab:['engine','suite','crew','stow'][r],com,co:p&&p.obj,route:'r'+r})}", [com, r])
    d = me.evaluate(TRIP, [com, k]); assert d == ["done", [], 1], d; assert me.errors == []

def test_booking_by_hand_and_with_a_partner(me):
    wife(me); me.evaluate("()=>{state.blCruise=null;state.money=9e8;BL.cruise.open()}"); me.click("[data-story=cr-book]"); me.click("[data-story=cr-suite]"); me.click("[data-story=cr-mate]"); me.click("[data-story=cr-r3]"); me.click("[data-story=next]"); assert me.locator("[data-story=cr-day]").count() == 1
    me.evaluate("()=>{const c=state.blCruise.on;c.clue=5;c.day=4;BL.cruise.accuse()}"); me.click("[data-story=cr-a-heir]"); walk(me, "", 1); me.evaluate("()=>{delete state.blCruise.on.solved;BL.cruise.accuse()}"); me.click("[data-story=cr-a-thief]"); walk(me, "", 1); assert me.errors == []
