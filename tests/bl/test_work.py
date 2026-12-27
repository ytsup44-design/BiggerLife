"""Work: rooms, moments, games, projects, getting ahead, love at work, your own company, one-day jobs and the last day."""
import pytest

JOB = """([title,age])=>{state.age=age;state.money=400000;state.school=null;state.job=null;state.record=0;Object.assign(state.stats,{Happiness:80,Health:95,Smarts:70,Looks:65});syncProfile();renderStats();notice=()=>{};popupQueue.length=0;BL.cinema.enabled=()=>false;
  hireJob({...JOB_DATA.fulltime.find(j=>j.t===title)},'fulltime','Tall Giraffe Ltd');document.querySelectorAll('.open').forEach(e=>e.classList.remove('open'));popupQueue.length=0;state.job.perf=72;state.job.tenure=3;state.job.yrs=2;BL.work.data();state.job.blWork.fresh=false;return BL.work.kindOf(state.job)}"""


@pytest.fixture
def work(page):
    page.evaluate(JOB, ["Business Analyst", 30])
    return page


def click(pg, i): pg.evaluate("i=>{const b=document.querySelector(`#blStory [data-story='${i}']`);if(!b)throw Error('no '+i+' in '+document.querySelector('#blStory')?.innerText);b.click()}", i)


def walk(pg, choice=0, limit=60):
    """plays every scene until a page with a way back, or nothing, is left"""
    for _ in range(limit):
        r = pg.evaluate("""c=>{const r=document.querySelector('#blStory');if(!r)return 'gone';const q=s=>r.querySelector(s);
          const n=q("[data-story=next]")||q("[data-story=skipgame]");if(n){n.click();return 'on'}const l=[...r.querySelectorAll("[data-story^=choice-]")];if(l.length){l[Math.min(c,l.length-1)].click();return 'on'}return q("[data-story=back]")?'page':'stuck'}""", choice)
        if r != "on": return r
        pg.wait_for_timeout(15)
    raise AssertionError("never ended: " + pg.inner_text("#blStory")[:200])


def test_every_piece_of_text_is_sound(work):
    bad = work.evaluate("""async()=>{const D=BL_WORK,bad=[],bgs=new Set(),fx=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame|boss|stress|name|team|speaking|craft|computers|performing|leading|warn|stop)[+-]\\d+$/;
      const check=(id,c)=>c.forEach(x=>{if(x[1]&&!/^([LSHFKTPCWB]|~(sweet|tease|honest|bold))\\.\\d+$/.test(x[1]))bad.push(id+' check '+x[1]);if(x[1]?x.length<6:x.length>4)bad.push(id+' shape '+x[0]);
        [x[3],x[5]].forEach(f=>String(f||'').split(' ').filter(Boolean).forEach(t=>{if(t[0]==='>'?!BL.work.LATER[t.slice(1)]:!fx.test(t))bad.push(id+' effect '+t)}))});
      D.moments.forEach(m=>{check(m[2],m[5]);if(m[1]!=='*'&&!BL.work.KINDS[m[1]]&&!/^boss:/.test(m[1]))bad.push(m[2]+' kind');if(/\\{n\\}/.test(m[4]+JSON.stringify(m[5]))&&!m[3])bad.push(m[2]+' needs somebody')});
      const ids=D.moments.map(m=>m[2]);if(new Set(ids).size!==ids.length)bad.push('double id');D.flirt.forEach(f=>{check(f[0],f[3]);bgs.add(f[1])});
      BL.work.NIGHT.forEach(n=>{check('night',n[2]);bgs.add(n[1])});BL.work.ONE.forEach(o=>{check(o[0],o[5]);bgs.add(o[2])});Object.values(BL.work.SUMMER).forEach(s=>{bgs.add(s[1]);s[3].forEach(x=>check(s[0],x[1]))});
      Object.values(BL.work.KINDS).forEach(k=>{bgs.add(k.bg);if(!BL.work.GAME[k.game])bad.push('game '+k.game)});Object.values(BL.work.ROOMS).forEach(r=>r.bg&&bgs.add(r.bg));['ceo','startup','hotel','elevator'].forEach(b=>bgs.add(b));
      for(const b of bgs)if(!(await fetch('bl/scene-'+b+'.webp')).ok)bad.push('picture '+b);return bad}""")
    assert bad == []


