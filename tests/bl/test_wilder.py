"""Fashion house, secret agent and the court of Valmora: scenes, whole rounds and endings."""
import pytest
from test_ties import WALK, me
from test_hearts import wife
SET = "()=>{BL.cinema.enabled=()=>false;state.age=30;state.birthYear=1996;state.lovers=[];state.spouse=null;state.money=9e8;['blFashion','blAgent','blCourt'].forEach(k=>delete state[k])}"
def walk(page, js, n=4):
    r = page.evaluate(WALK, [js, n]); assert r[0] >= 1 and r[1] == [], (js[:80], r)

def test_every_scene(me):
    me.evaluate(SET); n = me.evaluate("""()=>{const F=BL.FASHION,A=BL.AGENT,C=BL.COURT,o=[];F.WRONG.forEach(x=>o.push([x[0],'stage',x[1],x[2]]));[F.RIVAL,F.MUSE,A.EN,A.HOME,[A.VIL]].forEach(l=>l.forEach(x=>o.push(x)));A.MIS.forEach(m=>m[3].forEach(s=>o.push([s[0],s[1],s[2],s[5]])));C.DAY.forEach(x=>o.push(x.slice(1)));window.AL=o;return o.length}"""); assert n > 30
    assert me.evaluate("async()=>{const m=[];for(const s of AL){const r=await fetch('../unsorted/bl/scene-'+s[1]+'.webp');if(!r.ok)m.push(s[1])}return m}") == []
    assert me.evaluate("()=>{const k=new Set();AL.forEach(s=>s[3].forEach(c=>[c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>k.add(x.replace(/[+-].*/,''))))));return [...k].filter(x=>!BL.story.fx[x]&&!['rel','tru','spk','hap','mon','res','hea','fame','sma'].includes(x))}") == []
    for i in range(n): walk(me, f"const s=AL[{i}];BL.story.play({{title:s[0],bg:s[1],who:mk(''),text:s[2],choices:s[3]}})", 3)
    assert me.errors == []

def test_two_seasons(me):
    me.evaluate(SET); me.evaluate("BL.fashion.open()"); me.click("[data-story=fs-start]")
    for best in [True, False]:
        me.click("[data-story=fs-new]"); me.locator("[data-story^=fs-t-]").first.click()
        for i in range(3):
            assert me.locator(".fs-look svg").count() >= 4; q = me.evaluate("(b)=>{const l=[...document.querySelectorAll('.fs-look')].sort((x,y)=>y.dataset.sc-x.dataset.sc);return l[b?0:3].dataset.fs}", best); me.click(f"[data-fs='{q}']")
        me.click("[data-story=fs-go]"); me.click("[data-story=choice-0]"); me.click("[data-story=next]"); assert me.locator(".fs-walk").count() == 3; me.click("[data-story=fs-done]")
    d = me.evaluate("state.blFashion"); assert d["n"] == 2 and len(d["log"]) == 2; me.evaluate("()=>{state.blFashion.n=9;state.blFashion.last=0;BL.fashion.open()}")
    for i in range(5): walk(me, "BL.fashion.open();(document.querySelector('[data-story=fs-rival]')||document.querySelector('[data-story=fs-muse]')).click()", 2)
    assert me.errors == []

def test_missions_the_other_side_and_home(me):
    wife(me); me.evaluate("()=>{delete state.blAgent;BL.agent.open()}"); me.click("[data-story=at-start]")
    for m in range(4):
        me.click("[data-story=at-new]"); g = me.evaluate("(m)=>BL.AGENT.MIS[m][3].map(s=>s[3])", m)
        for k in g: me.click(f"[data-story=at-g-{k}]")
        me.click("[data-story=at-off]")
        for k in g: me.locator("#blStory [data-story^=choice-]", has_text=me.evaluate("(k)=>BL.AGENT.GEAR[k][0]", k)).click(); me.click("[data-story=next]")
        assert "Never Been There" in me.inner_text("#blStory"); me.click("[data-story=next]")
    for i in range(3): walk(me, "BL.agent.open();document.querySelector('[data-story=at-en]').click()", 2); walk(me, "BL.agent.open();document.querySelector('[data-story=at-home]').click()", 2)
    me.evaluate("BL.agent.open()"); me.click("[data-story=at-vil]"); me.click("[data-story=choice-1]"); me.click("[data-story=next]"); assert me.evaluate("!!state.blAgent.won") and me.errors == []

@pytest.mark.parametrize("c", [0, 1])
def test_ten_evenings_at_court(me, c):
    me.evaluate(SET); me.evaluate("BL.court.open()"); me.click("[data-story=ct-start]"); me.click("[data-story=ct-whisper]"); me.click("[data-story=ct-w-1]"); me.click("[data-story=next]"); me.click("[data-story=ct-who]"); assert me.locator(".ar-card").count() == 6; me.evaluate("BL.court.open()")
    for i in range(9): me.evaluate("state.blCourt.dan=10"); me.click("[data-story=ct-day]"); me.click(f"[data-story=choice-{c}]"); assert "{" not in me.inner_text("#blStory"); me.click("[data-story=next]")
    me.click("[data-story=ct-crown]"); assert me.evaluate("state.blCourt.end"); (me.click("[data-story=ct-love]"), me.click("[data-story=next]")) if me.locator("[data-story=ct-love]").count() else me.click("[data-story=ct-home]")
    for k in ["you", "love", "power", "out", "traitor"]: me.evaluate("(k)=>{BL.court.new();BL.court.end(k)}", k); assert "{" not in me.inner_text("#blStory")
    assert me.errors == []
