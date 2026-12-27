"""School part 1: rooms, moments, lesson games, exams, trouble, office."""
import re, pytest

SCHOOL = """([age,g])=>{state.age=age;state.school=newSchool('Public');state.school.grades=g;state.money=5000;syncProfile();renderStats();
  notice=()=>{};BL.cinema.queue=()=>{};return state.school.level}"""

@pytest.fixture
def sch(page):
    assert page.evaluate(SCHOOL, [15, 60]) == "High School"; return page

def test_data_is_choices_not_text(sch):
    r = sch.evaluate("""()=>{const D=BL_SCHOOL,bad=[],fx=/^(>\\w+|(pop|rel|hap|hea|sma|tru|staff|mon|rec|best|secret|mentor|rep:athl|Math|Science|English|History|Arts|PE|home|ground|grp|heat|know|end|mean|crush|rival|ruleA|ruleB|speaking|team|craft|computers|performing|leading)[+-]\\d+)$/;
      const all=[...D.moments.map(m=>[m[2],m[4],m[5]]),...Object.entries(D.later).map(([k,v])=>[k,v[1],v[2]])];
      for(const [id,t,c] of all){if(t.length>190)bad.push('long '+id);if(c.length<2)bad.push('no choice '+id);for(const x of c){for(const f of [x[3],x[5]].filter(Boolean))for(const p of f.split(' '))if(!fx.test(p))bad.push(id+' '+p);if(x[1]&&BL.school.odds(x[1],null)===1)bad.push('check '+id)}}
      for(const q of D.quiz)if(new Set(q.slice(3)).size!==4)bad.push('quiz '+q[2]);return bad}""")
    assert r == []

def test_every_moment_and_choice_runs(sch):
    r = sch.evaluate("""()=>{const D=BL_SCHOOL,C=BL.school,bad=[];let n=0;const s0=state.school;for(const [id,who,t,c] of [...D.moments.map(m=>[m[2],m[3],m[4],m[5]]),...Object.entries(D.later).map(([k,v])=>[k,...v])])for(let i=0;i<c.length;i++)for(const luck of [0.01,0.99]){state.school=s0;s0.trouble=0;const d=C.days();d.rec=0;d.later=[];const m=Math.random;Math.random=()=>luck;const w=who==='mate'?s0.classmates[0]:who==='staff'?s0.faculty[0]:null;const r=C.choose({choices:c,who:w},i);Math.random=m;n++;const f=luck<.5?c[i][3]:(c[i][1]?c[i][5]:c[i][3]);if(f&&f!=='tru+2'&&!r.chips.length)bad.push('no sign '+id+i);if(!r.text)bad.push('text '+id)}return [bad,n]}""")
    assert r[0] == [] and r[1] > 350

def test_ten_moments_then_done_and_no_quick_repeats(sch):
    r = sch.evaluate("""()=>{const C=BL.school;C.open();const seen=[];for(let i=0;i<14;i++){const d=C.days();if(!d.left)break;C.moment('hall');seen.push(document.querySelector('.bl-schoolcard p').textContent);document.querySelector('[data-school=choice-0]').click();document.querySelector('[data-school=next]')?.click();if(!state.school)return 'gone'}return [seen.length,new Set(seen).size,C.days().left]}""")
    assert 5 < r[0] <= 10 and r[1] >= r[0] - 4 and r[2] == 0, r
    assert sch.locator("[data-school=room-hall]").count() == 1
    sch.click("[data-school=room-class]"); assert sch.locator("[data-school=moment]").is_disabled()
    assert sch.evaluate("()=>{state.age++;return BL.school.days().left}") == 10 and sch.errors == []

def test_what_you_did_comes_back(sch):
    r = sch.evaluate("""()=>{const C=BL.school,m=state.school.classmates[2];C.apply('>payback',m);state.age++;const e=C.next('library');return [e.id,e.who===m,e.later]}""")
    assert r == ["payback", True, True]

