import pytest
from test_stories import LIFE

OPEN = "BL.town.open()"
def town(page, age=30):
    page.evaluate(LIFE, [age, 75, 60]); page.evaluate(OPEN); page.wait_for_timeout(700)

def test_every_row_of_the_long_list_has_a_place(page):
    """The map must lose nothing: each row of the old list can be reached from some place, at every age."""
    for age in (0, 7, 15, 30, 70):
        page.evaluate("a=>{state.age=a; if(a<18) state.job=null; renderStats()}", age)
        page.evaluate(OPEN); page.wait_for_timeout(700)
        old = page.evaluate("""async()=>{BL.town.reading=true; openActivities(); await new Promise(r=>setTimeout(r,400));
          const k=r=>r.dataset.act||(r.dataset.era&&'era:'+r.dataset.era)||r.id||r.querySelector('b').textContent.trim();
          const all=[...sList.querySelectorAll('.row')].map(k), l=all.filter(x=>!((BL.townSwap||{})[x]||[]).some(n=>all.includes(n))); screen.classList.remove('open'); BL.town.reading=false; return l}""")
        page.evaluate(OPEN); page.wait_for_timeout(700)
        shown = page.evaluate("""()=>{const l=[]; for(const id of Object.keys(BL_TOWN.PLACES)){BL.town.enter(id); l.push(...[...document.querySelectorAll('#blTown [data-go]')].map(b=>b.dataset.go))} BL.town.back(); return l}""")
        assert old and set(old) == set(shown), (age, set(old) ^ set(shown))
    assert page.errors == []

def test_the_same_in_the_1800s(page):
    town(page); page.evaluate("()=>{state.birthYear=1840; state.era='1800s'; state.lovers=[]}")
    page.evaluate(OPEN); page.wait_for_timeout(700)
    assert page.evaluate("BL.town.picture()").startswith("town-old")
    assert not page.evaluate("BL.town.rows().some(r=>/Car|Director/.test(r.key))")
    assert page.evaluate("ERA_ACTS.every(e=>BL.town.rows().some(r=>r.key==='era:'+e.k))")
    assert page.errors == []

def test_tapping_opens_the_real_thing_and_back_returns_to_the_place(page):
    town(page); page.evaluate("BL.town.enter('hospital')"); page.click("#blTown [data-go=doctor]"); page.wait_for_timeout(600)
    assert page.is_visible("#screen") and page.inner_text("#sTitle") == "DOCTOR"
    page.evaluate("sBack.click()"); page.wait_for_timeout(900)
    assert page.evaluate("!screen.classList.contains('open') && BL.town.isOpen()")
    page.evaluate("BL.town.enter('church')"); page.click("#blTown [data-go=pray]"); page.wait_for_timeout(700)
    assert page.evaluate("!screen.classList.contains('open') && BL.popup()"), "a card opens without the long list behind it"
    assert page.errors == []

def test_every_row_does_something(page):
    page.evaluate("window.keepNotice=notice"); town(page); page.evaluate("notice=keepNotice"); bad = []
    for key in page.evaluate("BL.town.rows().filter(r=>!r.off).map(r=>r.key)"):
        page.evaluate(OPEN); page.wait_for_timeout(450)
        before = page.evaluate("document.querySelector('.phone').innerText.length+'|'+sTitle.textContent")
        page.evaluate("k=>BL.town.go(k)", key); page.wait_for_timeout(1100)
        r = page.evaluate("[BL.busy()||!!document.querySelector('.phone > *:last-child:not(#blTown):not(#blTabs)'), screen.classList.contains('open')&&sTitle.textContent==='ACTIVITIES', document.querySelector('.phone').classList.contains('bl-townpeek')]")
        after = page.evaluate("document.querySelector('.phone').innerText.length+'|'+sTitle.textContent")
        if r[1] or r[2] or (not r[0] and before == after): bad.append((key, r))
        page.evaluate("""()=>{for(const i of ['screen','evWrap','jmWrap','hlWrap'])document.getElementById(i).classList.remove('open'); document.querySelectorAll('.notice-wrap,.bl-sheet,#blCinema').forEach(e=>e.remove()); document.getElementById('toast').classList.remove('show'); BL.story.close(); BL.closeup.close&&BL.closeup.close()}""")
    assert not bad, bad
    assert page.errors == []

@pytest.mark.parametrize("size", [(390, 844), (320, 568), (844, 390)])
def test_pins_fit_and_can_be_tapped(make_page, size):
    page = make_page(*size); town(page)
    r = page.evaluate("""()=>{const m=document.querySelector('.bl-map').getBoundingClientRect(); return [...document.querySelectorAll('.bl-pin')].map(p=>{const b=p.getBoundingClientRect(), t=p.querySelector('b').getBoundingClientRect(); return [p.dataset.place,b.width,b.height,t.left-m.left,m.right-t.right,t.scrollWidth]})}""")
    assert len(r) == 23, len(r)
    for id, w, h, a, b, _ in r: assert w >= 44 and h >= 44 and a >= -1 and b >= -1, (id, w, h, a, b)
    assert page.evaluate("document.querySelector('.bl-townbody').scrollWidth<=document.querySelector('.bl-townbody').clientWidth")
    page.locator(".bl-pin[data-place=cafe] b").click(); assert page.is_visible("#blTown [data-go=love]")
    assert page.errors == []

