STEP = """()=>{
  const vis=b=>b.offsetParent&&!b.disabled;
  const c=document.getElementById('blCinema');
  if(c){const b=[...c.querySelectorAll('.bl-choices button')];(b[0]||c).click();return 'scene:'+c.dataset.scene}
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
