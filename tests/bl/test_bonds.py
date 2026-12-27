"""People remember: invites, promises, apologies and praise."""
import re
import pytest
from conftest import start_life

@pytest.fixture(scope="module")
def pg(browser, url):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "data:")) else r.abort())
    ctx.add_init_script("try{localStorage.setItem('biggerlife-scenes-off','1')}catch{}")
    p = ctx.new_page(); p.errors = []
    p.on("console", lambda m: p.errors.append(m.text) if "[bl]" in m.text else None)
    p.on("pageerror", lambda e: p.errors.append(e.stack or str(e)))
    start_life(p, url, 24)
    # test helpers: fresh friends with a chosen character, and a year in which their circumstance is known
    p.evaluate("""()=>{ window.T={
      reset(list,age=24){ BL.closeup.close(); document.querySelectorAll('.notice-wrap').forEach(e=>e.remove());
        state.age=age; state.prison=null; state.lovers=[]; state.exes=[]; state.money=5000;
        state.friends=list.map((o,i)=>({first:'Pal'+i,last:'Q',g:i%2?'m':'f',look:randomLook('f',24),ageOffset:0,rel:60,...o}));
        BL.tab('people'); },
      p(i=0){ return BL.people.list().find(p=>p.obj===state.friends[i]) },
      /* renames friend i until this year brings the wanted circumstance */
      year(i,want,traits){ for(let n=0;n<2000;n++){ const o=state.friends[i]; o.first='Pal'+'abcdefghijklmnopqrstuvwxyz'[n%26]+n; delete o.blNpc;
          if(BL.bonds.circumstance(T.p(i))===want){ BL.bonds.model(T.p(i)).traits=traits; return true } } throw Error('no '+want) },
      snap(i=0){ return JSON.stringify([state.friends[i].rel,state.stats.Happiness,state.money,(state.friends[i].blMem||[]).length,state.friends[i].seenAt??null]) },
    } }""")
    yield p
    ctx.close()

@pytest.fixture(autouse=True)
def no_errors(pg):
    yield
    assert pg.errors == []

def step_up(pg, i=0):
    pg.evaluate("i=>BL.closeup.open(T.p(i))", i)
    pg.click("[data-tab=hang]")
    pg.wait_for_selector(".bl-grid [data-do=invite]")

def bubble(pg):
    return pg.inner_text(".bl-stage .bl-bubble")

def test_traits_are_stable_and_circumstances_repeat(pg):
    pg.evaluate("T.reset([{},{},{}])")
    r = pg.evaluate("""()=>{const a=T.p(0), m=BL.bonds.model(a), t=[...m.traits], c=BL.bonds.circumstance(a);
      state.friends[0].last='Married'; const same=BL.bonds.model(T.p(0)).traits.join()===t.join() && BL.bonds.circumstance(T.p(0))===c;
      const all=new Set(); for(let y=0;y<30;y++){state.age=20+y; all.add(BL.bonds.circumstance(T.p(0)))}
      return {v:m.v,t,same,kinds:all.size}}""")
    allowed = {"outgoing", "guarded", "ambitious", "patient", "playful", "private"}
    assert r["v"] == 1 and len(set(r["t"])) == 2 and set(r["t"]) <= allowed
    assert r["same"] and r["kinds"] >= 2

def test_same_invite_different_answers_for_different_reasons(pg):
    r = pg.evaluate("""()=>{T.reset([{},{},{}],20); T.year(0,'free',['outgoing','patient']); T.year(1,'exams',['guarded','ambitious']); T.year(2,'free',['outgoing','patient']);
      state.friends[2].blNpc.grudge='hurt';
      const before=[0,1,2].map(T.snap); const a=[0,1,2].map(i=>BL.bonds.ask(T.p(i),'walk')); const again=[0,1,2].map(i=>BL.bonds.ask(T.p(i),'walk'));
      return {a, same:JSON.stringify(a)===JSON.stringify(again), pure:JSON.stringify(before)===JSON.stringify([0,1,2].map(T.snap))}}""")
    assert [x["outcome"] for x in r["a"]] == ["accepted", "postponed", "declined"]
    assert len({x["reason"] for x in r["a"]}) == 3 and all(x["line"] for x in r["a"])
    assert r["same"] and r["pure"]

