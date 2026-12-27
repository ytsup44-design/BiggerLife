"""Subject marks, Study Harder per subject, yearly snapshots and the one-time offer after high school."""
SCHOOL = """([age,grades])=>{state.age=age;state.birthYear??=2000;state.droppedOut=false;state.job=null;state.partJob=null;state.school=newSchool('Public');
  state.school.grades=grades;delete state.school.blSubjects;delete state.blTranscript;state.scholarship=false;state.stats.Smarts=60;state.stats.Health=100;
  state.classmatesSeen=1;updateDockTab();renderStats()}"""
SUBJECTS = ["Math", "Science", "English", "History", "Arts", "PE"]
CLEAN = """()=>{document.querySelectorAll('.notice-wrap').forEach(e=>e.remove());popupQueue.length=0;
  document.getElementById('blCinema')?.remove();for(const i of ['screen','evWrap','jmWrap','hlWrap'])document.getElementById(i).classList.remove('open');toast.classList.remove('show')}"""
BL = "state.school.blSubjects"
AVG_OK = """()=>{const b=state.school.blSubjects,v=Object.values(b.marks);return Math.round(v.reduce((a,c)=>a+c,0)/v.length)===state.school.grades}"""
# closes whatever is on screen, but reports the two cards this file is about instead of closing them
STEP = """()=>{
  const vis=b=>b.offsetParent&&!b.disabled, c=document.getElementById('blCinema');
  if(c){(c.querySelector('.bl-choices button')||c).click();return 'scene'}
  if(document.getElementById('blStory')){BL.story.close();return 'scene'}
  const n=document.querySelector('.notice-wrap');if(n){n.click();return 'notice'}
  const w=document.getElementById('evWrap');
  if(w.classList.contains('open')){const h=(w.querySelector('h4')||{}).innerText||'';
    if(w.classList.contains('ev-closing'))return 'closing';
    if(/Graduation|offer/i.test(h))return h.trim();
    const b=[...w.querySelectorAll('button,.jm-x')].filter(vis)[0];b?b.click():w.classList.remove('open');return 'card:'+h}
  // only touch what is open: every class write restarts the game's popup queue timer
  for(const i of ['jmWrap','hlWrap','screen']){const e=document.getElementById(i);if(e.classList.contains('open')){e.classList.remove('open');return 'closed'}}
  const t=document.querySelector('#toast.show button');if(t)t.click();
  return ''}"""


def school(pg, age=15, grades=60):
    pg.evaluate(CLEAN)
    pg.evaluate(SCHOOL, [age, grades])


def age_up(pg):
    a = pg.evaluate("state.age")
    for _ in range(8):
        pg.evaluate(CLEAN)
        pg.evaluate("state.stats.Health=100;document.getElementById('ageBtn').click()")
        if pg.evaluate("state.age") == a + 1:
            return
        pg.wait_for_timeout(200)
    raise AssertionError("could not age up")


def until(pg, title, tries=150):
    seen = []
    for _ in range(tries):
        r = pg.evaluate(STEP)
        if r and r not in ("scene", "notice", "closing", "closed"):
            seen.append(r)
        if title.lower() in r.lower() and not r.startswith("card:"):
            return seen
        pg.wait_for_timeout(150)
    open_now = pg.evaluate("[BL.busy(),overlayOpen(),popupQueue.length,...[...document.querySelectorAll('#blStory,#blCinema,.bl-sheet,#screen.open,#blClose:not([hidden]),#ios')].map(e=>e.id+':'+e.innerText.slice(0,80))]")
    raise AssertionError(f"{title} never came: {seen}, still open: {open_now}")


