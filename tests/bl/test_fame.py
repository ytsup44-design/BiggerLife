"""Being famous: every career, every small game, the people around you, the hard parts and the big nights."""
import pytest
from test_big_love import SET, WALK, check, big  # noqa: F401

UP = """()=>{BL.rich.film=(l,d)=>d();state.money=5e6;state.blFame=null;state.art.fame=0;state.art.fameOn=false;BL.story.game=(k,t,d)=>d(.7);BL.fame.begin('music',40);BL.fame.db().mgr=[...BL.FAME.MANAGER[0]]}"""
FULL = """()=>{const d=BL.fame.db();d.rest=100;BL.story.close()}"""

@pytest.fixture
def star(big):
    big.evaluate(UP); return big

def test_found_and_agents(star):
    n = 0
    for k in star.evaluate("Object.keys(BL.FAME.KIND)"):
        for w in ["street", "show", "viral", "casting"]:
            star.evaluate("([k,w,s])=>{walk(s*17+3);state.blFame=null;state.art.fameOn=false;state.art.fame=0;BL.fame.found(k,w)}", [k, w, n]); n += 1; check(star, star.evaluate(WALK, 3))
            assert star.locator("[data-story^=mg-]").count() == 5, star.locator("#blStory").inner_text()[:200]; star.locator("[data-story=mg-%d]" % (n % 4)).click(); check(star, star.evaluate(WALK, 2))
            assert 5 <= star.evaluate("BL.story.famous()") <= 20; assert star.locator("[data-story=fm-carpet]").count(); check(star, [star.locator("#blStory").inner_text()])

def test_a_song_from_the_first_word_to_the_charts(star):
    for i, about in enumerate(["ab-0", "ab-1", "ab-2", "ab-love", "ab-bread"]):
        star.evaluate("(s)=>{walk(s*7+5);BL.fame.db().rest=100;BL.fame.song()}", i)
        star.locator("[data-story^=so-]").nth(i).click(); star.locator(f"[data-story={about}]").click(); check(star, star.evaluate(WALK, 6)); star.locator("[data-story=vi-0]").click(); check(star, star.evaluate(WALK, 1)); star.locator("[data-story=ti-0]").click(); check(star, star.evaluate(WALK, 2))
        for w in range(9):
            assert star.locator(".bl-chart .me").count() == 1 and star.locator(".bl-chart > div").count() == 10
            t = star.evaluate("[...document.querySelectorAll('.bl-chart > div:not(.me) span')].map(e=>e.innerText)"); assert len(set(t)) == 9, t
            if w < 8: star.locator("[data-story=ch-next]").click()
        check(star, [star.locator("#blStory").inner_text()]); star.locator("[data-story=ch-done]").click(); check(star, star.evaluate(WALK, 4))
    assert star.evaluate("BL.fame.db().songs.length") == 5; star.evaluate("BL.fame.shelf()"); assert star.locator(".bl-ticks p").count() == 5

def test_the_notes_can_be_hit(star):
    star.evaluate("()=>{window.r=null;BL.fame.sing(q=>{window.r=q},8);const bot=()=>{const n=BL.fame.now();BL.fame.notes.forEach(q=>{if(!q.d&&Math.abs(q.at-n)<.06)BL.fame.press(q.lane)});if(window.r==null)requestAnimationFrame(bot)};setTimeout(bot,800)}")
    star.wait_for_function("window.r!=null", timeout=30000); assert star.evaluate("window.r") >= 0.75
    star.evaluate("()=>{window.r=null;BL.fame.sing(q=>{window.r=q},4)}"); star.wait_for_function("window.r!=null", timeout=30000); assert star.evaluate("window.r") == 0

def test_live(star):
    star.evaluate("()=>{BL.fame.begin('stream',0);BL.fame.live()}")
    for i in range(6): star.locator(f"[data-story=lv-{i % 3}]").click()
    check(star, star.evaluate(WALK, 6)); star.evaluate(FULL); star.evaluate("BL.fame.live()"); star.locator("[data-story=skipgame]").click(); check(star, star.evaluate(WALK, 6))

