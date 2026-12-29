import time
import pytest

KEYS = ["friend", "exam", "interview", "firstdate", "kiss", "hangout", "argue", "business", "celebrate", "parenttime", "quarrel", "loss", "retire"]
PREP = """()=>{state.spentAllAt=null;state.money=5000;const mk=(first,g,age,x)=>({first,last:'K',g,look:randomLook(g,age),ageOffset:age-state.age,rel:60,...x});
 state.lovers=[mk('Lina','f',state.age,{main:true,since:state.age-1})]; state.friends=[mk('Max','m',state.age)];
 state.family=state.family.filter(f=>f.first!=='Bo');state.family.push(mk('Bo','m',state.age+2,{kind:'sibling'}));
 state.parents.forEach(p=>{p.rel=70;p.dead=false}); state.biz=[]; state.job=null; state.school=null}"""
RESET = "()=>{delete state.blSeen;document.querySelectorAll('.notice-wrap').forEach(n=>n.remove());for(const i of ['screen','evWrap','jmWrap'])document.getElementById(i).classList.remove('open')}"
STEP = """()=>{if(document.getElementById('blStory'))return BL.story.close();const c=document.getElementById('blCinema');
 if(c){(c.querySelector('.bl-choices button')||c).click();return}
 if(document.getElementById('evWrap').classList.contains('open')){const b=[...ev.querySelectorAll('.ev-btn,button')].at(-1);b?b.click():evWrap.classList.remove('open');return}
 const n=document.querySelector('.notice-wrap'); if(n){[...n.querySelectorAll('button')].at(-1)?.click(); n.isConnected&&n.remove()}}"""
SCENE = "()=>document.getElementById('blCinema')?.dataset.scene||''"

@pytest.fixture(scope="module")
def pages(browser, url):
    """one page per age for the whole file: starting a life is slow"""
    from conftest import start_life
    made = {}
    def get(age):
        if age not in made:
            ctx = browser.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
            ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "data:")) else r.abort())
            pg = ctx.new_page(); pg.errors = []
            pg.on("console", lambda m: pg.errors.append(m.text) if "[bl]" in m.text else None)
            pg.on("pageerror", lambda e: pg.errors.append(str(e)))
            start_life(pg, url, age); settle(pg); pg.evaluate(PREP); settle(pg); pg.evaluate(RESET); made[age] = pg
        return made[age]
    yield get
    for p in made.values(): p.context.close()

def settle(pg, calm=2.2, limit=25):
    """plays whatever is on until nothing has happened for a while; returns the scenes seen"""
    seen, last, end = [], time.time(), time.time() + limit
    while time.time() < end and time.time() - last < calm:
        s = pg.evaluate(SCENE)
        if s and (not seen or seen[-1] != s): seen.append(s)
        if s or pg.locator(".notice-wrap, #evWrap.open, #blStory").count(): last = time.time(); pg.evaluate(STEP)
        pg.wait_for_timeout(200)
    return seen

def fresh(pages, age=30):
    pg = pages(age); pg.evaluate(RESET); settle(pg, 0.6); pg.evaluate("a=>{state.age=a}", age); settle(pg, 0.6); pg.evaluate(PREP); pg.evaluate("renderStats()"); settle(pg, 2); pg.evaluate(RESET)
    return pg

def played(pg, js, **k):
    pg.evaluate(js); return settle(pg, **k)

# ---------------------------------------------------------------- scenes
def play_all(pg, keys, args={}):
    out = {}
    for k in keys:
        pg.evaluate(f"()=>{{window.done=0;window.txt='';window.opts=[];void BL.cinema.play({{key:'{k}',...BL.moments['{k}']({args.get(k, '')})}}).then(()=>window.done=1)}}")
        pg.wait_for_function("(()=>{const f=document.querySelector('.bl-far');return f&&f.complete&&f.naturalWidth>0})()", timeout=6000)
        pg.wait_for_timeout(700)
        for _ in range(12):
            if pg.evaluate("window.done"): break
            pg.evaluate("()=>{const c=document.getElementById('blCinema');if(!c)return;txt+=' | '+[...c.querySelectorAll('b,p,button')].map(e=>e.textContent).join(' | ');(c.querySelector('.bl-choices button')||c).click()}"); pg.wait_for_timeout(280)
        assert pg.evaluate("window.done") == 1, k
        out[k] = pg.evaluate("window.txt")
        assert "undefined" not in out[k] and "null" not in out[k] and "NaN" not in out[k], (k, out[k])
    return out

