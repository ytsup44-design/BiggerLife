import pytest
SET = """()=>{if(BL.lift)BL.lift.quiet=1;state.money=90000;const mk=(first,g,age)=>({first,last:'Test',g,look:randomLook(g,age),ageOffset:age-state.age,rel:80});
 const g=PG()==='m'?'f':'m';
 state.lovers=[{...mk('Lina',g,24),main:true,since:20}];state.exes=[{...mk('Exie',g,25),rel:0}];state.friends=[{...mk('Fred',g,24),sexuality:'Straight'}];
 state.family=[{...mk('Cuz',g,24),kind:'cousin'},{...mk('Sis',g,24),kind:'sibling'}];
 state.job={t:'Chef',emp:'Bistro',perf:50,coworkers:[{first:'Cora',last:'W',g,look:randomLook(g,30),age:30,rel:60,role:'Chef',sexuality:'Straight'}],boss:{first:'Bo',last:'S',g,look:randomLook(g,50),age:50,rel:50,sexuality:'Straight'}};
 state.biz=[{t:'x',type:Object.keys(BIZ)[0],name:'Shop',pay:'fair',n:2,crew:[{first:'Emp',last:'L',g,look:randomLook(g,28),born:bizYear()-28,rel:60,sexuality:'Straight'},{first:'Young',last:'L',g,look:randomLook(g,17),born:bizYear()-17,rel:60}]}];
 state.age=24;window.who=k=>[...BL.people.list(),...BL.people.work()].find(p=>p.obj.first===k)}"""

@pytest.fixture
def life(page):
    page.evaluate(SET); return page

def test_only_adults_and_never_family(life):
    can = life.evaluate("Object.fromEntries(['Lina','Exie','Fred','Cuz','Sis','Cora','Bo','Emp','Young'].map(k=>{const p=who(k);return [k,!!p&&BL.love.can(p)]}))")
    assert can == {"Lina": True, "Exie": True, "Fred": True, "Cuz": False, "Sis": False, "Cora": True, "Bo": True, "Emp": True, "Young": False}
    teen = life.evaluate("()=>{state.age=17;const ids=Object.keys(BL.social.ACTIONS).filter(i=>BL.social.ACTIONS[i].love);const r=[...BL.people.list(),...BL.people.work()].some(p=>BL.love.can(p)||ids.some(i=>BL.social.can(p,i)));state.age=24;return r}")
    assert teen is False
    minor = life.evaluate("()=>{const p={...who('Lina'),age:17};return BL.love.can(p)||BL.social.can(p,'kiss')||BL.flirt.can(p)||BL.dates.can(p)}")
    assert minor is False
    parent = life.evaluate("BL.people.list().filter(p=>p.kind==='parent').some(p=>BL.social.can(p,'kiss')||BL.flirt.can(p)||BL.dates.can(p)||BL.love.can(p))")
    assert parent is False

def test_no_is_an_answer(life):
    r = life.evaluate("""()=>{const p=who('Lina');const plan={place:'home',touches:[],outfit:'casual',safe:true};const m=Math.random;Math.random=()=>0.999;
      const rel=p.obj.rel,a=BL.love.ask(p,plan);Math.random=m;return {ok:a.ok,line:!!a.line,same:p.obj.rel===rel,night:p.obj.blNights||0}}""")
    assert r == {"ok": False, "line": True, "same": True, "night": 0}
    e = life.evaluate("()=>{const p=who('Emp');const m=Math.random;Math.random=()=>0.999;BL.love.ask(p,{place:'home',touches:[],outfit:'casual',safe:true});Math.random=m;return state.biz[0].crew.includes(p.obj)}")
    assert e is True

def test_not_attracted_always_declines(life):
    assert life.evaluate("()=>{const p=who('Fred');p.obj.sexuality='Gay';return [BL.love.chance(p,{place:'hotel',touches:['dinner'],outfit:'casual'}),BL.social.chance(p,'kiss')]}") == [0, 0]

def test_words_differ_by_person(life):
    lines = life.evaluate("""()=>['Lina','Exie','Fred','Cora','Bo','Emp'].map(k=>BL.love.scene(who(k),{place:'home',touches:[],outfit:'casual',safe:true}).beats.map(b=>b.say).join('|'))""")
    assert len(set(lines)) == 6

def test_every_scene_plays(life):
    life.evaluate("localStorage.removeItem('biggerlife-scenes-off');BL.cinema.queue=()=>{}")
    for k in ["Lina", "Exie", "Fred", "Cora", "Bo", "Emp"]:
        life.evaluate("k=>{window.done=0;const p=who(k);BL.cinema.play({...BL.love.scene(p,{place:'home',touches:[],outfit:'casual',safe:true}),choice:BL.love.morning(p)}).then(()=>window.done=1)}", k)
        life.wait_for_timeout(700)
        for _ in range(130):
            if life.evaluate("window.done"): break
            life.evaluate("()=>{const c=document.getElementById('blCinema');if(c)(c.querySelector('.bl-choices button')||c).click()}"); life.wait_for_timeout(180)
        assert life.evaluate("window.done") == 1, k
    assert life.errors == []

