"""Somebody you love is taken, being the one with the van, love around it, and more family."""
import re, pytest
from test_hearts import walk, wife
from test_ties import MK, WALK, me

def test_getting_them_back(me):
    for i in range(6): wife(me); walk(me, "BL.danger.rescue(W)", 6, 24)
    assert me.errors == []

@pytest.mark.parametrize("k", ["rich", "star", "wrong", "plan", "known"])
def test_the_van(me, k):
    for i in range(5):
        wife(me); me.evaluate("()=>{state.blDanger=null;BL.street2.over=()=>{window.OVER=1};window.OVER=0}")
        walk(me, f"BL.danger.go('debt','{k}',['driver','{'snake' if i % 2 else 'hacker'}'])", 5, 30)
        assert me.evaluate("state.blDanger.past.length&&['plan','money','free','court'].includes(state.blDanger.past[0].end)"), me.evaluate("state.blDanger")
        assert me.evaluate("BL.danger.make('%s').age" % k) >= 21
    assert me.errors == []

def test_the_way_in(me):
    wife(me); me.evaluate("BL.PLAY.PLAYED.kidnap()"); me.click("[data-story=van-long]"); me.click("[data-story=why-force]"); me.click("[data-story=next]"); me.locator("[data-story^=who-]").first.click(); me.click("[data-story=crew-driver]"); me.click("[data-story=crew-safe]")
    assert me.locator("#blStory [data-story=choice-0]").count() == 1 and me.errors == []

def test_nothing_romantic_while_somebody_cant_leave(me):
    t = me.evaluate("JSON.stringify([BL.DANGER.KN,BL.DANGER.WHOM,BL.DANGER.RESCUE.video,BL.DANGER.RESCUE.night])"); assert not re.search(r"spk\+|kiss|sexy|in love", t)
    me.evaluate("()=>{BL.danger.love('driver')}"); assert me.evaluate("BL.people.list().filter(p=>p.obj.blDgk&&p.age<18).length") == 0

def test_years_later_and_love(me):
    for w in (2, 7):
        for sp in (0, 1):
            wife(me); me.evaluate("([w,s])=>{const p=BL.story.make({ages:[30,34]});state.blDanger={seen:{},past:[{n:p.name,o:{first:p.obj.first,last:p.obj.last,g:p.g,look:p.obj.look,ageOffset:1,rel:30},a:20,warm:w,k:'rich',end:'free',spoke:s}]}}", [w, sp])
            walk(me, "const e=BL.story.EVENTS?BL.story.EVENTS.find(e=>e.id=='dg-later'):null;if(e)e.run(e.when())", 0)
    for k in ["driver", "hacker", "cop"]: wife(me); walk(me, f"BL.danger.love('{k}')", 1)
    assert me.errors == []

def test_more_life(me):
    ran = 0
    for i in me.evaluate("BL.DANGER.MORE.map(m=>m[0])"):
        wife(me); me.evaluate("""i=>{state.blDanger=null;state.blCrime={n:{x:9}};const m=BL.DANGER.MORE.find(q=>q[0]===i);state.age=Math.max(m[1],i==='common'?12:40);if(m[2]==='kid'){const c=makeLover({g:'f',ages:[20,20],real:1});state.family.push({kind:'child',first:'Ida',last:'X',g:'f',rel:70,look:c.look,ageOffset:(m[8]+1)-state.age})}if(m[2]==='sibling')state.family.push({kind:'sibling',first:'Ole',last:'X',g:'m',rel:20,look:makeLover({g:'m',ages:[20,20],real:1}).look,ageOffset:1})}""", i)
        r = me.evaluate("i=>{const r=BL.danger.more(i);BL.story.close();return r}", i); ran += bool(r); walk(me, f"BL.danger.more('{i}')", 0)
        if not r: print("no", i)
    assert ran >= 18; assert me.errors == []

def test_a_foster_child_stays(me):
    wife(me); n = me.evaluate("()=>{state.record=0;const n=state.family.length;BL.danger.foster();return [state.family.length-n,BL.people.list().filter(p=>p.obj.adopted&&p.age>=4&&p.age<=9).length]}"); assert n == [1, 1] and me.errors == []