@pytest.mark.parametrize("title,kind", [("Clinical Nurse", "hospital"), ("Apprentice Chef", "kitchen"), ("Cashier", "shop"), ("Detective", "station"), ("Junior Associate", "court"), ("Auto Mechanic", "garage"), ("Carpenter", "site"), ("Reporter", "studio"), ("School Teacher", "class"), ("Pilot", "travel"), ("Environmental Scientist", "lab")])
def test_every_job_has_its_place(page, title, kind):
    assert page.evaluate(JOB, [title, 30]) == kind
    page.click("[data-bl=work]")
    for room in page.evaluate("Object.keys(BL.work.ROOMS)"):
        page.evaluate("r=>BL.work.room(r)", room)
        assert page.locator("#blStory [data-story=moment]").count() == 1
    page.evaluate("BL.work.room('floor')"); click(page, "game"); click(page, "skipgame"); page.wait_for_selector("#blStory .bl-stars"); click(page, "next")
    assert page.evaluate("state.job.blWork.left") == 9 and page.errors == []


def test_every_moment_plays(work):
    n = work.evaluate("""()=>{let n=0;for(const m of BL_WORK.moments)for(let c=0;c<m[5].length;c++){state.job.blWork.left=9;state.job.blWork.warn=0;state.job.cl.stress=20;const who=m[3]?BL.work.who(m[3]):null;const e={title:'x',bg:'office',who,text:m[4],choices:m[5]};
      /^chat:/.test(m[4])?BL.work.chat({...e,id:m[2]},'break'):BL.work.scene(e,()=>{});const t=document.querySelector('#blStory').innerText;if(/\\{n\\}|undefined|chat:/.test(t))throw Error(m[2]+t);document.querySelector(`[data-story=choice-${c}]`).click();if(/\\{n\\}|undefined/.test(document.querySelector('#blStory').innerText))throw Error(m[2]);n++}BL.story.close();return n}""")
    assert n > 290 and work.errors == []


def test_every_later_and_every_year_story_plays(work):
    bad = work.evaluate("""()=>Object.keys(BL.work.LATER).filter(k=>{const p=BL.work.who('mate'),e=BL.work.LATER[k](p);return !e.text||e.choices.length<2})""")
    assert bad == []
    ids = work.evaluate("BL.work.EVENTS.map(e=>e.id)"); played = []
    assert len(ids) >= 22
    for i in ids:
        for c in (0, 1, 2):
            work.evaluate(JOB, ["Business Analyst", 40])
            ok = work.evaluate("""i=>{state.blStory=null;BL.story.db();state.lovers=[];state.exes=[];state.family=state.family.filter(o=>!/son|daughter/i.test(relTitle(o)||''));FL_CAREER.addRep(state.job,90);const me=PG(),w=BL.work;w.data();
              const kid={first:'Mia',last:'T',g:'f',look:randomLook('f',8),ageOffset:8-state.age,rel:80,rel0:'daughter'};const p=w.people().find(x=>x.post==='coworker'&&x.g!==me)||(state.job.coworkers[0].g=me==='m'?'f':'m',w.people().find(x=>x.post==='coworker'));p.obj.age=36;
              const e=w.EVENTS.find(x=>x.id===i),love=/notes|hate|found|favorite|:hr|feelings|risk|latehome/.test(i),ex=/exmeet|exnew|exquit|exback/.test(i);
              if(/favorite|:hr/.test(i)){const b=w.boss();b.obj.age=42;b.obj.g=me==='m'?'f':'m';BL.story.together(b);b.obj.blOffice={kind:'secret',since:38,boss:true}}
              else if(love){const k=/feelings/.test(i)?'benefits':'secret';if(/latehome/.test(i)){const h=BL.meet.make({ages:[36,42]});h.obj.rel=80;h.obj.since=30;delete h.obj.livesIn;addLover(h.obj);h.obj.main=true}
                if(k==='secret')BL.story.together(p);p.obj.blOffice={kind:k,since:36,lead:/risk/.test(i)}}
              if(ex)state.exes.push(p.obj);if(/exnew/.test(i)&&!w.people().some(q=>q.post==='coworker'&&q.obj!==p.obj&&q.g!==p.g))state.job.coworkers[1].g=me;if(/bigorder/.test(i))state.job.blCo={level:0,born:30,rival:null};
              const c=e.when();if(!c)return false;e.run(c===true?null:c);return true}""", i)
            if not ok: continue
            played.append(i)
            assert walk(work, c) in ("gone", "page"), (i, c)
            assert work.evaluate("!/undefined|\\{n\\}|\\{a\\}/.test(document.querySelector('#log')?.innerText||'')")
    missing = sorted(set(ids) - set(played))
    assert missing in ([], ["w:kidday"]), missing
    assert work.errors == []