def quiet(pg, ms):
    """Plays on for a while and returns every graduation or offer card seen."""
    seen = []
    for _ in range(ms // 200):
        r = pg.evaluate(STEP)
        if "offer" in r.lower() or "graduation" in r.lower():
            seen.append(r)
        pg.wait_for_timeout(200)
    return seen


def reload(pg, age):
    assert pg.evaluate("saveLife()")
    pg.reload()
    pg.wait_for_function("a=>typeof state!=='undefined'&&lifeLive&&state.age===a&&!!window.BL&&!!BL.academics", arg=age, timeout=30000)


def choose(pg, i):
    pg.wait_for_timeout(500)  # the card slides in
    pg.locator("#ev [data-c]").nth(i).dblclick(force=True, no_wait_after=True)


def open_study(pg):
    pg.evaluate("BL.school.classic()")
    pg.wait_for_timeout(250)
    pg.click("#sList [data-v2a=study]")
    pg.wait_for_selector("[data-bl-subject]")


def test_old_save_then_one_subject_then_yearly_limit(page):
    school(page, 15, 60)
    page.evaluate("saveLife()")
    b = page.evaluate(BL)
    assert b["v"] == 1 and list(b["marks"]) == SUBJECTS and b["snaps"] == []
    assert all(abs(m - 60) <= 10 for m in b["marks"].values()) and not any(b["studied"].values())
    assert page.evaluate("state.school.grades") == 60 and page.evaluate(AVG_OK)

    # the real way in: School tab, then the library
    page.click("#blTabs [data-bl=work]")
    page.click("[data-school=room-library]")
    page.click("[data-school=study]")
    page.wait_for_selector("[data-bl-subject]")
    for r in page.locator("[data-bl-subject]").all():
        assert r.bounding_box()["height"] >= 44
    smarts = page.evaluate("state.stats.Smarts")
    # double tap in one go: only the first may count
    page.evaluate("()=>{const r=document.querySelector('[data-bl-subject=Math]');r.click();r.click()}")
    page.wait_for_selector(".notice-wrap")
    a = page.evaluate(BL)
    assert 6 <= a["marks"]["Math"] - b["marks"]["Math"] <= 12
    assert {k: v for k, v in a["marks"].items() if k != "Math"} == {k: v for k, v in b["marks"].items() if k != "Math"}
    assert a["studied"]["Math"] == 1 and page.evaluate("state.school.studied") == 1
    assert 1 <= page.evaluate("state.stats.Smarts") - smarts <= 3
    assert page.evaluate(AVG_OK) and "Math" in page.inner_text(".notice-wrap")
    assert page.locator(".notice-wrap").count() == 1

    # used up for this year, by card and by the game's own function
    page.evaluate(CLEAN)
    open_study(page)
    assert page.locator("[data-bl-subject]:not([disabled])").count() == 0
    page.evaluate("()=>{schoolAction('study');document.querySelector('[data-bl-subject=PE]').click();BL.academics.study('PE')}")
    assert page.evaluate(BL)["marks"] == a["marks"]
    # changing schools in the same year is not a second go
    page.evaluate("state.school=newSchool('Private')")
    assert page.evaluate("state.school.studied") == 1 and page.evaluate(BL)["marks"] == a["marks"]

    # the school office shows these same marks
    page.evaluate(CLEAN); page.evaluate("BL.school.open()"); page.click("[data-school=office]"); page.click("[data-school=o-marks]")
    page.wait_for_function("document.querySelector('[data-bl-mark=Math]')?.innerText.includes('%')")  # it fades in
    assert f"{a['marks']['Math']}%" in page.inner_text("[data-bl-mark=Math]")

    # next year it is open again
    age_up(page); page.evaluate(CLEAN)
    assert page.evaluate("state.school.studied") == 0
    assert page.errors == []


def test_outside_changes_are_spread_without_drift(page):
    school(page, 15, 60)
    page.evaluate("saveLife()")
    b = page.evaluate(BL)["marks"]
    page.evaluate("()=>{state.school.grades=52;saveLife()}")
    a = page.evaluate(BL)["marks"]
    assert {k: b[k] - a[k] for k in b} == {k: 8 for k in b}
    page.evaluate("()=>{for(let i=0;i<40;i++)saveLife()}")
    assert page.evaluate(BL)["marks"] == a and page.evaluate("state.school.grades") == 52
    # ends of the scale still add up
    for g in (100, 0, 3, 97, 50):
        page.evaluate("g=>{state.school.grades=g;saveLife()}", g)
        assert page.evaluate("state.school.grades") == g and page.evaluate(AVG_OK)
        assert all(0 <= m <= 100 for m in page.evaluate(BL)["marks"].values())
    # a damaged record is repaired instead of throwing
    page.evaluate("()=>{state.school.blSubjects={v:1,marks:{Math:'x',PE:70}};state.school.grades=55;saveLife()}")
    assert page.evaluate(AVG_OK) and list(page.evaluate(BL)["marks"]) == SUBJECTS
    assert page.errors == []


def test_snapshots_carry_over_and_reload(page):
    school(page, 12, 60)
    page.evaluate("()=>{saveLife();BL.academics.study('Arts')}")
    age_up(page)                                    # 13, same school
    s = page.evaluate(BL)
    assert [x["age"] for x in s["snaps"]] == [13] and s["snaps"][0]["marks"] == s["marks"]
    reload(page, 13)
    r = page.evaluate(BL)
    assert r == s
    page.evaluate("saveLife()")
    before = page.evaluate(BL)["marks"]
    age_up(page)                                    # 14, high school
    h = page.evaluate(BL)
    assert page.evaluate("state.school.level") == "High School"
    assert [x["age"] for x in h["snaps"]] == [13, 14] and h["studied"]["Arts"] == 1
    d = {before[k] - h["marks"][k] for k in before}
    assert len(d) == 1                              # moved together, so what was learnt is still there
    assert page.evaluate(AVG_OK)

    # expelled now, new school next year: the marks come along
    page.evaluate("()=>{state.expelled={from:'X',type:'Public',grades:state.school.grades-8};state.school=null;saveLife()}")
    assert page.evaluate("state.blTranscript.graduated") is False
    age_up(page)
    n = page.evaluate(BL)
    assert [x["age"] for x in n["snaps"]] == [13, 14, 15] and n["studied"]["Arts"] == 1
    assert max(n["marks"].values()) - min(n["marks"].values()) == max(h["marks"].values()) - min(h["marks"].values())
    assert page.errors == []


def graduate(pg, marks, pop=40, prep="", after="Take some time off"):
    school(pg, 17, 60)
    pg.evaluate("""([m,p])=>{state.stats.Smarts=60;const v=Object.values(m);state.school.grades=Math.round(v.reduce((a,b)=>a+b,0)/6);
      state.school.blSubjects={v:1,marks:m,studied:{},snaps:[]};state.school.popularity=p;
      state.flCardBudget=null; /* several lives reach 18 on one page */
      state.homeless=null;state.felony=null;state.ged=null;academics().scholarshipRolled=true}""", [marks, pop])
    if prep:
        pg.evaluate(prep)
    age_up(pg)
    assert pg.evaluate("state.school") is None
    if after:
        until(pg, "Graduation")
        pg.locator("#ev button", has_text=after).click()


HIGH = dict(Math=95, Science=80, English=80, History=80, Arts=80, PE=70)
LOW = dict(Math=20, Science=20, English=25, History=22, Arts=24, PE=30)


def test_offer_after_graduation_is_once(page):
    graduate(page, HIGH)
    t = page.evaluate("state.blTranscript")
    assert t["graduated"] and t["marks"]["Math"] > t["marks"]["Science"] and [x["age"] for x in t["snaps"]] == [18]
    assert not [c for c in until(page, "offer") if "Graduation" in c]   # nothing of the game's own card came after it
    assert "Math" in page.inner_text("#ev") and 2 <= page.locator("#ev [data-c]").count() <= 3
    # not answered yet: a reload asks again, because nothing was given
    reload(page, 18)
    until(page, "offer")
    choose(page, 0)
    page.wait_for_function("state.job")
    job = page.evaluate("[state.job.t,state.job.perf]")
    assert job[0] == "Apprentice Electrician" and job[1] > 50
    assert quiet(page, 5000) == []
    assert page.evaluate("[...log.querySelectorAll('p')].filter(p=>/got a job as a Apprentice Electrician/.test(p.textContent)).length") == 1
    page.evaluate("state.job=null")
    reload(page, 18)
    assert quiet(page, 5000) == [] and page.evaluate("state.job") is None
    assert page.errors == []


def test_scholarship_and_low_marks_routes(page):
    graduate(page, HIGH)
    until(page, "offer")
    assert not page.evaluate("state.scholarship")
    choose(page, 1)
    assert page.evaluate("state.scholarship") is True
    page.evaluate(CLEAN)

    # weak marks, well liked: a job through people; already working, so the card says what is given up
    # the job starts after the birthday: career-life.js can lay people off on one (up to 12% in a recession year)
    graduate(page, LOW, 85)
    page.evaluate("state.job={t:'<b>Cook</b>',c:'Restaurant',pay:20000,emp:'X',icon:'',ladder:[],rank:0,perf:50,yrs:0,kind:'fulltime',coworkers:[]}")
    until(page, "offer")
    assert "<b>Cook</b>" in page.inner_text("#ev")
    choose(page, 1)
    page.wait_for_function("state.job&&state.job.t==='Jr. Wedding Planner'")
    page.evaluate(CLEAN)

    # weak marks overall, strong at PE
    graduate(page, {**LOW, "PE": 80}, 20)
    until(page, "offer")
    choose(page, 0)
    page.wait_for_function("state.job&&state.job.t==='Probationary Firefighter'")
    page.evaluate(CLEAN)

    # weak at everything: classes that lift the school grade universities look at
    graduate(page, LOW, 20)
    until(page, "offer")
    g = page.evaluate("[state.hsGrades,state.stats.Smarts]")
    choose(page, 1)
    assert page.evaluate("[state.hsGrades,state.stats.Smarts]") == [g[0] + 10, min(100, g[1] + 5)]
    page.evaluate(CLEAN)

    # a crowded year can use up the event budget and swallow the game's graduation card: the offer still comes
    graduate(page, HIGH, prep="state.flCardBudget={age:18,max:3,n:99}", after=None)
    until(page, "offer")
    choose(page, 2)
    assert page.evaluate("state.job") is None and page.evaluate("state.blTranscript.offer") == "none"
    page.evaluate(CLEAN)

    # dropping out keeps the marks but earns no offer
    school(page, 16, 60)
    page.evaluate("()=>{saveLife();schoolAction('drop')}")
    page.wait_for_function("state.blTranscript&&state.blTranscript.graduated===false")
    assert not [r for r in quiet(page, 4000) if "offer" in r.lower()]
    assert page.errors == []


def test_1800s(page):
    page.evaluate("()=>{state.era='1800s';state.birthYear=1840}")
    school(page, 15, 60)
    open_study(page)
    text = page.inner_text("#sList")
    assert "Arithmetic" in text and "Drill" in text
    page.click("[data-bl-subject=Math]")
    page.wait_for_selector(".notice-wrap")
    assert "Arithmetic" in page.inner_text(".notice-wrap")
    page.evaluate(CLEAN)
    graduate(page, dict(HIGH, English=99), after=None)
    seen = until(page, "Graduation")
    page.locator("#ev button", has_text="Take some time off").click()
    until(page, "offer")
    text = page.inner_text("#ev")
    assert "Reading & Writing" in text and "scholarship" not in text.lower()
    assert not page.evaluate("isModernText(document.getElementById('ev').innerText)")
    choose(page, 0)
    page.wait_for_function("state.appr&&state.job&&state.job.t==='Apprentice Printer'")
    assert page.evaluate("state.appr.trade") == "Printer"
    assert page.errors == []


def test_small_phone_layout(make_page):
    pg = make_page(320, 568, 15)
    school(pg, 15, 60)
    open_study(pg)
    assert pg.evaluate("sList.scrollWidth<=sList.clientWidth+1")
    pg.locator("[data-bl-subject=PE]").scroll_into_view_if_needed()
    pg.click("[data-bl-subject=PE]")
    pg.wait_for_selector(".notice-wrap")
    assert pg.evaluate("state.school.blSubjects.studied.PE") == 1
    assert pg.errors == []
