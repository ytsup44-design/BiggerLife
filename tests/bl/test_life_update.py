"""More buttons, the other half of the family, moods and character, people with lives of their own, and parties."""
import pytest
from test_big_love import SET, WALK, check, big  # noqa: F401

PRESS = """(q)=>{const out=[];const S=BL.social;for(const id of Object.keys(S.ACTIONS)){if(!S.can(q,id))continue;for(let i=0;i<4;i++){const r=S.act(q,id);if(!r)break;out.push(id+': '+r.line);if(id==='x-door'||id==='reunite'||id==='numbers')break}}return out}"""

@pytest.fixture
def life(big):
    big.evaluate("()=>{BL.rich.film=(l,d)=>d();BL.cinema.enabled=()=>false;state.friends.forEach(o=>o.rel=75)}"); return big

def test_new_buttons_for_everybody(life):
    r = life.evaluate("""()=>{const press=%s,all={},S=BL.social;const ps=[...BL.people.list(),...BL.people.kin()];walk(7);
      for(const p of ps)for(const spot of Object.keys(BL.ACTS.SPOT)){BL.acts.setSpot(p,spot);S.mind(p).resentment=30;p.obj.married=p.kind==='lover';p.obj.blMem=[{a:20,t:'You kissed'},{a:21,t:'You gave a gift'}];all[p.kind]=(all[p.kind]||[]).concat(press(p))}return all}""" % PRESS)
    for k in ("lover", "friend", "parent", "inlaw"): assert len({x.split(":")[0] for x in r[k]}) >= (45 if k == "lover" else 14), (k, len(r[k]))
    for l in r.values(): check(life, l)
    assert not any("x-neck" in x or "kiss" in x.split(":")[0] for x in r["parent"])

def test_every_button_can_come_up_and_is_well_formed(life):
    r = life.evaluate("""()=>{const bad=[];const ids=new Set();for(const [id,g,tab,l,o,good,no] of BL.ACTS.ACTS){if(ids.has(id))bad.push('double '+id);ids.add(id);if(!BL.ACTS.GROUP[g])bad.push(id+' group');if(!good.length||!no.length||!l)bad.push(id);if(o.at&&!BL.ACTS.SPOT[o.at])bad.push(id+' spot');if(o.when&&!BL.acts.PAST[o.when])bad.push(id+' when');if((g==='hot'||g==='filthy')&&!o.x)bad.push(id+' must be for grown-ups')}
      for(const [p,l] of Object.entries(BL.ACTS.QUICK))l.forEach(q=>{if(q.length!==3||q[2].length!==3)bad.push(p+q[0])});return bad}""")
    assert r == []

def test_no_romance_buttons_under_18_or_in_the_family(life):
    r = life.evaluate("""()=>{const S=BL.social,love=(p)=>Object.keys(S.ACTIONS).filter(id=>S.ACTIONS[id].tab==='love'&&S.can(p,id));const out={};const kin=BL.people.kin();out.parents=kin.filter(p=>['mother','father','grandmother','grandfather','niece','nephew'].includes(p.obj.role)).flatMap(love);out.own=BL.people.list().filter(p=>p.kind==='parent'||p.kind==='fam').flatMap(love);
      out.sister=love(kin.find(p=>BL.inlaws.may(p))).length;state.age=16;out.teen=BL.people.kin().flatMap(love);state.age=30;return out}""")
    assert r["parents"] == [] and r["own"] == [] and r["teen"] == [] and r["sister"] >= 6, r

def test_the_cards_draw(life):
    for sel in ["BL.story.partner()", "BL.people.list().find(p=>p.kind==='friend')", "BL.people.list().find(p=>p.kind==='parent')", *[f"BL.people.kin()[{i}]" for i in range(11)]]:
        life.evaluate("(0,eval)('window.pp='+%r)" % sel)
        if not life.evaluate("!!window.pp"): continue
        life.evaluate("BL.closeup.open(pp)"); assert life.locator("#blClose .bl-tb").count() >= 1; assert life.locator("#blClose [data-do=spot]").count() == 1
        life.evaluate("()=>{document.querySelector('#blClose [data-do=spot]').click()}"); life.locator("#blClose [data-do=spot-park]").click(); assert "park" in life.evaluate("document.querySelector('#blClose .bl-stage').style.backgroundImage")
        n = life.locator("#blClose [data-do^=more-]").count()
        if n: life.locator("#blClose [data-do^=more-]").first.click()
        life.evaluate("()=>document.querySelector('#blClose [data-do^=x-]')?.click()"); check(life, [life.locator("#blClose").inner_text()]); life.evaluate("BL.closeup.close()")