def test_all_pictures_have_every_place(page):
    r = page.evaluate("Object.entries(BL_TOWN.PINS).map(([k,l])=>[k,Object.keys(BL_TOWN.PLACES).filter(p=>!l.some(x=>x[0]===p))])")
    assert len(r) == 8
    for k, missing in r: assert set(missing) <= ({"zoo", "school"} if "old" in k else set()), (k, missing)
    for bg in page.evaluate("async()=>{const l=[...new Set([...Object.keys(BL_TOWN.PLACES).map(BL.town.bg).map(b=>'scene-'+b),...Object.keys(BL_TOWN.PINS)])],bad=[]; for(const b of l) if(!(await fetch('bl/'+b+'.webp')).ok) bad.push(b); return bad}"): assert False, bg

def test_moments_are_sound(page):
    r = page.evaluate("""()=>{const T=BL.story,bad=[],known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/, seen=new Set();
      const one=(id,text,cs)=>{ if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(cs.length<2) bad.push(id+' too few'); if(text.length>260) bad.push(id+' long');
        cs.forEach(c=>{ if(!c[2]||!c[3]) bad.push(id+' empty'); if(c[1]&&!c[4]) bad.push(id+' no other ending '+c[0]); if(c[1]&&!/^(~(sweet|tease|honest|bold)|[LSHFKTPC])\\.\\d+$/.test(c[1])) bad.push(id+' check '+c[1]);
          [c[3],c[5]].filter(Boolean).forEach(f=>f.split(' ').forEach(x=>{const m=x.match(/^([a-z]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]]||BL.school.SKILL[m[1]])) bad.push(id+' fx '+x)})) }) };
      for(const [p,l] of Object.entries(BL_TOWN.MOMENTS)){ if(l.length<2) bad.push(p); l.forEach(([k,a,w,t,c])=>one(p+'.'+k,t,c)) } BL_TOWN.EVENTS.forEach(([k,p,n,t,c])=>one(k,t,c)); return bad}""")
    assert r == []

def test_looking_around_costs_an_outing_and_does_not_repeat(page):
    town(page); page.evaluate("()=>{state.stats.Happiness=40}")
    seen = []
    for _ in range(3):
        page.evaluate("BL.town.enter('park')"); page.click("#blTown [data-story=look]"); page.wait_for_timeout(200)
        seen.append(page.inner_text("#blStory .bl-schoolcard p"))
        page.locator("#blStory .bl-schoolacts button").first.click(); page.wait_for_timeout(1900); page.locator("#blStory [data-story=next]").click(); page.wait_for_timeout(300)
    assert len(set(seen)) == 3 and page.evaluate("BL.town.data().left") == 5
    assert page.locator("#blTown [data-story=look]").is_disabled()
    page.evaluate("()=>{state.age++; BL.town.data()}"); assert page.evaluate("BL.town.data().left") == 8
    assert page.errors == []

def test_needs_you_shows_what_is_waiting(page):
    town(page)
    page.evaluate("""()=>{state.stats.Health=20; const p=BL.people.list().find(p=>p.kind==='parent'); p.obj.seenAt=state.age-4; window.who=p.name; BL.town.back()}""")
    ids = page.evaluate("BL.town.needs().map(n=>n.id)")
    assert ids[0] == "health" and any(i.startswith("miss.") for i in ids), ids
    page.click("#blTown [data-need=health]"); assert page.is_visible("#blTown [data-go=doctor]")
    page.evaluate("BL.town.needs().find(n=>n.id.startsWith('miss.')).go()"); page.wait_for_timeout(500)
    assert page.evaluate("!!BL.closeup.current()")
    page.evaluate("BL.tab('home')"); page.wait_for_timeout(1500); assert page.locator("#blTabs [data-bl=town] i").count() == 1
    assert page.errors == []

def test_small_children_cannot_walk_into_the_casino(page):
    page.evaluate("()=>{state.age=6;renderStats()}"); page.evaluate(OPEN); page.wait_for_timeout(600)
    page.locator(".bl-pin[data-place=casino]").click(force=True); assert page.locator(".bl-map").count() == 1
    assert "18" in page.inner_text(".bl-pin[data-place=casino]")
    assert page.errors == []

