from test_uni import clean, choose
from test_love_updates import SET
KID = """a=>{const k=JSON.parse(JSON.stringify(BL.story.make().obj));Object.assign(k,{kind:'child',ageOffset:a-state.age,first:'Mia'+a,rel:60});state.family.push(k)}"""
def end(page, c=0):
    for _ in range(8):
        if page.locator("#blStory [data-story=skipgame]").count(): page.click("#blStory [data-story=skipgame]"); page.wait_for_timeout(60)
        elif page.locator("#blStory [data-story^=choice-]").count(): choose(page, c)
        elif page.locator("#blStory [data-story=next]").count(): clean(page); page.click("#blStory [data-story=next]"); page.wait_for_timeout(60)
        else: return

def test_words(page):
    r = page.evaluate("""()=>{const T=BL.story,D=BL.YEARS,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const one=(id,text,cs)=>{ if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>340) bad.push(id+' long '+text.length); if(cs.length!==3) bad.push(id+' few');
        cs.forEach(c=>{ if(!c[2]) bad.push(id+' none '+c[0]); if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[A-Z])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); [c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>{ if(x[0]==='>'){ if(!T.LATER[x.slice(1)]) bad.push(id+' later '+x); return } const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      ['NEW','SMALL','HARD','EMPTY','GOLD','TEEN','GROWN'].forEach(k=>D[k].forEach((s,i)=>one(k+i,s[1],s[2]))); Object.entries(D.LIST).forEach(([k,x])=>one(k,x[4],x[5])); D.SETUP.concat([D.DOUBLE]).forEach((s,i)=>one('s'+i,s[0],s[1])); return bad }""")
    assert r == []

def test_the_year_and_the_stages(page):
    page.evaluate(SET); page.evaluate("()=>{BL.story.partner().obj.married=true;BL.story.partner().obj.marriage={age:29}}"); page.evaluate(KID, 3); page.evaluate(KID, 15); page.evaluate(KID, 28)
    page.evaluate("BL.years.share(BL.story.partner())"); assert page.locator("[data-story=share]").is_disabled()
    while page.locator("[data-story=share]").is_disabled(): page.click("[data-story=more-us]")
    page.click("[data-story=share]"); end(page)
    ids = page.evaluate("BL.story.EVENTS.map(e=>e.id).filter(i=>/^(ml-|kid-)/.test(i))"); assert len(ids) == 24 - 0 or len(ids) >= 20
    for i, id in enumerate(ids): page.evaluate("id=>{const k=BL.people.list().filter(p=>p.obj.kind==='child');const e=BL.story.EVENTS.find(e=>e.id===id);e.run(id.startsWith('kid-teen')?k.find(p=>p.age===15):id.startsWith('kid-')?k.find(p=>p.age===28):BL.story.partner())}", id); choose(page, i % 2)
    assert page.errors == []

def test_list_for_two(page):
    page.evaluate(SET)
    for i, k in enumerate(page.evaluate("Object.keys(BL.YEARS.LIST)")):
        page.evaluate("()=>{BL.story.partner().obj.blListed=null;BL.years.list(BL.story.partner())}")
        page.click(f"[data-story=want-{k}]"); page.click(f"[data-story=do-{k}]"); end(page, i % 3); clean(page)
    page.evaluate("BL.story.close();BL.story.LATER.tin(BL.story.partner())"); choose(page, 0)
    assert page.errors == []

def test_friends(page):
    page.evaluate(SET); page.evaluate("()=>{for(const g of ['m','f']){const o=makeLover({g,ages:[28,32]});o.rel=70;state.friends.push(o)}BL.years.match()}"); page.locator("[data-story=pick-a]").first.click(); clean(page); page.locator("[data-story=pick-b], [data-story=pick-new]").first.click(); end(page)
    page.evaluate("()=>{const f=state.friends;state.blMatch={pairs:[{an:'A',bn:'B',a:f[0].first+' '+f[0].last,b:'B C',age:20,on:1}]};for(const id of ['double']){const e=BL.story.EVENTS.find(e=>e.id===id);e.run(e.when())}}"); choose(page, 0); page.evaluate("()=>{const e=BL.story.EVENTS.find(e=>e.id==='speech');e.run(e.when())}"); choose(page, 1); page.evaluate("BL.years.match()"); clean(page)
    assert page.errors == []
