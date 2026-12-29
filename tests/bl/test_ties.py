"""Love by person and by job, gold diggers, marrying rich, the many buttons on people, The Good Life, and the old menus that made room for the new ones."""
import pytest
from test_love_updates import SET
MK = """()=>{BL.cinema.enabled=()=>false;state.age=30;state.birthYear=2000;state.money=9e7;state.lovers=[];window.mk=(tie,x={})=>{const p=BL.story.make({g:PG()==='f'?'m':'f',ages:[30,36]});Object.assign(p.obj,{rel:80},x);if(tie)p.obj.blTie=tie;BL.story.keepFriend(p);BL.romance.add(BL.people.find(p.obj),80);return BL.people.find(p.obj)}}"""
# presses buttons at random until the story closes, and reads every page on the way
WALK = r"""async([js,max])=>{const bad=[];await (0,eval)('(async()=>{'+js+'})()');let n=0;for(let i=0;i<max;i++){await new Promise(r=>setTimeout(r,25));const p=document.querySelector('#blStory');if(!p)break;n++;const m=p.innerText.match(/\{[a-zA-Z]+\}|undefined|\[object|NaN/);if(m)bad.push(m[0]+': '+p.innerText.slice(0,120));const b=[...p.querySelectorAll('.bl-schoolacts button:not(:disabled),.bl-go:not(:disabled)')].filter(x=>!/dark|flirt|mx-love|sellhome/.test(x.dataset.story||''));if(!b.length)break;b[Math.floor(Math.random()*b.length)].click()}BL.story.close();BL.closeup.close();return [n,bad]}"""
def walk(page, js, n=12):
    r = page.evaluate(WALK, [js, n]); assert r[0] >= 1 and r[1] == [], (js[:80], r)
@pytest.fixture
def me(page): page.evaluate(SET); page.evaluate(MK); return page

TIES = ["aunt", "uncle", "psib", "fsib", "nb", "wed", "mfriend", "ex", "boss", "mate", "best"]
@pytest.mark.parametrize("t", TIES)
def test_every_kind_of_person_loves_differently(me, t):
    r = me.evaluate("""(t)=>{const f=mk(''),p=mk(t,{blVia:/aunt|uncle|fsib/.test(t)?f.name:undefined,blTieN:'aunt'});if(/wed|mfriend/.test(t)){const x=makeLover({g:'m',ages:[30,31]});p.obj.blSp={first:x.first,last:x.last,g:'m',look:x.look,ageOffset:0,rel:50}}window.p1=p.obj;let own=0,left=0;for(let i=0;i<12;i++){const s=JSON.stringify(BL.love.scene(p,{place:'home',touches:[],outfit:'casual',safe:true}).beats);if(BL.TIES.T[t].bed.during.some(l=>s.includes(JSON.stringify(BL.ties.fill(l,p)).slice(1,40))))own++;if(/\\{[a-zA-Z]\\}/.test(s))left++}return [BL.ties.of(p),own,left]}""", t)
    assert r[0] == t and r[1] >= 7 and r[2] == 0, r
    walk(me, "BL.love.open(BL.people.find(p1))"); walk(me, "BL.ties.end(BL.people.find(p1),{},BL.story.close)")
    for i in range(4): me.evaluate(WALK, ["BL.ties.%s(BL.people.find(p1)||mk('best'),BL.story.close)" % ("bust" if i % 2 else "out"), 12]) if t in ("aunt", "uncle", "fsib", "wed", "mfriend") else None
    assert me.errors == []

def test_never_children_and_never_your_own_family(me):
    r = me.evaluate("""()=>{const o=[];BL.people.list().filter(p=>['parent','fam'].includes(p.kind)).forEach(p=>{if(BL.ties.of(p))o.push(p.name)});const p=mk('aunt');p.age=17;o.push(BL.ties.of(p));state.age=16;o.push(BL.ties.of(mk('best')),BL.jobLove.of(mk('')),BL.dig.rich()?'dig':'',BL.marryRich.can()?'rich':'');return o.filter(Boolean)}"""); assert r == []

def test_first_moves_and_what_becomes_of_it(me):
    for i in range(8): walk(me, f"BL.ties.start(mk('best'),BL.TIES.FIRST[{i}])")
    for k in ["love", "movein", "friends", "baby"]: walk(me, f"const p=mk('wed');BL.ties.spouse(p);BL.ties.become('{k}',p,BL.story.close)")
    walk(me, "BL.ties.family(mk(''))"); assert me.errors == []

def test_love_by_job(me):
    for k in me.evaluate("Object.keys(BL.JOBLOVE.J)"):
        assert me.evaluate("""(k)=>{const p=mk('');p.obj.job=BL.JOBLOVE.J[k].n;if(p.obj.prof)p.obj.prof.job=p.obj.job;return BL.jobLove.of(p)}""", k) == k
        for w in ("dawn", "stop"): walk(me, f"const s=BL.JOBLOVE.J['{k}'].{w};BL.story.play({{title:s[0],bg:BL.JOBLOVE.J['{k}'].bg,who:mk(''),text:s[1],choices:s[2]}})")
    assert me.errors == []