def test_project_from_plan_to_party(work):
    work.click("[data-bl=work]"); click(work, "newproject"); work.evaluate("document.querySelector('[data-story^=mate-]').click()"); click(work, "start")
    for _ in range(3):
        click(work, "project"); walk(work)
    r = work.evaluate("[state.job.blWork.project,state.job.blWork.done,state.job.blWork.left]")
    assert r == [None, 30, 7]
    click(work, "newproject"); assert "machine" in work.inner_text("#blStory")
    work.evaluate("()=>{state.job.blWork.project={n:'The Website',mate:'x',risk:1,step:1,score:0,age:29};document.getElementById('ageBtn').click()}"); work.wait_for_timeout(400)
    assert work.evaluate("!state.job||!state.job.blWork.project") and work.errors == []


def test_raise_spot_and_courses(work):
    pay = work.evaluate("state.job.pay"); work.evaluate("Math.random=()=>0.01;BL.work.open()"); click(work, "ahead"); click(work, "raise"); walk(work, 0)
    assert work.evaluate("state.job.pay") > pay
    work.evaluate("BL.work.raise()"); assert "already asked" in work.inner_text("#blStory")
    t = work.evaluate("state.job.t"); work.evaluate("BL.work.spot()"); walk(work, 0); work.wait_for_timeout(200)
    assert work.evaluate("state.job.asked") and work.evaluate("state.job.t") != t
    work.evaluate("()=>{document.querySelectorAll('.open').forEach(e=>e.classList.remove('open'));BL.work.learn()}"); click(work, "course-0"); walk(work)
    assert work.evaluate("state.job.cl.trained") == 30 and work.errors == []


def test_interview_decides(page):
    page.evaluate(JOB, ["Cashier", 25]); page.evaluate("state.job=null")
    for luck, hired in ((0.0, True), (0.999, False)):
        page.evaluate("l=>{state.job=null;const b=JOB_DATA.fulltime.find(j=>j.t==='Accountant');BL.work.interview(b,'fulltime','Good Monday');window.__l=l}", luck)
        assert page.locator(".bl-outfits button").count() == 4
        click(page, "wear-smart")
        for _ in range(3): click(page, "choice-1"); click(page, "next") if _ < 2 else None
        page.evaluate("Math.random=()=>window.__l"); click(page, "next"); assert "They Called" in page.inner_text("#blStory"); click(page, "next"); page.wait_for_timeout(100)
        assert bool(page.evaluate("state.job&&state.job.emp==='Good Monday'")) is hired
    assert page.errors == []


def test_three_warnings_and_burnout(work):
    work.evaluate("()=>{BL.work.data();state.job.cl.stress=95;BL.work.after('desk')()}"); assert "Too Much" in work.inner_text("#blStory"); walk(work, 0)
    assert work.evaluate("state.job.cl.stress") < 60
    work.evaluate("()=>{Math.random=()=>0.99;state.job.blWork.warn=3;BL.work.after('desk')()}"); assert "Fired" in work.inner_text("#blStory"); walk(work, 0)
    assert work.evaluate("state.job") is None and work.evaluate("state.blPast.length") == 1 and work.errors == []


SET_CRUSH = """()=>{const me=PG(),o=state.job.coworkers[0];o.g=me==='m'?'f':'m';o.age=29;o.look=randomLook(o.g,29);delete o.blNo;const b=state.job.boss;b.g=o.g;b.age=35;b.look=randomLook(b.g,35);BL.work.data();state.job.blWork.left=10}"""


def test_love_with_a_coworker_and_a_no_costs_nothing(work):
    work.evaluate(SET_CRUSH); work.evaluate("Math.random=()=>0.01")
    for _ in range(9):
        work.evaluate("()=>{state.job.blWork.left=10;const p=BL.people.work().find(x=>x.obj===state.job.coworkers[0]);if(!p.obj.blOffice)BL.work.LOVE.flirt(p,'break')}"); walk(work, 0)
    assert work.evaluate("state.job.coworkers[0].blOffice&&state.lovers.includes(state.job.coworkers[0])")
    work.evaluate("BL.work.room('storage')"); assert work.locator("[data-story=meetlove]").count() == 1; click(work, "meetlove"); walk(work, 1)
    before = work.evaluate("()=>{state.lovers=[];delete state.job.coworkers[0].blOffice;const b=BL.work.boss();window.__b=[state.job.pay,state.job.perf,state.job.t];BL.work.LOVE.talk(b,'boss');return window.__b}"); walk(work, 3)
    assert work.evaluate("[state.job.pay,state.job.perf,state.job.t]") == before and work.evaluate("BL.work.boss().obj.blNo") is True
    work.evaluate("BL.work.room('boss')"); assert work.locator("[data-story=flirtboss]").count() == 0
    assert work.errors == []