def play(pg, subject):
    """plays one lesson perfectly by reading the answer the game keeps for itself"""
    pg.evaluate("s=>{BL.school.days().left=5;BL.school.open();BL.school.lesson(s)}", subject)
    for _ in range(120):
        if pg.locator("[data-school=next]").count(): break
        pg.evaluate("""s=>{const a=document.querySelector('.bl-garea');if(!a)return;const bs=[...a.querySelectorAll('button')].filter(b=>!b.disabled),t=a.dataset.answer;
          if(s==='Math')bs.find(b=>b.textContent===t)?.click();if(s==='Science'){t.split(',').forEach(k=>a.querySelector(`[data-liquid="${k}"]:not(.on)`)?.click())}
          if(s==='English'){const w=a.querySelector('.word').textContent.replace(/[ _]/g,'').length;bs.find(b=>b.dataset.letter===t[w])?.click()}
          if(s==='History')bs.sort((x,y)=>x.dataset.year-y.dataset.year)[0]?.click();
          if(s==='Arts'&&/Your/.test(a.textContent)&&!window.busy){window.busy=1;t.split('').forEach((k,i)=>setTimeout(()=>{a.querySelectorAll('.bl-gpads button')[k].click();if(i===t.length-1)window.busy=0},i*60))}
          if(s==='PE'){const z=a.querySelector('.bl-gtrack i'),m=a.querySelector('.bl-gtrack b');const l=parseFloat(z.style.left),w=parseFloat(z.style.width),p=parseFloat(m.style.left);if(p>l+3&&p<l+w-3)a.querySelector('.bl-go').click()}}""", subject)
        pg.wait_for_timeout(60 if subject == "PE" else 170)
    return pg.inner_text(".bl-stars")

@pytest.mark.parametrize("subject", ["Math", "Science", "English", "History", "Arts", "PE"])
def test_lessons_can_be_won(sch, subject):
    before = sch.evaluate("s=>BL.academics.sync(state.school).marks[s]", subject)
    stars = play(sch, subject)
    assert stars.count("★") >= (1 if subject == "PE" else 3), stars
    assert sch.evaluate("s=>BL.academics.sync(state.school).marks[s]", subject) > before
    assert sch.errors == []

def test_skipping_a_lesson_is_fair(sch):
    sch.evaluate("BL.school.open();BL.school.lesson('Math')"); sch.click("[data-school=skipgame]"); sch.wait_for_selector("[data-school=next]")
    assert sch.inner_text(".bl-stars").count("★") == 1

def exam(pg, prep, right=True):
    pg.evaluate("BL.school.open()"); pg.click("[data-school=exam]")
    for p in prep: pg.click(f"[data-prep={p}]")
    pg.click("[data-school=startexam]")
    for _ in range(40):
        if pg.locator(".bl-question").count() == 0: break
        pg.evaluate("r=>{const a=document.querySelector('.bl-schoolbody').dataset.answer;const b=[...document.querySelectorAll('.bl-gopts.one button')].filter(x=>!x.disabled);(b.find(x=>(x.dataset.a===a)===r)||b[0])?.click()}", right); pg.wait_for_timeout(260)

def test_exam_good_then_report(sch):
    exam(sch, ["study", "sleep"]); assert "★★★★★" in sch.inner_text(".bl-stars")
    assert sch.evaluate("Math.round(state.school.grades)") >= 67 and sch.evaluate("BL.school.examDue()") is False
    sch.locator(".bl-schoolbody button").first.click(); assert sch.errors == []

def test_exam_bad_brings_parents(sch):
    sch.evaluate("state.school.grades=40;BL.academics.sync(state.school)"); exam(sch, ["group", "sleep"], False)
    assert "☆☆☆☆☆" in sch.inner_text(".bl-stars") and sch.locator(".bl-schoolcard button").count() == 4
    rel = sch.evaluate("aliveParents()[0].rel"); sch.locator(".bl-schoolcard button").nth(1).click()
    assert sch.evaluate("aliveParents()[0].rel") >= min(100, rel) and sch.errors == []

def test_caught_cheating(sch):
    sch.evaluate("window.r0=Math.random;Math.random=()=>0.05"); exam(sch, ["cheat", "sleep"]); sch.evaluate("Math.random=window.r0")
    sch.click("[data-school=own]"); assert "☆☆☆☆☆" in sch.inner_text(".bl-stars")
    assert sch.evaluate("BL.school.days().later.some(x=>x.id==='detention')") and sch.errors == []

