MAKE = """([c,n])=>{state.country=c; state.blNames=[]; const l=[]; for(let i=0;i<n;i++){const o=i%3?schoolPerson(20):makeLover({ages:[20,30]}); l.push([o.first,o.last,o.g,o.look.ethnicity,o.blFrom||''])} return l}"""

def test_strangers_are_named_after_where_they_come_from(page):
    r = page.evaluate(MAKE, ["ae", 240]); near = [x for x in r if not x[4]]; assert len(near) >= 185, len(near)
    assert {x[3] for x in near} == {"me"} and len({x[4] for x in r}) >= 3
    ok = page.evaluate("""l=>l.filter(([f,s,g])=>!Object.values(BL_NAMES).some(c=>c[g==='f'?1:0].split('|').includes(f)&&c[2].split('|').includes(s)))""", r); assert ok == [], ok[:5]
    jp = page.evaluate(MAKE, ["jp", 120]); own = page.evaluate("l=>l.filter(x=>BL_NAMES.jp[2].split('|').includes(x[1])).length", jp); assert own >= 100
    for c in ("br", "pl", "ng", "kr", "tr", "se"):
        r = page.evaluate(MAKE, [c, 100]); assert len([x for x in r if not x[4]]) >= 86, c
    assert page.errors == []

def test_first_names_do_not_repeat_early(page):
    r = page.evaluate(MAKE, ["br", 60]); assert len({x[0] for x in r}) >= 58

def test_your_family_has_names_from_your_country(page):
    r = page.evaluate("""()=>{const out={}; for(const c of ['ae','in','de','ng','jp']){state.country=c; const l=[]; for(let i=0;i<20;i++) l.push([uname('m'), blLast()]); out[c]=l.every(([f,s])=>BL_NAMES[BL.names.culture(c)][0].includes(f)&&BL_NAMES[BL.names.culture(c)][2].includes(s))} state.country='ae'; out.look=Array.from({length:12},()=>randomLook('m',30).ethnicity); return out}""")
    assert all(r[c] for c in ("ae", "in", "de", "ng", "jp")) and set(r["look"]) == {"me"}, r

def test_every_country_has_names(page):
    r = page.evaluate("""()=>Object.keys(COUNTRIES).filter(c=>{const p=BL_NAMES[BL.names.culture(c)]; return !p||p[0].split('|').length<14||p[2].split('|').length<14})"""); assert r == [], r
    us = page.evaluate("Object.keys(COUNTRIES).filter(c=>BL.names.culture(c)==='us')"); assert set(us) <= {"us", "pr", "gu", "il"}, us

def test_the_dating_app_is_easy_to_find(page):
    page.evaluate("()=>{state.age=24;state.birthYear=2000;BL.tab('home')}"); page.wait_for_timeout(1100); page.click("#blPhoneBtn"); page.click("[data-story=app-flutter]"); page.wait_for_timeout(400); assert page.locator("#blApp").count() == 1
    page.evaluate("()=>{document.querySelectorAll('.bl-sheet').forEach(e=>e.remove());BL.tab('people')}"); page.click("[data-do=menu]"); assert page.is_visible("#blPeople [data-act=flutter]")
    page.evaluate("()=>{state.age=16;BL.tab('home')}"); page.wait_for_timeout(1100); page.click("#blPhoneBtn"); assert page.locator("[data-story=app-flutter]").count() == 0
    assert page.errors == []

REGION = """([c,t])=>{state.country=c;state.city=t;state.blNames=[];const own=new Set([BL.names.culture(c),BL.names.local(),...Object.keys(BL_REGIONS.of).filter(k=>BL_REGIONS.of[k]===c)]);const l=[];for(let i=0;i<40;i++)l.push([uname(i%2?'f':'m'),ulast(),i%2]);return [BL.names.local(),l.every(([f,s,w])=>BL_NAMES[BL.names.local()][w].split('|').includes(f)&&BL_NAMES[BL.names.local()][2].split('|').includes(s))]}"""

def test_names_belong_to_the_city(page):
    for c, t, k in [("in", "Chennai", "r_ta"), ("in", "Kolkata", "r_bn"), ("ng", "Kano", "r_ha"), ("be", "Ghent", "r_vl"), ("ca", "Quebec City", "r_qc"), ("gb", "Glasgow", "r_sc"), ("ad", "Encamp", "r_ct"), ("jp", "Tokyo", "jp"), ("my", "Ipoh", "r_ms")]:
        assert page.evaluate(REGION, [c, t]) == [k, True], (c, t)

def test_you_are_born_with_a_name_from_home(page):
    r = page.evaluate("()=>[...'ad in ng jp br de'.split(' ')].map(c=>{const city=(CITIES[c]||[''])[0],b=BL.names.born('f',c,city),k=BL.names.local(c,city);return BL_NAMES[k][1].split('|').includes(b.first)&&BL_NAMES[k][2].split('|').includes(b.last)})"); assert all(r)
    r = page.evaluate("()=>{state.age=0;state.blNamed=0;state.country='in';state.city='Chennai';state.first='Olaf';state.parents[0].first='Bob';const k=typeof PICK;BL.names.birth();return [state.first,state.parents.map(p=>p.first)]}"); assert r[0] != "Olaf" and r[1][0] != "Bob", r
