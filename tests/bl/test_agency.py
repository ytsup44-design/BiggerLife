"""The detective agency: every scene, cases that can really be solved, being wrong, the people who work there, the client and the big case."""
import pytest
from test_ties import WALK, me
from test_hearts import wife
SET = "()=>{BL.cinema.enabled=()=>false;state.age=32;state.birthYear=1994;state.lovers=[];state.spouse=null;state.blAgency=null;state.money=9e8;BL.agency.open();document.querySelector('[data-story=ag-start]').click()}"
def walk(page, js, n=4):
    r = page.evaluate(WALK, [js, n]); assert r[0] >= 1 and r[1] == [], (js[:80], r)

def test_every_scene(me):
    me.evaluate(SET); n = me.evaluate("""()=>{const D=BL.AGENCY,o=[...D.UNDER.map(x=>x.slice(1)),...D.LADY,...D.FOL];Object.values(D.SMALL).forEach(l=>l.forEach(x=>o.push(x)));window.AL=o;return o.length}""")
    assert me.evaluate("async()=>{const m=[];for(const s of [...AL.map(s=>s[1]),...BL.AGENCY.CASE.map(x=>x[3]),...Object.values(BL.AGENCY.OWN).map(x=>x[3])]){const r=await fetch('../unsorted/bl/scene-'+s+'.webp');if(!r.ok)m.push(s)}return m}") == []
    assert me.evaluate("()=>{const k=new Set();AL.forEach(s=>s[3].forEach(c=>[c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>k.add(x.replace(/[+-].*/,''))))));return [...k].filter(x=>!BL.story.fx[x]&&!['rel','tru','spk','hap','mon','res','hea','fame','sma'].includes(x))}") == []
    for i in range(n): walk(me, f"const s=AL[{i}];BL.story.play({{title:s[0],bg:s[1],who:mk(''),text:s[2],choices:s[3]}})", 3)
    assert me.errors == []

@pytest.mark.parametrize("c", [0, 1, 2, 3, 4, 5, 6, 7, "mate", "fam", "street"])
def test_a_case_can_be_solved_by_thinking(me, c):
    if c == "mate": wife(me)
    me.evaluate(SET.replace("state.lovers=[];state.spouse=null;", "") if c == "mate" else SET); walk(me, f"BL.agency.next({c!r})", 2)
    if me.locator("[data-story=ag-search]").count() == 0: me.evaluate("BL.agency.desk()")
    # the facts of whoever did it fit nobody else completely
    assert me.evaluate("()=>{const c=state.blAgency.cur,g=c.sus[c.g].f;return c.sus.every((x,i)=>i===c.g||Object.keys(g).filter(k=>x.f[k]===g[k]).length<=2)}")
    me.click("[data-story=ag-search]"); me.click("[data-story=ag-r-0]"); me.click("[data-story=next]"); me.click("[data-story=ag-r-1]"); me.click("[data-story=next]")
    for i in range(3):
        me.click(f"[data-story=ag-q-{i}]"); me.click("[data-story=ag-a-1]"); me.click("[data-story=next]"); me.click("[data-story=ag-a-3]"); me.click("[data-story=next]")
    assert me.locator(".ag-photo i").count() >= 6; assert "undefined" not in me.inner_text("#blStory")
    walk(me, "BL.agency.follow();document.querySelector('[data-story=ag-f-0]').click()", 1)
    g = me.evaluate("state.blAgency.cur.g"); me.evaluate("BL.agency.accuse()"); me.click(f"[data-story=ag-v-{g}]"); t = me.inner_text("#blStory"); assert "{" not in t and "undefined" not in t, t
    walk(me, "", 2); assert me.evaluate("state.blAgency.done[0].ok") is True and me.errors == []

def test_being_wrong_the_team_the_client_and_the_big_case(me):
    me.evaluate(SET); walk(me, "BL.agency.next()", 1); me.evaluate("()=>{const c=state.blAgency.cur;BL.agency.verdict((c.g+1)%3)}"); r = me.evaluate("state.blAgency.rep"); assert r == 9; me.click("[data-story=next]")
    me.evaluate("BL.agency.team()")
    for k in ["cop", "ass", "dog", "thief"]: me.click(f"[data-story=ag-t-{k}]"); me.click("[data-story=next]")
    walk(me, "BL.agency.next(3)", 1); me.evaluate("BL.agency.desk()"); assert me.locator(".ag-ass").count() <= 1
    me.evaluate("BL.agency.search()"); me.click("[data-story=ag-r-0]"); me.click("[data-story=next]"); me.evaluate("BL.agency.desk()"); assert me.locator(".ag-ass").count() == 1; me.click("[data-story=ag-under]"); walk(me, "", 2)
    for i in range(4): me.evaluate("()=>{const d=state.blAgency;d.cur=null;d.n=20;d.big=1;BL.agency.open()}"); me.click("[data-story=ag-lady]"); walk(me, "", 1)
    me.evaluate("()=>{const d=state.blAgency;d.cur=null;d.big=5;BL.agency.open()}"); me.click("[data-story=ag-final]"); me.click("[data-story=ag-b-1]"); me.click("[data-story=next]"); me.click("[data-story=ag-b-0]"); walk(me, "", 1)
    assert me.evaluate("!!state.blAgency.bigdone"); me.evaluate("BL.agency.open()"); me.click("[data-story=ag-files]"); assert me.locator(".ag-file").count() >= 1 and me.errors == []