@pytest.mark.parametrize("kind,job", [("actor", "shoot"), ("director", "shoot"), ("sport", "pens"), ("fighter", "fight"), ("model", "walk"), ("comic", "standup"), ("reality", "reality"), ("writer", "book"), ("stream", "stream")])
def test_every_job(star, kind, job):
    star.evaluate("(k)=>BL.fame.begin(k,0)", kind)
    for seed in range(3, 13):
        star.evaluate("([j,s])=>{walk(s*19);BL.fame.db().rest=100;BL.fame[j](j==='shoot'?BL.FAME.FILM[s%10]:undefined)}", [job, seed]); check(star, star.evaluate(WALK, 30)); check(star, [star.evaluate("BL.fame.page(),document.getElementById('blStory').innerText")]); star.evaluate("()=>{BL.story.close();state.lovers.splice(1)}")
    assert star.evaluate("BL.fame.db().earned") > 0; star.evaluate("BL.fame.shelf()"); check(star, [star.locator("#blStory").inner_text()])

def test_nights_people_and_trouble(star):
    star.evaluate("()=>{BL.fame.sing=(d)=>d(.9);state.art.fame=90}")
    for seed in range(3, 13):
        for f in ["paps()", "scandal()", "burn()", "box()", "clean()", "rest()", "fanMeet()", "rivalMeet()", "duet()", "pim()", "bandfight()", "bus()", "stadium()", "award()", "star()", "back()", "fade()", "later()", "city(Object.keys(BL.FAME.TOUR)[%d%%10])" % seed, "lovePlay('costar')", "lovePlay('nobody')", "lovePlay('world')", "lovePlay('before')", "cheat()"]:
            star.evaluate("([f,s])=>{walk(s*23);const d=BL.fame.db();d.rest=100;d.mgr=[...BL.FAME.MANAGER[s%4]];if(s%2)state.lovers.length=0;else if(!state.lovers.length)addLover(makeLover({g:g0,ages:[30,30]}));}", [f, seed]); star.evaluate(f"()=>{{BL.fame.{f}}}"); check(star, star.evaluate(WALK, 26)); star.evaluate(FULL)

def test_every_page(star):
    star.evaluate("()=>{state.art.fame=90;const d=BL.fame.db();d.award=state.age;d.drugs=1;d.come=1}")
    for p in ["page", "team", "love", "money", "carpet", "tour", "charts", "shelf", "other", "agents", "scripts"]:
        star.evaluate("(p)=>BL.fame[p]()", p); check(star, [star.locator("#blStory").inner_text()]); assert star.evaluate("document.documentElement.scrollWidth<=innerWidth"), p
    for i in range(5): star.evaluate("()=>{BL.fame.db().rest=100;BL.fame.carpet()}"); star.locator("[data-story^=ca-]").nth(i).click(); check(star, star.evaluate(WALK, 5))
    for i in range(4): star.evaluate("BL.fame.money()"); star.locator("[data-story^=br-]").first.click(); check(star, star.evaluate(WALK, 1))
    assert star.evaluate("BL.fame.db().brands.length") >= 3
    m = star.evaluate("()=>{const m=state.money;BL.meet.calm=()=>{};BL.fame.yearly();return state.money-m}"); assert m > 0

def test_not_for_children_and_strength_runs_out(star):
    star.evaluate("()=>{BL.fame.db().rest=5;BL.fame.gig()}"); assert "Alarm" in star.locator("#blStory").inner_text(); star.evaluate("BL.story.close()")
    assert star.evaluate("()=>{const r=BL.townRows.find(r=>r[0]==='fame'),a=state.age;const x=r[5]();state.age=15;const y=r[5]();state.age=a;return [x,y]}") == [True, False]