def test_suitability(pg):
    r = pg.evaluate("""()=>{T.reset([{},{jail:{until:40}},{livesIn:state.country==='fr'?'de':'fr'},{ageOffset:-14},{rel:90}]);
      T.year(4,'free',['outgoing','patient']); state.money=0;
      const babe={...T.p(0),kind:'fam',age:1};
      const q=(i,w)=>{const a=BL.bonds.ask(i?T.p(i):babe,w);return [a.outcome,a.reason]};
      const out={baby:q(0,'meal'),jail:q(1,'walk'),abroad:q(2,'walk'),minor:q(3,'walk'),poor:q(4,'meal'),odd:q(4,'nonsense')};
      const s=T.snap(4); BL.bonds.invite(T.p(4),'meal'); out.untouched=T.snap(4)===s; state.prison={}; out.me=q(4,'walk'); state.prison=null; return out}""")
    for k in ("baby", "jail", "abroad", "minor", "poor", "odd", "me"):
        assert r[k][0] == "unavailable", k
    assert len({r[k][1] for k in ("baby", "jail", "abroad", "minor", "poor", "me")}) == 6
    assert r["untouched"]

def test_family_child_gets_child_lines(pg):
    r = pg.evaluate("""()=>{T.reset([]); state.family.push({kind:'child',first:'Bo',last:'Q',g:'m',look:randomLook('m',6),ageOffset:-18,rel:80},{kind:'child',first:'Mo',last:'Q',g:'f',look:randomLook('f',1),ageOffset:-23,rel:80});
      const l=BL.people.list().filter(p=>p.kind==='fam'&&['Bo','Mo'].includes(p.obj.first)); const a=l.map(p=>BL.bonds.invite(p,'walk')); const pr=BL.bonds.promise(l[1],'visit').ok;
      state.family=state.family.filter(o=>!['Bo','Mo'].includes(o.first)); return {a,pr}}""")
    assert [x["outcome"] for x in r["a"]] == ["accepted", "accepted"]
    assert r["pr"] is False

def test_invite_in_closeup_postponed_and_declined_give_nothing(pg):
    pg.evaluate("()=>{T.reset([{},{rel:60}],20); T.year(0,'exams',['guarded','ambitious']); T.year(1,'free',['guarded','patient']); state.friends[1].rel=40; window.s=[T.snap(0),T.snap(1)]}")
    for i, want in ((0, "postponed"), (1, "declined")):
        step_up(pg, i)
        pg.click("[data-do=invite]")
        assert pg.locator(".bl-grid [data-invite]").count() == 3
        pg.click("[data-invite=meal]")
        pg.wait_for_function("w=>document.getElementById('blClose').dataset.answer===w", arg=want)
        line = pg.evaluate("i=>BL.bonds.ask(T.p(i),'meal').line", i)
        pg.wait_for_timeout(700)  # the greeting and the close-up's own poll must not talk over the answer
        assert bubble(pg) == line
        assert pg.evaluate("i=>T.snap(i)===s[i]", i)
        assert pg.locator("[data-do=invite]").is_visible() and pg.locator(".bl-why").count() == 1

def test_accepted_once_a_year(pg):
    pg.evaluate("()=>{T.reset([{}]); T.year(0,'free',['outgoing','patient'])}")
    step_up(pg); pg.click("[data-do=invite]"); pg.click("[data-invite=meal]")
    pg.wait_for_selector(".bl-delta.up")
    a = pg.evaluate("({rel:state.friends[0].rel,money:state.money,seen:state.friends[0].seenAt,mem:state.friends[0].blMem.map(m=>m.t)})")
    assert a["rel"] > 60 and a["money"] < 5000 and a["seen"] == 24 and len(a["mem"]) == 1
    b = pg.evaluate("()=>{const s=T.snap(); const r=BL.bonds.invite(T.p(),'walk'); return [r.outcome,r.reason,T.snap()===s]}")
    assert b == ["postponed", "already-out", True]
    assert pg.evaluate("()=>{state.age++; BL.bonds.model(T.p()); return BL.bonds.ask(T.p(),'walk').reason}") != "already-out"

