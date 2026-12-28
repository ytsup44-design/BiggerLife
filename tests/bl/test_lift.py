"""The old elevator and the eras: every time can be visited, every love ends, home always works, and it all looks like its own time."""
import pytest
from test_fang import life, txt, fine  # noqa: F401  (life is a fixture)

ERAS = "y1920 y1940 y1950 y1970 y1980 y1990 egypt rome knight pirate future".split()
GO = """k=>{state.money=5e7;state.lovers.length=0;delete state.blEra;BL.lift.ride=f=>f();BL.lift.data().n=2;BL.lift.go(k)}"""
STEP = """(pick)=>{const b=[...document.querySelectorAll('#blStory [data-story^=choice-]')];if(b.length){(b[pick]||b[b.length-1]).click();return 1}return 0}"""
def nxt(p): p.evaluate("()=>document.querySelector('#blStory [data-story=next]').click()")
def take(p, i=0): assert p.evaluate(STEP, i), txt(p); fine(txt(p)); nxt(p)
def arrive(p, k): p.evaluate(GO, k); fine(txt(p)); take(p); fine(txt(p))

@pytest.mark.parametrize("k", ERAS)
def test_every_time(life, k):
    arrive(life, k)
    assert life.evaluate("BL.era.key()") == k and life.evaluate("k=>document.querySelector('.phone').classList.contains('era-'+k)", k)
    assert life.evaluate("k=>document.querySelector('.er-street').style.backgroundImage.includes('era-'+k+'-street')", k)
    for f in ("shop", "gym", "club", "work"): life.evaluate("f=>BL.lift[f]()", f); fine(txt(life)); assert life.evaluate("f=>document.querySelector('.er-street').style.backgroundImage.includes('era-')", f)
    life.evaluate("BL.lift.shop()"); life.evaluate("()=>{state.blEra.coin=500;BL.lift.shop();document.querySelector('[data-good=\"5\"]').click()}"); assert life.evaluate("BL.lift.data().trunk.length") >= 1
    for i in range(life.evaluate("k=>BL.LIFT.TIME[k].ev.length", k)): life.evaluate("i=>{state.blEra.left=8;BL.lift.event(i)}", i); fine(txt(life)); take(life, i % 3)
    life.evaluate("()=>{state.blEra.left=8;BL.lift.kin()}"); fine(txt(life)); take(life)
    for _ in range(3): life.evaluate("()=>{state.blEra.did.post=0;BL.lift.post()}"); fine(txt(life))
    # love, to the end
    life.evaluate("()=>{state.blEra.left=99;Math.random=()=>.3;BL.lift.meet()}")
    n = life.evaluate("k=>BL.LIFT.TIME[k].love.steps.length", k)
    for i in range(n):
        fine(txt(life)); take(life, i % 3)
        if i < n - 1: life.evaluate("()=>{BL.lift.heart();document.querySelector('[data-story=flirt]')?.disabled}"); fine(txt(life)); life.evaluate("BL.lift.step()")
    assert "The Doors Are Open" in txt(life); o = life.evaluate("({a:state.blEra.love.o.ageOffset,j:state.blEra.love.o.job})"); assert o["j"]
    take(life, ERAS.index(k) % 3); fine(txt(life)); assert life.errors == []

def test_bring_home_and_back(life):
    arrive(life, "y1980"); life.evaluate("()=>{state.blEra.left=99;Math.random=()=>.01;BL.lift.meet()}")
    for i in range(5):
        take(life, 0)
        if i < 4: life.evaluate("BL.lift.step()")
    take(life, 0); fine(txt(life)); assert life.evaluate("state.lovers.length") == 1 and not life.evaluate("!!state.blEra")
    life.evaluate("BL.era.refresh()"); assert not life.evaluate("document.querySelector('.phone').classList.contains('er-on')")
    for i in range(3): life.evaluate("()=>{const e=BL.story.EVENTS.find(e=>e.id==='er-new');if(!e.when())throw 1;e.run()}"); fine(txt(life)); take(life)
    assert life.errors == []

def test_years_pass_and_letters(life):
    arrive(life, "y1940"); a = life.evaluate("state.age"); life.evaluate("BL.lift.year()")
    life.wait_for_function("()=>document.querySelector('#blStory [data-story=next]')", timeout=30000)
    assert life.evaluate("state.age") == a + 1; nxt(life); assert life.evaluate("state.blEra.year-state.blEra.from") == 1
    life.evaluate("()=>{state.blEra.left=9;BL.lift.meet()}"); take(life, 2); life.evaluate("BL.lift.leave()"); life.evaluate("document.querySelector('[data-story=home]').click()"); fine(txt(life)); nxt(life)
    life.evaluate("()=>{state.age++;const e=BL.story.EVENTS.find(e=>e.id==='er-old');if(!e.when()&&!BL.story.EVENTS.find(e=>e.id==='er-letter').when())throw new Error('nobody writes');(e.when()?e:BL.story.EVENTS.find(e=>e.id==='er-letter')).run()}"); fine(txt(life)); assert life.errors == []

