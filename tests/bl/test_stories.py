"""Love expansion: the story engine and everything built on it."""
import re, pytest

LIFE = """([age,rel,spk])=>{state.age=age;state.money=900000;state.school=null;syncProfile();renderStats();notice=()=>{};popupQueue.length=0;BL.cinema.enabled=()=>false;
  const p=BL.meet.make({ages:[Math.max(18,age-2),age+2]});p.obj.rel=rel;p.obj.since=age-2;delete p.obj.livesIn;addLover(p.obj);const q=BL.people.find(p.obj);BL.romance.model(q).spark=spk;return q.name}"""

@pytest.fixture
def love(page):
    page.evaluate(LIFE, [30, 75, 60]); return page

def click(pg, id): pg.click(f"[data-story={id}]")
def walk(pg, choice=0, limit=60):
    """clicks through every scene until the page closes or shows something else"""
    for _ in range(limit):
        if not pg.locator("#blStory").count(): return
        if pg.locator("[data-story=next]").count(): click(pg, "next"); continue
        if pg.locator("[data-story=skipgame]").count(): click(pg, "skipgame"); pg.wait_for_timeout(80); continue
        n = pg.locator("[data-story^=choice-]").count()
        if not n: return
        click(pg, f"choice-{min(choice, n - 1)}")
    raise AssertionError("never ended")

FX = r"^(>\w+|[A-Za-z]+[+-]\d+)$"
KNOWN = "hap hea sma loo rel tru res spk mon perf fame speaking team craft computers performing leading fbyes".split()

def test_all_story_choices_are_well_formed(love):
    r = love.evaluate("""()=>{const T=BL.story,known=new Set([...'KNOWN'.split(' '),...Object.keys(T.fx)]),bad=[];let n=0;const p=T.partner();
      const look=(id,text,choices)=>{if(!text||text.length>280)bad.push(id+' text '+(text||'').length);if(!choices||choices.length<(id==='fgmortal4'?1:2))bad.push(id+' few');(choices||[]).forEach((c,i)=>{n++;if(!c[0]||(!c[2]&&c[2]!==''))bad.push(id+i+' shape');if(c[1]&&(!/^(~(sweet|tease|honest|bold)|[LSHFKTPCB])\\.\\d+$/.test(c[1])||c[4]==null))bad.push(id+i+' check');for(const f of [c[3],c[5]].filter(Boolean))for(const x of f.split(' ')){if(x[0]==='>'){if(!T.LATER[x.slice(1)])bad.push(id+i+x)}else{const m=x.match(/^([A-Za-z]+)[+-]\\d+$/);if(!m||!known.has(m[1]))bad.push(id+i+x)}}})};
      const play=T.play;T.play=(e)=>look(e.title,e.text,e.choices);T.page0=T.page;
      for(const [k,a] of Object.entries(T.ARCS)){const o=BL.meet.make().obj,arc={id:k,o,o2:BL.meet.make().obj,step:0,score:0};const s=typeof a.steps==='function'?a.steps(arc,T.person(o)):a.steps;s.forEach((x,i)=>{const b=typeof x==='function'?x(arc,T.person(o),T.person(arc.o2)):x;look(k+i,b[0],b[1])})}
      T.play=play;return [bad,n]}""".replace("KNOWN", " ".join(KNOWN)))
    assert r[0] == [], r[0][:20]

def test_couple_page_ask_plan_and_trip(love):
    love.evaluate("BL.couple.page(BL.story.partner())"); assert love.locator(".bl-knows > div").count() == 6
    click(love, "ask"); love.click("[data-story=guess-right]"); click(love, "next"); assert love.evaluate("state.lovers[0].blKnow.length") == 1
    click(love, "plan"); love.click("[data-story=at-beach]"); love.click("[data-story=do-cooking]"); love.click("[data-story=gift-flowers]"); love.click("[data-story=end-words]"); walk(love)
    assert love.locator(".bl-album figure").count() >= 1 or love.evaluate("state.lovers[0].blAlbum.length") >= 1
    love.evaluate("BL.couple.page(BL.story.partner())"); assert love.locator("[data-story=plan]").is_disabled(); click(love, "trip"); love.click("[data-story=trip-camping]")
    for _ in range(4): 
        if love.locator("[data-story=choice-0]").count(): click(love, "choice-0")
        click(love, "next")
    assert love.locator(".bl-album figure").count() >= 2 and love.errors == []

