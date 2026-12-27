import pytest
from test_stories import LIFE

START = """([major,age])=>{state.age=age;state.graduated=true;state.job=null;state.lovers=[];state.school=newCollege('uni',major);state.money=50000;notice=()=>{};popupQueue.length=0;BL.cinema.enabled=()=>false;BL.uni.data().home='dorm';BL.uni.moveIn('dorm');syncProfile();renderStats();BL.uni.open()}"""
def uni(page, major="Biology", age=19): page.evaluate(START, [major, age]); page.wait_for_timeout(300)
def clean(page):
    t = page.inner_text("#blStory"); assert "{" not in t and "undefined" not in t and "NaN" not in t and "[object" not in t, t; return t
def choose(page, i=0):
    clean(page); page.locator("#blStory [data-story^=choice-]").nth(i).click(); page.wait_for_timeout(120); clean(page); page.click("#blStory [data-story=next]"); page.wait_for_timeout(120)

def test_the_school_tab_opens_the_campus(page):
    uni(page); page.evaluate("BL.story.close()"); page.click("#blTabs [data-bl=work]"); page.wait_for_timeout(400)
    assert page.locator("#blStory.uni [data-story^=room-]").count() == 8; clean(page)
    for k in page.evaluate("Object.keys(BL_UNI.ROOMS)"):
        page.evaluate("k=>BL.uni.room(k)", k); clean(page); assert page.locator("#blStory [data-story=moment]").count() == 1
    assert page.errors == []

def test_words_are_sound(page):
    r = page.evaluate("""()=>{const D=BL_UNI,T=BL.story,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/;
      const fx=(id,f)=>String(f||'').split(' ').filter(Boolean).forEach(x=>{const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)});
      const one=(id,text,cs,num)=>{if(typeof text!=='string') return bad.push(id+' text'); if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(text.length>300) bad.push(id+' long '+text.length); if(cs.length<2) bad.push(id+' few'); cs.forEach(c=>{if(!c[2]) bad.push(id+' empty'); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[LSHFKTPC])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]); if(c[1]&&!c[4]) bad.push(id+' one ending: '+c[0]); if(num){if(typeof c[3]!=='number'||(c[1]&&typeof c[5]!=='number')) bad.push(id+' points')}else{fx(id,c[3]);fx(id,c[5])}})};
      for(const [r,l] of Object.entries(D.MOMENTS)) l.forEach(([k,w,t,c])=>one(r+'.'+k,t,c)); for(const [k,[n,l]] of Object.entries(D.MATES)) l.forEach(([t,c],i)=>one(k+i,t,c)); for(const [k,h] of Object.entries(D.HOUSES)) h.tests.forEach(([t,c],i)=>one(k+i,t,c,1));
      [['war',D.WAR],['dean',D.DEAN],['broke',D.BROKE],['abroad',D.ABROAD]].forEach(([n,l])=>l.forEach(([t,c],i)=>one(n+i,t,c))); for(const [k,j] of Object.entries(D.JOBS)) j[3].forEach(([t,c],i)=>one(k+i,t,c)); for(const [k,c] of Object.entries(D.CLUBS)) one(k,c[4],c[5]); one('essay',...D.ESSAY,1); one('talk',...D.TALK,1); return bad}""")
    assert r == []

def test_every_moment_plays(page):
    uni(page)
    for room in page.evaluate("Object.keys(BL_UNI.MOMENTS)"):
        for _ in range(page.evaluate("r=>BL_UNI.MOMENTS[r].length", room)):
            page.evaluate("r=>{BL.uni.data().left=9; BL.uni.data().dean=0; BL.uni.S().stress=20; BL.uni.moment(r)}", room)
            if page.locator("#blStory [data-story^=choice-]").count(): choose(page, 0)
    assert page.errors == []