def test_no_love_for_minors_or_with_minors(work):
    r = work.evaluate("()=>{state.job.coworkers.forEach(o=>o.age=17);return [BL.work.crush(),BL.work.people().filter(p=>p.post==='coworker').some(BL.work.crushable)]}")
    assert r == [None, False]
    r = work.evaluate("()=>{state.job.coworkers.forEach(o=>o.age=18);state.age=17;return [BL.work.crush(),BL.work.available().length]}")
    assert r == [None, 0]


def test_team_company_and_sale(work):
    work.evaluate("state.job.blPath='lead';BL.work.open()"); click(work, "team"); n = work.evaluate("state.job.coworkers.length")
    click(work, "hire"); click(work, "cand-1"); walk(work); assert work.evaluate("state.job.coworkers.length") == n + 1
    click(work, "fight"); walk(work, 1); work.evaluate("document.querySelector('[data-story^=member-]').click()"); click(work, "fire"); walk(work, 0); assert work.evaluate("state.job.coworkers.length") == n
    work.evaluate("()=>{state.job.coworkers.slice(0,2).forEach(o=>o.rel=90);BL.work.open()}"); click(work, "found"); click(work, "sign"); walk(work)
    assert work.evaluate("[state.job.t,!!state.job.blCo,state.job.coworkers.length,state.blPast.length]") == ["Founder", True, work.evaluate('state.job.coworkers.length'), 1]
    for a in ("customers", "rival"):
        work.evaluate("BL.work.company()"); click(work, a); walk(work, 0)
    work.evaluate("()=>{state.job.perf=80;state.money=9e6;BL.work.company()}"); click(work, "grow"); walk(work, 0); assert work.evaluate("state.job.blCo.level") == 1
    for _ in range(4):
        work.evaluate("()=>{state.stats.Health=95;document.getElementById('ageBtn').click()}"); work.wait_for_timeout(250); work.evaluate("()=>{BL.story.close();document.querySelectorAll('.open').forEach(e=>e.classList.remove('open'));document.querySelectorAll('.notice-wrap').forEach(e=>e.remove());popupQueue.length=0}")
    assert work.evaluate("!!(state.job&&state.job.blCo)")
    work.evaluate("BL.work.open()"); work.evaluate("BL.work.newYear=()=>{}"); m = work.evaluate("state.money"); work.evaluate("BL.work.leave()"); click(work, "sell"); walk(work, 0)
    assert work.evaluate("state.job") is None and work.evaluate("state.money") > m and work.errors == []


def test_quit_retire_and_come_back(work):
    work.evaluate("BL.work.leave()"); click(work, "scene"); walk(work, 1); assert work.evaluate("state.job") is None
    work.click("[data-bl=work]"); assert work.locator("[data-story=findjob]").count() == 1; click(work, "night"); walk(work); click(work, "oneday"); work.evaluate("document.querySelector('[data-story^=one-]').click()"); walk(work); work.evaluate("BL.story.close()")
    work.evaluate(JOB, ["Accountant", 63]); work.evaluate("state.job.tenure=24;BL.work.leave()"); click(work, "retire"); walk(work, 0)
    assert work.evaluate("state.retired.pension") > 0
    work.evaluate("()=>{state.age=65;BL.story.EVENTS.find(e=>e.id==='comeback').run()}"); walk(work, 0); assert work.evaluate("state.job&&state.job.t") == "Accountant" and work.errors == []


def test_summer_job_and_old_times(page):
    page.evaluate("()=>{state.age=15;BL.work.summer()}"); page.evaluate("document.querySelector('[data-story=summer-dogs]').click()"); assert walk(page) == "gone"
    page.evaluate("BL.work.summer()"); assert "One summer" in page.inner_text("#blStory"); page.evaluate("BL.story.close()")
    assert page.errors == []


@pytest.mark.parametrize("w,h", [(320, 568), (844, 390)])
def test_fits_every_screen(make_page, w, h):
    pg = make_page(w, h); pg.evaluate(JOB, ["Business Analyst", 30])
    for js in ("BL.work.open()", "BL.work.room('break')", "BL.work.project()", "BL.work.playGame('Spot the Suspect',()=>{})", "BL.work.interview(JOB_DATA.fulltime[0],'fulltime','X')", "BL.work.team()", "BL.work.oneDay()"):
        pg.evaluate(js); pg.wait_for_timeout(120)
        r = pg.evaluate("()=>{const r=document.querySelector('#blStory'),b=r.querySelector('.bl-schoolbody'),x=r.getBoundingClientRect();return [b.scrollWidth-b.clientWidth,[...r.querySelectorAll('button')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&!e.closest('.bl-chips')&&(q.right>x.right+1||q.left<x.left-1||q.height<38)}).map(e=>e.innerText)]}")
        assert r[0] <= 1 and r[1] == [], (js, r)
