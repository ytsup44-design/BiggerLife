import pytest
from test_uni import clean, choose
from test_love_updates import SET
from test_marriage import KID, end
JAIL = """()=>{state.age=30;goToPrison({name:'Grayfield',sec:'Medium',crime:'cheese',years:9,served:0,behavior:50,respect:30,did:{},juv:false});state.prison.did||={};popupQueue.length=0;document.querySelectorAll('.notice-wrap').forEach(e=>e.remove())}"""

def test_words(page):
    page.evaluate(SET); page.evaluate(JAIL)
    r = page.evaluate("""()=>{const T=BL.story,D=BL.PRISON,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const one=(id,text,cs)=>{ if(typeof text!=='string'||!Array.isArray(cs)) return bad.push(id+' shape'); if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>350) bad.push(id+' long '+text.length); if(cs.length!==3) bad.push(id+' few');
        cs.forEach(c=>{ if(!c[2]) bad.push(id+' none '+c[0]); if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[A-Z])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); [c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>{const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      Object.entries(D.SCENES).forEach(([r,l])=>l.forEach((s,i)=>one(r+i,s[0],s[1]))); Object.entries(D.PLAN).forEach(([k,s])=>one(k,s[2],s[3])); D.PEN.forEach((s,i)=>one('pen'+i,s[0],s[1])); Object.entries(D.INSIDE).forEach(([k,s])=>one(k,s[3],s[5])); D.AFTER.forEach(s=>one(s[0],s[3],s[4])); return bad }""")
    assert r == []

@pytest.mark.parametrize("c", [0, 1, 2])
def test_inside(page, c):
    page.evaluate(SET); page.evaluate(KID, 9); page.evaluate(JAIL); page.wait_for_timeout(300)
    page.click("#blTabs [data-bl=work]"); page.wait_for_timeout(300); clean(page); assert page.locator("[data-story^=cellroom-]").count() == 6 and page.is_visible("#blTabs")
    for r in ("cell", "yard", "canteen", "laundry", "study"):
        for _ in range(4):
            page.evaluate("r=>{BL.prison.data().left=9;BL.prison.room(r)}", r); page.click("[data-story=hour]"); page.wait_for_timeout(50); end(page, c) if page.locator("[data-story^=choice-]").count() else None
    page.evaluate("()=>{BL.prison.data().left=9;BL.prison.room('visit')}"); page.locator("[data-story=visitor]").first.click(); end(page, c)
    for i in range(3): page.evaluate("()=>{const d=BL.prison.data();if(d.pen)d.pen.a=0;BL.prison.pen()}"); end(page, c)
    for k in ("riot", "brandt", "child"): page.evaluate("k=>BL.prison.inside(k)", k); end(page, c)
    page.evaluate("()=>{BL.prison.data().goods=20;BL.prison.trade()}"); page.click("[data-story=buy-3]"); page.click("[data-story=next]"); page.evaluate("BL.prison.gang()"); end(page, c); page.evaluate("BL.prison.solitary()"); end(page, c); clean(page)
    page.click("[data-story=oldprison]"); page.wait_for_timeout(200); assert page.locator("#screen.open [data-p=appeal]").count() == 1
    assert page.errors == []

@pytest.mark.parametrize("win", [True, False])
def test_the_escape(page, win):
    page.evaluate(SET); page.evaluate(JAIL); page.evaluate("()=>{BL.prison.data().plan={way:0,tool:0,time:0,look:0,crew:[]};BL.prison.plan()}")
    for k in ("way", "tool", "time", "look"): page.evaluate("BL.prison.plan()"); page.click(f"[data-story=plan-{k}]"); choose(page, 0 if k != "tool" else 1)
    page.evaluate("w=>{const p=BL.prison.data().plan;Object.assign(p,{way:4,tool:4,time:w?4:0,look:w?4:0,crew:w?[]:[{n:'Rat',t:1}]});window.R0=Math.random;BL.prison.night()}", win); choose(page, 0)
    if not win:
        if page.locator("#blStory", has_text="light in the hole").count(): choose(page, 2)
    for _ in range(14):
        if not page.locator("#blStory").count() or page.locator("[data-story^=cellroom-]").count(): break
        if page.locator("[data-story=skipgame]").count(): page.click("[data-story=skipgame]")
        elif page.locator("[data-story^=choice-]").count(): choose(page, 0)
        elif page.locator("[data-story=next]").count(): page.click("[data-story=next]")
        page.wait_for_timeout(60)
    if win: assert page.evaluate("!state.prison && state.blAfter.ran")
    assert page.errors == []

@pytest.mark.parametrize("c", [0, 1, 2])
def test_after(page, c):
    page.evaluate(SET); page.evaluate(JAIL); page.evaluate("()=>{state.prison.served=4;BL.prison.data();release('I got out.','Released')}"); page.wait_for_timeout(300); page.evaluate("()=>{popupQueue.length=0;document.querySelectorAll('.notice-wrap').forEach(e=>e.remove())}")
    for id in ("gate", "job", "face"): page.evaluate("id=>{const e=BL.story.EVENTS.find(e=>e.id==='after-'+id);e.run(e.when()||state.blAfter)}", id); choose(page, c)
    page.evaluate("()=>BL.story.EVENTS.find(e=>e.id==='innocent').run()")
    for i in range(3):
        choose(page, c)
        if i < 2: page.evaluate("()=>BL.story.step(BL.story.db().arcs[0])")
    assert page.errors == []
