import pytest
from test_uni import clean, choose
from test_love_updates import SET
from test_marriage import KID, end

def test_words(page):
    r = page.evaluate("""()=>{const T=BL.story,D=BL.FAMILY,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const one=(id,text,cs)=>{ if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>345) bad.push(id+' long '+text.length); if(cs.length!==3) bad.push(id+' few');
        cs.forEach(c=>{ if(!c[2]) bad.push(id+' none '+c[0]); if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[A-Z])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); [c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>{ if(x[0]==='>'){ if(!T.LATER[x.slice(1)]) bad.push(id+' later '+x); return } const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      D.STORY.forEach((s,i)=>one('s'+i,s[1],s[2])); Object.entries(D.MILE).forEach(([k,s])=>one(k,s[4],s[5])); D.PAR.concat(D.SIB).forEach(s=>one(s[0],s[4],s[5])); D.OUT.concat(D.TALK,D.SIBKID,D.SOLO).forEach((s,i)=>one('o'+i,s[1],s[2])); D.TABLE.forEach((s,i)=>one('t'+i,s[2],s[3])); return bad }""")
    assert r == []

@pytest.mark.parametrize("c", [0, 1, 2])
def test_everything_plays(page, c):
    page.evaluate(SET)
    for a in (1, 4, 6, 15, 18): page.evaluate(KID, a)
    page.evaluate("()=>{const o=makeLover({g:'f',ages:[33,33]});state.family.push({kind:'sibling',g:'f',first:'Ana',last:'X',look:o.look,ageOffset:3,rel:50});state.parents.forEach(x=>{x.dead=false;x.ageAtBirth=45})}")
    ids = page.evaluate("BL.story.EVENTS.map(e=>e.id).filter(i=>/^(mile-|teen-|eighteen|alwayswork|par-|sib-|table|goodbye|surprisekid|solo)/.test(i))")
    page.evaluate("()=>{state.job={t:'x',emp:'y',pay:9,perf:80};state.exes.push(Object.assign(makeLover({g:PG()==='f'?'m':'f',ages:[33,34]}),{exAt:18}));const p=state.exes[state.exes.length-1];BL.romance.model(BL.story.person(p)).home=true}")
    for id in ids:
        page.evaluate("""id=>{const kid=(a,b)=>BL.people.list().find(p=>p.obj.kind==='child'&&p.age>=a&&p.age<=b),par=BL.people.list().find(p=>p.kind==='parent'),sib=BL.people.list().find(p=>p.obj.kind==='sibling');
          const e=BL.story.EVENTS.find(e=>e.id===id); if(id==='goodbye'){const g={first:'Bo',dead:true,rel:60};return e.run(g)} e.run(id.startsWith('mile')?kid(1,9):id.startsWith('teen')?kid(15,15):id==='eighteen'?kid(18,18):id==='alwayswork'||id.startsWith('solo')?kid(6,6):id.startsWith('par')?par:id.startsWith('sib')?sib:id.startsWith('table')?[par,sib]:state.exes[state.exes.length-1])}""", id); choose(page, c); end(page)
    for k in ("parentcall", "frog"): page.evaluate("k=>BL.story.LATER[k]()", k); choose(page, c)
    assert page.evaluate("state.family.filter(x=>x.blLate||x.half).length") >= 1
    for f in ("night", "story", "rules"):
        page.evaluate("f=>{const p=BL.people.list().find(p=>p.obj.kind==='child'&&p.age===(f==='rules'?15:1));p.obj.blCare={a:state.age,n:0};BL.family[f](p)}", f)
        if f == "rules": page.click("[data-story=rule-arrest]")
        end(page, c)
    assert page.errors == []

@pytest.mark.parametrize("arc", ["adopt", "step"])
def test_a_child_comes(page, arc):
    page.evaluate(SET); page.evaluate("a=>{if(a==='adopt')BL.family.adopt();else BL.story.EVENTS.find(e=>e.id==='step').run(BL.story.partner())}", arc)
    for i in range(3):
        choose(page, 2 if arc == "step" and i == 0 else 0)
        if i < 2: page.evaluate("()=>{state.age++;BL.story.step(BL.story.db().arcs[0])}")
    end(page); assert page.evaluate("state.family.filter(x=>x.kind==='child').length") == 1; page.evaluate("BL.tab('people')"); page.wait_for_timeout(300)
    assert page.errors == []

def test_brothers_and_sisters_when_small(page):
    page.evaluate("()=>{state.age=9;notice=()=>{};popupQueue.length=0;const o=makeLover({g:'f',ages:[33,33]});state.family.push({kind:'sibling',g:'f',first:'Ana',last:'X',look:o.look,ageOffset:2,rel:50})}")
    for i in range(4): page.evaluate("()=>BL.family.childhood()()"); choose(page, i % 3)
    assert page.evaluate("BL.family.childhood()") is None and page.errors == []

def test_the_baby_game(page):
    page.evaluate(SET); page.evaluate("()=>{window.r=null;BL.story.game('baby','x',x=>window.r=x)}")
    for _ in range(5): page.wait_for_function("()=>document.querySelector('.bl-fgame:not([data-done])')"); page.click(f"[data-story=need-{page.evaluate("document.querySelector('.bl-fgame').dataset.answer")}]"); page.wait_for_timeout(800)
    assert page.evaluate("window.r") == 1 and page.errors == []
