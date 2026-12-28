"""The big love stories, two heartbeats, mornings after, letters and what people say about you."""
import re
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{notice=()=>{};state.age=30;state.birthYear=1995;popupQueue.length=0;state.lovers.length=0;state.exes.length=0;state.friends.length=0;const m=(l,r)=>{const o=makeLover({g:'f',ages:[28,31]});o.rel=r;l.push(o);return o};const e=m(state.exes,50);e.exAt=27;m(state.friends,70);state.money=9e4}"); return page
WALK = """([go,pick])=>{const T=BL.story,out=[];Math.random=()=>pick[1];eval(go);let g=0;while(g++<40){const c=document.querySelectorAll('#blStory [data-story^=choice-]');if(c.length){out.push(document.querySelector('#blStory p').textContent+' '+[...c].map(x=>x.textContent).join('|'));c[Math.min(pick[0],c.length-1)].click();const n=document.querySelector('#blStory [data-story=next]');out.push(document.querySelector('#blStory').textContent);n.click();continue}const a=T.db().arcs[0];if(!a)break;state.age=Math.max(state.age,a.next);T.step(a)}T.close();T.db().arcs.length=0;return out}"""

def fine(out):
    bad = [x for x in out if re.search(r"\{\w+\}|undefined|\bnull\b|NaN|\[object", x)]; assert bad == [], bad[:3]

@pytest.mark.parametrize("go", ["enemies('work')", "enemies('neighbor')", "enemies('school')", "enemies('exnew')", "bet()", "both()", "fake('wedding')", "fake('visa')", "fake('ex')", "fake('star')", "notthat('bestex')", "notthat('rival')", "notthat('married')"])
def test_every_story_can_be_played_to_every_end(life, go):
    seen = set()
    for i in range(3):
        for r in (0.02, 0.97):
            life.evaluate("()=>{state.lovers.length=0;state.age=30}"); out = life.evaluate(WALK, ["BL.tales." + go, [i, r]]); assert len(out) >= 2; fine(out); seen.add(life.evaluate("state.lovers.length")); life.evaluate("()=>{state.friends.length=Math.min(1,state.friends.length)}")
    assert len(seen) >= 2 and all(a >= 18 for a in life.evaluate("BL.people.list().filter(p=>p.kind==='lover').map(p=>p.age)")); assert life.errors == []

def test_three_can_agree(life):
    life.evaluate("()=>{Math.random=()=>0.02;BL.tales.both()}")
    for k in (0, 0, 0, 2):
        life.evaluate("k=>{const a=BL.story.db().arcs[0];if(!document.querySelector('#blStory [data-story^=choice-]')){state.age=a.next;BL.story.step(a)}document.querySelector(`#blStory [data-story=choice-${k}]`).click();document.querySelector('#blStory [data-story=next]').click()}", k)
    assert life.evaluate("state.lovers.length") == 2 and life.evaluate("BL.people.list().filter(p=>p.kind==='lover').map(p=>BL.people.tie(p)[0]).includes('Also yours')"); assert life.errors == []

def test_partner_best_friend_can_be_mended(life):
    life.evaluate("()=>{const o=makeLover({g:'f',ages:[29,30]});o.rel=80;o.main=true;o.since=25;state.lovers.push(o);window.__w=o}"); out = life.evaluate(WALK, ["BL.tales.notthat('partnerbest')", [0, 0.97]]); fine(out)
    r = life.evaluate("()=>[state.lovers.includes(__w),state.exes.includes(__w),state.blStory.later.some(l=>l.id==='mendit')]"); assert r == [False, True, True]
    life.evaluate("()=>{Math.random=()=>.02;BL.story.LATER.mendit(BL.people.find(__w))}"); life.evaluate("document.querySelector('#blStory [data-story=choice-0]').click()"); assert life.evaluate("__w.rel") >= 35; assert life.errors == []

def test_the_wedding_and_far_away(life):
    out = life.evaluate(WALK, ["BL.tales.lastwedding(BL.people.list().find(p=>p.kind==='ex'))", [0, 0.02]]); fine(out); assert life.evaluate("state.lovers.length") == 1
    life.evaluate("()=>{state.lovers[0].livesIn='jp'}"); ids = life.evaluate("()=>BL.story.EVENTS.filter(e=>/^far-(latecall|hello|bye|warmhand|giveup)$/.test(e.id)&&e.when()).map(e=>e.id)"); assert len(ids) == 5
    for i in ids:
        for c in range(3):
            fine(life.evaluate("([i,c])=>{Math.random=()=>.5;const T=BL.story,e=T.EVENTS.find(e=>e.id===i),l=state.lovers[0];l.livesIn='jp';e.run(e.when());const o=[document.querySelector('#blStory').textContent];document.querySelector(`#blStory [data-story=choice-${c}]`).click();o.push(document.querySelector('#blStory').textContent);T.close();return o}", [i, c]))
    assert life.errors == []

