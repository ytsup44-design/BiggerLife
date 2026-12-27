import pytest
from test_uni import clean, choose
from test_love_updates import SET
def over(page):
    for _ in range(6):
        if page.locator("#blStory [data-story=skipgame]").count(): page.click("#blStory [data-story=skipgame]")
        elif page.locator("#blStory [data-story^=choice-]").count(): choose(page, 0); continue
        elif page.locator("#blStory [data-story=next]").count(): clean(page); page.click("#blStory [data-story=next]")
        else: return
        page.wait_for_timeout(70)

def test_words(page):
    r = page.evaluate("""()=>{const T=BL.story,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const one=(id,text,cs)=>{ if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>330) bad.push(id+' long '+text.length); if(cs.length<3) bad.push(id+' few');
        cs.forEach(c=>{ if(!c[2]) bad.push(id+' none '+c[0]); if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[A-Z])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); [c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>{ if(x[0]==='>'){ if(!T.LATER[x.slice(1)]) bad.push(id+' later '+x); return } const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      Object.entries(BL_FUN.ACT).forEach(([k,a])=>{ if(a.length!==10) bad.push(k+' '+a.length); a[8].forEach((s,i)=>one(k+i,s[1],s[2])); if(a[7]&&!T.GAMES[a[7]]&&!['doctor','collect','casino'].includes(a[7])) bad.push(k+' game') }); BL_FUN.SICK.forEach(([t,c],i)=>one('sick'+i,t,c)); return bad }""")
    assert r == []

def test_every_activity(page):
    page.evaluate(SET)
    for id in page.evaluate("Object.keys(BL_FUN.ACT)"):
        if id in ("casino", "collect"): continue
        for r in range(4):
            page.evaluate("([id,r])=>{const d=BL.fun.data();d.left=9;if(r===3)d.lv[id]=12;BL.fun.go(id,r%2?BL.story.partner():null)}", [id, r]); page.wait_for_timeout(60); over(page); assert page.locator("#blStory [data-story^=fun-]").count(), id
    assert page.errors == []

def test_games_run(page):
    page.evaluate(SET)
    for g in ("hold", "steer", "beat", "code"):
        page.evaluate("g=>{window.r=null;BL.story.game(g,'x',x=>{window.r=x})}", g); page.wait_for_function("()=>window.r!==null||document.querySelector('.bl-fgame[data-answer]')", timeout=20000)
        if g == "code":
            for _ in range(3): page.wait_for_function("()=>document.querySelector('.bl-gbig').textContent==='?'", timeout=9000); [page.locator(f"[data-story^=sign-]", has_text=s).click() for s in page.evaluate("document.querySelector('.bl-fgame').dataset.answer").split("|")]; page.wait_for_timeout(300)
            page.wait_for_function("()=>window.r===1", timeout=5000)
        assert 0 <= page.evaluate("window.r") <= 1
    assert page.errors == []

def test_casino_and_collection(page):
    page.evaluate(SET); page.evaluate("()=>{BL.fun.go('casino',null)}"); page.click("[data-story=jack]")
    for _ in range(4):
        page.click("[data-story=deal]")
        if page.locator("[data-story=stand]").count(): page.click("[data-story=stand]")
        page.click("[data-story=again]")
    page.click("#blStory [data-story=back]"); page.click("[data-story=wheel]"); page.click("[data-story=spin-0]"); page.wait_for_timeout(1700); page.click("[data-story=lobby]"); page.click("[data-story=slots]"); page.click("[data-story=pull]"); page.wait_for_timeout(1800); page.click("[data-story=lobby]"); clean(page); page.click("[data-story=leave]")
    page.evaluate("()=>{BL.fun.data().stop=state.age;BL.fun.go('casino',null)}"); choose(page, 0)
    page.evaluate("()=>{BL.fun.go('collect',null)}"); page.click("[data-story=coll-toy]"); page.click("[data-story=buy]"); page.click("[data-story=next]"); clean(page); assert page.evaluate("BL.fun.data().coll.items.length") == 1
    page.evaluate("()=>{BL.fun.help(()=>BL.story.close())}"); choose(page, 0)
    for k in ("oldphoto", "greendoor", "halloran", "notfine", "spot"): page.evaluate("k=>BL.story.LATER[k]()", k); choose(page, 0)
    assert page.errors == []