def test_special_day_right_and_wrong(love):
    love.evaluate("BL.couple.special(BL.story.partner())"); love.click("[data-story=day-right]"); click(love, "choice-0"); click(love, "next")
    love.evaluate("BL.couple.special(BL.story.partner())"); love.locator("[data-story^=day-]:not([data-story=day-right])").first.click(); r = love.evaluate("state.lovers[0].rel"); click(love, "choice-2"); assert love.evaluate("state.lovers[0].rel") < r; click(love, "next"); assert love.errors == []

CONTEXT = {"dating": "", "home": "BL.romance.model(p).home=true;", "far": "p.obj.livesIn=Object.keys(COUNTRIES).find(c=>c!==state.country);", "married": "p.obj.married=p.obj.main=true;state.spouse=p.obj;p.obj.marriage={age:state.age-3};state.job={t:'Baker',c:'Shop',pay:9,perf:50,coworkers:[]};", "old": "state.age=64;p.obj.ageOffset=0;p.obj.married=true;state.spouse=p.obj;p.obj.marriage={age:30};p.obj.since=28;", "alone": "state.lovers=[];const x=T.make();x.obj.exAt=state.age-4;state.exes.push(x.obj);"}
@pytest.mark.parametrize("ctx", list(CONTEXT))
def test_every_event_opens_a_good_scene(love, ctx):
    """each event, with whatever people it asks for, shows a scene whose choices all work"""
    r = love.evaluate("""()=>{const T=BL.story,bad=[],seen=[];{const p=T.partner();CTX}const play=T.play,known=new Set([...'KNOWN'.split(' '),...Object.keys(T.fx)]);T.play=(e)=>{seen.push(1);if(!e.text||e.text.length>640)bad.push(e.title+' text');if(!e.choices||e.choices.length<2)bad.push(e.title+' few');(e.choices||[]).forEach((c,i)=>{if(!c[0]||c[2]==null||(c[1]&&(!/^(~(sweet|tease|honest|bold)|[LSHFKTPCB])\\.\\d+$/.test(c[1])||c[4]==null)))bad.push(e.title+i);for(const f of [c[3],c[5]].filter(Boolean))for(const x of f.split(' ')){if(x[0]==='>'){if(!T.LATER[x.slice(1)])bad.push(e.title+x);continue}const m=x.match(/^([A-Za-z]+)[+-]\\d+$/);if(!m||!known.has(m[1]))bad.push(e.title+i+x)}})};
      const ids=T.EVENTS.map(e=>e.id);if(new Set(ids).size!==ids.length)bad.push('double id');let ran=0;for(const e of T.EVENTS){if(e.id==='special')continue;T.db().arcs=[];let c=null;try{c=e.when()}catch(x){bad.push(e.id+x)}if(!c)continue;ran++;try{e.run(c===true?null:c)}catch(x){bad.push(e.id+' '+x)}}T.play=play;T.close();return [bad,ran,ids.length]}""".replace("KNOWN", " ".join(KNOWN)).replace("CTX", CONTEXT[ctx]))
    assert r[0] == [] and r[1] >= 3, r

def test_speed_dating(love):
    love.evaluate("()=>{state.lovers=[];BL.loveMeet.speed()}")
    for _ in range(5): love.click("[data-story=way-right]"); click(love, "next")
    for i in range(5): love.click(f"[data-story=like-{i}]")
    love.click("[data-story=handin]"); assert love.evaluate("state.friends.length") >= 5; click(love, "next"); assert love.locator("#blStory").count() == 0 and love.errors == []