def test_every_scene_plays_with_and_without_people(pages):
    pg = fresh(pages); pg.evaluate("BL.cinema.setEnabled(false)")
    assert pg.evaluate("k=>k.filter(x=>!BL.moments[x])", KEYS) == []
    a = play_all(pg, KEYS)
    assert "kiss" in a["kiss"].lower()
    pg.evaluate("()=>{window.keep=[state.lovers,state.friends,state.family,state.parents];state.lovers=[];state.friends=[];state.family=[];state.parents=[];state.era='1800s'}")
    old = play_all(pg, KEYS)
    pg.evaluate("()=>{[state.lovers,state.friends,state.family,state.parents]=window.keep;delete state.era;BL.cinema.setEnabled(true)}")
    assert [(k, w) for k, t in old.items() for w in ("phone", "computer", "email", "elevator") if w in t.lower()] == []
    assert pg.errors == []

def test_no_kiss_for_minors(pages):
    pg = fresh(pages, 16); pg.evaluate("BL.cinema.setEnabled(false)")
    t = play_all(pg, ["kiss", "firstdate", "hangout"]); pg.evaluate("BL.cinema.setEnabled(true)")
    assert "kiss" not in " ".join(t.values()).lower()
    # one adult and one minor is not a kiss either
    assert pg.evaluate("()=>{state.age=18;const s=BL.moments.kiss({...state.lovers[0],ageOffset:-1});state.age=16;return JSON.stringify(s)}").lower().count("kiss") == 0
    seen = played(pg, "()=>{state.lovers[0].since=state.age;say(`I took my girlfriend, Lina, on a date to the beach.`)}")
    pg.evaluate("()=>{state.blSeen.last=-1;state.blSeen.at={firstdate:15}}")
    seen += played(pg, "()=>{say(`I took my girlfriend, Lina, on a date to the beach.`)}")
    assert "kiss" not in seen and "hangout" in seen
    assert pg.errors == []

def test_choices_have_small_effects(pages):
    pg = fresh(pages)
    big = pg.evaluate("""keys=>{const bad=[];const P=()=>[...state.lovers,...state.friends,...state.family,...state.parents];
      for(const k of keys){const n=(BL.moments[k]().choice||{options:[]}).options.length;for(let i=0;i<n;i++){
        P().forEach(p=>p.rel=50);state.stats.Happiness=50;const o=BL.moments[k]().choice.options[i];o.run&&o.run();
        if(Math.abs(state.stats.Happiness-50)>5||P().some(p=>Math.abs(p.rel-50)>10))bad.push([k,o.label])}}return bad}""", KEYS)
    assert big == []
    assert pg.evaluate("k=>k.filter(x=>BL.moments[x]().choice).length", KEYS) >= 10
    settle(pg)

# ---------------------------------------------------------------- triggers, through the game's own functions and lines
def test_new_friend_first_always_then_rarely(pages):
    pg = fresh(pages); pg.evaluate("Math._r=Math.random;Math.random=()=>0.95")
    add = "n=>{addFriend({first:n,last:'Q',g:'m',look:randomLook('m',30),age:30},60);say(`I became friends with ${n} Q.`)}"
    pg.evaluate(add, "Theo"); assert "friend" in settle(pg)
    pg.evaluate("state.blSeen.last=-1"); pg.evaluate(add, "Ivan"); s = settle(pg); pg.evaluate("Math.random=Math._r")
    assert "friend" not in s and pg.errors == []