def test_two_hearts_and_a_weak_spot(life):
    life.evaluate("()=>{const p=BL.people.list().find(p=>p.kind==='friend');p.obj.rel=70;BL.romance.model(p).spark=60;BL.romance.model(p).weak='hand';window.W=p;BL.flirt.open(p,{place:BL.FLIRT.PLACE.friend[0]});Math.random=()=>.5}"); life.wait_for_selector("#blStory .hb")
    n = lambda: int(life.inner_text(".hb-them b")); a = n(); life.click("[data-story=mv-touch]"); life.locator("#blStory [data-story^=do-]", has_text="Brush Their Hand").click(); life.wait_for_timeout(200)
    assert n() > a + 15 and life.evaluate("BL.romance.model(W).weakKnown"); assert life.evaluate("()=>{const r=document.querySelector('.hb').getBoundingClientRect(),p=document.querySelector('.phone').getBoundingClientRect();return r.left>=p.left&&r.right<=p.right}"); assert life.errors == []

def test_letters(life):
    life.evaluate("()=>{const o=makeLover({g:'f',ages:[29,30]});o.rel=80;o.main=true;o.since=25;state.lovers.push(o);BL.loveSmall.write(BL.people.find(o))}")
    for _ in range(3):
        life.evaluate("document.querySelector('#blStory [data-story=line-1]').click()")
    life.evaluate("document.querySelector('#blStory [data-story=send]').click()"); assert life.locator("#blStory .lt-answer").count() == 1 and life.evaluate("state.lovers[0].blLetters[0].t.length") == 3
    life.evaluate("()=>{BL.story.close();state.age+=4;const e=BL.story.EVENTS.find(e=>e.id==='letter-found');e.run(e.when())}"); assert "4 years ago" in life.evaluate("document.querySelector('#blStory').textContent"); assert life.errors == []

def test_reputation_and_doors(life):
    for k in ("heart", "romantic", "player", "mystery"):
        fine([life.evaluate("k=>{BL.story.EVENTS.find(e=>e.id==='rep-heard').run(k);const t=document.querySelector('#blStory').textContent;BL.story.close();return t}", k)])
    life.evaluate("()=>{BL.story.db().letters=6;BL.tales.open()}"); assert "The Last Romantic" in life.evaluate("document.querySelector('#blStory').textContent"); assert life.locator("#blStory .tl-door:not(.shut)").count() >= 5
    life.evaluate("document.querySelector('#blStory [data-tale=enemies]').click()"); assert life.evaluate("BL.story.running('enemies')!=null"); life.evaluate("()=>{BL.story.close();BL.tales.open()}"); assert life.locator("#blStory .tl-door:not(.shut)").count() >= 4; life.evaluate("()=>{BL.story.close();state.age=16}"); assert life.evaluate("BL.townRows.find(r=>r[0]==='trouble')[5]()") is False; assert life.errors == []

def test_mornings(life):
    life.evaluate("()=>{const o=makeLover({g:'f',ages:[29,30]});o.rel=80;o.main=true;o.since=20;state.lovers.push(o)}"); s = life.evaluate("()=>{const s=new Set();for(let i=0;i<30;i++){const m=BL.love.morning(BL.people.list().find(p=>p.kind==='lover'));if(m.options.length<3)return[];s.add(m.ask)}return [...s]}"); assert len(s) >= 5
    assert life.evaluate("()=>{const s=new Set();for(let i=0;i<30;i++)s.add(BL.love.morning(BL.people.list().find(p=>p.kind==='friend')).ask);return s.size}") >= 5; assert life.errors == []

def test_trouble_is_open_when_you_are_with_somebody(life):
    life.evaluate("()=>{state.lovers.length=0;const w=makeLover({g:'f',ages:[30,30]});w.main=true;w.married=true;state.spouse=w;w.since=20;addLover(w);window.w1=w;state.exes.push(Object.assign(makeLover({g:'f',ages:[29,29]}),{rel:60}));BL.tales.open()}")
    assert life.locator("#blStory .tl-door:not(.shut)").count() == 6
    for k in ("enemies", "bet", "fake", "both", "notthat"):
        life.evaluate("()=>BL.tales.open()"); life.evaluate("k=>document.querySelector(`#blStory [data-tale=${k}]`).click()", k); assert life.evaluate("k=>!!BL.story.running(k)&&BL.story.running(k).sly===1&&!!document.querySelector('#blStory [data-story^=choice-]')", k), k; life.evaluate("BL.story.close()")
    life.evaluate("()=>{const p=BL.story.make({ages:[29,29]});window.p1=p;BL.tales.sly2=1;BL.story.cur=null;BL.tales.win(p)}"); life.wait_for_selector("#blStory [data-story=choice-1]"); life.click("#blStory [data-story=choice-1]"); life.click("#blStory [data-story=next]")
    assert life.evaluate("[state.lovers.length,!!p1.obj.blAf]") == [1, True] and life.errors == []
