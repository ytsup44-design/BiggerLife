import pytest, pathlib, re
from test_love_updates import SET
from test_uni import clean
HERE = pathlib.Path(__file__).resolve().parents[2]
KINDS = ["soccer", "basketball", "gamer", "fighter", "tennis", "actor", "singer", "streamer", "comedian", "model", "adult", "director", "chef", "writer"]
START = """(id)=>{const S=BL.star;BL.cinema.enabled=()=>false;window.F0=window.F0||S.film;S.film=(s,d)=>d();state.age=Math.max(22,S.K[id].min);state.birthYear=2000;state.lovers=[];state.money=9e6;state.blStar=null;const L={soccer:{tier:'top',club:'Sevilla',cs:80,lg:'es',euro:1},basketball:{tier:'top',club:'Miami Heat',cs:83,lg:'nba'},gamer:{tier:'top',club:'T1',cs:92,game:'Dota 2'}};let c;
if(L[id]){c=S.start(id,45,{pos:Object.keys(S.team.X[id].pos)[0],tot:{m:0,g:0,a:0,w:0},pay:1e5,until:60,...L[id]})}else if(id==='fighter')c=S.start(id,45,{way:'mma',style:'Striker',rec:[0,0,0],rank:15});else if(id==='tennis')c=S.start(id,45,{pts:200,tot:{m:0,w:0}});else c=S.start(id,45,/streamer|adult/.test(id)?{subs:900}:{});c.todo=[];S.open()}"""
def film(page): page.evaluate("()=>{document.querySelectorAll('.st-skip').forEach(e=>e.click())}"); page.wait_for_timeout(320)

@pytest.mark.parametrize("k", KINDS)
def test_a_whole_career_runs(page, k):
    """Twelve years, everything simulated: results are complete, skills grow slowly, nothing breaks, every waiting scene exists."""
    page.evaluate(SET); page.evaluate(START, k); assert page.locator("#blStory .st-top").count() == 1 and page.locator("#blStory [data-story^=sroom-]").count() >= 6
    r = page.evaluate("""(id)=>{const S=BL.star,c=S.c(),k=S.K[id],bad=[];const r0=S.rate(c);for(let y=0;y<12;y++){let n=0;while(S.next()&&n++<16){const e=S.next(),r=k.ev[e.t].sim(e,c,'');e.done=1;e.q=r.q;if(!(r.q>=0&&r.q<=1)||!r.title||/undefined|NaN|\\{\\w+\\}/.test(JSON.stringify([r.title,r.big,r.sub,r.text,r.short,r.lines,r.chips])))bad.push(JSON.stringify(r).slice(0,300));if(r.cut&&!S.CUT[r.cut]&&!S.CUT['body.'+r.cut]&&!S.CUT['art.'+r.cut])bad.push('cut '+r.cut)}if(n<3||n>15)bad.push('events '+n);c.offers=[];state.age++;S.yearly();c.todo=c.todo.filter(t=>{if(!S.TODO[t.t])bad.push('todo '+t.t);return false});c.hurt=null}return [bad,r0,S.rate(c),c.hist.length]}""", k)
    assert r[0] == [] and r[2] > r[1] and r[3] == 12, r
    assert page.errors == []

@pytest.mark.parametrize("k", KINDS)
def test_every_room_and_menu_opens(page, k):
    page.evaluate(SET); page.evaluate(START, k)
    for i in page.evaluate("Object.keys(BL.star.k().rooms)"):
        page.evaluate("(i)=>{BL.star.open();document.querySelector('[data-story=sroom-'+i+']').click()}", i); page.wait_for_timeout(60); assert page.locator("#blStory").count() == 1, i
        assert "undefined" not in page.inner_text("#blStory") and "{n}" not in page.inner_text("#blStory"), i
    for i in ["st-skills", "st-rival", "st-change"]: page.evaluate("(i)=>{BL.star.open();document.querySelector('[data-story='+i+']').click()}", i); assert page.locator("#blStory").count() == 1
    page.evaluate("()=>BL.star.love()"); assert page.locator("#blStory [data-story^=lv-]").count() >= 5; clean(page)

def test_starting_from_the_work_tab_and_choosing(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=20;state.birthYear=2000;state.job=null;state.school=null;state.blStar=null;state.blFame=null;state.graduated=true}"); page.click("[data-bl=work]"); page.wait_for_timeout(300); page.click("#blStory [data-story=star]")
    assert page.locator("#blStory [data-story^=star-]").count() == 14 and page.locator("#blStory [data-story=star-adult]").is_enabled()
    page.click("#blStory [data-story=star-actor]"); page.click("#blStory [data-story=sb-cast]"); page.wait_for_timeout(300); assert page.locator(".st-film").count() == 1; film(page); page.wait_for_selector("#blStory .st-next")
    page.evaluate("()=>BL.story.close()"); page.click("[data-bl=home]"); page.click("[data-bl=work]"); page.wait_for_timeout(300); assert page.locator("#blStory .st-top").count() == 1; assert page.errors == []

