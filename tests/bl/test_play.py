STEP = """()=>{
  const vis=b=>b.offsetParent&&!b.disabled;
  const c=document.getElementById('blCinema');
  if(c){const b=[...c.querySelectorAll('.bl-choices button')];(b[0]||c).click();return 'scene:'+c.dataset.scene}
  const st=document.getElementById('blStory');
  if(st&&!document.querySelector('.notice-wrap,#evWrap.open')){const q=s=>[...st.querySelectorAll(s)].filter(vis);const nx=q('[data-story=next]')[0]||q('[data-story=skipgame]')[0];const b=q('.bl-schoolbody button');const x=nx||b[Math.floor(Math.random()*b.length)];x?x.click():BL.story.close();return 'story:'+st.querySelector('h2').textContent}
  const n=document.querySelector('.notice-wrap'); if(n){n.click();return 'notice'}
  for(const id of ['evWrap','jmWrap','hlWrap']){const w=document.getElementById(id);if(w.classList.contains('open')){
    const b=[...w.querySelectorAll('button,.jm-x')].filter(vis);const x=b[Math.floor(Math.random()*b.length)];x?x.click():w.classList.remove('open');return id}}
  const t=document.querySelector('#toast.show button');if(t){t.click();return 'toast'}
  const sc=document.getElementById('screen');if(sc.classList.contains('open'))sc.classList.remove('open');
  if(popupQueue.length)return 'queue';
  if(state.dead)return 'dead';
  state.stats.Health=100;state.prison=null;document.getElementById('ageBtn').click();return 'age'}"""

def test_live_from_birth_no_page_errors(make_page):
    pg = make_page(age=0, scenes=True)
    seen = set()
    for i in range(900):
        r = pg.evaluate(STEP); seen.add(r); pg.wait_for_timeout(110)
        if i % 60 == 0:
            pg.evaluate("BL.tab('people')"); pg.wait_for_timeout(200); pg.evaluate("BL.tab('home')")
        if r == "dead" or pg.evaluate("state.age") >= 45: break
    print(sorted(seen), pg.evaluate("state.age"))
    assert pg.evaluate("state.age") >= 30 or pg.evaluate("state.dead")
    assert {"scene:born", "scene:steps", "scene:school", "scene:graduate"} <= seen
    assert pg.errors == []

def test_death_screen_not_covered(page):
    page.evaluate("BL.tab('people')")
    page.evaluate("die('old age')"); page.wait_for_timeout(6000)
    assert page.evaluate("state.dead")
    hit = page.evaluate("(()=>{const e=document.elementFromPoint(195,300);return !!e.closest('#deathWrap,#evWrap,.notice-wrap,#blood')})()")
    assert hit

def test_save_reload_keeps_life(page):
    page.evaluate("state.friends.push({first:'Keeper',last:'K',g:'m',look:randomLook('m',24),ageOffset:0,rel:90}); saveLife()"); page.wait_for_timeout(1500)
    page.reload(); page.wait_for_timeout(7000)
    assert page.evaluate("state.age") == 24
    page.evaluate("BL.tab('people')"); page.wait_for_timeout(500)
    assert "Keeper" in page.inner_text(".bl-ground")
    assert page.errors == []

def test_grown_up_lives_with_love_stories(make_page):
    """three adult lives, choosing at random: no errors, nothing gets stuck, and stories come at a calm pace"""
    pg = make_page(age=20); pg.evaluate("()=>{BL.meet.calm=async f=>{while(document.querySelector('#blStory')||popupQueue.length||document.querySelector('#evWrap.open,.notice-wrap'))await new Promise(r=>setTimeout(r,60));f()};const p=BL.meet.make();addLover(p.obj)}")
    seen, ages, last, same = [], set(), None, 0
    for _ in range(2600):
        r = pg.evaluate(STEP); a = pg.evaluate("state.age"); pg.wait_for_timeout(45)
        if r.startswith("story:") and (r, a) != last: seen.append((a, r[6:]))
        same = same + 1 if (r, a) == last else 0; last = (r, a); assert same < 120, last
        if r == "dead" or a >= 72: break
    print(len(set(seen)), pg.evaluate("state.age"), sorted(set(seen))); assert pg.evaluate("state.age") >= 45; assert pg.errors == [], pg.errors[:3]
    assert len({t for _, t in seen}) >= 6


def test_a_whole_working_life(make_page):
    """From the first job to the last party, opening Work every single year and doing something random there."""
    pg = make_page(age=20)
    pg.evaluate("()=>{state.stats.Smarts=80;hireJob(JOB_DATA.fulltime.find(j=>j.t==='Cashier'),'fulltime','Good Monday')}")
    worked = 0
    for _ in range(44):
        a = pg.evaluate("state.age")
        for k in range(130):
            pg.evaluate("Object.assign(state.stats,{Health:95,Happiness:80});state.money=Math.max(state.money,20000);state.prison=null;state.jail=null;if(document.querySelector('#blStory.work'))BL.story.close()"); pg.evaluate(STEP if k % 25 else 'BL.story.close()')   # menus can lead round in circles
            if not pg.evaluate("BL.busy()||popupQueue.length"): pg.evaluate("document.getElementById('ageBtn').click()")
            if pg.evaluate("state.age") > a or pg.evaluate("!!state.dead"): break
            pg.wait_for_timeout(60)
        if pg.evaluate("!!state.dead"): break
        assert pg.evaluate("state.age") > a, pg.evaluate("[state.age,state.prison,BL.busy(),popupQueue.length,...[...document.querySelectorAll('#blStory,#blCinema,.open,.notice-wrap,.bl-sheet,#blClose:not([hidden]),#ios')].map(e=>(e.id||e.className)+':'+e.innerText.slice(0,90))]")
        for _ in range(12): pg.evaluate("BL.busy()") and pg.evaluate(STEP); pg.wait_for_timeout(20)
        pg.evaluate("()=>{BL.story.close();document.querySelectorAll('.open').forEach(e=>e.classList.remove('open'));if(BL.work.enter()&&BL.work.on())window.__w=(window.__w||0)+1}")
        for _ in range(22):
            pg.evaluate("""()=>{const r=document.querySelector('#blStory');if(!r)return;const n=r.querySelector('[data-story=next],[data-story=skipgame]');if(n)return n.click();const l=[...r.querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent&&!/^(papers|jobs|findjob|hunt|leave|sell|back)$/.test(b.dataset.story||'')&&!b.closest('.bl-pupil'));l.length?l[Math.floor(Math.random()*l.length)].click():BL.story.close()}"""); pg.wait_for_timeout(12)
        worked = pg.evaluate("window.__w||0")
        assert not pg.errors, pg.errors[:3]
    assert worked >= 8 and pg.evaluate("Number.isFinite(state.money)&&!/undefined|NaN|\\{n\\}/.test(document.getElementById('log').innerText)")
    print("years at work", worked, pg.evaluate("[state.age,state.job&&state.job.t,(state.blPast||[]).map(x=>x.t+'@'+x.emp)]"))
