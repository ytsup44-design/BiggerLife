CLOSE = "()=>{['screen','evWrap','jmWrap','hlWrap'].forEach(i=>document.getElementById(i).classList.remove('open'));document.querySelectorAll('.notice-wrap,.ll-fl').forEach(e=>e.remove());document.getElementById('toast').classList.remove('show')}"

def test_live_from_birth_no_page_errors(make_page):
    pg = make_page(age=0)
    for i in range(45):
        pg.evaluate(CLOSE)
        pg.evaluate("state.stats.Health=100;document.getElementById('ageBtn').click()"); pg.wait_for_timeout(250)
        if i % 9 == 0:
            pg.evaluate("BL.tab('people')"); pg.wait_for_timeout(250); pg.evaluate("BL.tab('home')")
    assert pg.evaluate("state.age") >= 40 or pg.evaluate("state.dead")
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