@pytest.mark.parametrize("way", [0, 1])
def test_dating_show(love, way):
    love.evaluate("()=>{state.lovers=[];BL.loveMeet.show()}"); click(love, f"choice-{way}"); love.wait_for_timeout(50); click(love, "next")
    for _ in range(40):
        if not love.locator("#blStory").count(): break
        for s in ["next", "skipgame", "ans-0", "send-0", "send-1", "send-2", "send-3", "choice-0"]:
            if love.locator(f"[data-story={s}]").count(): click(love, s); love.wait_for_timeout(60); break
    assert love.locator("#blStory").count() == 0 and love.errors == []

def test_matchmaker_and_enemies(love):
    love.evaluate("()=>{state.lovers=[];BL.loveMeet.matchmaker()}"); walk(love); assert love.evaluate("state.friends.length") >= 1
    love.evaluate("()=>{const T=BL.story,p=T.make();T.step(T.begin('enemies',p.obj))}")
    for _ in range(4): walk(love); love.evaluate("()=>{const a=BL.story.running('enemies');if(a)BL.story.step(a)}")
    walk(love); assert love.evaluate("!BL.story.running('enemies')") and love.evaluate("state.lovers.length+state.friends.length") >= 2 and love.errors == []

def test_town_rows_and_minors(love):
    assert love.evaluate("()=>{state.age=17;const r=BL.townRows.filter(x=>['speeddate','loveshow','matchmaker'].includes(x[0])).map(x=>x[5]());return [r,BL.story.free(),BL.story.partner(),BL.story.available().length]}") == [[False, False, False], False, None, 0]

# ---- part 2 ----
def test_more_love_scenes_are_clean_and_varied(love):
    r = love.evaluate("""()=>{const V=BL.love,X=BL.loveMore,p=BL.story.partner(),bad=[];const banned=/\\\\b(naked|nude|sex|penis|vagina|breast|orgasm|thrust|erect|genital|nipple|moan)/i;const words=new Set;
      for(const place of Object.keys(V.PLACES))for(const extra of ['','surprise','game'])for(let i=0;i<4;i++){const plan={place,touches:[],outfit:'casual',extra,surprise:'note',interrupted:i===3,safe:true};const s=V.scene(p,plan);const all=[];(function f(l){(Array.isArray(l)?l:[l]).forEach(b=>{if(!b)return;if(b.say!=null)all.push(b.say);(b.reply||[]).forEach(x=>{all.push(x.label);x.then&&f(x.then)})})})(s.beats);all.forEach(t=>{if(!t||/undefined|\\\\{\\\\w+\\\\}/.test(t))bad.push(place+extra+':'+t);if(banned.test(t))bad.push(t);words.add(t)});if(s.beats.length<3)bad.push('short '+place)}return [bad.slice(0,8),words.size]}""")
    assert r[0] == [] and r[1] > 150, r

def test_surprise_and_dares_buttons_and_taste_learned(love):
    love.evaluate("()=>{BL.love.chance=()=>1;BL.closeup.open(BL.story.partner())}"); love.wait_for_timeout(300)
    ids = love.evaluate("[...document.querySelectorAll('.bl-grid button')].map(b=>b.dataset.do)"); assert {"ourpage", "surprise", "dares", "makelove"} <= set(ids)
    n = love.evaluate("state.lovers[0].blNights||0"); love.evaluate("document.querySelector('[data-do=surprise]').click()"); love.evaluate("document.querySelector('[data-do=sur-note]').click()"); love.evaluate("document.querySelector('[data-do=safe]')?.click()"); love.wait_for_timeout(300)
    assert love.evaluate("state.lovers[0].blNights") == n + 1 and love.errors == []
    love.evaluate("BL.love.chance=()=>0"); love.evaluate("()=>{const p=BL.story.partner();BL.closeup.open(p);BL.loveMore.start(p,{place:'home',touches:[],extra:'game'})}"); love.evaluate("document.querySelector('[data-do=safe]')?.click()"); assert love.locator("[data-do=respect]").count() == 1