def test_trouble_climbs_to_expulsion(sch):
    r = sch.evaluate("""()=>{const C=BL.school;const steps=[];for(let i=0;i<14&&state.school;i++){C.days().later=[];const ch=C.apply('rec+1',null);if(ch.some(c=>/Suspended|Expelled/.test(c[0]))){steps.push(ch.at(-1)[0]);C.sentence();C.sentence=null}}return [steps,!!state.school]}""")
    assert r == [["Suspended", "Expelled"], False]
    assert sch.errors == []

def test_office_reaches_everything_the_old_menu_had(sch):
    sch.evaluate("BL.school.open()"); sch.click("[data-school=office]")
    ids = sch.evaluate("[...document.querySelectorAll('.bl-officegrid button')].map(b=>b.dataset.school)")
    assert {"o-marks", "o-info", "o-class", "o-faculty", "o-clubs", "o-club", "o-book", "o-parttime", "o-gigs", "o-change"} <= set(ids)
    sch.click("[data-school=o-class]"); sch.wait_for_timeout(200); assert sch.evaluate("sTitle.textContent") == "CLASS" and sch.evaluate("document.elementFromPoint(195,300).closest('#screen')!==null")
    sch.evaluate("sBack.onclick()"); sch.wait_for_timeout(200); assert sch.locator("#blSchool .bl-rooms").count() == 1
    sch.click("[data-school=room-gym]"); sch.click("[data-school=team]"); assert sch.locator("[data-school^=sport-]").count() == 6 and sch.errors == []

def test_work_tab_opens_school_and_people_are_real(sch):
    sch.click("[data-bl=work]"); sch.wait_for_timeout(400); assert sch.locator("#blSchool").count() == 1
    assert sch.locator("#blTabs .on").get_attribute("data-bl") == "work"
    sch.click("[data-school=room-hall]"); sch.locator(".bl-pupil").first.click(); sch.wait_for_timeout(500)
    ids = sch.evaluate("[...document.querySelectorAll('.bl-grid button')].map(b=>b.dataset.do)")
    assert "talk" in ids and "befriend" in ids and not {"makelove", "kiss", "hookup", "plandate"} & set(ids)
    sch.click(".bl-card .bl-x"); assert sch.locator("#blSchool").count() == 1
    sch.click("[data-bl=people]"); sch.wait_for_timeout(400); assert sch.locator("#blSchool").count() == 0
    sch.click("[data-f=school]"); sch.wait_for_timeout(300); assert sch.locator(".bl-person").count() >= 10 and sch.errors == []

def test_teacher_and_pupil_never(sch):
    assert sch.evaluate("()=>{const t=BL.people.school().filter(p=>p.kind==='staff');state.age=18;const r=t.some(p=>BL.social.romantic(p)||BL.love.can(p)||BL.flirt.can(p)||BL.dates.can(p));state.age=15;return r}") is False

def test_little_ones_and_small_phones(make_page):
    pg = make_page(320, 568); assert pg.evaluate(SCHOOL, [7, 60]) == "Elementary School"; pg.evaluate("BL.school.open()")
    assert pg.locator("[data-school=room-yard]").count() == 1 and pg.locator("[data-school=exam]").count() == 0 and pg.evaluate("BL.school.days().left") == 10
    for k in ["room-yard", "moment"]: pg.click(f"[data-school={k}]")
    assert pg.evaluate("(()=>{const b=document.querySelector('.bl-schoolbody');return b.scrollWidth<=b.clientWidth+1})()") and pg.errors == []


