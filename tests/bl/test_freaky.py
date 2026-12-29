"""Games for two that you really play, secret wishes, big evenings, and what happens by itself."""
import pytest
from test_hearts import walk, wife
from test_ties import MK, WALK, me

def test_the_evenings_and_wishes(me):
    ids = me.evaluate("[Object.keys(BL.FREAKY.NIGHT),Object.keys(BL.FREAKY.RISK)]")
    for i in ids[0]: wife(me); walk(me, f"BL.freaky.night(W,'{i}')", 2)
    for i in ids[1]: wife(me); walk(me, f"BL.freaky.risk(W,'{i}')", 1)
    wife(me); r = me.evaluate("()=>{const w=BL.freaky.wishes(W);const a=BL.freaky.reveal(W);return [w.length,new Set(w.map(x=>x.id)).size,!!a,w.filter(x=>x.known).length]}"); assert r == [3, 3, True, 1] and me.errors == []

def test_the_games(me):
    for g in ["truth", "poker", "dice", "quiet", "sms"]:
        for _ in range(3): wife(me); walk(me, f"BL.freaky.{g}(W)", 1, 40)
    assert me.errors == []

def test_poker_knows_its_hands(me):
    r = me.evaluate("()=>{const c=(v,s)=>v+13*s,R=BL.freaky.rank;return [[c(8,0),c(9,0),c(10,0),c(11,0),c(12,0)],[c(3,0),c(3,1),c(3,2),c(3,3),c(1,0)],[c(3,0),c(3,1),c(3,2),c(5,3),c(5,0)],[c(1,1),c(4,1),c(6,1),c(9,1),c(12,1)],[c(12,0),c(0,1),c(1,2),c(2,3),c(3,0)],[c(7,0),c(7,1),c(7,2),c(2,3),c(9,0)],[c(7,0),c(7,1),c(2,2),c(2,3),c(9,0)],[c(7,0),c(7,1),c(2,2),c(4,3),c(9,0)],[c(0,0),c(7,1),c(2,2),c(4,3),c(9,0)]].map(h=>R(h)[0])}"); assert r == [8, 7, 6, 5, 4, 3, 2, 1, 0]

def test_what_happens_by_itself(me):
    ran = 0
    for i in me.evaluate("BL.FREAKY.EV.map(e=>e[0])"):
        wife(me); me.evaluate("""i=>{state.blFreak=null;state.job={title:'Clerk',t:'Clerk'};W.obj.since=state.age-12;state.exes=[];state.friends=[];const e=BL.FREAKY.EV.find(e=>e[0]===i)[1];if(e==='unwed'){W.obj.married=false;state.spouse=null;W.obj.rel=90}if(e==='ex')state.exes=[makeLover({g:'f',ages:[30,31]})];if(e==='single'||e==='friend'){state.lovers=[];state.spouse=null}if(e==='friend')mk('best');if(e==='two'){const p=mk('');p.obj.intimate=true}}""", i)
        ok = me.evaluate("i=>{const r=BL.freaky.go(i);BL.story.close();return r}", i); ran += bool(ok)
        if not ok: print("no", i)
        else: walk(me, f"BL.freaky.go('{i}')", 1)
    assert ran == len(me.evaluate("BL.FREAKY.EV")), ran; assert me.errors == []

def test_never_with_family(me):
    assert me.evaluate("()=>{state.family.push({kind:'cousin',first:'Mo',last:'X',g:PG()==='f'?'m':'f',rel:90,look:W0(),ageOffset:0});function W0(){return makeLover({g:'f',ages:[20,30]}).look}const p=BL.people.list().find(p=>p.obj.first==='Mo');return BL.freaky.can(p)}") is False