def test_studying_has_its_own_game_for_each_field(page):
    for major in ("Biology", "Business", "Art", "Computer Science", "History"):
        uni(page, major); games = page.evaluate("BL_UNI.FIELDS[BL.uni.field()].games"); assert len(games) == 2
        for g in games:
            got = page.evaluate("""g=>new Promise(ok=>{window.got=null; BL.uni.playGame(g,x=>{window.got=x}); setTimeout(()=>ok(document.querySelector('#blStory').innerText.length),250)})""", g); assert got > 30, g
            for _ in range(9):
                a = page.evaluate("document.querySelector('#blStory .bl-garea')?.dataset.answer||''")
                b = page.locator("#blStory .bl-gopts button"); hit = [i for i in range(b.count()) if b.nth(i).get_attribute("data-a") == a] if a else []
                if not hit: break
                b.nth(hit[0]).click(); page.wait_for_timeout(420)
            if page.evaluate("window.got") is None: page.click("#blStory [data-story=skipgame]"); page.wait_for_timeout(150)
            x = page.evaluate("window.got"); assert x is not None and 0 <= x <= 1, (g, x)
    assert page.errors == []

def test_a_year_of_study_raises_grades_and_missing_exams_costs(page):
    uni(page); page.evaluate("BL.uni.S().grades=60; BL.uni.study('night')"); page.wait_for_timeout(300); page.click("#blStory [data-story=skipgame]"); page.wait_for_timeout(200)
    r = page.evaluate("[BL.uni.S().grades, BL.uni.data().left]"); assert r[0] > 60 and r[1] == 11; page.click("#blStory [data-story=next]")
    page.evaluate("BL.uni.exam()"); choose(page, 0) if False else page.locator("#blStory [data-story=choice-0]").click(); page.wait_for_timeout(150); page.click("#blStory [data-story=next]"); page.wait_for_timeout(300); page.click("#blStory [data-story=skipgame]"); page.wait_for_timeout(200)
    assert page.evaluate("!BL.uni.examDue()"); clean(page)
    g = page.evaluate("()=>{const s=BL.uni.S(); state.age++; BL.uni.data(); const a=s.grades; state.age++; BL.uni.data(); return [a,s.grades]}"); assert g[1] == g[0] - 7
    assert page.errors == []

def test_every_kind_of_party(page):
    for kind in ("frat", "pool", "costume", "spring", "own"):
        uni(page, age=20); page.evaluate("k=>{BL.uni.data().parties=0; BL.uni.party.start(k)}", kind)
        for act in ("dance", "talk", "truth", "cups", "dare", "dj", "water", "leave"):
            for _ in range(4):
                clean(page)
                if page.locator(f"#blStory [data-story={act}]").count() or not page.locator("#blStory [data-story^=choice-], #blStory [data-story=next], #blStory [data-story=skipgame]").count(): break
                if page.locator("#blStory [data-story^=choice-]").count(): choose(page, 0)
                elif page.locator("#blStory [data-story=skipgame]").count(): page.click("#blStory [data-story=skipgame]"); page.wait_for_timeout(150)
                else: page.click("#blStory [data-story=next]"); page.wait_for_timeout(120)
            b = page.locator(f"#blStory [data-story={act}]")
            if b.count(): b.click(); page.wait_for_timeout(250)
        assert page.errors == []

def test_after_a_drink_it_ends_with_a_kiss(page):
    uni(page, age=21)
    page.evaluate("()=>{const P=BL.uni.party; P.start('frat'); P.meet(); P.now.spark=40; P.now.theyDrank=false; P.now.drinks=1; P.quiet()}")
    t = clean(page); assert "get out of here" not in t and "number" in t
    page.evaluate("()=>{const P=BL.uni.party; P.now.drinks=0; P.now.theyDrank=true; P.quiet()}"); assert "get out of here" not in clean(page)
    page.evaluate("()=>{const P=BL.uni.party; P.now.theyDrank=false; P.quiet()}"); assert "get out of here" in clean(page)

def test_nobody_under_18_gets_drinks_or_love(page):
    uni(page, age=17); page.evaluate("BL.uni.party.start('frat')")
    ids = page.evaluate("[...document.querySelectorAll('#blStory [data-story]')].map(b=>b.dataset.story)"); assert not set(ids) & {"drink", "talk", "truth", "quiet"} and "dance" in ids
    assert page.evaluate("BL.uni.data().kind") != "crush"