def test_after_a_night(life):
    r = life.evaluate("""()=>{const p=who('Cora');BL.love.after(p,{place:'home',touches:[],outfit:'casual',safe:true});
      return {mem:p.obj.blMem.length,n:p.obj.blNights,secrets:state.blSecrets.list.map(s=>[s.with,s.of,s.big])}}""")
    assert r == {"mem": 1, "n": 1, "secrets": [["Cora W", "Lina Test", True]]}
    none = life.evaluate("()=>{state.blSecrets=null;BL.love.after(who('Lina'),{place:'home',touches:[],outfit:'casual',safe:true});return !state.blSecrets}")
    assert none

def test_found_out_once_and_choices_matter(life):
    life.evaluate("()=>{BL.rich.film=(l,d)=>d();BL.social.cheat(who('Cora'),true);BL.social.discover(state.blSecrets.list[0],state.lovers[0])}"); life.wait_for_timeout(500)
    assert life.evaluate("[state.blSecrets.list.length, state.lovers[0].rel]") == [0, 50]
    life.evaluate("Math.random=()=>0.01")
    for _ in range(12):
        if life.evaluate("!!state.lovers[0]?.blOut||!state.lovers.length"): break
        life.evaluate("()=>{const b=document.querySelector('#blStory [data-story=choice-0],#blStory [data-story=next]');b&&b.click()}"); life.wait_for_timeout(250)
    assert life.evaluate("!state.lovers.length||(state.lovers[0].blAgain===1&&!!state.lovers[0].blOut)")
    assert life.errors == []

def test_repeats_stop_paying(life):
    gains = life.evaluate("()=>{Math.random=()=>0.01;const p=who('Lina');p.obj.rel=40;return [1,2,3,4,5].map(()=>{const b=p.obj.rel;BL.social.act(p,'hug');return p.obj.rel-b})}")
    assert gains[0] > gains[1] >= gains[2] and gains[3:] == [0, 0]

def test_ex_back_together_moves_them(life):
    life.evaluate("()=>{Math.random=()=>0.001;state.lovers=[];const p=who('Exie');p.obj.rel=80;BL.social.act(p,'reunite')}")
    assert life.evaluate("[state.exes.length, state.lovers.map(l=>l.first)]") == [0, ["Exie"]]

def test_card_flow_and_refusal(life):
    life.evaluate("BL.tab('people')"); life.wait_for_timeout(700)
    life.click("[data-key='lover:0']"); life.wait_for_timeout(600)
    life.click("[data-tab=love]"); life.evaluate("window.r0=Math.random;Math.random=()=>0.999")
    life.click("[data-do=makelove]"); life.click("[data-do=len-normal]"); life.click("[data-do=place-home]"); life.click("[data-do=outfit-cozy]"); life.click("[data-do=touch-music]"); life.click("[data-do=ask]")
    if life.locator("[data-do=safe]").count(): life.click("[data-do=safe]")
    life.wait_for_timeout(400); life.click("[data-do=respect]"); life.wait_for_timeout(300)
    assert "weird" in life.inner_text(".bl-stage")
    life.evaluate("Math.random=window.r0")

def test_strangers_and_exes_and_work_open(life):
    life.evaluate("BL.tab('people')"); life.wait_for_timeout(500)
    life.click("[data-f=side]"); life.click("[data-key='ex:0'] .bl-name"); life.wait_for_timeout(500)
    assert "Ex," in life.inner_text(".bl-card"); life.click(".bl-card .bl-x")
    life.click("[data-f=work]"); life.wait_for_timeout(300); assert life.locator(".bl-person:not([data-key=me])").count() == 4
    life.click("[data-key='employee:0-0']"); life.wait_for_timeout(500); assert "Your employee" in life.inner_text(".bl-card"); life.click(".bl-card .bl-x")
    life.click("[data-f=love]"); life.click("[data-do=menu]"); life.click("[data-act=meet]"); life.wait_for_timeout(700)
    assert "Someone new" in life.inner_text(".bl-card")
    assert life.errors == []

def test_card_fits_small_phone(make_page):
    pg = make_page(320, 568); pg.evaluate(SET); pg.evaluate("BL.tab('people')"); pg.wait_for_timeout(700)
    pg.click("[data-key='lover:0']"); pg.wait_for_timeout(700); pg.click("[data-tab=love]")
    assert pg.evaluate("(()=>{const c=document.querySelector('.bl-card');return c.scrollWidth<=c.clientWidth+1&&c.getBoundingClientRect().right<=320})()")
    pg.locator("[data-do=makelove]").scroll_into_view_if_needed(); pg.click("[data-do=makelove]"); pg.click("[data-do=len-normal]")
    assert pg.locator("[data-do=place-home]").is_visible()

def test_someone_elses_spouse_does_not_become_yours(life):
    r = life.evaluate("()=>{state.lovers=[];const f=who('Fred');f.obj.married=true;BL.love.promote(f);BL.love.promote(who('Fred'));const p=BL.people.stranger();p.obj.married=true;state.lovers=[];BL.social.keep(p);return [state.lovers.length,state.lovers[0].married,f.obj.married]}")
    assert r == [1, False, False]