def test_children_start_small_and_only_innocently(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=9;state.birthYear=1995;state.lovers=[];state.blStar=null;BL.star.choose()}")
    off = page.evaluate("[...document.querySelectorAll('#blStory [data-story^=star-]')].filter(e=>e.disabled).map(e=>e.dataset.story.slice(5))"); assert {"adult", "model", "fighter", "director", "chef"} <= set(off) and "soccer" not in off and "actor" not in off
    page.evaluate("()=>{BL.star.film=(s,d)=>d();BL.star.start('actor',20);BL.star.love()}"); t = page.inner_text("#blStory"); assert "Butterflies" in t
    page.evaluate("()=>{state.age=14;BL.star.love()}"); assert page.locator("#blStory [data-story^=choice-]").count() >= 2 and page.evaluate("BL.people.list().filter(p=>p.kind==='friend').every(p=>true)")
    assert page.evaluate("()=>{const c=BL.star.c();return BL.star.K.actor.year(c).filter(e=>e.show&&e.show.kids).length}") == 2
    assert page.evaluate("()=>{const p={obj:{blStarJob:'adult',look:state.look,first:'x',last:'y'},age:16,g:'f',kind:'friend',name:'x y'};return BL.star.jobOf(p)}") == ""

def test_the_old_version_moves_in_with_its_fame(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=31;state.birthYear=2000;state.job=null;state.blStar=null;state.blFame=null;BL.fame.db();BL.fame.begin('music',0);state.art.fame=64;const d=BL.fame.db();d.songs.push({t:'Second Toothbrush',path:[9,3],a:29,y:2029,q:.8});d.mgr=['Augusta Bell','f',58,'x',.12,1.3];BL.star.migrate()}")
    r = page.evaluate("[state.blStar.kind,Math.round(state.art.fame),BL.star.c().works.map(w=>w.t),state.blStar.agent.first,BL.star.rate()>40]"); assert r == ["singer", 64, ["Second Toothbrush"], "Augusta", True]
    page.evaluate("()=>BL.star.famous()"); assert page.locator("#blStory [data-story=fm-carpet]").count() == 1; clean(page)

def test_the_league_adds_up(page):
    page.evaluate(SET); page.evaluate(START, "soccer"); page.evaluate("()=>{const S=BL.star;while(S.next()){const e=S.next();S.K.soccer.ev.match.sim(e,S.c(),'');e.done=1}}")
    assert page.evaluate("()=>{const l=BL.star.team.table(BL.star.c());return l.length===20&&l.every(x=>x.p===x.w+x.d+x.l&&x.pts===x.w*3+x.d)&&l.reduce((a,x)=>a+x.f-x.a,0)===0&&l.reduce((a,x)=>a+x.w-x.l,0)===0}")
    page.evaluate("()=>BL.star.team.standings(BL.star.c())"); assert page.locator(".st-table p").count() == 21 and page.locator(".st-table .me").count() == 1

def test_offers_and_signing(page):
    page.evaluate(SET); page.evaluate(START, "soccer"); page.evaluate("()=>{const c=BL.star.c();c.offers=[];BL.star.team.offers(c,true);BL.star.offers()}"); n = page.locator(".st-offer").count(); assert n >= 1
    page.click("#blStory [data-story=om-0]"); page.wait_for_selector("#blStory [data-story=choice-2]"); page.click("#blStory [data-story=choice-2]"); page.wait_for_timeout(150); page.click("#blStory [data-story=next]"); page.wait_for_selector(".st-offer"); name = page.inner_text(".st-offer b"); page.click("#blStory [data-story=of-0]"); page.wait_for_selector("text=Signed!"); assert page.evaluate("BL.star.c().club") == name and page.errors == []

def test_scenes_are_all_well_formed(page):
    bad = page.evaluate("""()=>{const S=BL.star,b=[],ids=new Set(),RM=new Set(['after','agent','rival','talk','gala','expert','owner','x','*']);Object.values(S.K).forEach(k=>Object.keys(k.rooms).forEach(r=>RM.add(r)));
      for(const e of S.SC){if(ids.has(e[0]))b.push('twice '+e[0]);ids.add(e[0]);if(!RM.has(e[2]))b.push('room '+e[0]+' '+e[2]);if(e[7].length<2)b.push('choices '+e[0]);for(const c of e[7]){if(c[1]&&(!c[4]||c[5]===undefined))b.push('no bad end '+e[0]+' '+c[0]);for(const f of [c[3],c[5]])(f||'').split(' ').filter(Boolean).forEach(x=>{const m=x.match(/^([a-z]+)[+-]\\d+$/);if(!m)b.push('fx '+e[0]+' '+x)})}}
      for(const [k,l] of Object.entries(BL.FLIRT.ROLE))if(S.K[k]||/^fan-/.test(k)){if(l.length!==3)b.push('tiers '+k);l.flat().forEach(([q,a])=>a.length===3&&a.every(x=>x.length===4&&/sweet|tease|bold|honest/.test(x[1]))||b.push('flirt '+k+' '+q))}return b}""")
    assert bad == []
    bgs = set(re.findall(r'bg: "([a-z0-9-]+)"', "".join((HERE / f"scripts/bl/{f}.js").read_text() for f in ["star", "star-team", "star-solo", "star-arts", "star-scenes", "star-love", "star-games", "flutter-black"])))
    assert [b for b in bgs if not (HERE / f"unsorted/bl/scene-{b}.webp").exists()] == []
    assert page.evaluate("BL.star.SC.map(e=>e[5])") and [b for b in set(page.evaluate("BL.star.SC.map(e=>e[5])")) if not (HERE / f"unsorted/bl/scene-{b}.webp").exists()] == []

