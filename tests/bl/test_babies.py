"""Two lines, for everybody to see: the pop-up, telling each other, somebody else, and three buttons."""
from test_hearts import walk, wife
from test_ties import MK, WALK, me

ADD = "(k)=>{state.blBaby={v:1,pay:[],ran:[],seen:{}};state.babies=[];const p=k==='w'?W:mk('');window.BB={due:state.age+1,keep:true,other:{first:p.obj.first,last:p.obj.last,g:p.g,look:p.obj.look}};state.babies.push(BB)}"

def test_every_new_baby_gets_the_big_test(me):
    wife(me); me.evaluate("()=>{state.family=state.family.filter(o=>o.kind!=='child')}"); me.evaluate(ADD, "w"); me.wait_for_selector(".bb-pop.yes", timeout=9000); me.wait_for_timeout(3300); assert me.locator(".bb-test .l2").count() == 1; me.click("[data-story=next]"); assert me.locator("#blStory [data-story=choice-0]").count() == 1; walk(me, "", 1); assert me.evaluate("!!BB.blPop") and me.errors == []

def test_somebody_else(me):
    ends = set()
    for i in range(10):
        wife(me); me.evaluate(ADD, "x"); walk(me, "BL.baby2.show(BB)", 2); d = me.evaluate("state.blBaby"); ends.add("pay" if d["pay"] else "run" if d["ran"] else "there")
    assert len(ends) >= 2, ends; me.evaluate("()=>{state.blBaby.ran=[{n:'x',o:{first:'A',last:'B',g:'f',look:W.obj.look},a:1}]}"); assert me.errors == []

def test_trying_shows_the_test_and_the_buttons(me):
    wife(me); me.evaluate("()=>{state.babies=[];BL.hlife.not(W)}"); assert me.locator(".bb-pop:not(.yes)").count() == 1; walk(me, "", 1)
    wife(me); me.evaluate("()=>{state.babies=[]}"); walk(me, "BL.hlife.win(W,true)", 1); assert me.evaluate("state.babies.length") == 1
    wife(me); me.evaluate("()=>{state.babies=[];BL.closeup.open(W)}"); assert me.evaluate("BL.baby2.can(W)")
    for i in ["where", "two", "all"]: walk(me, f"const s=BL.BABY2.LATER.find(s=>s[0]=='{i}');BL.story.play({{title:s[4],bg:s[5],who:W,text:s[6],choices:s[7]}})", 1)
    me.evaluate("()=>{BL.closeup.close();BL.house.room('bedroom',BL.story.close)}"); assert me.locator("[data-story=room-baby]").count() == 1 and me.errors == []
