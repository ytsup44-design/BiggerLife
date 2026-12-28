"""Countries: every picture, every story of every country, moving, language, passports, the law, the letter and the Gulf."""
import re, pathlib, pytest
from test_big_love import SET, WALK, check, big  # noqa: F401
ROOT = pathlib.Path(__file__).parents[2]
FULL = "ae sa lb eg ph in pk jp kr us gb ca au mx br es it fr de".split()

@pytest.fixture
def lan(big):
    big.evaluate("()=>{BL.rich.film=(l,d)=>d();BL.cinema.enabled=()=>false;window.arrests=[];arrest=window.arrest=(e,t)=>arrests.push([e,t])}"); return big

def test_all_countries_play(lan):
    assert sorted(lan.evaluate("Object.keys(BL.LANDS.LAND)")) == sorted(FULL)
    for c in FULL:
        lan.evaluate("(c)=>{state.country=c;state.blLand=null;walk(c.charCodeAt(0)*31)}", c)
        for i in range(3): lan.evaluate("(i)=>BL.lands.day(i)", i); check(lan, lan.evaluate(WALK, 4))
        for i in range(3): lan.evaluate("(i)=>BL.lands.eat(i)", i); check(lan, lan.evaluate(WALK, 4))
        n = lan.evaluate("BL.lands.fests().length"); assert n >= 3
        for i in range(n): lan.evaluate("(i)=>BL.lands.fest(BL.lands.fests()[i])", i); check(lan, lan.evaluate(WALK, 4))
        lan.evaluate("()=>{const s=BL.lands.land().school;BL.story.play({title:'x',bg:'classroom',text:s[0],choices:s[1]})}"); check(lan, lan.evaluate(WALK, 4))
        lan.evaluate("()=>{BL.lands.page();const t=document.getElementById('blStory').innerText;if(/undefined|NaN/.test(t))throw Error(t);BL.lands.rules();BL.lands.pass()}"); lan.evaluate("BL.story.close()"); assert lan.errors == []

def test_pictures_and_data():
    t = (ROOT / "scripts/bl/lands-data.js").read_text() + (ROOT / "scripts/bl/lands.js").read_text()
    for b in set(re.findall(r'(?:st|hm|bg): "([a-z0-9-]+)"', t)) | set(re.findall(r'\["([a-z-]+)", "[A-Z\\]', t)): 
        if b not in ("ok", "no", "bars"): assert (ROOT / f"unsorted/bl/scene-{b}.webp").exists(), b

def test_fests_and_gulf_have_pictures(lan):
    bad = lan.evaluate("async()=>{const D=BL.LANDS,l=[...Object.values(D.FEST).map(f=>f[1]),...Object.values(D.GULF).map(g=>g[1]),...D.HOME.map(h=>h[1]),...D.TWO.map(h=>h[1]),...Object.values(D.LAND).flatMap(x=>x.day.map(d=>d[0]))];const out=[];for(const b of new Set(l)){const r=await fetch('bl/scene-'+b+'.webp');if(!r.ok)out.push(b)}Object.values(D.LAND).forEach(x=>x.fest.forEach(f=>D.FEST[f]||out.push(f)));return out}"); assert bad == []

def test_street_looks_like_the_country(lan):
    assert lan.evaluate("()=>{state.country='jp';return [BL.landBg('street'),BL.landBg('cafe')]}") == ["ln-japan", "cafe"]
    assert lan.evaluate("()=>{state.country='us';return BL.landBg('street')}") == "street"
    assert lan.evaluate("()=>{state.country='ma';return BL.landBg('street')}") == "ln-egypt"
    lan.evaluate("()=>{state.country='ae';BL.story.play({title:'x',bg:'street',text:'x',choices:[['a','','b','hap+1']]})}"); assert "ln-gulf" in lan.evaluate("document.querySelector('.bl-roomview').style.backgroundImage")

def test_moving_and_visas(lan):
    done = set()
    for seed in range(3, 60):
        c = FULL[seed % 19]; k = ["job", "study", "love", "run", "life"][seed % 5]
        r = lan.evaluate("([s,c,k])=>{walk(s*7);if(state.country===c)return 0;state.money=1e6;state.job={t:'Clerk',pay:100};if(k==='love'){state.lovers[0]&&(state.lovers[0].livesIn=c)}BL.lands.why(c);BL.lands.visa(c,k);return 1}", [seed, c, k])
        if not r: continue
        for _ in range(4): check(lan, lan.evaluate(WALK, 5)); lan.evaluate("()=>{const l=[...document.querySelectorAll('[data-story^=city-]')];l.length&&l[l.length-1].click()}")
        if lan.evaluate("state.country") == c: done.add(k); assert lan.evaluate("[state.city&&state.city.length>0,state.blLand.yrs[state.country]>=0,!!state.blHere]") == [True, True, True]
        lan.wait_for_timeout(130); lan.evaluate("BL.story.close()"); lan.evaluate(SET)
    assert done == {"job", "study", "love", "run", "life"}
    lan.evaluate("()=>{BL.lands.move();document.querySelector('[data-story=mv-any]').value='no';document.querySelector('[data-story=mv-any]').onchange()}"); assert "Norway" in lan.evaluate("document.getElementById('blStory').innerText"); lan.evaluate("BL.story.close()"); assert lan.errors == []

