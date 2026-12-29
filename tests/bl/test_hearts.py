"""Your partner notices, making up in bed, trying for a baby, sugar babies of your own, and Make Love being different with everybody."""
import pytest
from test_ties import MK, WALK, me

def walk(page, js, least=1, most=14):
    r = page.evaluate(WALK, [js, most]); assert r[0] >= min(least, 1) and r[1] == [], (js[:90], r)

def test_everybody_has_their_own_words(me):
    r = me.evaluate("""()=>{const out=[],K=BL.WHO.K;for(const [k,x] of Object.entries(K)){if(!x.open||x.a.length<2||x.d.length<4||x.z.length<2||x.m.length<2||!x.dawn||x.t.length<2)out.push(k)}const all=Object.values(K).flatMap(x=>[...x.a,...x.d,...x.z]);if(new Set(all).size!==all.length)out.push('twice');return [out,Object.keys(K).length]}"""); assert r[0] == [] and r[1] >= 28, r

def test_every_kind_can_be_played(me):
    wife(me)
    for k in me.evaluate("Object.keys(BL.WHO.K)"):
        me.evaluate("""k=>{BL.story.close();const o0=BL.who._of||(BL.who._of=BL.who.of);const p=mk('');window.WP=p;p.obj.blTest=k}""", k)
        walk(me, f"BL.who.play(WP,BL.WHO.K['{k}'].open,{{}},BL.story.close)", 1)
        walk(me, f"BL.who.after(WP,'{k}',{{}},BL.story.close)", 1)
    assert me.errors == []

def wife(me): me.evaluate("()=>{state.lovers=[];state.blSecrets={v:1,list:[]};state.blJeal=null;const p=BL.story.make({ages:[30,34]});p.obj.rel=70;addLover(p.obj);p.obj.main=true;p.obj.since=state.age-6;p.obj.married=true;state.spouse=p.obj;window.W=BL.people.find(p.obj)}")

def test_the_partner_always_reacts(me):
    wife(me); me.evaluate("()=>{BL.closeup.close();const x=mk('');window.X=x;BL.social.cheat(x,true)}"); me.wait_for_selector("#blStory [data-story=jh-in]", timeout=9000)
    me.click("#blStory [data-story=jh-in]"); me.wait_for_timeout(300); assert me.locator("#blStory [data-story^=clue-],#blStory [data-story^=choice-]").count() >= 2

def test_all_four_ways_to_find_out(me):
    for k in ["hot", "cold", "clever", "soft"]:
        for i in range(2): wife(me); me.evaluate("k=>{W.obj.blJk=k;window.X=mk('')}", k); walk(me, "BL.social.cheat(X,true);BL.jealous.caught(W,X.name,{y:%s})" % ("mk('').name" if i else "''"), 1)
    wife(me); walk(me, "BL.jealous.confess(W,mk('').name)", 2)
    for i in range(4): wife(me); walk(me, "W.obj.blOut={a:state.age,at:'car',warm:80,x:mk('').name,did:{},n:1};BL.jealous.page(W)", 1)
    wife(me); walk(me, "W.obj.blAgain=1;BL.jealous.caught(W,mk('').name,{})", 2)
    assert me.errors == []

def test_making_up_is_their_choice(me):
    wife(me); me.evaluate("()=>{BL.cinema.enabled=()=>false}"); walk(me, "W.obj.blOut={a:state.age,at:'home',warm:70,x:'Somebody Else',did:{},n:1};BL.jealous.bed(W,'night')", 6)
    wife(me); me.evaluate("()=>{W.obj.blOut={a:state.age,at:'car',warm:5,x:'A B',did:{},n:0}}"); assert me.evaluate("BL.love.can(BL.people.find(W.obj))") is False; assert me.errors == []

def test_all_scenes(me):
    n = me.evaluate("BL.HEARTS.LIST.length"); assert n >= 65
    for i in range(n):
        wife(me); walk(me, f"BL.hlife.run(BL.HEARTS.LIST[{i}],{{p:/^(s|b-leave|b-other|h-will|h-kid)/.test(BL.HEARTS.LIST[{i}][0])?mk(''):W,q:/^(s-two|h-kid)/.test(BL.HEARTS.LIST[{i}][0])||typeof BL.HEARTS.LIST[{i}][2]=='string'&&BL.HEARTS.LIST[{i}][2]?(BL.HEARTS.LIST[{i}][2]==='wife'?W:mk('')):null}})", 1)
    assert me.errors == []

def test_which_scenes_fit(me):
    wife(me); r = me.evaluate("()=>{const l=BL.HEARTS.LIST.filter(s=>BL.hlife.can(s)).map(s=>s[0]);return l}"); assert len([x for x in r if x[:2] in ("e-", "j-")]) >= 14 and not [x for x in r if x[:2] in ("g-", "s-")], r

def test_try_for_a_baby(me):
    wife(me); me.evaluate("()=>{BL.cinema.enabled=()=>false;state.babies=[]}")
    if not me.evaluate("BL.hlife.canTry(W)"): pytest.skip("no")
    assert me.evaluate("()=>{BL.closeup.open(W);return !!document.querySelector('[data-do=trybaby]')}"); me.evaluate("BL.closeup.close()")
    walk(me, "W.obj.blTry={a:state.age,n:0};BL.hlife.win(W,true)", 1, 14); assert me.evaluate("state.babies.length") == 1 and me.errors == []
    me.evaluate("()=>{state.babies=[]}"); walk(me, "W.obj.blTry={a:state.age,n:5};BL.hlife.test(W)", 1); assert me.errors == []

def test_a_baby_with_somebody_else_comes_out(me):
    for i in range(5):
        wife(me); walk(me, "const x=mk('');const b={due:state.age+1,keep:true,other:{first:x.obj.first,last:x.obj.last,g:x.g,look:x.obj.look}};state.babies=[b];BL.jealous.baby(b)", 1)
    for k in ["pay", "door", "face", "home", "grown"]:
        wife(me); walk(me, f"const x=mk('');BL.story.keepFriend(x);BL.jealous.KIDS['{k}']({{x:x.name,a:state.age-({{face:6,home:4,grown:19}}['{k}']||1),how:{{home:1,grown:4}}['{k}']||2,w:W.name}},W)", 1)
    assert me.errors == []

def test_sugar_and_parts(me):
    for i in range(4): walk(me, f"BL.hlife.sugarMeet({i})", 1, 2)
    me.evaluate("()=>document.querySelectorAll('.bl-sheet').forEach(x=>x.remove())"); wife(me)
    for k in me.evaluate("Object.keys(BL.HEARTS.NIGHTS)"): walk(me, f"BL.heat.night(W,'{k}')", 1)
    walk(me, "BL.who.meet(W)", 3); assert me.errors == []
