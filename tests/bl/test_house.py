import pytest
from test_uni import clean, choose
from test_love_updates import SET
from test_marriage import KID, end

def test_words(page):
    r = page.evaluate("""()=>{const T=BL.story,D=BL.HOUSE,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const one=(id,text,cs)=>{ if(typeof text!=='string'||!Array.isArray(cs)) return bad.push(id+' shape'); if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>345) bad.push(id+' long '+text.length); if(cs.length!==3) bad.push(id+' few');
        cs.forEach(c=>{ if(!c[2]) bad.push(id+' none '+c[0]); if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[A-Z])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); [c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>{const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      Object.entries(D.DO).forEach(([r,l])=>{ if(!['nursery'].includes(r)&&l.length!==2) bad.push(r+' '+l.length); l.forEach(x=>x[3].forEach((s,i)=>one(r+x[0]+i,s[0],s[1]))) }); Object.entries(D.TALK).forEach(([k,l])=>l.forEach((s,i)=>one(k+i,s[0],s[1]))); D.LOVE.forEach((s,i)=>one('l'+i,s[0],s[1])); Object.entries(D.EV).forEach(([k,s])=>one(k,s[2],s[3])); D.PARTY.CALM.concat(D.PARTY.WILD).forEach((s,i)=>one('p'+i,s[0],s[1])); return bad }""")
    assert r == []

def test_rooms(page):
    page.evaluate(SET); page.evaluate(KID, 5); page.evaluate("()=>{state.pets=[{name:'Rex',species:'Dog',rel:50}];const p=BL.story.partner();p.obj.married=true;BL.house.data().type='house';BL.house.open()}"); clean(page)
    n = page.locator("#blStory [data-story^=hroom-]").count(); assert n == 6
    for r in ("living", "kitchen", "bedroom", "bath", "garden", "nursery"):
        for i in range(3):
            page.evaluate("r=>{BL.house.data().left=8;BL.house.room(r)}", r); clean(page); b = page.locator("#blStory [data-story^=do-]"); b.nth(i % b.count()).click(); page.wait_for_timeout(60); choose(page, i)
            if page.locator("[data-story=skipgame]").count(): page.click("[data-story=skipgame]"); page.click("[data-story=next]")
            assert page.locator("#blStory [data-story^=do-]").count(), r
    page.evaluate("BL.house.open()"); page.click("[data-story=daynight]"); page.click("[data-story=style]"); page.click("[data-story=style-gothic]"); page.click("[data-story=next]")
    for t in ("boat", "castle", "haunt", "pent", "villa", "flat"): page.evaluate("BL.house.move()"); page.click(f"[data-story=type-{t}]"); page.click("[data-story=next]"); clean(page)
    assert page.errors == []

@pytest.mark.parametrize("c", [0, 1, 2])
def test_people_at_home(page, c):
    page.evaluate(SET); page.evaluate("()=>{state.lovers=[];BL.house.data().type='villa';BL.house.staff()}")
    for k in ("maid", "cook", "butler", "mate"): page.click(f"[data-story=hire-{k}]"); clean(page); assert page.locator("[data-story^=pick-]").count() == 3; page.click("[data-story=pick-0]"); clean(page)
    for i in range(3):
        for k in ("cook", "butler", "mate"): page.evaluate("k=>{const p=BL.house.folk().find(p=>p.role===k);if(!p)return;p.obj.blHome2={...(p.obj.blHome2||{}),a:0};BL.house.talk(p,()=>BL.story.close())}", k); choose(page, c) if page.locator("#blStory [data-story^=choice-]").count() else None
        page.evaluate("()=>{const p=BL.house.folk().find(p=>p.role==='maid');if(!p)return BL.story.close();p.obj.blHome2={...(p.obj.blHome2||{}),a:0};BL.romance.model(p).spark=40;BL.house.talk(p,()=>BL.story.close())}"); choose(page, c)
    assert page.evaluate("state.lovers.length") == (1 if c < 2 else 0)
    for id in page.evaluate("Object.keys(BL.HOUSE.EV)"):
        page.evaluate("id=>{const f=BL.people.list().find(p=>['friend','parent','fam'].includes(p.kind));BL.story.EVENTS.find(e=>e.id==='h-'+id).run({x:f})}", id); choose(page, c)
    page.evaluate("()=>{BL.house.data().late=2;BL.story.EVENTS.find(e=>e.id==='h-evict').run()}"); choose(page, c); assert page.evaluate("BL.house.type()") == "flat"
    for w in ("few", "open"): page.evaluate("()=>{BL.house.data().party=null;BL.house.party()}"); page.click(f"[data-story=who-{w}]"); page.click("[data-story=music-loud]"); page.click("[data-story=partygo]"); end(page, c)
    assert page.errors == []

def test_child_at_home(page):
    page.evaluate("()=>{state.age=9;notice=()=>{};popupQueue.length=0;BL.house.open()}"); clean(page); assert page.locator("[data-story=staff]").count() == 0; page.evaluate("BL.house.room('living')"); clean(page); page.evaluate("BL.story.close();BL.tab('home')"); page.wait_for_timeout(1000); page.click("#blRoom .bl-art", position={"x": 20, "y": 60}); assert page.locator("#blStory").count() == 1 and page.errors == []

@pytest.mark.parametrize("role", ["cook", "maid", "mate"])
def test_love_under_your_own_roof(page, role):
    page.evaluate(SET); page.evaluate("""r=>{state.lovers=[];BL.house.data().type='villa';const o=BL.story.make({g:PG()==='f'?'m':'f',ages:[state.age,state.age+3]}).obj;o.rel=70;BL.house.data().with.push({o,role:r});window.O=o;const p=BL.house.folk().find(p=>p.role===r);BL.romance.model(p).spark=60;BL.house.with(p,()=>BL.house.open())}""", role); clean(page)
    assert page.locator("[data-story=flirt]").count() and page.locator("[data-story=bed]").count()
    page.click("[data-story=flirt]"); own = page.evaluate("r=>BL.FLIRT.ROLE[r].flat().map(x=>x[0])", role); said = set()
    page.evaluate("Math.random=()=>0.3")
    for _ in range(8):
        if page.locator("[data-story^=end-]").count(): break
        said.add(page.inner_text(".fl-bub")); page.locator("[data-story^=say-]").first.click(); page.wait_for_timeout(120)
    assert said & set(own); page.locator("[data-story=end-tease]").click(); page.click("[data-story=next]"); assert page.locator("[data-story=talk]").count()
    for i in range(3):
        page.evaluate("()=>{O.blHome2={...(O.blHome2||{}),a:-1};BL.house.talk({...BL.story.person(O),role:O.blRole},()=>BL.story.close())}"); assert page.inner_text("#blStory h2") == page.evaluate("([r,i])=>BL.HOUSE.LOVETITLE[r][i]", [role, i]); choose(page, 0)
    assert page.evaluate("state.lovers.includes(O)&&!BL.house.data().with.length&&BL.romance.model(BL.people.find(O)).home") and page.errors == []


def test_nobody_young_or_unwilling_is_flirted_with_at_home(page):
    page.evaluate(SET); assert page.evaluate("()=>{const mk=(g,a)=>{const o=BL.story.make({g,ages:[30,31]}).obj;return {...BL.story.person(o),age:a}},x=PG()==='f'?'m':'f';const a=state.age;const r=[BL.house.canFlirt(mk(x,17)),BL.house.canFlirt(mk(PG(),30))];state.age=16;r.push(BL.house.canFlirt(mk(x,30)));state.age=a;return r}") == [False, False, False]
