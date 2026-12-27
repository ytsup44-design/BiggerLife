import pytest
PREP = """()=>{const o={first:'Lina',last:'K',g:'f',look:randomLook('f',24),ageOffset:0,rel:50,main:true};state.lovers=[o];state.exes=[{...o}];
 state.family.push({first:'Bo',last:'K',g:'m',kind:'child',look:randomLook('m',1),ageOffset:-state.age,rel:60});
 state.school={name:'Oak School',level:'High School',classmates:[{first:'Max',last:'P',g:'m',look:randomLook('m',15),rel:40}]};state.job={t:'Chef',emp:'Bistro',perf:50}}"""
ARGS = {"graduate": "'I graduated from Oak School!'", "promoted": "'I was promoted to Boss!'", "lover": "state.lovers[0]", "engaged": "state.lovers[0]", "wedding": "state.lovers[0]", "breakup": "state.exes[0]", "child": "state.family.at(-1)"}

@pytest.fixture
def show(make_page):
    return make_page(scenes=True)

def finish(pg):
    for _ in range(12):
        if not pg.locator("#blCinema").count(): return
        pg.evaluate("()=>{const c=document.getElementById('blCinema');(c?.querySelector('.bl-choices button')||c)?.click()}"); pg.wait_for_timeout(350)

def test_all_scenes_play_to_the_end(show):
    finish(show); show.evaluate("BL.cinema.setEnabled(false)"); show.evaluate(PREP); show.wait_for_timeout(300)
    keys = show.evaluate("Object.keys(BL.moments)")
    assert len(keys) >= 18
    for k in keys:
        show.evaluate(f"()=>{{window.done=0;BL.cinema.play({{key:'{k}',...BL.moments['{k}']({ARGS.get(k, '')})}}).then(()=>window.done=1)}}")
        show.wait_for_timeout(750)
        if k == "born":
            for _ in range(20):
                if show.locator(".bl-far").count(): break
                show.evaluate("document.getElementById('blCinema')?.click()"); show.wait_for_timeout(400)
            show.wait_for_timeout(500)
        assert show.evaluate("document.querySelector('.bl-far').complete && document.querySelector('.bl-far').naturalWidth>0"), k
        for _ in range(12):
            if show.evaluate("window.done"): break
            show.evaluate("()=>{const c=document.getElementById('blCinema');if(c)(c.querySelector('.bl-choices button')||c).click()}"); show.wait_for_timeout(300)
        assert show.evaluate("window.done") == 1, k
    assert show.errors == []

def test_choice_changes_the_relationship(show):
    finish(show); show.evaluate("BL.cinema.setEnabled(false)"); show.evaluate(PREP); show.wait_for_timeout(300)
    show.evaluate("void BL.cinema.play({key:'lover',...BL.moments.lover(state.lovers[0])})"); show.wait_for_timeout(800)
    show.click(".bl-skip"); show.wait_for_timeout(300)
    show.get_by_text("It was fine, I guess").click(); show.wait_for_timeout(300)
    assert show.evaluate("state.lovers[0].rel") == 42

def test_new_job_triggers_scene_after_popups(show):
    finish(show)
    show.evaluate("()=>{document.getElementById('evWrap').classList.add('open');state.job={t:'Chef',emp:'Bistro',perf:50};say('I got a job as a Chef at Bistro.')}"); show.wait_for_timeout(900)
    assert show.locator("#blCinema").count() == 0
    show.evaluate("document.getElementById('evWrap').classList.remove('open')"); show.wait_for_timeout(1200)
    assert show.locator("#blCinema").get_attribute("data-scene") == "job"

def test_switch_off_in_main_menu(show):
    show.evaluate("openMainMenu()"); show.wait_for_timeout(500)
    show.evaluate("document.getElementById('blSceneRow').click()")
    assert show.evaluate("BL.cinema.enabled()") is False