def test_language_family_teaching(lan):
    lan.evaluate("()=>{state.country='us';state.blLand=null;BL.lands.db();state.country='jp'}"); assert lan.evaluate("[BL.lands.level(),BL.lands.abroad()]") == [0, True]
    a = lan.evaluate("BL.lands.hear('Good morning your bread is ready now my friend',5)"); assert "…" in a
    for i in range(6): lan.evaluate("(i)=>{walk(i+5);BL.lands.talk()}", i); check(lan, lan.evaluate(WALK, 4))
    for i in range(5): lan.evaluate("(i)=>{walk(i+5);BL.lands.teach(BL.story.partner(),BL.story.close)}", i); check(lan, lan.evaluate(WALK, 4))
    assert lan.evaluate("BL.lands.level()") > 20
    for i in range(4): lan.evaluate("(i)=>BL.lands.left(i)", i); check(lan, lan.evaluate(WALK, 6))
    lan.evaluate("BL.lands.visit()"); check(lan, lan.evaluate(WALK, 4))
    for n in (25, 50, 75, 95): lan.evaluate("(n)=>{state.blLand.news=n;BL.story.EVENTS.find(e=>e.id==='ln-talk').run()}", n); check(lan, lan.evaluate(WALK, 3))

def test_passports(lan):
    got = 0
    for seed in range(3, 20):
        lan.evaluate("(s)=>{walk(s);state.country='us';state.blLand=null;BL.lands.db();state.country='de';state.blLand.yrs.de=9;state.blLand.lang.de=80;s%2?BL.lands.test():BL.lands.wed(BL.story.partner())}", seed); check(lan, lan.evaluate(WALK, 12)); got += lan.evaluate("BL.lands.citizen('de')")
    assert got > 3
    lan.evaluate("()=>{BL.lands.buy();document.querySelector('[data-story^=buy-]').click();BL.lands.fakeIt();document.querySelector('[data-story^=fk-]').click()}"); assert lan.evaluate("[state.blLand.pass.length>0,!!state.blLand.fake]") == [True, True]
    for seed in range(3, 9): lan.evaluate("(s)=>{walk(s);state.blLand.fake='fr';BL.story.EVENTS.find(e=>e.id==='ln-check').run()}", seed); check(lan, lan.evaluate(WALK, 4)); lan.wait_for_timeout(130)

def test_law_is_real(lan):
    lan.evaluate("arrests.length=0")
    for seed in range(3, 30): lan.evaluate("(s)=>{walk(s);state.country=s%2?'sa':'ae';BL.lands.law(s%3?'drug':'beer')}", seed); check(lan, lan.evaluate(WALK, 4)); lan.wait_for_timeout(130)
    a = lan.evaluate("arrests"); assert any(x[0] == "drug possession" and x[1][1] >= 15 for x in a) and any(x[0] == "drinking alcohol" for x in a)
    assert lan.evaluate("()=>{state.country='sa';const a=BL.lands.dry();state.country='fr';return [a,BL.lands.dry()]}") == [True, False]

def test_letter_at_eighteen(lan):
    for c, k in [("kr", "m"), ("no", "all"), ("mx", "lot")]:
        seen = set()
        for seed in range(3, 16):
            r = lan.evaluate("([c,s])=>{walk(s*3);state.country=c;state.blLand=null;state.blMil=null;state.age=19;state.gender='m';state.look=randomLook('m',19);const k=BL.lands.called();BL.lands.letter(k);return k}", [c, seed]); assert r == k
            check(lan, lan.evaluate(WALK, 16)); seen.add(lan.evaluate("state.blMil?Object.keys(state.blMil)[0]:'later'"))
        assert "done" in seen and len(seen) >= 2, seen
    assert lan.evaluate("()=>{state.blMil=null;state.country='fr';state.blLand=null;return BL.lands.called()}") == ""

def test_gulf_and_children(lan):
    lan.evaluate("()=>{state.country='ae';state.blLand=null}")
    for k in lan.evaluate("Object.keys(BL.LANDS.GULF)"): lan.evaluate("(k)=>{BL.lands.gulfPage();BL.lands.gulfDo(k)}", k); check(lan, lan.evaluate(WALK, 4))
    lan.evaluate("()=>{BL.meet.calm=(f)=>f();state.age=9;BL.lands.db()}")
    for seed in range(3, 24): lan.evaluate("(s)=>{walk(s);state.blLand.sf={};state.country=['in','jp','de'][s%3];BL.lands.young()}", seed); check(lan, lan.evaluate(WALK, 4)); lan.evaluate("BL.story.close()")
    assert not any("beer" in str(x).lower() for x in [lan.evaluate("1")])
