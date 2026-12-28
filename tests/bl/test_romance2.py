"""Romance 2: every arc to its end, every event, every page of The Two of You."""
import re, pathlib, pytest
from test_big_love import SET, WALK, check, big  # noqa: F401
from test_trio import READ
ROOT = pathlib.Path(__file__).parents[2]

@pytest.fixture
def rom(big):
    big.evaluate("()=>{BL.rich.film=(l,d)=>d();BL.cinema.enabled=()=>false;state.job={t:'Clerk',title:'Clerk',perf:50,ladder:[{t:'Clerk'}],lvl:0,pay:30000}}"); return big

def test_pictures_exist():
    for f in ["romance2", "romance3", "massage", "trio", "flutter-three", "club-nights", "close-quarters"]:
        t = (ROOT / f"scripts/bl/{f}.js").read_text()
        for b in set(re.findall(r'bg: "([a-z0-9-]+)"', t)) | (set(re.findall(r'^\s*\["[^"]+", "([a-z-]+)", "', t, re.M)) - {'cabin', 'bold', 'sweet', 'tease', 'honest'}): assert (ROOT / f"unsorted/bl/scene-{b}.webp").exists(), (f, b)

@pytest.mark.parametrize("arc", ["newboss", "guard", "olddoctor", "twoinone", "bothopen"])
def test_arcs(rom, arc):
    ends = set()
    for seed in range(3, 19):
        rom.evaluate(SET); rom.evaluate("()=>{state.job={t:'Clerk',title:'Clerk',perf:50,ladder:[{t:'Clerk'}],lvl:0,pay:30000}}")
        rom.evaluate("([a,s])=>{walk(s);const T=BL.story;T.db().arcs=[];if(a==='bothopen'||a==='twoinone')state.lovers=[];const p=T.make(),q=T.make();T.step(T.begin(a,p.obj,{o2:a==='bothopen'?q.obj:undefined,kid:'Mila',kg:'f',ks:s%2?20:0}))}", [arc, seed])
        for _ in range(8): check(rom, rom.evaluate(WALK, 6)); rom.evaluate("()=>{const T=BL.story,a=T.db().arcs[0];if(a){T.close();T.step(a)}}")
        check(rom, rom.evaluate(WALK, 6)); assert rom.evaluate("BL.story.db().arcs.length") == 0; ends.add(rom.evaluate("state.lovers.map(o=>o.first).join()+!!state.bl3?.trio")); rom.evaluate("()=>{BL.story.close();state.bl3=null}")
    assert len(ends) >= 2

def test_places_and_events(rom):
    for seed in range(3, 25):
        rom.evaluate("(s)=>{walk(s);const k=Object.keys(BL.ROMANCE2.MEET);BL.romance2.meet(k[s%k.length])}", seed); check(rom, rom.evaluate(WALK, 6)); rom.evaluate("()=>{BL.story.close();document.querySelector('#blClose')&&BL.closeup.close()}")
        if seed % 4 == 0: rom.evaluate(SET)
    ids = rom.evaluate("BL.story.EVENTS.filter(e=>/^r[23]-/.test(e.id)).map(e=>e.id)"); assert len(ids) >= 18
    rom.evaluate(SET)
    for i in ids:
        for seed in range(3, 9):
            rom.evaluate("""([id,s])=>{walk(s*17);const T=BL.story;T.db().arcs=[];const e=T.EVENTS.find(x=>x.id===id),p=T.partner()||T.make(),l=state.friends.map(o=>T.person(o));e.run(id==='r3-fight2'?[l[0],l[1]]:p)}""", [i, seed]); check(rom, rom.evaluate(WALK, 8)); rom.evaluate("()=>{BL.story.close();BL.story.db().arcs=[];BL.story.db().later=[]}"); rom.evaluate(SET)

def test_the_two_of_you(rom):
    for k in ["road", "dares", "surprise", "weekend", "jealous", "propose", "phone", "video", "airport", "ily", "last"]:
        for seed in range(3, 9):
            rom.evaluate("([k,s])=>{walk(s*11);state.lovers[0].bride=false;BL.romance2[k](BL.story.partner())}", [k, seed])
            for _ in range(5):
                check(rom, rom.evaluate(WALK, 10)); rom.evaluate("()=>{const l=[...document.querySelectorAll('[data-story^=road-],[data-story^=mad-]')];if(l.length)l[Math.floor(Math.random()*l.length)].click()}"); rom.wait_for_timeout(450 if k == "phone" else 5)
            rom.evaluate("()=>{BL.story.close();document.querySelector('#blClose')&&BL.closeup.close()}")
            if not rom.evaluate("state.lovers.length"): rom.evaluate(SET)

def test_wishes(rom):
    found = 0
    for seed in range(3, 30):
        rom.evaluate("(s)=>{walk(s);const p=BL.story.partner();s%3?BL.romance2.tryWish(p):(BL.romance2.wishes(p),BL.romance2.addWish(p));const l=[...document.querySelectorAll('[data-story^=wt-],[data-story^=wm-]')];if(!l.length&&s%3)throw Error('empty');l.length&&l[s%l.length].click()}", seed); check(rom, rom.evaluate(WALK, 6))
        rom.evaluate("()=>{const a=document.querySelector('[data-story^=wish-ask]');a&&a.click()}"); check(rom, rom.evaluate(WALK, 6)); rom.evaluate("()=>{BL.story.close();document.querySelector('#blClose')&&BL.closeup.close()}")
        found = max(found, rom.evaluate("(state.lovers[0].blR3.done||[]).length"))
    assert found >= 2

def test_new_people_and_places(rom):
    for w in ["badone", "quietwild", "sureone"]:
        r = rom.evaluate("(w)=>{const p=BL.meet.make({who:w});return [p.obj.job,p.age,state.age,Object.keys(BL.love.scene(p,{place:'pool',touches:[],outfit:'casual',safe:true})).length]}", w); assert r[3] > 3 and (w != "sureone" or r[1] >= r[2] + 5)
    for pl in ["pool", "balcony", "fitting"]:
        t = rom.evaluate("(k)=>{const s=BL.love.scene(BL.story.partner(),{place:k,touches:[],outfit:'casual',safe:true});return s.beats.map(b=>[b.say,b.ask,...(b.reply||[]).map(r=>r.label)].filter(Boolean).join('|')).join('|')}", pl); check(rom, [t])
