import pytest
from test_uni import clean, choose
from test_love_updates import SET
def run(page, c=0, stop="#blStory .bl-doors"):
    for _ in range(16):
        if page.locator(stop).count() or not page.locator("#blStory").count(): return
        if page.locator("#blStory [data-story^=choice-]").count(): choose(page, c)
        elif page.locator("#blStory [data-story=next]").count(): clean(page); page.click("#blStory [data-story=next]"); page.wait_for_timeout(60)

def test_words(page):
    r = page.evaluate("""()=>{const T=BL.story,D=BL_TRAVEL,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const one=(id,text,cs)=>{ if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>330) bad.push(id+' long '+text.length); if(cs.length!==3) bad.push(id+' few');
        cs.forEach(c=>{ if(!c[2]) bad.push(id+' none '+c[0]); if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[A-Z])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); [c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>{ if(x[0]==='>'){ if(!T.LATER[x.slice(1)]) bad.push(id+' later '+x); return } const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      Object.entries(D.CITY).forEach(([k,c])=>Object.entries(c[5]).forEach(([q,s])=>one(k+q,s[0],s[1]))); D.FLIGHT.concat(D.TROUBLE,D.MOVED,D.LUXE.first,D.LUXE.jet).forEach((s,i)=>one('f'+i,s[1],s[2])); D.KIDS.concat([D.PERFECT]).forEach((s,i)=>one('k'+i,s[0],s[1])); Object.entries(D.ROMANCE).forEach(([k,r])=>r[4].slice(0,3).forEach((s,i)=>one(k+i,s[0],s[1]))); return bad }""")
    assert r == []

def test_every_city(page):
    page.evaluate(SET); page.evaluate("()=>{const k=JSON.parse(JSON.stringify(BL.story.make().obj));Object.assign(k,{kind:'child',ageOffset:-26,first:'Mia'});state.family.push(k);BL.travel.open()}")
    for i, k in enumerate(page.evaluate("Object.keys(BL_TRAVEL.CITY)")):
        page.evaluate("()=>{BL.travel.data().n=0;state.money=9e8;BL.travel.open()}"); page.click(f"#blStory [data-story=city-{k}]"); clean(page); page.click(f"#blStory [data-story=fly-{['eco', 'first', 'jet'][i % 3]}]"); page.click(f"#blStory [data-story=bed-{['cheap', 'nice', 'suite'][i % 3]}]")
        if i % 2: page.locator("#blStory [data-story^=with-]").nth(1).click()
        if i % 3 == 0 and page.locator("[data-story=kids-true]").count(): page.click("[data-story=kids-true]")
        page.click("#blStory [data-story=go]"); run(page, i % 3)
    assert page.evaluate("Object.keys(state.blTravel.stamps).length") == 9 and page.evaluate("state.blTravel.things.length") == 9
    page.click("#blStory [data-story=passport]"); clean(page); page.evaluate("BL.story.close();BL.tab('home')"); page.wait_for_timeout(1300); assert page.is_visible("#blShelf")
    assert page.errors == []

@pytest.mark.parametrize("single", [True, False])
def test_alone(page, single):
    page.evaluate(SET)
    for i, k in enumerate(page.evaluate("Object.keys(BL_TRAVEL.ROMANCE)")):
        page.evaluate("([s,k])=>{if(s)state.lovers=[];BL.travel.data().n=0;BL.travel.week(k)}", [single, k]); run(page, i % 3)
    for c in range(3):
        page.evaluate("s=>{if(s)state.lovers=[];const o=BL.story.make().obj;o.blHol='train';BL.travel.data().hol=[{o,k:'train',how:'door',a:state.age-1}];const e=BL.story.EVENTS.find(e=>e.id==='hol-door');e.run(e.when())}", single); choose(page, c)
        page.evaluate("s=>{if(s)state.lovers=[];const o=BL.story.make().obj;BL.travel.data().hol=[{o,k:'snow',how:'letters',a:state.age-1},{o,k:'snow',how:'memory',a:state.age-9}];for(const id of ['hol-letters']){const e=BL.story.EVENTS.find(e=>e.id===id);e.run(e.when())}}", single); choose(page, c)
        page.evaluate("()=>{const e=BL.story.EVENTS.find(e=>e.id==='hol-memory');e.run(e.when())}"); choose(page, c)
    assert page.errors == []

def test_moving_and_guests(page):
    page.evaluate(SET); page.evaluate("()=>{state.blHere={c:'us',step:0};BL.travel.data().stamps={rome:[20]}}")
    for i in range(4): page.evaluate("()=>{const e=BL.story.EVENTS.find(e=>e.id==='moved');e.run(e.when())}"); choose(page, 0)
    page.evaluate("()=>{const e=BL.story.EVENTS.find(e=>e.id==='guest');e.run(e.when())}"); choose(page, 1)
    assert page.errors == []
