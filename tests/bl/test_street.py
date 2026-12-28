import pytest
from test_uni import clean, choose
from test_love_updates import SET
def end(page):
    for _ in range(8):
        if page.locator("#blStory [data-story^=choice-]").count(): choose(page, 0)
        elif page.locator("#blStory [data-story=next]").count(): page.click("#blStory [data-story=next]"); page.wait_for_timeout(80)
        else: return

def test_words(page):
    r = page.evaluate("""()=>{const T=BL.story,D=BL.STREET,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const one=(id,s)=>{ const cs=s[s.length-1],text=s[s.length-2]; if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>330) bad.push(id+' long '+text.length); if(cs.length!==3) bad.push(id+' few');
        cs.forEach(c=>{ if(!c[2]) bad.push(id+' no answer '+c[0]); if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[A-Z])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); [c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>{const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      Object.entries(D.TALK).forEach(([k,l])=>l.forEach((s,i)=>one(k+i,s))); Object.entries(D.FLIRT).forEach(([k,l])=>l.forEach((s,i)=>one('f'+k+i,s))); ['HELP','COMPLAIN','LATE','KIN','KTALK'].forEach(k=>D[k].forEach((s,i)=>one(k+i,s))); return bad }""")
    assert r == []

def test_the_street(page):
    page.evaluate(SET); page.evaluate("BL.street.open()"); clean(page); assert page.locator("#blStory [data-story^=door-]").count() == 6
    for i in range(4):
        for act in ("visit", "help", "complain", "gossip", "flirt", "flirt", "flirt", "late", "late", "late", "movein"):
            page.evaluate("i=>{const d=BL.street.data();d.left=9;const h=d.list[i];BL.romance.model(BL.story.person(h.o)).spark=80;BL.street.door(i)}", i); clean(page)
            b = page.locator(f"#blStory [data-story={act}]")
            if b.count() and b.is_enabled(): b.click(); page.wait_for_timeout(80); choose(page, 0); end(page) if act == "movein" else None
    assert page.evaluate("state.blStreet.list[1].o.blNbx.f") == 3 and page.evaluate("(state.blSecrets.list||[]).length") >= 0
    page.evaluate("()=>{const d=BL.street.data();d.left=8;BL.street.open()}"); page.click("#blStory [data-story=bbq]"); choose(page, 0); choose(page, 0); assert page.locator("#blStory [data-story^=door-]").count() == 6
    assert page.errors == []

@pytest.mark.parametrize("c", [0, 1, 2])
def test_what_comes_of_it(page, c):
    page.evaluate(SET); page.evaluate("()=>{const d=BL.street.data(),h=d.list[1];h.o.blNbx={f:3,n:2,affair:28,leaving:28};BL.social.cheat(BL.story.person(h.o),true);d.gos=60}")
    for id in ("nb-note", "nb-single", "nb-new", "nb-caught", "nb-leaves"):
        page.evaluate("id=>{const h=BL.street.data().list,r=id==='nb-single'?h[0]:id==='nb-note'?h[2]:h[1];if(r.divorced)return;BL.story.EVENTS.find(e=>e.id===id).run({h:r,w:BL.story.partner()})}", id)
        if page.locator("#blStory").count(): choose(page, c)
        end(page)
    assert page.evaluate("state.blStreet.list[1].divorced") == 1
    assert page.errors == []

@pytest.mark.parametrize("c", [0, 1, 2])
def test_their_family(page, c):
    page.evaluate(SET); page.evaluate("()=>{const p=BL.story.partner();p.obj.married=true;BL.inlaws.open(p)}"); clean(page); assert page.locator("#blStory [data-story^=kin-]").count() >= 5
    page.locator("#blStory [data-story^=kin-]").first.click(); choose(page, c)
    for i in range(4): page.locator("#blStory [data-story=kflirt-cousin]").click() if page.locator("#blStory [data-story=kflirt-cousin]").is_enabled() else page.evaluate("()=>{const p=BL.story.partner(),k=p.obj.blKin.find(x=>x.role==='cousin');p.obj.blKinYear=null;BL.inlaws.flirt(p,BL.inlaws.entry(k),()=>BL.inlaws.open(p))}"); page.wait_for_timeout(80); choose(page, 1 if i != 0 else c); page.evaluate("()=>{BL.story.partner().obj.blKinYear=null;BL.inlaws.open(BL.story.partner())}")
    page.evaluate("()=>{const p=BL.story.partner(),k=p.obj.blKin.find(x=>x.role==='cousin');BL.inlaws.secret(p,BL.inlaws.entry(k),()=>BL.story.close())}"); choose(page, 0); page.evaluate("()=>{const p=BL.story.partner(),k=p.obj.blKin.find(x=>x.role==='cousin');BL.inlaws.dinner(p,BL.inlaws.entry(k))}"); choose(page, c)
    if c == 1: assert page.evaluate("state.lovers.length") == 1 and page.evaluate("BL.story.partner().name===state.exes[state.exes.length-1].blKin.find(x=>x.role==='cousin').first+' '+state.exes[state.exes.length-1].blKin.find(x=>x.role==='cousin').last")
    assert page.errors == []

def test_children_only_visit(page):
    page.evaluate("()=>{state.age=12;state.lovers=[];BL.street.open()}")
    for i in range(4):
        page.evaluate("i=>BL.street.door(i)", i); assert page.locator("#blStory [data-story=flirt], #blStory [data-story=late]").count() == 0
    assert page.errors == []