# ---- part 2: groups, bully, crush, home ----
def test_group_events_run_and_joining_works(sch):
    r = sch.evaluate("""()=>{const P=BL.school.people,bad=[];let n=0;for(const [g,l] of Object.entries(P.TABLE))l.forEach((e,i)=>{if(e[0].length>175||e[1].length<3)bad.push(g+i);n+=e[1].length});return [bad,n]}""")
    assert r[0] == [] and r[1] >= 50
    sch.evaluate("BL.school.open();BL.school.room('cafeteria')"); sch.click("[data-school=tables]"); assert sch.locator(".bl-tables button").count() == 4
    sch.evaluate("()=>{const c=BL.school.people.crew();c.rep.smart=60;state.school.classmates.forEach((o,i)=>o.blGroup=['pop','smart','art','rebel'][i%4])}")
    sch.click("[data-school=table-smart]"); sch.click("[data-school=join]"); sch.click("[data-school=choice-1]"); assert sch.evaluate("state.blCrew.id") == "smart"
    sch.click("[data-school=next]"); sch.evaluate("()=>{state.blCrew.rep.rebel=60;BL.school.people.group('rebel')}"); before = sch.evaluate("state.blCrew.rep.smart")
    sch.click("[data-school=join]"); sch.click("[data-school=choice-2]"); assert sch.evaluate("state.blCrew.id") == "rebel" and sch.evaluate("state.blCrew.rep.smart") < before and sch.errors == []

def test_own_group_and_bringing_groups_together(sch):
    sch.evaluate("BL.school.open();BL.school.people.tables()"); sch.click("[data-school=startgroup]")
    for k in ["name-0", "rule-1", "member-0", "member-1", "member-2"]: sch.click(f"[data-school={k}]")
    sch.click("[data-school=found]"); assert sch.evaluate("[state.blCrew.id,state.blCrew.own.names.length]") == ["own", 3]
    sch.click("[data-school=sit]"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]")
    for y in range(3):
        sch.evaluate("()=>{const d=BL.school.days();d.left=5;const c=state.blCrew;c.rep.pop=c.rep.art=80;BL.school.people.tables()}"); sch.click("[data-school=bridge]"); sch.click(f"[data-school=choice-{[0,1,1][y]}]"); sch.click("[data-school=next]"); sch.evaluate("()=>{state.age=[17,15,17][%d]}" % y)
    assert sch.evaluate("state.blCrew.bridge.done") is True and sch.errors == []

def test_bully_has_a_reason_and_it_can_end(sch):
    r = sch.evaluate("""()=>{const P=BL.school.people,C=BL.school,o=state.school.classmates[1],out=[];for(const why of ['home','fear','envy']){state.blBully={name:o.first+' '+o.last,why,heat:45,known:false,done:false,met:1,o};let n=0;while(!state.blBully.done&&n<40){n++;const e=P.bullyEvent();C.choose(e,0)}out.push([state.blBully.done,state.blBully.known,n])}return out}""")
    assert all(x[0] and x[1] for x in r), r
    assert sch.evaluate("""()=>{const o={...state.school.classmates[2]};state.blBully={name:o.first+' '+o.last,why:'home',heat:50,o};state.school=newSchool('Public');BL.school.days();return state.school.classmates.some(x=>x.first+' '+x.last===state.blBully.name)}""")

def test_crush_is_innocent_and_opposite(sch):
    sch.evaluate("()=>{state.school.classmates.forEach((o,i)=>{o.g=i%2?'f':'m'});BL.school.open();BL.school.room('hall')}"); sch.click("[data-school=newcrush]")
    sch.click("[data-school=crush-0]"); assert sch.evaluate("()=>{const c=state.blCrush;return state.school.classmates.find(o=>o.first+' '+o.last===c.name).g}") != sch.evaluate("PG()")
    for _ in range(5): sch.click("[data-school=crush]"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); sch.evaluate("BL.school.days().left=5;BL.school.room('hall')")
    assert sch.evaluate("state.blCrush.love") > 50 and sch.errors == []
    text = sch.evaluate("JSON.stringify(BL.school.people.CRUSH)").lower(); assert not re.search(r"\b(kiss\w*|bed|sexy|body)\b", text)

def test_home_rules_grounding_and_evening(sch):
    sch.evaluate("BL.school.open()"); sch.click("[data-school=rules]"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); assert sch.evaluate("state.blHome.rule") == "strict"
    sch.click("[data-school=evening]"); assert sch.locator(".bl-pupil").count() == 2 and sch.evaluate("BL.people.find(aliveParents()[0]).age") >= 25 and sch.locator(".bl-roomview .bl-baby, .bl-roomview [data-baby]").count() == 0; sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); assert sch.locator("[data-school=evening]").count() == 0
    sch.evaluate("()=>{state.blHome.grounded=state.age;BL.school.room('out')}"); sch.click("[data-school=grounded]"); sch.click("[data-school=choice-1]"); assert sch.evaluate("state.blHome.grounded") == 0 and sch.errors == []