def test_family_tab_shows_both_sides(life):
    life.evaluate("()=>{const e=makeLover({g:g0,ages:[31,31]});e.exAt=state.age-1;state.exes.push(e);document.querySelector('[data-bl=people]').click();document.querySelector('[data-f=family]').click()}")
    assert life.locator("#blPeople [data-side]").count() == 4; assert life.locator("#blPeople .bl-person").count() >= 10
    life.locator("#blPeople [data-side]").nth(3).click(); assert life.locator("#blPeople .bl-person").count() >= 8; check(life, [life.locator("#blPeople").inner_text()])
    life.evaluate("()=>{const p=BL.people.kin(BL.people.sides()[1].id).find(p=>BL.inlaws.may(p));BL.kinfolk.revenge(p)}"); check(life, life.evaluate(WALK, 1)); life.evaluate("()=>{BL.story.close();BL.closeup.close()}")

def test_what_you_do_with_the_in_laws(life):
    for seed in range(3, 14):
        life.evaluate("(s)=>{walk(s);const l=BL.people.kin().filter(p=>p.age>=18);window.q=l[s%l.length];BL.kinfolk.out(q)}", seed); check(life, life.evaluate(WALK, 3))
        t = life.evaluate("[1,2,3,4,5,6].map(()=>BL.kinfolk.tell(q).line)"); check(life, t); assert len(set(t)) >= 3
    before = life.evaluate("()=>{window.q=BL.people.kin().find(p=>BL.inlaws.may(p));BL.closeup.open(q);return q.obj.rel}")
    life.evaluate("()=>{document.querySelector('#blClose [data-do=kingift-0]').click()}"); assert life.evaluate("q.obj.rel") > before; life.evaluate("()=>{document.querySelector('#blClose [data-do=kinalone]').click()}"); check(life, life.evaluate(WALK, 1))

def test_moods_change_the_odds_and_the_face(life):
    r = life.evaluate("""()=>{const o={},p=BL.story.partner();state.blChar={v:1,born:['dreamer','shy'],grown:[],n:{}};for(const k of Object.keys(BL.moods.DATA)){state.blMood=null;BL.moods.set(k,'x',3);o[k]=['~sweet.5','~tease.5','~honest.5','~bold.5'].map(c=>BL.story.odds(c,p));const f=BL.story.me('street');o[k].push(f.dataset.feel||'')}return o}""")
    assert r["furious"][0] < r["fine"][0] < r["inlove"][0] and r["scared"][3] < r["fine"][3] < r["top"][3] and r["silly"][1] > r["fine"][1] and r["tired"][4] == "tired" and r["fine"][4] == ""
    for k in r:
        life.evaluate("(k)=>{state.blMood=null;BL.moods.set(k,'Because of Lina.',3);BL.moods.page()}", k); check(life, [life.locator("#blStory").inner_text()])
        for i in range(life.locator("[data-story^=md-]").count()): life.evaluate("(k)=>{state.blMood=null;BL.moods.set(k,'x',3);BL.moods.page()}", k); life.locator("[data-story^=md-]").nth(i).click(); check(life, life.evaluate(WALK, 1))
    assert life.evaluate("()=>{state.blMood=null;BL.story.breakUp(BL.story.partner());return BL.moods.get().k}") == "heartbroken"
    assert life.evaluate("()=>{state.age=15;state.blMood=null;BL.moods.set('horny');const a=BL.moods.get().k;state.age=30;return a}") == "silly"

def test_character_grows(life):
    r = life.evaluate("""()=>{state.blChar=null;const a=BL.moods.traits();const again=BL.moods.traits();for(let i=0;i<40;i++)BL.moods.did('hothead');const b=BL.moods.traits();for(const k of ['funny','brave','evil','flirt','party','liar','ambitious','kind'])for(let i=0;i<40;i++)BL.moods.did(k);return [a,again,b,BL.moods.traits()]}""")
    assert len(r[0]) == 2 and r[0] == r[1] and "hothead" in r[2] and 2 < len(r[3]) <= 6 and not {"kind", "evil"} <= set(r[3]), r

def test_people_live_on_their_own(life):
    life.evaluate("()=>{for(let i=0;i<8;i++){const o=makeLover({g:i%2?'f':'m',ages:[24+i,24+i]});o.rel=60;state.friends.push(o)}BL.people.kin();for(let y=0;y<45;y++){state.age=22+(y%30);BL.alive.year()}state.age=30}")
    r = life.evaluate("({kinds:[...new Set(state.blAlive.news.map(n=>n.k))],t:state.blAlive.news.map(n=>n.t),pairs:state.blAlive.pairs.length})"); check(life, r["t"]); assert len(r["kinds"]) >= 5, r["kinds"]
    assert life.evaluate("()=>{const own=BL.story.partner();return state.blAlive.pairs.some(p=>own&&[p.a,p.b].includes(own.name)&&p.s!=='over')}") is False
    for k in ["pair", "wed", "split", "baby", "feud", "job", "fired", "move", "odd", "gossip", "know", "praise", "peace"]:
        for j in range(2):
            life.evaluate("(k)=>{const l=BL.alive.pool(),d=BL.alive.db(),f=p=>({first:p.obj.first,last:p.obj.last,look:p.obj.look,g:p.g,age:p.age});d.news=[{y:state.birthYear+state.age,k,t:'x',who:[f(l[0]),f(l[1])],n:[l[0].name,l[1].name]}];BL.alive.page()}", k)
            b = life.locator("#blStory [data-story^=nw-0-]"); assert b.count() >= 1
            if b.count() > j: b.nth(j).click(); check(life, life.evaluate(WALK, 1))