def test_job_interview_comes_before_the_first_day(pages):
    pg = fresh(pages)
    s = played(pg, "()=>{const j=JOB_DATA.fulltime.find(e=>e.t&&!e.needUni);hireJob(j,'fulltime','Maple Goods')}")
    assert "interview" in s and "job" in s and s.index("interview") < s.index("job")
    pg.evaluate(RESET)
    assert "interview" in played(pg, "()=>say('Oak Bank decided not to hire me.')")
    assert pg.errors == []

def test_first_date_then_kiss(pages):
    pg = fresh(pages); pg.evaluate("state.lovers=[]"); settle(pg, .8)
    s = played(pg, """()=>{const o=makeLover({g:'f',ages:[28,30]});o.first='Nora';window.nora=o;
      const f=FIRST_DATE; say('I went on a first date with Nora at a small cafe. It went great.'); addLover(o); say('I started dating Nora K.')}""")
    assert s.index("firstdate") < s.index("lover")
    assert "firstdate" not in played(pg, "()=>{state.blSeen.last=-1;say('I took my girlfriend, Nora, on a date to the movies.')}") and pg.evaluate("'kiss' in state.blSeen.at")
    assert "kiss" not in played(pg, "()=>{state.blSeen.last=-1;say('I took my girlfriend, Nora, on a date to the movies.')}")
    assert pg.errors == []

def test_argument_from_a_real_insult_with_a_choice(pages):
    pg = fresh(pages)
    s = played(pg, "()=>{const p=state.lovers[0];p.rel=clamp(p.rel-9);say('I called my girlfriend a buffoon.')}")
    assert "argue" in s
    pg.evaluate(RESET); pg.evaluate("()=>{state.friends[0].rel-=12;say('I insulted Max right back.')}")
    pg.wait_for_function("document.getElementById('blCinema')?.dataset.scene==='argue'", timeout=9000)
    pg.wait_for_timeout(800); rel = pg.evaluate("state.friends[0].rel")
    pg.click(".bl-skip"); pg.get_by_role("button", name="Apologize").click(); settle(pg)
    assert 0 < pg.evaluate("state.friends[0].rel") - rel <= 10
    pg.evaluate(RESET)   # a happy evening that only mentions an argument
    assert "quarrel" not in played(pg, "()=>say('I spent time: I and my brother Bo argued about a video game, then played it all night.')")
    pg.evaluate(RESET)   # a small drop is not an argument
    assert played(pg, "()=>{state.friends[0].rel-=3;say('I had a quiet day.')}") == []
    assert pg.errors == []

@pytest.mark.parametrize("key,js", [
    ("business", "()=>{state.biz.push({type:'bakery',name:'K Bakery',n:0});say('I bought a bakery for $900 and named it K Bakery.')}"),
    ("celebrate", "()=>say('I threw my brother Bo a surprise party.')"),
    ("parenttime", "()=>say('My mother and I went to the park.')"),
    ("quarrel", "()=>say('My brother, Bo, and I agreed to disagree about money.')"),
    ("quarrel", "()=>say('I had a fight with my brother Bo about politics.')"),
    ("argue", "()=>say('I had a fight with my girlfriend Lina about money.')"),
    ("business", "()=>say('I opened my own firm: K and Partners.')"),
    ("retire", "()=>{state.job=null;state.retired={pension:900,emp:'Oak Bank'};say('I retired from my job at Oak Bank with a $900/year pension.')}"),
    ("loss", "()=>{const l=state.lovers[0];l.dead=true;l.diedAt=state.age;state.lovers=[];deathQueue.push({name:'Lina K',title:'Girlfriend',age:30,look:l.look,g:'f',rel:60,p:null,murdered:true});say('We were robbed. Lina was killed.');setTimeout(showDeaths,300)}"),
    ("loss", "()=>{const p=state.parents[0];p.dead=true;p.diedAt=state.age;p.diedAge=70;say(`My father, ${p.first} K, passed away at the age of 70.`);say('I attended the funeral of my father.')}"),
])
def test_story_trigger(pages, key, js):
    pg = fresh(pages); assert key in played(pg, js)
    assert pg.evaluate("state.blSeen.last===state.age") and pg.errors == []