# ---- part 3: clubs, contests, big days, kinds of schools ----
CLUBPLAY = """k=>{const a=document.querySelector('.bl-garea');if(!a)return;const q=s=>[...a.querySelectorAll(s)],t=a.dataset.answer,bs=q('button').filter(b=>!b.disabled);
 if(k==='Debate'&&!q('.ok,.no').length)bs.find(b=>b.textContent===t)?.click();
 if(k==='Lines'){const w=t.split(' '),i=q('.bl-gwords button:disabled').length;q('.bl-gwords button').filter(b=>!b.disabled).find(b=>b.textContent===w[i])?.click()}
 if(k==='Rhythm'){const now=performance.now();BL.schoolGames.kit.notes.forEach(m=>{if(!m.hit&&!m.gone&&Math.abs(m.at-now)<90)BL.schoolGames.kit.hit(m.k)})}
 const at=t+document.querySelectorAll('.bl-gdots .ok,.bl-gdots .no').length;if(k==='Robot'&&a.dataset.done!==at){a.dataset.done=at;t.split('').forEach(s=>a.querySelector(`[data-step="${s}"]`).click());a.querySelector('.bl-go').click()}
 if(k==='Copy'&&a.dataset.open&&a.dataset.done!==a.dataset.open+t){a.dataset.done=a.dataset.open+t;const c=q('.bl-gridgame button');t.split(',').forEach(i=>c[+i].click())}
 if(k==='Knight'&&t!=='')a.querySelector(`[data-k="${t}"]`)?.click();
 if(k==='Pack')bs.find(b=>b.dataset.good&&!b.classList.contains('ok'))?.click();
 if(k==='Steps'){const n=q('button.ok').length;a.querySelector(`[data-step="${n}"]`)?.click()}}"""

def play_club(pg, kind, stop="[data-school=next]", limit=260):
    for _ in range(limit):
        if pg.locator(stop).count(): return
        pg.evaluate(CLUBPLAY, kind); pg.wait_for_timeout(40 if kind == "Rhythm" else 150)
    raise AssertionError(f"{kind} never ended")

@pytest.mark.parametrize("club,kind", [("debate", "Debate"), ("drama", "Lines"), ("band", "Rhythm"), ("cs", "Robot"), ("art", "Copy"), ("chess", "Knight"), ("outdoors", "Pack"), ("habitat", "Steps")])
def test_club_games_can_be_won(sch, club, kind):
    sch.evaluate("()=>{BL.school.open();BL.school.clubs.list()}"); sch.click(f"[data-school=club-{club}]"); sch.click("[data-school=practice]"); play_club(sch, kind)
    assert sch.inner_text(".bl-stars").count("★") >= 2 and sch.evaluate("state.blClub.pts") > 25 and sch.errors == []

def test_club_rank_vote_decisions_and_contest(sch):
    sch.evaluate("()=>{BL.school.open();BL.school.clubs.join('chess');Object.assign(state.blClub,{rank:1,pts:150,played:state.age});BL.school.clubs.home()}")
    sch.click("[data-school=vote]"); sch.click("[data-school=choice-1]"); assert sch.evaluate("state.blClub.rank") == 2; sch.click("[data-school=next]")
    sch.click("[data-school=lead]"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); assert sch.evaluate("state.blSkills.leading") >= 8
    sch.click("[data-school=contest]"); sch.click("[data-school=startcontest]"); play_club(sch, "Knight"); assert sch.locator(".bl-versus").count() == 1; sch.click("[data-school=next]")
    assert sch.evaluate("state.blClub.won") == 1 and sch.locator("[data-school=contest]").count() == 0 and sch.errors == []