def test_they_come_to_you(life):
    ids = life.evaluate("BL.story.EVENTS.map(e=>e.id).filter(i=>i.startsWith('al-'))"); assert len(ids) == 8
    for s in range(3, 27):
        life.evaluate("(s)=>{walk(s*13);state.lovers.length=0;if(s%2){addLover(makeLover({g:g0,ages:[30,30]}))}state.friends.forEach(o=>{o.rel=70;delete o.blNoFl});if(state.friends.length<3)for(let i=0;i<3;i++){const o=makeLover({g:g0,ages:[29,31]});o.rel=70;state.friends.push(o)}const l=BL.people.list().filter(p=>p.kind==='friend'&&BL.social.attracted(p));BL.alive.flirt(l[s%l.length],s%4)}", s); check(life, life.evaluate(WALK, 5)); life.evaluate("BL.story.close()")
        life.evaluate("([ids,s])=>{const l=BL.alive.pool();BL.alive.db().feuds=[{a:l[0].name,b:l[1].name,at:20}];const e=BL.story.EVENTS.find(x=>x.id===ids[s%ids.length]),c=e.when();if(c)BL.story.run(e,c===true?null:c)}", [ids, s]); check(life, life.evaluate(WALK, 5)); life.evaluate("BL.story.close()")

@pytest.mark.parametrize("kind", ["house", "pool", "costume"])
def test_a_whole_party(life, kind):
    for seed in range(3, 9):
        life.evaluate("(s)=>{walk(s*29);state.money=9e5;const e=makeLover({g:g0,ages:[31,31]});state.exes=[e];const l=BL.alive.pool();if(l.length>1)BL.alive.db().feuds=[{a:l[0].name,b:l[1].name,at:20}];BL.party.open()}", seed)
        life.locator(f"[data-story=py-{kind}]").click(); life.locator("[data-story=pl-all]").click(); life.locator("[data-story=music-1]").click(); life.locator("[data-story=extra-0]").click(); check(life, [life.locator("#blStory").inner_text()]); assert life.evaluate("document.documentElement.scrollWidth<=innerWidth"); life.locator("[data-story=pl-go]").click()
        seen = life.evaluate("""async()=>{BL.story.game=(k,t,d)=>d(Math.random());const out=[];for(let i=0;i<120;i++){const s=document.getElementById('blStory');if(!s)break;out.push(s.innerText);if(s.querySelector('.bl-spin')&&!s.dataset.sp){BL.party.spun(BL.party.now().guests[0]);continue}
          const g=[...s.querySelectorAll('.bl-party .g')];if(g.length&&Math.random()<.5){const n=g[Math.floor(Math.random()*g.length)].dataset.talk;BL.party.talk(BL.party.now().guests.find(p=>p.name===n));out.push(s.innerText);const b=[...s.querySelectorAll('[data-story^=tk-]')];b[Math.floor(Math.random()*b.length)].click();continue}
          const c=[...s.querySelectorAll('[data-story=next],[data-story^=choice-],[data-story=tod],[data-story=spin],[data-story=dance],[data-story=stunt],[data-story=toast],[data-story=up],[data-story=down],[data-story=bed],[data-story^=tk-]')];if(!c.length)break;c[Math.floor(Math.random()*c.length)].click();await new Promise(r=>setTimeout(r,8))}return out}""")
        check(life, seen); assert any("Morning After" in t for t in seen), seen[-1][:300]; life.evaluate("()=>{BL.story.close();state.lovers.length||addLover(makeLover({g:g0,ages:[30,30]}))}")

def test_a_bottle_really_spins_and_you_really_walk(life):
    life.evaluate("()=>{BL.party.open();document.querySelector('[data-story=py-house]').click();document.querySelector('[data-story=pl-go]').click()}"); life.locator(".bl-party .g").nth(1).click(force=True); life.wait_for_selector("[data-story=tk-talk]", timeout=6000); life.evaluate("BL.party.spin()"); life.locator("[data-story=spin-go]").click(); life.wait_for_selector("[data-story=choice-0]", timeout=9000); check(life, [life.locator("#blStory").inner_text()])

def test_quick_things_in_town(life):
    r = life.evaluate("()=>{BL.moods.news=()=>{};const o=[];for(const [k,l] of Object.entries(BL.ACTS.QUICK))l.forEach((q,i)=>{for(let j=0;j<4;j++){const r=BL.acts.quick(k,i);o.push(r.text)}});return o}"); check(life, r)
    for p in ["park", "home", "cafe", "gym"]: life.evaluate("(p)=>{BL.town.open();BL.town.enter(p)}", p); life.locator(f"[data-story^=quick-{p}-]").first.click(); assert life.locator(".bl-quicksay").count() == 1
    life.evaluate("()=>BL.acts.page('Mess About','class',()=>{})"); assert life.locator("[data-story^=quick-class-]").count() == 5