def test_gold_diggers(me):
    for k in me.evaluate("Object.keys(BL.DIG.KIND)"): walk(me, f"BL.dig.meet('{k}')")
    D = "(BL.dig.all()[0]||(()=>{const p=mk('');p.obj.blGd={k:'sweet',heart:50,spent:0,a:20};return p})())"
    for i in range(8): walk(me, f"BL.dig.ask({D},{i})")
    for f in ["sign", "sign", "family", "preg", "mail", "true", "really", "wed", "wed", "wed", "broke"]: walk(me, f"const p={D};if('{f}'==='family')mk('');BL.dig.{f}(p,BL.story.close)")
    assert me.errors == []

def test_marry_rich(me):
    walk(me, "BL.marryRich.open()", 1); me.evaluate("()=>{const S=BL.MARRYRICH.STORY;state.blMr={t:[],seen:{},n:0,story:{job:S.job[0],from:S.from[0],sad:S.sad[0]}}}")
    for k in ["golf", "yacht", "auction", "clinic", "funeral", "work"]: walk(me, f"BL.marryRich.look('{k}')", 6)
    for f in ["evening", "quiz", "learn", "joke", "ask", "official", "truth"]: walk(me, f"const p=BL.marryRich.make('lonely');BL.marryRich.add(p);p.obj.blMx.love=90;BL.marryRich.{f}(BL.people.find(p.obj))", 6)
    m = me.evaluate("()=>{const p=BL.marryRich.make('lonely');BL.marryRich.add(p);window.w1=p.obj;p.obj.blMx.love=95;p.obj.blMx.sus=0;BL.marryRich.wed(BL.people.find(p.obj));document.querySelector('[data-story=choice-0]').click();document.querySelector('[data-story=next]').click();return [w1.married,state.lovers.includes(w1),state.money]}"); assert m[0] and m[1]
    me.evaluate("()=>{BL.marryRich.divorce(BL.people.find(w1));document.querySelector('[data-story=choice-1]').click();document.querySelector('[data-story=next]').click()}"); assert me.evaluate("state.money") > m[2] and not me.evaluate("state.lovers.includes(w1)"); assert me.errors == []

def test_many_things_to_do_with_people(me):
    r = me.evaluate("""()=>{const bad=[],out=[];for(const p of [mk(''),BL.people.list().find(x=>x.kind==='parent')]){if(!p)continue;const l=BL.acts.ids.filter(k=>BL.social.can(p,k));out.push(l.length);l.forEach(k=>{const r=BL.social.act(p,k);if(!r||(!r.line&&!r.ok))bad.push(k)})}return [out,bad]}"""); assert r[0][0] >= 140 and r[0][1] >= 50 and r[1] == [], r
    me.wait_for_timeout(1200); me.evaluate("()=>{BL.story.close();BL.closeup.open(mk(''))}"); c = me.locator("#blClose"); assert c.locator("[data-do^=fit-]").count() >= 12 and c.locator(".bl-fold").count() >= 30 and c.locator("[data-do=surprise-talk]").count() == 1
    f = c.locator('[data-fold="Deep Questions"]'); f.evaluate("e=>e.click()"); assert c.locator(".bl-foldbox.open [data-do^=x-q]").first.is_visible(); me.evaluate("document.querySelector('#blClose [data-do=surprise-talk]').click()"); assert c.locator(".bl-bubble").count() == 1
    walk(me, "const p=mk('');BL.acts.know(p);BL.acts.secrets(p)"); walk(me, "BL.acts.plans(mk(''))"); assert me.errors == []

def test_the_good_life(me):
    walk(me, "BL.riches.open()", 1); walk(me, "BL.goodLife.buy('villa')"); walk(me, "BL.goodLife.hire('butler')"); walk(me, "BL.goodLife.deals()", 2)
    for k in me.evaluate("Object.keys(BL.GOODLIFE.PARTY)"): walk(me, f"BL.goodLife.party('{k}')")
    for j in ["true", "false"]: walk(me, f"BL.goodLife.sail({j},[mk(''),mk('')])", 14)
    walk(me, "BL.goodLife.alone(false,mk(''))"); assert me.errors == []

def test_old_careers_move_over_and_the_old_rows_are_gone(me):
    r = me.evaluate("()=>{state.blStar=null;state.job={t:'Actor',acting:true,yrs:9,pay:100,emp:'x'};state.acting={awards:[{name:'Golden Statuette'}],credits:[{t:'My Film'}]};const id=BL.oldOut.move(),c=BL.star.c();return [id,state.job,c.wins[0].n,c.works[0].t]}"); assert r == ["actor", None, "Golden Statuette", "My Film"]
    me.evaluate("()=>{state.blStar=null;openOccupation()}"); me.wait_for_timeout(500); assert me.locator("#blStarTile").is_visible() and me.locator("#blStarTile").bounding_box()["height"] > 120
    assert me.evaluate("[...sList.querySelectorAll('[data-pack=actor],[data-pack=musician],[data-pack=fighter],#spCeleb')].every(e=>getComputedStyle(e).display==='none')"); assert me.errors == []