def test_story_clubs_and_own_club(sch):
    for id in ["news", "council"]:
        sch.evaluate("id=>{BL.school.days().left=5;BL.school.open();BL.school.clubs.join(id);BL.school.clubs.home()}", id); sch.click("[data-school=practice]"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); assert sch.locator(".bl-stars").count() == 1; sch.click("[data-school=next]")
    sch.click("[data-school=leaveclub]"); sch.click("[data-school=startclub]")
    for k in ["name-1", "what-2", "member-0", "member-1", "member-2"]: sch.click(f"[data-school={k}]")
    sch.click("[data-school=foundclub]"); assert sch.evaluate("[state.blClub.id,state.blClub.kind]") == ["own", "Robot"] and sch.errors == []

def test_old_club_progress_moves_over(sch):
    assert sch.evaluate("()=>{state.clubsPlus={clubs:{Debate:{active:true,role:'Club Leader',years:3}}};state.school.club=null;BL.school.clubs.migrate();return [state.blClub.id,state.blClub.rank,!!state.clubsPlus]}") == ["debate", 2, False]

def test_prom_talent_sportsday_graduation(sch):
    sch.evaluate("()=>{state.age=17;const o=state.school.classmates.find(x=>x.g!==PG())||state.school.classmates[0];o.rel=95;state.blCrush={name:o.first+' '+o.last,love:95,step:5};state.school.popularity=95;BL.school.open()}")
    sch.click("[data-school=big-dance]"); sch.click("[data-school=wear-0]"); sch.evaluate("window.r0=Math.random;Math.random=()=>0.01"); sch.click("[data-school=ask-crush]"); sch.evaluate("Math.random=window.r0"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); sch.click("[data-school=choice-1]"); sch.click("[data-school=next]")
    play_club(sch, "Rhythm"); assert sch.evaluate("state.blCrown") is True; sch.click("[data-school=next]"); assert sch.locator("[data-school=big-dance]").count() == 0
    sch.evaluate("BL.school.days().exam=17;BL.school.open()"); sch.click("[data-school=big-grad]")
    for i in range(3): sch.click(f"[data-school=choice-{i}]"); sch.click("[data-school=next]")
    sch.click("[data-school=hat]"); sch.click("[data-school=openbook]"); assert sch.locator(".bl-book p").count() >= 1
    sch.evaluate("()=>{state.age=12;BL.school.open()}"); sch.click("[data-school=big-talent]"); sch.click("[data-school=act-argue]"); play_club(sch, "Debate"); sch.click("[data-school=next]")
    sch.evaluate("()=>{state.age=10;BL.school.open()}"); sch.click("[data-school=big-sport]"); sch.click("[data-school=skipgame]"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); assert sch.errors == []

def test_kinds_of_schools(sch):
    sch.evaluate("BL.school.open();BL.school.office()"); sch.click("[data-school=o-change]"); assert sch.locator("[data-school^=type-]").count() == 4
    sch.evaluate("window.r0=Math.random;Math.random=()=>0.01"); sch.click("[data-school=type-boarding]"); sch.click("[data-school=choice-0]"); sch.evaluate("Math.random=window.r0"); sch.click("[data-school=next]")
    assert sch.evaluate("state.school.blType") == "boarding" and sch.locator("[data-school=room-dorm]").count() == 1 and sch.locator("[data-school=room-out]").count() == 0
    sch.click("[data-school=room-dorm]"); sch.click("[data-school=callhome]"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]")
    assert sch.evaluate("()=>{state.school=newSchool('Private');BL.school.days();return state.school.blType}") == "boarding" and sch.errors == []


# ---- part 4: sports, league, real names ----
MOVE = """()=>{const b=document.querySelector('.bl-play');if(!b||document.querySelector('.bl-call'))return;const k=b.dataset.kind,c=s=>b.querySelector(`[data-school=${s}]`)?.click();
 if((k==='aim'||k==='time')&&b.ok&&b.ok())c('do');if(k==='pass'&&b.free!=null)c('pass-'+b.free);if(k==='read'&&b.way!=null)c('read-'+b.way);if(k==='race')for(let i=0;i<4;i++)c('race-'+b.next())}"""

def play_sport(pg, limit=900):
    for _ in range(limit):
        if pg.locator("[data-school=next]").count(): return
        if pg.locator("[data-school=half-1]").count(): pg.click("[data-school=half-1]")
        pg.evaluate(MOVE); pg.wait_for_timeout(35)
    raise AssertionError("the match never ended")