@pytest.mark.parametrize("g,o", [("shoot", "{n:3}"), ("save", "{n:3}"), ("run", "{n:6}"), ("rings", "{n:5}"), ("pass", "{n:3}"), ("hoop", "{n:3}"), ("rally", "{n:5}"), ("fight", "{n:4}"), ("lines", "{words:['Nobody leaves until I find my hat.'],n:1}"), ("feel", "{list:[['x','y','sad',20]],n:1}"), ("pans", "{n:5}"), ("order", "{n:2}"), ("tap", "{n:7}"), ("hold", "{secs:4}"), ("cut", "{n:2}")])
def test_the_small_games_can_be_won(page, g, o):
    page.evaluate(SET); q = page.evaluate("async([g,o])=>{const G=BL.starGames;let q=null;G.play(g,'x',.2,Object.assign({faces:[]},eval('('+o+')')),v=>q=v);const t=performance.now();while(q===null&&performance.now()-t<40000){G.auto&&G.auto();await new Promise(r=>setTimeout(r,16))}return q}", [g, o])
    assert q is not None and q >= 0.6, q

def test_a_match_played_by_hand(page):
    page.evaluate(SET); page.evaluate(START, "soccer"); page.click("#blStory [data-story=ev-play]"); page.click("#blStory [data-story=kick]")
    for _ in range(60):
        if page.locator("#blStory .st-result").count(): break
        for s in ["[data-story=skipgame]", "[data-story=choice-0]", "[data-story=next]"]:
            if page.locator(f"#blStory {s}").count(): page.evaluate("s=>document.querySelector('#blStory '+s)?.click()", s); break
        page.wait_for_timeout(120)
    assert page.locator("#blStory .st-result h3").count() == 1 and page.evaluate("BL.star.c().ev[0].done") == 1 and page.errors == []

def test_injury_and_rehab(page):
    page.evaluate(SET); page.evaluate(START, "tennis"); page.evaluate("()=>{BL.star.hurt(3);BL.star.open()}"); assert page.locator("#blStory [data-story=ev-risk]").count() == 1 and page.locator("#blStory [data-story=ev-play]").count() == 0
    page.evaluate("()=>BL.star.physio()"); page.click("#blStory [data-story=ph-sim]"); assert page.evaluate("BL.star.c().hurt.n") == 2; clean(page)

def test_love_with_a_star(page):
    page.evaluate(SET); page.evaluate(START, "singer"); page.evaluate("()=>BL.star.meet('door')"); page.click("#blStory [data-story=choice-0]"); page.wait_for_timeout(150); page.click("#blStory [data-story=next]"); page.wait_for_selector("#blStory [data-story=fl-flirt]")
    page.click("#blStory [data-story=fl-flirt]"); page.wait_for_selector("#blStory .fl-card"); r = page.evaluate("()=>{const o=state.blStar.fl[0],p=BL.people.find(o);return [BL.star.jobOf(p),!!BL.MOVES.JOB[BL.moves.job(p)],p.age>=18]}"); assert r[0] and r[1] and r[2]
    page.evaluate("()=>{BL.story.close();const o=state.blStar.fl[0],p=BL.people.find(o);BL.romance.add(p,60);BL.star.room412(p)}"); assert page.locator("#blStory [data-story=choice-0]").count() == 1; assert page.errors == []
    for i in range(4): page.evaluate("(i)=>{const p=BL.people.find(state.blStar.fl[0]);state.blStar.dawn=[0,1,2,3].filter(x=>x!==i);BL.star.dawn(p,()=>{})}", i); assert page.locator("#blStory [data-story^=choice-]").count() >= 2
    page.evaluate("()=>{const p=BL.people.find(state.blStar.fl[0]);p.obj.blDig=1;p.obj.blFan='gold';BL.star.really(p)}"); assert page.locator("#blStory [data-story^=choice-]").count() == 3; assert page.errors == []

def test_the_names_are_in_one_simple_file(page):
    t = (HERE / "scripts/bl/star-names.js").read_text(); assert "ONE PER LINE" in t and "my-logos" in t and (HERE / "unsorted/my-logos").exists()
    r = page.evaluate("()=>{const N=BL_STAR_NAMES,S=BL.star;return [Object.values(N.soccer.leagues).every(l=>S.teams(l.clubs).length>=12&&S.teams(l.clubs).every(t=>t.s>=40&&t.s<=99)),S.now(N.shows,1996).some(x=>x.n==='Friends'),S.now(N.shows,1985).some(x=>x.n==='Friends'),S.badge('Arsenal').querySelector('svg')!==null]}"); assert r == [True, True, False, True]