def test_dinosaurs(life):
    life.evaluate(GO.replace("BL.lift.go(k)", "BL.lift.dino()"), None); assert life.evaluate("BL.era.key()") == "dino"; take(life); take(life)
    life.evaluate("document.querySelector('[data-story=skipgame]').click()"); nxt(life); take(life, 0); assert "Home" in txt(life); nxt(life)
    assert life.evaluate("!!BL.lift.data().dino") and not life.evaluate("!!state.blEra")
    for _ in range(3): life.evaluate("()=>{state.age+=1;const e=BL.story.EVENTS.find(e=>e.id==='er-dino');e.run()}"); fine(txt(life)); take(life, 0)
    assert life.errors == []

@pytest.mark.parametrize("k", ["never", "money", "house", "none", "job"])
def test_own_past(life, k):
    life.evaluate("()=>{state.money=5e7;const o=makeLover({g:'f',ages:[27,28]});state.lovers.push(o);tmSnaps[state.age-3]={state:Object.assign(structuredClone(state),{age:state.age-3}),log:log.innerHTML};BL.lift.data().n=2}")
    life.evaluate("BL.lift.past()"); life.wait_for_selector("[data-story=back-3]"); fine(txt(life)); life.evaluate("document.querySelector('[data-story=back-3]').click()"); fine(txt(life))
    life.evaluate(f"document.querySelector('[data-story={k}]').click()")
    if k == "job": life.evaluate("document.querySelector('[data-story=job]').click()")
    life.wait_for_selector("[data-story=next]", timeout=9000); fine(txt(life)); assert life.evaluate("state.age") == 27 and life.evaluate("BL.lift.data().n") == 3
    if k == "never": assert life.evaluate("state.lovers.length") == 0 and life.evaluate("BL.lift.data().broken.length") >= 1
    if k == "job": assert life.evaluate("!!state.job")
    n = life.evaluate("BL.lift.data().broken.length")
    if n: life.evaluate("()=>{BL.story.close();Math.random=()=>.01;BL.lift.mend();document.querySelector('[data-story=fix-0]').click()}"); fine(txt(life)); take(life, 0); assert life.evaluate("BL.lift.data().broken.length") == n - 1
    assert life.errors == []

def test_an_ordinary_life_in_the_nineties(life):
    life.evaluate("()=>{state.birthYear=1975;state.age=20;BL.era.refresh();BL.town.open()}"); assert life.evaluate("BL.era.key()") == "y1990"
    assert life.evaluate("document.querySelectorAll('.er-sign').length") >= 15
    life.evaluate("BL.town.enter('gym')"); assert "No Pain No Gain" in life.evaluate("document.querySelector('#blTown').textContent") and life.evaluate("document.querySelector('#blTown .bl-roomview').style.backgroundImage.includes('y1990-gym')")
    life.evaluate("()=>{state.birthYear=1995;state.age=30;BL.era.refresh();BL.town.open()}"); assert life.evaluate("!!document.querySelector('.bl-map')") and life.errors == []

def test_every_line_is_filled_and_every_choice_works(life):
    bad = life.evaluate("""()=>{const D=BL.LIFT,out=[];for(const [k,X] of Object.entries(D.TIME)){for(const f of ['say','letter'])if(!(X[f]||X.love.letter))out.push(k+f);if(X.goods.length<6||X.jobs.length<3||D.FLIRT[k].length<3||!D.KINAGE[k])out.push(k);const L=[...X.ev.map(e=>e[3]),X.kin[2],...X.love.steps.map(s=>s[1])];for(const l of L)for(const c of l){if(c.length!==4&&c.length!==6)out.push(k+': '+c[0]);if((c[1]!=='')!==(c.length===6))out.push(k+' odds: '+c[0])}}return out}""")
    assert bad == []

def test_visit_loved_ones_without_limits(life):
    arrive(life, "y1980"); life.evaluate("()=>{BL.lift.kin()}"); take(life)
    for i in range(4): life.evaluate("BL.lift.kinAgain()"); fine(txt(life)); take(life, i % 2)
    life.evaluate("()=>{const p=BL.story.make({ages:[30,30]});p.obj.rel=70;BL.lift.data().loves.push({o:p.obj,k:'y1980',y:1984,a:state.age-3});BL.lift.hub()}")
    life.click("[data-era=again-0]"); fine(txt(life)); take(life)
    for i in range(6): life.evaluate("BL.lift.day()"); fine(txt(life)); take(life, i % 2)
    for i in range(4): life.evaluate("BL.lift.flirt()"); take(life, i % 3)
    assert life.evaluate("BL.lift.data().loves.length") == 0
    life.evaluate("BL.lift.leave()"); life.click("[data-story=home]"); life.wait_for_timeout(300); assert life.evaluate("BL.lift.data().loves.length") == 1 and life.errors == []