def test_the_night_and_the_morning_after(page):
    uni(page, age=22)
    for i in range(4):
        page.evaluate("()=>{state.lovers=[]; const P=BL.uni.party; BL.uni.data().parties=0; P.start('pool'); const m=P.meet(); window.mm=m.name; P.night(m)}"); choose(page, i); assert "Morning" in clean(page); choose(page, i % 3)
    assert page.evaluate("BL.people.list().some(p=>p.name===mm)")
    for id in page.evaluate("Object.keys(BL.uni.LATER)"):
        page.evaluate("id=>{const p=BL.people.list().find(p=>p.name===mm); BL.uni.play({title:'x',who:p,...BL.uni.LATER[id](p)})}", id); choose(page, 0)
    assert page.errors == []

def test_joining_a_house_and_running_it(page):
    uni(page, age=20); page.evaluate("()=>{Math.random=()=>0.01; BL.uni.house()}")
    assert page.locator("#blStory [data-story^=join-]").count() == 3; page.click("#blStory [data-story=join-theta]"); choose(page); choose(page); page.click("#blStory [data-story=next]")
    assert page.evaluate("BL.uni.data().house.id") == "theta" and page.evaluate("BL.uni.brothers().length") == 1
    page.evaluate("()=>{BL.uni.data().house.heart=80; BL.uni.house()}"); page.click("#blStory [data-story=president]"); choose(page); assert page.evaluate("BL.uni.data().house.pres")
    page.click("#blStory [data-story=war]"); choose(page); assert page.errors == []

def test_the_dean_throws_you_out(page):
    uni(page, age=20); page.evaluate("()=>{const u=BL.uni.data(); u.dean=4; u.deanLast=4; BL.uni.open()}"); assert "Dorm" in clean(page); page.click("#blStory [data-story=next]"); assert page.locator("#blStory [data-story=home-dorm]").count() == 0
    page.click("#blStory [data-story=home-flat]"); page.evaluate("()=>{const u=BL.uni.data(); u.dean=6; BL.uni.open()}"); page.click("#blStory [data-story=next]"); assert page.evaluate("state.school") is None
    assert page.errors == []

def test_applying_and_getting_in(page):
    page.evaluate("()=>{state.age=18;state.graduated=true;state.school=null;state.job=null;state.hsGrades=90;state.stats.Smarts=95;uniCard()}"); page.wait_for_timeout(300)
    page.locator("#blStory details[data-field=tech] summary").click(); page.locator("#blStory [data-story='major-Physics']").click()
    for i in (3, 4, 5): page.click(f"#blStory [data-story=uni-{i}]")
    page.click("#blStory [data-story=write]"); choose(page, 0); choose(page, 2); choose(page, 0); page.click("#blStory [data-story=next]")
    page.evaluate("Math.random=()=>0.01")
    for i in (3, 4, 5): page.click(f"#blStory [data-story=letter-{i}]")
    assert page.locator("#blStory [data-res=yes]").count() == 3; page.click("#blStory [data-story=letter-3]"); page.wait_for_timeout(500)
    assert "How will you pay" in page.inner_text(".phone"); assert page.errors == []

def test_graduation_brings_an_offer_and_the_loan_is_paid_back(page):
    uni(page, "Computer Science", 21); page.evaluate("()=>{const s=state.school; s.start=18; s.grades=88; s.blUni.prize=2; s.blUni.exam=21; BL.uni.proj; state.studentLoans=20000; state.age=22; collegeYear(s)}")
    assert page.evaluate("state.school") is None and page.evaluate("state.degree") == "Computer Science"
    page.evaluate("()=>{document.querySelectorAll('.notice-wrap').forEach(e=>e.remove());for(const i of ['screen','evWrap','jmWrap','hlWrap'])document.getElementById(i).classList.remove('open')}")
    page.evaluate("()=>{BL.uni.graduate({blUni:{games:[]}})}"); choose(page, 0); assert "a year" in clean(page); choose(page, 0); page.wait_for_timeout(300)
    assert page.evaluate("!!state.job"); page.evaluate("()=>{state.money=90000; BL.uni.repay()}"); assert page.evaluate("state.studentLoans") < 20000
    assert page.errors == []