def test_invite_does_not_credit_an_earlier_talk(pg):
    """closeup.js files a gain under the last button pressed; an outing must not become 'You talked'."""
    pg.evaluate("()=>{T.reset([{}]); T.year(0,'free',['outgoing','patient'])}")
    step_up(pg); pg.click("[data-tab=talk]"); pg.click("[data-do=talk]"); pg.wait_for_selector(".notice-wrap"); pg.wait_for_timeout(300)
    pg.evaluate("()=>{document.querySelectorAll('.notice-wrap').forEach(e=>e.remove()); state.friends[0].blMem=[]; state.friends[0].rel=50}")
    pg.wait_for_timeout(300); pg.evaluate("state.friends[0].blMem=[]")
    pg.click("[data-tab=hang]"); pg.click("[data-do=invite]"); pg.click("[data-invite=walk]"); pg.wait_for_timeout(500)
    assert pg.evaluate("state.friends[0].blMem.map(m=>m.t)") == ["You went for a walk"]

def test_promise_kept_once(pg):
    pg.evaluate("()=>{T.reset([{}]); T.year(0,'free',['outgoing','patient'])}")
    step_up(pg); pg.click("[data-do=promise]"); pg.click("[data-promise=visit]")
    pg.wait_for_function("state.friends[0].blNpc.promise")
    assert pg.evaluate("state.friends[0].blNpc.promise") == {"what": "visit", "made": 24, "due": 25}
    assert pg.evaluate("state.friends[0].rel") == 60 and pg.locator("[data-do=keep]").count() == 0
    assert pg.evaluate("BL.bonds.keep(T.p()).ok") is False
    pg.evaluate("BL.closeup.close(); state.age=25"); step_up(pg)
    pg.click("[data-do=keep]"); pg.wait_for_selector(".bl-delta.up")
    a = pg.evaluate("({rel:state.friends[0].rel,p:state.friends[0].blNpc.promise,mem:state.friends[0].blMem.map(m=>m.t)})")
    assert a["rel"] >= 70 and a["p"] is None and any("kept your promise" in t for t in a["mem"])
    assert pg.evaluate("()=>{const s=T.snap(); BL.bonds.keep(T.p()); state.age=27; BL.bonds.settle(); return T.snap()===s}")

def test_promise_waits_while_you_cannot_meet(pg):
    r = pg.evaluate("""()=>{T.reset([{}]); BL.bonds.promise(T.p(),'visit'); state.age=25; state.prison={}; BL.bonds.settle(); const due=state.friends[0].blNpc.promise.due;
      state.prison=null; state.age=26; return [due, state.friends[0].rel, BL.bonds.keep(T.p()).ok]}""")
    assert r == [26, 60, True]

def test_broken_promise_apology_and_repair(pg):
    pg.evaluate("()=>{T.reset([{rel:90}]); T.year(0,'free',['outgoing','playful']); BL.bonds.promise(T.p(),'help'); state.age=26; BL.bonds.settle(); BL.bonds.settle()}")
    a = pg.evaluate("({rel:state.friends[0].rel,n:state.friends[0].blNpc,mem:state.friends[0].blMem.map(m=>m.t).filter(t=>/broke/.test(t))})")
    assert 70 <= a["rel"] < 85 and a["n"]["promise"] is None and a["n"]["grudge"] == "hurt" and len(a["mem"]) == 1
    assert pg.evaluate("['walk','meal','help'].map(w=>BL.bonds.ask(T.p(),w).reason)") == ["broken-promise"] * 3
    assert pg.evaluate("BL.bonds.promise(T.p(),'visit').ok") is False
    step_up(pg); pg.click("[data-do=sorry]"); pg.wait_for_function("state.friends[0].blNpc.grudge==='sorry'")
    pg.wait_for_function("!document.querySelector('[data-do=sorry]') && document.querySelector('[data-do=promise]')")
    assert pg.evaluate("()=>{const s=T.snap(); const ok=BL.bonds.apologise(T.p()).ok; return [ok,T.snap()===s]}") == [False, True]
    assert pg.evaluate("BL.bonds.ask(T.p(),'help').reason") != "broken-promise"
    r = pg.evaluate("()=>{const before=state.friends[0].blNpc.grudge; BL.bonds.promise(T.p(),'visit'); state.age++; const k=BL.bonds.keep(T.p()); return [before,k.ok,state.friends[0].blNpc.grudge]}")
    assert r == ["sorry", True, None]