def test_spend_time_through_the_real_menu(pages):
    pg = fresh(pages); pg.evaluate("spendTimeWithAll()"); pg.wait_for_timeout(400)
    pg.get_by_role("button", name="One by one").click(timeout=5000)
    assert "parenttime" in settle(pg) and pg.errors == []
    pg = fresh(pages); pg.evaluate("spendTimeWithAll()"); pg.wait_for_timeout(600)
    pg.get_by_role("button", name="Family only").click(timeout=5000); pg.wait_for_timeout(600)
    pg.evaluate("()=>[...ev.querySelectorAll('button')][0].click()")
    assert "celebrate" in settle(pg) and pg.errors == []

def test_exam_in_the_last_school_year(pages):
    pg = fresh(pages, 16)
    s = played(pg, "()=>{state.school={name:'Oak School',level:'High School',grades:60,classmates:[]};state.age=17;renderStats()}", calm=3)
    assert "exam" in s and pg.errors == []

# ---------------------------------------------------------------- no false scenes
MINE = lambda s: [k for k in s if k in KEYS]

def test_one_scene_per_year_and_a_loss_waits_for_the_next(pages):
    pg = fresh(pages); assert "parenttime" in played(pg, "()=>say('My mother and I went to the park.')")
    s = played(pg, "()=>{state.biz.push({name:'A',n:0});say('My brother, Bo, and I agreed to disagree about money.');const p=state.parents[0];p.dead=true;p.diedAt=state.age;p.diedAge=70;say('My father passed away at the age of 70.')}")
    assert MINE(s) == []
    s = played(pg, "()=>{state.age++;renderStats();say('I had a quiet year.')}")
    assert MINE(s) == ["loss"] and pg.errors == []

def test_quiet_when_ages_jump_dead_or_picking(pages):
    pg = fresh(pages)
    assert MINE(played(pg, "()=>{state.age+=9;state.friends.push({...state.friends[0],first:'Zed'});state.biz.push({name:'B',n:0});say('My mother and I went to the park.')}")) == []
    pg = fresh(pages)
    assert MINE(played(pg, "()=>{state.dead=true;state.friends.push({...state.friends[0],first:'Zed'});say('My mother and I went to the park.')}")) == []
    pg.evaluate("state.dead=false"); settle(pg)
    pg = fresh(pages)   # the player killed them: no graveside scene
    assert MINE(played(pg, "()=>{const p=state.parents[0];p.dead=true;p.diedAt=state.age;deathQueue.push({name:p.first,title:'Father',age:70,look:p.look,g:'m',rel:50,parent:true,murdered:true});say('I pushed my father down the stairs.')}")) == []
    pg.evaluate("deathQueue.length=0")
    pg = fresh(pages)   # the same life loaded again without a page reload
    assert MINE(played(pg, "()=>{log.innerHTML=log.innerHTML;log.lastElementChild.insertAdjacentHTML('beforeend','<p>My mother and I went to the park.</p>');state.friends=[...state.friends,{...state.friends[0],first:'Zed'}]}")) == []
    assert pg.errors == []

def test_nothing_replays_after_a_page_reload_and_the_limit_survives(pages):
    pg = fresh(pages); assert "business" in played(pg, "()=>{state.biz.push({name:'K Bakery',n:0});say('I bought a bakery and named it K Bakery.')}")
    pg.evaluate("saveLife()"); pg.wait_for_timeout(500); age = pg.evaluate("state.age")
    pg.reload(); pg.wait_for_function("typeof state!=='undefined'&&state.lifeId&&state.blSeen&&!document.getElementById('picker')", timeout=30000)
    pg.evaluate("document.getElementById('tut')?.remove()")
    assert MINE(settle(pg, 3)) == []
    assert pg.evaluate("[state.age,state.blSeen.last]") == [age, age]
    assert MINE(played(pg, "()=>say('My mother and I went to the park.')")) == []
    assert pg.errors == []