# ---- parts 3 and 4 ----
ARCS = ["gotaway", "triangle", "forbidden", "identity", "onoff", "exhome"]
@pytest.mark.parametrize("arc", ARCS)
@pytest.mark.parametrize("choice", [0, 2])
def test_long_stories_reach_an_end(love, arc, choice):
    love.evaluate("""a=>{const T=BL.story;if(!['gotaway'].includes(a))state.lovers=[];const p=T.make(),q=T.make();if(['onoff','exhome'].includes(a)){p.obj.exAt=state.age-1;state.exes.push(p.obj)}T.step(T.begin(a,p.obj,{o2:a==='triangle'?q.obj:undefined,kind:'royal'}))}""", arc)
    for _ in range(6):
        walk(love, choice); more = love.evaluate("a=>{const x=BL.story.running(a);if(x){state.age=x.next;BL.story.step(x);return true}return false}", arc)
        if not more: break
    walk(love, choice)
    assert love.evaluate("a=>!BL.story.running(a)", arc) and love.locator("#blStory").count() == 0 and love.errors == []
    assert love.evaluate("state.lovers.length") <= 1

def test_a_story_survives_saving(love):
    love.evaluate("()=>{const T=BL.story;state.lovers=[];T.step(T.begin('forbidden',T.make().obj))}"); walk(love)
    assert love.evaluate("()=>{const s=JSON.parse(JSON.stringify(state.blStory));state.blStory=s;const a=BL.story.running('forbidden');state.age=a.next;BL.story.step(a);return !!document.querySelector('#blStory')}") and love.errors == []

def test_far_away_events_and_fight_and_making_up(love):
    love.evaluate("()=>{const p=BL.story.partner();p.obj.livesIn=Object.keys(COUNTRIES).find(c=>c!==state.country);BL.story.run(BL.story.EVENTS.find(e=>e.id==='far-choice'),p)}"); walk(love, 1); assert love.evaluate("state.lovers.length") == 1
    love.evaluate("()=>{const p=BL.story.partner();delete p.obj.livesIn;BL.romance.model(p).home=true;BL.story.run(BL.story.EVENTS.find(e=>e.id==='fight-ex'),p)}"); click(love, "choice-1"); assert love.evaluate("state.lovers[0].unresolvedArgument") is True; click(love, "next")
    love.evaluate("()=>{const p=BL.story.partner();BL.story.odds=()=>1;window.R0=Math.random;BL.loveHome.makeUp(p)}"); click(love, "choice-0"); click(love, "next"); assert love.evaluate("state.lovers[0].blKnow").count("care") == 1 and love.errors == []

# ---- parts 5 and 6 ----
def test_proposal_yes_not_yet_and_no(love):
    for odds, rnd, want in [(0.97, 0.5, "Yes"), (0.03, 0.4, "Not Yet"), (0.03, 0.99, "No")]:
        love.evaluate("([o])=>{delete state.lovers[0].bride;BL.wedding.odds=()=>o;BL.wedding.propose(BL.story.partner())}", [odds]); love.click("[data-story=spot-beach]"); love.click("[data-story=ring-string]")
        love.evaluate("r=>{window.R0=window.R0||Math.random;Math.random=()=>r}", rnd); love.click("[data-story=words-0]"); love.evaluate("Math.random=window.R0"); assert love.inner_text("#blStory h2") == want
        if want == "Yes": assert love.evaluate("state.lovers[0].bride") is True
        love.evaluate("BL.story.close()")
    assert love.errors == []