def test_the_cemetery_remembers(page):
    town(page); page.evaluate("()=>{const p=BL.people.list().find(p=>p.kind==='parent'); p.obj.dead=true; p.obj.diedAt=state.age-1; p.obj.diedAge=61; BL.town.enter('grave')}")
    b = page.locator("#blTown [data-lost]"); assert b.count() >= 1
    b.first.click(); page.wait_for_timeout(300); assert "{n}" not in page.inner_text("#blStory")
    page.locator("#blStory .bl-schoolacts button").first.click(); page.wait_for_timeout(1900); page.locator("#blStory [data-story=next]").click(); page.wait_for_timeout(300)
    assert page.locator("#blTown [data-lost]").first.is_disabled() and page.locator("#blTown [data-story=surrender]").count() == 1
    assert page.errors == []

def test_events_and_the_full_list(page):
    town(page); page.evaluate("()=>{BL.town.data().event='fair'; BL.town.back()}")
    assert "event" in page.get_attribute(".bl-pin[data-place=park]", "class")
    page.evaluate("BL.town.visitEvent()"); assert page.locator("#blStory .bl-schoolacts button").count() == 3
    page.evaluate("BL.story.close(); BL.town.open()"); page.click("#blTown [data-story=list]"); page.wait_for_timeout(500)
    assert page.is_visible("#screen .row[data-act=doctor]") and page.locator(".bl-townbar").count() == 1
    page.evaluate("sBack.click()"); assert page.is_visible(".bl-map")
    page.click("#blTabs [data-bl=home]"); assert page.locator("#blTown").count() == 0
    assert page.errors == []

def test_a_loan_is_paid_back_or_talked_about(page):
    town(page); page.evaluate("()=>{state.job=null;state.money=100; BL.town.enter('bank')}"); page.click("#blTown [data-go=loan]"); page.wait_for_timeout(400)
    page.click("#blStory [data-story=loan-medium]"); r = page.evaluate("[state.money, state.blLoan.sum, state.blLoan.left, state.blLoan.per]")
    assert r[0] == 100 + r[1] and r[2] > r[1] and r[3] * 5 >= r[2]
    page.evaluate("()=>{state.money=1e6; for(let i=0;i<5;i++) BL.town.loan.year()}"); assert page.evaluate("!state.blLoan && state.money<1e6")
    page.evaluate("()=>{BL.town.loan.take(1000); state.money=0; BL.meet.calm=f=>f(); BL.town.loan.year(); BL.town.loan.year()}")
    assert page.locator("#blStory .bl-schoolacts button").count() == 3; page.locator("#blStory [data-story=choice-1]").click(); page.wait_for_timeout(300)
    assert page.evaluate("state.blLoan.missed") == 0 and any(i == "loan" for i in page.evaluate("BL.town.needs().map(n=>n.id)"))
    assert page.errors == []

def test_a_day_outside(page):
    town(page); page.evaluate("BL.town.enter('park')"); page.click("#blTown [data-go=actOutdoor]"); page.wait_for_timeout(400)
    page.locator("#blStory [data-story^=with-]").nth(1).click(); assert page.locator("#blStory [data-story^=out-]").count() == 8
    page.click("#blStory [data-story=out-camp]"); page.locator("#blStory [data-story=choice-1]").click(); page.wait_for_timeout(300); page.click("#blStory [data-story=next]")
    assert page.locator("#blStory [data-story=out-camp]").is_disabled() and page.evaluate("BL.town.data().left") == 7
    assert page.evaluate("BL.people.list().some(p=>(p.obj.blNpc&&JSON.stringify(p.obj.blNpc).includes('camping'))||JSON.stringify(p.obj).includes('camping'))")
    assert page.errors == []

def test_making_a_film(page):
    town(page); page.evaluate("BL.town.enter('cinema')"); page.click("#blTown [data-go=actDirector]"); page.wait_for_timeout(400)
    assert page.locator("#blStory [data-story=b-huge]").is_disabled()
    page.click("#blStory [data-story=g-horror]"); page.locator("#blStory [data-story^=lead-]").nth(1).click(); page.click("#blStory [data-story=b-small]"); before = page.evaluate("state.money"); page.click("#blStory [data-story=action]")
    for _ in range(2):
        t = page.inner_text("#blStory"); assert "{" not in t and "undefined" not in t; page.locator("#blStory [data-story^=choice-]").first.click(); page.wait_for_timeout(300); page.click("#blStory [data-story=next]")
    assert "/100" in page.inner_text("#blStory") and page.evaluate("state.money") != before; page.click("#blStory [data-story=next]")
    assert page.locator("#blStory [data-story=action]").count() == 0 and page.evaluate("state.blFilms.list.length") == 1
    r = page.evaluate("()=>{const F=BL.town.film,a=(b,p)=>{let s=0;for(let i=0;i<200;i++)s+=F.score({g:'love',b,t:'x'},p);return s/200};return [a('small',0),a('small',36)]}")
    assert r[1] > r[0] + 25, "what you do on the set decides how good the film gets"
    assert page.errors == []
