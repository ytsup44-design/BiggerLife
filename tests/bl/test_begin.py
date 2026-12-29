"""How a life begins, a goal, and what they say at the end."""
import re
from test_hearts import walk, wife
from test_ties import MK, WALK, me

def test_the_pill_and_the_page(me):
    me.evaluate("()=>{state.blBegin=null;state.age=0;state.blDyn=null;BL.begin.pill()}"); me.click("[data-story=bg-open]"); me.click("[data-story=bg-fam]"); me.click("[data-story=fam-cold]"); me.click("[data-story=bg-goal]"); me.click("[data-story=goal-family]")
    assert me.evaluate("[state.blBegin.fam,state.blBegin.goal]") == ["cold", "family"]; me.click("[data-story=bg-0]"); me.wait_for_timeout(1000); assert me.locator("#blBegin").count() == 0 and me.errors == []

def test_start_at_eighteen(me):
    me.evaluate("()=>{state.blBegin=null;state.age=0;state.lovers=[];BL.begin.jump(18)}"); me.wait_for_function("!BL.skip.on&&state.age>=18", timeout=60000); assert me.evaluate("state.age") == 18 and me.errors == []

def test_family_scenes_and_goals(me):
    for i in me.evaluate("Object.values(BL.BEGIN.SCENES).flat().map(s=>s[0])"): wife(me); walk(me, f"state.blBegin=null;BL.begin.scene('{i}')", 1)
    assert me.evaluate("()=>BL.BEGIN.GOALS.every(g=>Number.isFinite(g[3]()))") and me.errors == []

def test_what_they_say(me):
    wife(me); me.evaluate("()=>{mk('best');state.blBegin={seen:{},goal:'rich'};die('old age')}"); me.wait_for_selector("[data-story=bg-said]", timeout=9000); me.click("[data-story=bg-said]")
    t = me.inner_text("#blSaid"); assert "Your wife" in t or "Your husband" in t, t
    assert not re.search(r"\{|undefined|NaN", t), t; me.click("[data-story=bg-bye]"); assert me.locator("#blSaid").count() == 0 and me.errors == []