@pytest.mark.parametrize("kind", ["dream", "secret", "beach", "home"])
def test_whole_wedding(love, kind):
    love.evaluate("()=>{state.lovers[0].bride=true;BL.wedding.risk=()=>0;BL.wedding.plan(BL.story.partner())}")
    assert love.locator("[data-story=marry]").is_disabled()
    love.click("[data-story=p-kind]"); love.click(f"[data-story=kind-{kind}]"); love.click("[data-story=p-vows]"); [love.click("[data-story=vow-0]") for _ in range(3)]
    if kind != "secret": love.click("[data-story=p-food]"); love.click("[data-story=food-family]"); love.click("[data-story=p-family]"); click(love, "choice-2"); click(love, "next"); love.click("[data-story=p-party]"); click(love, "choice-0"); click(love, "next")
    love.click("[data-story=p-prenup]"); click(love, "choice-1"); click(love, "next"); m = love.evaluate("state.money"); love.click("[data-story=marry]"); walk(love)
    love.click("[data-story=moon-home]"); walk(love); assert love.evaluate("[state.lovers[0].married,state.spouse===state.lovers[0],state.lovers[0].marriage.prenup]") == [True, True, False]
    assert love.evaluate("state.lovers[0].blAlbum.some(x=>x.t==='Married')") and love.errors == []

def test_left_at_the_altar_and_running_away(love):
    love.evaluate("()=>{const o=state.lovers[0];o.bride=true;o.blWed={kind:'secret',vows:['A','B','C']};BL.wedding.risk=()=>5;window.R0=Math.random;Math.random=()=>0.01;BL.wedding.day(BL.story.partner());}"); click(love, "choice-0"); click(love, "next"); love.evaluate("Math.random=window.R0"); click(love, "choice-0"); click(love, "next")
    assert love.evaluate("[state.lovers.length,!!state.spouse&&!!state.spouse.married]") == [0, False] and love.errors == []

def test_prenup_and_divorce_money_still_work(love):
    r = love.evaluate("()=>{const o=state.lovers[0];o.bride=true;MARRIAGE.wed(o,{venue:'Garden',cost:0},true);const a=o.marriage.prenup;BL.story.breakUp(BL.story.partner());return [a,state.lovers.length,state.exes.includes(o),!!state.spouse]}"); assert r == [True, 0, True, False]

def test_arranged_can_be_refused_or_switched_off(love):
    love.evaluate("()=>{state.lovers=[];state.age=26;state.money=1e8;BL.story.run(BL.story.EVENTS.find(e=>e.id==='arranged'),1)}"); click(love, "choice-2"); assert love.evaluate("state.lovers.length") == 0; walk(love, 1)
    assert love.evaluate("()=>{BL.story.close();state.lovers=[];state.blStory.arranged=false;return BL.story.EVENTS.find(e=>e.id==='arranged').when()}") is None
    love.evaluate("()=>{state.blStory.arranged=true;BL.story.run(BL.story.EVENTS.find(e=>e.id==='arranged'),1)}"); walk(love, 0); assert love.evaluate("state.lovers.length&&state.lovers[0].bride") is True and love.errors == []

@pytest.mark.parametrize("sex", ["m", "f"])
def test_telling_and_birth_day_then_the_name_card(love, sex):
    love.evaluate("s=>{state.gender=state.birthGender=s;const p=BL.story.partner();state.babies=[{due:state.age,keep:true,other:{first:p.obj.first,last:p.obj.last,g:p.g,look:p.obj.look}}];BL.baby.tell(p)}", sex); walk(love)
    love.evaluate("()=>{BL.rich.film=(l,d)=>d();babyCard(state.babies[0])}"); love.wait_for_selector("#blStory", timeout=9000); walk(love); love.wait_for_selector("#bbGo", timeout=5000); love.locator("#bbGo").click(force=True)
    assert love.evaluate("state.babies.length") == 0 and love.evaluate("state.family.filter(f=>f.kind==='child').length") == 1 and love.errors == []


# ---- parts 7, 8 and 9 ----
@pytest.mark.parametrize("arc", ["taken", "control", "stalker", "ill", "sixty"])
@pytest.mark.parametrize("choice", [0, 1])
def test_drama_and_late_stories_end(love, arc, choice):
    love.evaluate("""a=>{const T=BL.story;const p=['control','ill'].includes(a)?T.partner():T.make();if(['taken','sixty'].includes(a))state.lovers=[];T.step(T.begin(a,p.obj))}""", arc)
    for _ in range(9):
        walk(love, choice); more = love.evaluate("a=>{const x=BL.story.running(a);if(x){state.age=x.next;BL.story.step(x);return true}return false}", arc)
        if not more: break
    walk(love, choice); assert love.errors == []
    if not (arc == "control" and choice == 1): assert love.evaluate("a=>!BL.story.running(a)", arc)

