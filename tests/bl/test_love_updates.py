from test_uni import clean, choose
SET = """()=>{state.age=30;state.birthYear=1990;state.job=null;state.school=null;state.lovers=[];state.money=9e6;notice=()=>{};popupQueue.length=0;BL.cinema.enabled=()=>false;BL.story.db().arcs.length=0;
 const p=BL.story.make();BL.story.together(p);BL.social.mind(BL.story.partner()).resentment=0;BL.romance.model(BL.story.partner()).spark=95}"""
def nxt(page): page.click("#blStory [data-story=next]"); page.wait_for_timeout(80)

def test_words(page):
    r = page.evaluate("""()=>{const T=BL.story,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const one=(id,text,cs)=>{ if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>330) bad.push(id+' long '+text.length); if(cs.length<3) bad.push(id+' few');
        cs.forEach(c=>{ if(!c[2]) bad.push(id+' no answer '+c[0]); if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[A-Z])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); [c[3],c[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(x=>{const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      Object.entries(BL.HEAT.NIGHTS).forEach(([k,n])=>n[3].forEach((s,i)=>one(k+i,s[2],s[3]))); Object.entries(BL.HEAT.ALMOST).forEach(([k,s])=>one(k,s[2],s[3]));
      Object.entries(BL.talk.TOPICS).forEach(([k,t])=>{ if(t.length!==7||t[4].length!==3||t[4].some(a=>a.length!==4)) bad.push(k) }); return bad }""")
    assert r == []

def test_every_evening(page):
    page.evaluate(SET)
    for k in page.evaluate("Object.keys(BL.HEAT.NIGHTS)"):
        for c in range(3):
            page.evaluate("k=>{BL.story.partner().obj.blNights=null;BL.romance.model(BL.story.partner()).spark=95;BL.social.mind(BL.story.partner()).resentment=0;BL.heat.night(BL.story.partner(),k)}", k)
            for _ in range(3): choose(page, c)
            clean(page); nxt(page); assert page.locator("#blStory").count() == 0, (k, c)
    page.evaluate("BL.heat.menu(BL.story.partner())"); page.click("#blStory [data-story=night-wish]"); choose(page, 0); assert page.evaluate("BL.story.partner().obj.blWish") == "done"
    assert page.errors == []

def test_every_chat(page):
    page.evaluate(SET)
    for k in page.evaluate("Object.keys(BL.HEAT.CHATS)"):
        for c in (1, 2):
            page.evaluate("k=>BL.heat.chat(BL.story.partner(),k)", k)
            for _ in range(14):
                page.wait_for_function("()=>document.querySelector('#blStory [data-story^=reply-], #blStory [data-story=next]')")
                if page.locator("#blStory [data-story=next]").count(): break
                n = page.locator("#blStory .mine").count(); page.locator("#blStory [data-story^=reply-]").nth(c).click(); page.wait_for_function("n=>document.querySelectorAll('#blStory .mine').length>n||document.querySelector('#blStory [data-story=next]')", arg=n); page.wait_for_timeout(1500)
            clean(page); nxt(page)
    assert page.errors == []

def test_slow_burn(page):
    page.evaluate(SET); names = page.evaluate("Object.keys(BL.HEAT.ALMOST)")
    for j in range(0, len(names), 4):
        page.evaluate("s=>{state.lovers=[];BL.story.db().arcs.length=0;const p=BL.story.make();BL.story.step(BL.story.begin('burn',p.obj,{set:s}))}", names[j:j + 4]); n = len(names[j:j + 4])
        for i in range(n + 1):
            choose(page, i % 3 if i < n else 0)
            if i < n: page.evaluate("()=>BL.story.step(BL.story.db().arcs[0])")
        if page.locator("#blStory [data-story=next]").count(): nxt(page)
        if n == 4: assert page.evaluate("state.lovers.length") == 1
    assert page.errors == []

def test_every_talk_and_years_later(page):
    page.evaluate(SET); page.evaluate("()=>{BL.story.partner().obj.rel=99}")
    for i, k in enumerate(page.evaluate("Object.keys(BL.talk.TOPICS)")):
        page.evaluate("k=>{BL.story.partner().obj.blTalk&&(BL.story.partner().obj.blTalk.year=null);BL.talk.start(BL.story.partner(),k)}", k)
        for _ in range(5):
            if not page.locator("#blStory").count(): break
            if page.locator("#blStory [data-story^=choice-]").count(): choose(page, i % 3)
            else: clean(page); nxt(page)
    assert page.evaluate("Object.keys(BL.story.partner().obj.blTalk.them).length") == 16 and page.evaluate("BL.story.partner().obj.blTalk.habit")
    page.evaluate("BL.talk.menu(BL.story.partner())"); clean(page); page.evaluate("()=>{BL.story.close();state.age+=5;BL.story.partner().obj.blTalk.joke='spoon'}")
    for id in ("yousaid", "habit", "injoke", "kidsgap"):
        page.evaluate("id=>{const p=BL.story.partner();BL.story.EVENTS.find(e=>e.id===id).run(p)}", id); choose(page, 1)
    assert page.errors == []
