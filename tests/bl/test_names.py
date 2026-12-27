MAKE = """([c,n])=>{state.country=c; state.blNames=[]; const l=[]; for(let i=0;i<n;i++){const o=i%3?schoolPerson(20):makeLover({ages:[20,30]}); l.push([o.first,o.last,o.g,o.look.ethnicity,o.blFrom||''])} return l}"""

def test_strangers_are_named_after_where_they_come_from(page):
    r = page.evaluate(MAKE, ["ae", 240]); groups = {x[3] for x in r}; assert {"me", "sa", "sea"} <= groups, groups
    from_ = {x[4] for x in r}; assert len(from_ & {"in", "pk", "ph", "eg", "gb", "bd"}) >= 4, from_
    ok = page.evaluate("""l=>l.filter(([f,s,g])=>!Object.values(BL_NAMES).some(c=>c[g==='f'?1:0].split('|').includes(f)&&c[2].split('|').includes(s)))""", r); assert ok == [], ok[:5]
    jp = page.evaluate(MAKE, ["jp", 120]); own = page.evaluate("l=>l.filter(x=>BL_NAMES.jp[2].split('|').includes(x[1])).length", jp); assert own >= 100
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
    page.evaluate("()=>{state.age=24;state.birthYear=2000;BL.tab('home')}"); page.wait_for_timeout(1100); page.click("#blFlutter"); page.wait_for_timeout(400); assert page.locator("#blApp").count() == 1
    page.evaluate("()=>{document.querySelectorAll('.bl-sheet').forEach(e=>e.remove());BL.tab('people')}"); assert page.is_visible("#blPeople [data-act=flutter]")
    page.evaluate("()=>{state.age=16;BL.tab('home')}"); page.wait_for_timeout(1100); assert not page.is_visible("#blFlutter")
    assert page.errors == []