def test_leaving_a_controlling_partner_always_works(love):
    love.evaluate("()=>{const T=BL.story,a=T.begin('control',T.partner().obj);a.step=3;T.step(a)}"); click(love, "choice-0"); click(love, "next"); assert love.evaluate("[state.lovers.length,!BL.story.running('control')]") == [0, True] and love.errors == []

def test_excuse_must_match_later(love):
    love.evaluate("()=>{const p=BL.story.partner(),q=BL.story.make();p.obj.main=true;BL.social.cheat(q,true);window.EV=id=>BL.story.EVENTS.find(e=>e.id===id);BL.story.run(EV('alibi'),p)}"); click(love, "choice-0"); click(love, "next"); said = love.evaluate("state.blAlibi[0].text")
    love.evaluate("()=>{state.age++;BL.story.run(EV('alibi2'),EV('alibi2').when())}"); tr = love.evaluate("BL.social.mind(BL.story.partner()).trust"); love.locator("[data-story^=choice-]", has_text=said).click(); assert love.evaluate("BL.social.mind(BL.story.partner()).trust") >= tr; click(love, "next")
    love.evaluate("()=>{state.blAlibi=[{of:BL.story.partner().name,text:'at the gym',age:state.age-1}];BL.story.run(EV('alibi2'),EV('alibi2').when())}"); love.locator("[data-story^=choice-]").filter(has_not_text="gym").first.click(); assert love.evaluate("BL.social.mind(BL.story.partner()).trust") < tr - 15 and love.errors == []

@pytest.mark.parametrize("real", [True, False])
def test_suspecting_right_or_wrong(love, real):
    love.evaluate("r=>{BL.drama.theyMight=()=>r?9:-9;BL.story.run(BL.story.EVENTS.find(e=>e.id==='suspect'),BL.story.partner())}", real); click(love, "choice-1"); click(love, "next"); assert love.inner_text("#blStory h2") == ("The Truth" if real else "Surprise"); walk(love, 0); assert love.errors == []

def test_divorce_with_a_child_and_kindness(love):
    love.evaluate("()=>{const o=state.lovers[0];o.bride=true;MARRIAGE.wed(o,{venue:'Garden',cost:0},true);state.family.push({kind:'child',g:'f',first:'Mia',last:'X',ageOffset:-22,look:randomLook('f',8),rel:80,otherParent:o.first+' '+o.last});BL.story.odds=()=>1;BL.drama.divorce(BL.story.partner())}"); click(love, "choice-0"); click(love, "next"); click(love, "choice-0"); click(love, "next"); assert "Mia" in love.inner_text(".bl-schoolcard p"); click(love, "choice-0"); click(love, "next"); click(love, "next")
    assert love.evaluate("[state.lovers.length,!!state.spouse,state.exes.at(-1).rel>=40]") == [0, False, True] and love.errors == []

def test_dark_switch_turns_it_all_off(love):
    love.evaluate("BL.audio.openSettings()"); love.wait_for_selector("[data-story=switch-dark]"); love.click("[data-story=switch-dark]"); assert love.evaluate("BL.story.dark()") is False
    assert love.evaluate("()=>{state.lovers[0].crazy=95;return BL.story.available().filter(([e])=>e.dark).length}") == 0 and love.errors == []

def test_at_most_one_story_a_year(love):
    r = love.evaluate("""async()=>{const T=BL.story;let n=0;const play=T.play;T.play=()=>{n++};const calm=BL.meet.calm;BL.meet.calm=f=>f();const out=[];for(let i=0;i<60;i++){n=0;T.year();out.push(n)}T.play=play;BL.meet.calm=calm;return [Math.max(...out),out.filter(x=>x).length]}"""); assert r[0] <= 1 and 5 < r[1] < 55, r
