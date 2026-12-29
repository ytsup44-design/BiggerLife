"""More school days: first crushes that stay innocent, the last year, and meeting again when everybody's grown up."""
import re
from test_hearts import walk
from test_ties import MK, WALK, me
from test_school import SCHOOL

SET = """([age])=>{BL.cinema.enabled=()=>false;state.age=age;state.school=newSchool('Public');state.school.grades=80;state.lovers=[];state.friends=[];state.blSchool2=null;(state.school.classmates||[]).forEach(m=>m.rel=60);state.blBully={name:'',why:'home',heat:3};{const b=state.school.classmates[1];state.blBully.name=b.first+' '+b.last}syncProfile();const m=state.school.classmates.find(x=>x.g!==PG());state.blCrush={name:m.first+' '+m.last,a:age};return state.school.classmates.length}"""

def test_every_school_day(me):
    ids = me.evaluate("BL.SCHOOL2.DAYS.map(d=>[d[0],d[1]])"); assert len(ids) >= 18; ran = 0; no = []
    for i, a in ids:
        me.evaluate(SET, [max(a, 8)]); ran += bool(me.evaluate("i=>{const r=BL.school2.day(i);BL.story.close();return !!r}", i)); me.evaluate(SET, [max(a, 8)]); walk(me, f"BL.school2.day('{i}')", 0); no += [] if me.evaluate("i=>state.blSchool2&&state.blSchool2.seen[i]!=null", i) else [i]
    assert not no, no; assert me.errors == []

def test_nothing_but_butterflies_at_school(me):
    t = me.evaluate("JSON.stringify([BL.SCHOOL2.DAYS,BL.SCHOOL2.FRIEND])"); assert not re.search(r"\b(sexy|naked|undress|make love|bedroom|kiss(es|ing)? (your|\{n\}'s) (neck|mouth)|fuck|spk\+)", t, re.I), re.findall(r"spk\+|bedroom|naked|sexy", t)
    for a in (13, 16, 17):
        me.evaluate(SET, [a]); assert me.evaluate("()=>{const p=BL.story.make({ages:[25,30]});p.obj.blClass=1;return [BL.who.of(p),!!BL.school2.canOwn(),BL.school2.meet('train')]}") == ["", False, False]

def test_the_own_story_only_at_eighteen(me):
    love = "()=>{const p=BL.story.make({ages:[18,19]});p.obj.rel=80;p.obj.ageOffset=Math.max(0,p.obj.ageOffset||0);state.lovers=[p.obj];window.L=p.obj}"
    for a in (15, 16, 17): me.evaluate(SET, [a]); me.evaluate(love); assert me.evaluate("!!BL.school2.canOwn()") is False
    for i in range(8):
        me.evaluate(SET, [17]); me.evaluate("()=>{state.babies=[];state.school=null;state.age=18}"); me.evaluate(love); assert me.evaluate("!!BL.school2.canOwn()"); walk(me, "BL.school2.own(BL.school2.canOwn())", 4, 30); assert me.evaluate("state.blSchool2.own.end") in ("keep", "adopt", "not")
    assert me.errors == []

def test_a_friend_first(me):
    me.evaluate(SET, [16])
    for i in range(3): walk(me, "BL.school2.friend()", 0)
    assert me.errors == []

def test_meeting_again(me):
    for k in ["train", "reunion", "boss", "flutter"]:
        for tag in ["crush", "mate"]:
            me.evaluate("t=>{state.age=31;state.friends=[];const p=BL.story.make({ages:[31,32]});state.blAlumni=[{first:p.obj.first,last:p.obj.last,g:p.g,look:p.obj.look,ageOffset:1,tag:t}]}", tag); walk(me, f"BL.school2.meet('{k}')", 1)
    assert me.errors == []