def test_praise_wears_off(pg):
    pg.evaluate("()=>{T.reset([{rel:40}])}")
    got = []
    for n in range(4):
        step_up(pg); pg.click("[data-tab=talk]"); pg.click("[data-do=compliment]"); pg.wait_for_selector(".notice-wrap")
        got.append(pg.evaluate("state.friends[0].rel"))
        if n == 3:
            pg.wait_for_function("BL.bonds.LINES.praised.includes(document.querySelector('.bl-stage .bl-bubble')?.textContent)")
        pg.evaluate("()=>{BL.closeup.close(); document.querySelectorAll('.notice-wrap').forEach(e=>e.remove())}")
    assert 40 < got[0] < got[1] == got[2] == got[3]
    pg.evaluate("state.age++"); step_up(pg); pg.click("[data-tab=talk]"); pg.click("[data-do=compliment]"); pg.wait_for_selector(".notice-wrap")
    assert pg.evaluate("state.friends[0].rel") > got[3]

def test_fits_small_phone(pg):
    pg.set_viewport_size({"width": 320, "height": 568})
    pg.evaluate("()=>{T.reset([{}]); BL.bonds.model(T.p()).grudge='hurt'}")
    step_up(pg); pg.wait_for_timeout(500)
    def check():
        assert pg.evaluate("(()=>{const c=document.querySelector('.bl-card');return c.scrollWidth<=c.clientWidth && c.getBoundingClientRect().bottom<=568})()")
        for b in pg.locator(".bl-grid button").all():
            b.scroll_into_view_if_needed(); x = b.bounding_box()
            assert x["height"] >= 44 and x["x"] >= 0 and x["x"] + x["width"] <= 320
    check()
    pg.click("[data-do=invite]"); check(); pg.click("[data-invite=walk]"); pg.wait_for_timeout(300)
    b = pg.locator(".bl-stage .bl-bubble").bounding_box()
    assert b["x"] >= 0 and b["x"] + b["width"] <= 320 and b["y"] >= 0
    pg.evaluate("BL.bonds.model(T.p()).grudge=null; BL.closeup.close()"); step_up(pg)
    pg.click("[data-do=promise]"); check(); pg.click("[data-do=back]")
    assert pg.locator("[data-do=invite]").is_visible() and pg.locator("[data-do=memories]").count() == 1
    pg.set_viewport_size({"width": 390, "height": 844})

def test_age_button_breaks_a_promise_and_escapes_names(pg):
    pg.evaluate("()=>{T.reset([{first:'<img src=x>Zed'}]); state.friends[0].blNpc={v:1,traits:['patient','playful'],promise:{what:'visit',made:22,due:24}}; document.getElementById('ageBtn').click()}")
    pg.wait_for_function("state.friends[0] && state.friends[0].blNpc.grudge==='hurt'", timeout=8000)
    assert "I broke my promise to visit <img src=x>Zed" in pg.inner_text("#log")
    assert pg.evaluate("[...document.querySelectorAll('#log p')].filter(p=>/^I broke my promise.*Zed/.test(p.textContent)).map(p=>p.children.length)") == [0]
    pg.evaluate("()=>{for(const i of ['evWrap','jmWrap','screen'])document.getElementById(i).classList.remove('open'); document.querySelectorAll('.notice-wrap').forEach(e=>e.remove())}")

def test_survives_save_and_reload(pg):
    """Last on purpose: the reload drops the helpers."""
    pg.evaluate("""()=>{T.reset([{},{}]); BL.bonds.promise(T.p(0),'visit'); state.friends[1].blNpc={v:1,traits:['patient','playful'],promise:{what:'help',made:22,due:23}}; state.friends[0].blNpc.praise={age:24,n:2}; }""")
    before = pg.evaluate("[state.friends[0].blNpc, BL.bonds.circumstance(T.p(0))]")
    pg.evaluate("BL.bonds.settle()"); rel = pg.evaluate("state.friends[1].rel"); assert rel < 60
    assert pg.evaluate("saveLife()") is True
    pg.reload()
    pg.wait_for_function("typeof state!=='undefined' && state && state.age===24 && state.friends.length===2 && window.BL && BL.bonds && !!BL.bonds.ask", timeout=30000)
    pg.wait_for_timeout(1200)
    r = pg.evaluate("()=>{BL.bonds.settle(); const p=BL.people.list().find(p=>p.obj===state.friends[0]); return [state.friends[0].blNpc, BL.bonds.circumstance(p), state.friends[1].rel, state.friends[1].blNpc.grudge, state.friends[1].blNpc.promise]}")
    assert r[:2] == before and r[2:] == [rel, "hurt", None]