@pytest.mark.parametrize("sport", ["soccer", "basketball", "football", "baseball", "swimming", "track"])
def test_tryout_and_match(sch, sport):
    sch.evaluate("()=>{BL.school.open();BL.school.sports.home()}"); sch.click(f"[data-school=sport-{sport}]"); sch.click("[data-school=pos-0]"); play_sport(sch)
    assert sch.evaluate("state.blTeam&&state.blTeam.sport") == sport; sch.click("[data-school=next]")
    sch.click("[data-school=match]"); play_sport(sch); assert sch.locator(".bl-versus").count() == 1
    assert sch.evaluate("state.blTeam.season.week") == 1 and sch.evaluate("state.blTeam.rates[0]") >= 5 and sch.errors == []

TEAM = "(k)=>{notice=()=>{};state.blTeam={sport:'soccer',pos:'Striker',skill:k,seasons:1,awards:[],cups:0,stat:0,rates:[],trained:0};BL.school.sports.season(state.blTeam);BL.school.open()}"

def test_season_table_playoffs_and_year(sch):
    r = sch.evaluate("""(T)=>{const set=eval(T),S=BL.school.sports,out={cup:0,po:0};for(let k=0;k<40;k++){set(k%2?90:35);const t=state.blTeam;let n=0;while(t.season.stage!=='done'&&n++<12)S.simulate(t);const s=t.season,tb=S.table(t);if(tb.length!==9||s.w+s.l!==8||s.opps.some(o=>!o.res))out.bad=JSON.stringify(s);if(k%2)out.cup+=t.cups;else out.low=(out.low||0)+t.cups;out.po+=n>8}return out}""", TEAM)
    assert "bad" not in r and r["cup"] > (r.get("low") or 0) and r["po"] > 5, r
    sch.evaluate("(T)=>{eval(T)(60);BL.school.sports.home()}", TEAM); sch.click("[data-school=skipto]"); assert sch.evaluate("state.blTeam.season.week") == 4 and sch.locator(".bl-go.rival").count() == 1
    sch.click("[data-school=table]"); assert sch.locator(".bl-league .me").count() == 1 and sch.locator(".bl-league p").count() == 17
    assert sch.evaluate("()=>{state.age=16;BL.school.sports.year();return [state.blTeam.seasons,state.blTeam.season.week,state.blTeam.season.age]}") == [2, 0, 16] and sch.errors == []

def test_captain_trouble_scout_tired(sch):
    sch.evaluate("(T)=>{eval(T)(70);const t=state.blTeam;t.rates=[7,8,7];t.season.week=3;BL.school.sports.home()}", TEAM)
    sch.evaluate("window.r0=Math.random;Math.random=()=>0.01"); sch.click("[data-school=captain]"); sch.click("[data-school=choice-1]"); sch.evaluate("Math.random=window.r0"); assert sch.evaluate("state.blTeam.captain") is True; sch.click("[data-school=next]")
    sch.click("[data-school=trouble]"); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]")
    sch.click("[data-school=scout]"); sch.click("[data-school=choice-1]"); sch.click("[data-school=next]"); assert sch.evaluate("state.blPro") == "soccer"
    sch.evaluate("()=>{state.blTeam.tired=true;BL.school.sports.home();window.r0=Math.random;Math.random=()=>0.1}"); sch.click("[data-school=train]"); sch.evaluate("Math.random=window.r0"); sch.click("[data-school=choice-1]"); sch.click("[data-school=next]")
    assert sch.locator("[data-school=match]").count() == 0 and sch.errors == []

def test_old_league_moves_over_and_names_are_real_but_never_blamed(sch):
    assert sch.evaluate("()=>{state.blTeam=null;state.leagues={sport:'basketball',pos:'Point guard',skill:66,awards:['Champion'],captain:true,seasons:2};BL.school.sports.migrate();const t=state.blTeam;return [t.sport,t.pos,t.skill,t.cups,t.captain,state.leagues]}") == ["basketball", "Guard", 66, 1, True, None]
    r = sch.evaluate("()=>Object.keys(BL_REAL_SCHOOLS).map(c=>{state.country=c;return ['Elementary School','Middle School','High School'].every(l=>SCHOOL_NAMES_FOR(c,l).length>3&&pickSchoolName(c,l))})"); assert len(r) == 20 and all(r)
    assert sch.evaluate("()=>{const n=state.school.name;punish(3);punish(6);return document.getElementById('log').textContent.split('\\n').some(x=>/expelled|suspended/.test(x)&&x.includes(n)&&/(expelled|suspended) from /.test(x)&&x.includes('from '+n))}") is False