def test_sport_clubs_jobs_abroad_and_project(page):
    uni(page, age=20); page.evaluate("BL.uni.data().left=12")
    page.evaluate("BL.uni.sport()"); page.locator("#blStory [data-story^=sport-]").first.click(); page.wait_for_timeout(200); page.click("#blStory [data-story=skipgame]"); page.wait_for_timeout(150); page.click("#blStory [data-story=next]"); assert page.evaluate("!!BL.uni.data().sport"); clean(page)
    page.evaluate("BL.uni.club()"); page.click("#blStory [data-story=club-debate]"); page.click("#blStory [data-story=practice]"); page.wait_for_timeout(200); page.click("#blStory [data-story=skipgame]"); page.wait_for_timeout(150); page.click("#blStory [data-story=next]"); page.evaluate("()=>{BL.uni.data().clubN=3; BL.uni.club()}"); page.click("#blStory [data-story=show]"); choose(page)
    page.evaluate("BL.uni.jobs()"); m = page.evaluate("state.money"); page.click("#blStory [data-story=job-tutor]"); choose(page); assert page.evaluate("state.money") > m; page.click("#blStory [data-story=broke]"); choose(page)
    page.evaluate("()=>{BL.uni.S().start=18; BL.uni.data().left=9; BL.uni.abroad()}"); page.locator("#blStory [data-story^=far-]").first.click(); [choose(page) for _ in range(3)]; assert page.evaluate("!!BL.uni.data().away")
    page.evaluate("()=>{BL.uni.data().left=5; BL.uni.project()}"); page.wait_for_timeout(200); page.click("#blStory [data-story=skipgame]"); page.wait_for_timeout(200); assert page.evaluate("BL.uni.data().proj") > 5
    page.evaluate("()=>{BL.uni.present()}"); choose(page); clean(page); assert page.errors == []

def test_the_four_love_stories(page):
    page.evaluate(LIFE, [20, 75, 60]); uni(page, age=20)
    for id in ("unistudy", "unifar", "unifriend", "unitwo"):
        page.evaluate("""id=>{state.lovers=[]; const T=BL.story,p=T.make({ages:[19,21]}),q=T.make({ages:[19,21]}); if(id==='unifar') T.together(p); else T.keepFriend(p); T.keepFriend(q); window.arc=T.begin(id,p.obj,id==='unitwo'?{o2:q.obj}:{}); T.step(arc)}""", id)
        for i in range(3):
            choose(page, 0)
            if i < 2: page.evaluate("BL.story.step(arc)")
        assert page.evaluate("id=>!BL.story.running(id)", id), id
    assert page.errors == []

@pytest.mark.parametrize("size", [(320, 568), (844, 390)])
def test_small_screens(make_page, size):
    page = make_page(*size); uni(page); page.evaluate("BL.uni.party.menu()"); page.evaluate("BL.uni.party.start('frat')")
    r = page.evaluate("[...document.querySelectorAll('#blStory button')].map(b=>{const r=b.getBoundingClientRect(); return [b.dataset.story,r.width,r.height,r.left,r.right]})")
    for id, w, h, a, b in r: assert h >= 43 and a >= -1 and b <= size[0] + 1, (id, w, h, a, b)
    assert page.errors == []

def test_you_can_apply_from_the_work_button(page):
    page.evaluate("()=>{state.age=19;state.graduated=true;state.school=null;state.job=null;state.degree=null;state.degrees=[];renderStats()}")
    page.click("#blTabs [data-bl=work]"); page.wait_for_timeout(300); page.click("#blStory [data-story=morestudy]"); assert not page.locator("#blStory [data-story=study-cc]").is_disabled() and page.locator("#blStory [data-story=study-law]").is_disabled()
    page.click("#blStory [data-story=back]"); page.click("#blStory [data-story=applyuni]"); page.wait_for_timeout(300); assert page.locator("#blStory [data-story=write]").count() == 1
    page.evaluate("()=>{BL.story.close(); state.graduated=false; BL.work.home()}"); assert page.locator("#blStory [data-story=applyuni]").is_disabled() and "diploma" in page.inner_text("#blStory")
    page.evaluate("()=>{BL.story.close(); state.graduated=true; hireJob(JOB_DATA.fulltime.find(j=>/None|High School/.test(j.edu)&&!j.old),'fulltime')}"); page.wait_for_timeout(300)
    if page.evaluate("BL.work.on()"): page.evaluate("BL.work.open()"); assert page.locator("#blStory [data-story=applyuni]").count() == 1, page.inner_text("#blStory")
    assert page.errors == []