# ---- part 5: later life ----
GROWN = """()=>{notice=()=>{};const s=state.school,n=(o,t)=>{o.rel=t==='friend'?90:50;return o};s.classmates.length=Math.min(12,s.classmates.length);const c=s.classmates;n(c[0],'friend');state.friends.push(c[0]);c[1].blHurt=1;state.blBully={name:c[2].first+' '+c[2].last,why:'home',done:false,heat:30,o:c[2]};state.blCrush={name:c[3].first+' '+c[3].last,love:60};BL.school.later.remember();state.age=28;state.school=null;renderStats()}"""

def test_later_data_and_people_age(sch):
    sch.evaluate(GROWN)
    assert sch.evaluate("state.blAlumni.slice(0,4).map(o=>o.tag).sort()") == ["bully", "crush", "friend", "hurt"]
    assert sch.evaluate("personAge(state.blAlumni[0])") == 28
    assert sch.evaluate("()=>{const L=BL.school.later,bad=[];for(const [k,l] of Object.entries(L.MEET)){if(l.length!==3)bad.push(k);for(const e of l)for(const c of e[1])for(const p of ((c[3]||'')+' '+(c[5]||'')).split(' ').filter(Boolean))if(!/^(hap|hea|sma|rel|mon|perf|pal|speaking|team|leading|performing)[+-]\\d+$/.test(p)||(c[1]&&!c[4]))bad.push(k+p)}return bad}") == []

@pytest.mark.parametrize("age", [28, 38, 58])
def test_reunion_plays_through(sch, age):
    sch.evaluate(GROWN); sch.evaluate("a=>{state.age=a;BL.school.later.reunion()}", age); n = 0
    while sch.locator("[data-school=choice-0]").count(): sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); n += 1
    assert n == 4; sch.click("[data-school=next]"); assert sch.locator("#blSchool").count() == 0 and sch.errors == []

def test_old_friend_offers_and_boss(sch):
    sch.evaluate(GROWN)
    for k in ["money", "wedding", "boss", "job"]:
        sch.evaluate("k=>BL.school.later.visit(state.blAlumni[0],k)", k); sch.click("[data-school=choice-0]"); sch.click("[data-school=next]"); sch.wait_for_timeout(200); assert sch.locator("#blSchool").count() == 0, k
    assert sch.evaluate("!!state.job") and sch.errors == []

def test_invitation_card_and_pro_contract(sch):
    sch.evaluate(GROWN); sch.evaluate("()=>{popupQueue.length=0;state.blPro='soccer';state.age=18;BL.school.later.year()}"); sch.wait_for_selector("#evWrap.open", timeout=8000)
    sch.wait_for_timeout(600); sch.locator("#ev [data-c]").first.dblclick(force=True, no_wait_after=True); sch.wait_for_function("!!state.job", timeout=8000); assert "Soccer" in sch.evaluate("state.job.t") and sch.errors == []

def test_skills_help_at_work(sch):
    assert sch.evaluate("()=>{state.blSkills={computers:80};const j=JOB_DATA.fulltime.find(x=>/Program|Software/.test(x.t));const a=blSkillHelp(j),b=blSkillHelp(JOB_DATA.fulltime.find(x=>/Baker/.test(x.t)));return a>0.15&&b===0}")

@pytest.mark.parametrize("row", ["info", "class", "faculty", "clubs", "parttime", "marks"])
def test_office_lists_open_even_while_a_message_shows(sch, row):
    sch.evaluate("r=>{BL.school.open();BL.school.office();toast.classList.add('show');document.querySelector(`[data-school=o-${r}]`).click();toast.classList.remove('show')}", row); sch.wait_for_timeout(500)
    assert sch.evaluate("!!document.querySelector('#screen.open, #evWrap.open')") and sch.errors == []
