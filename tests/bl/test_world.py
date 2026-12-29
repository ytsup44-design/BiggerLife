"""Flutter all over the world: countries, looks, the gold digger tab, dates that cost something."""
from test_hearts import walk, wife
from test_ties import MK, WALK, me

BLACK = "()=>{state.money=9e7;state.blApp={...(state.blApp||{}),club:{level:'black',until:9999,m:[],seen:[]}};state.blWorld=null}"

def test_countries_and_looks_count_everywhere(me):
    me.evaluate(BLACK)
    r = me.evaluate("""()=>{const w=BL.world;w.draw();state.blWorld={cc:['jp','br'],live:'here',body:'curvy',hair:'red',eyes:'green',goal:'love'};const out=[];for(let i=0;i<10;i++){for(const p of [BL.gold.make('spy'),BL.gold.make('model'),BL.sugar.make('me'),BL.app.make()]){const o=p.obj;out.push(['jp','br'].includes(o.blNat)&&!o.livesIn&&o.look.blBody==='curvy'&&BL.WORLD.HAIR.red[1].includes(o.look.hair)&&BL.WORLD.EYES.green[1].includes(o.look.eyes)&&!BL.people.find(o)||[o.blNat,o.livesIn,o.look.hair])}}state.blWorld.live='there';for(let i=0;i<6;i++)for(const p of [BL.gold.make('rich'),BL.app.make()])out.push(['jp','br'].includes(p.obj.livesIn)||['far',p.obj.livesIn]);return out.filter(x=>x!==true)}""")
    assert r == [], r[:4]

def test_the_picker(me):
    me.evaluate(BLACK); me.evaluate("BL.gold.open()"); me.click("[data-story=fw-open]"); me.fill(".fw-find", "japan"); me.click("[data-story=fw-jp]"); me.fill(".fw-find", "italy"); me.click("[data-story=fw-it]"); me.click("[data-story=fw-hair-black]"); me.click("[data-story=fw-live-any]"); me.click("[data-story=fw-done]")
    assert me.evaluate("[state.blWorld.cc,state.blWorld.hair,state.blWorld.live]") == [["jp", "it"], "black", "any"] and me.errors == []

def test_the_gold_digger_tab(me):
    for k in ["dinner", "bag", "car", "flat"]:
        wife(me); me.evaluate(BLACK); me.evaluate("BL.gold.open()"); me.click("[data-story=fb-dig]"); me.click("[data-story=dig-next]"); n = me.evaluate("state.money"); me.click(f"[data-story=dig-{k}]"); assert me.evaluate("state.money") < n; walk(me, "", 1); assert me.evaluate("state.friends.some(o=>o.blGd)")
        p = "BL.people.list().find(p=>p.obj.blGd)"
        for q in ["pay", "friend"]: walk(me, f"BL.world.test({p},'{q}',BL.story.close)", 1)
        for q in ["yacht", "jet", "empty", "fries"]: walk(me, f"BL.world.date({p},'{q}',BL.story.close)", 1)
    me.evaluate("BL.gold.tab('dig')"); me.click("[data-story=dig-them]"); me.click("[data-story=rich-1]"); assert me.evaluate("BL.marryRich.all().length") >= 1 and me.errors == []

def test_events(me):
    for _ in range(3):
        for i in ["fw-kids", "fw-heart", "fw-next", "fw-found", "fz-meet", "dg-later", "dg-letters", "dg-black", "dg-crew"]:
            wife(me); me.evaluate("""()=>{state.blApp={club:{level:'gold',m:[],seen:[]},list:[1]};const m=BL.marryRich.make('lonely');m.obj.blMx.heart=60;m.obj.blMx.kids=1;BL.marryRich.add(m);const e=makeLover({g:'f',ages:[30,31]});e.blGdGone=1;state.exes=[e];const v=makeLover({g:'f',ages:[30,31]});state.blCrime={n:{a:9}};state.blDanger={seen:{},past:[{n:'x',o:{first:v.first,last:v.last,g:'f',look:v.look,ageOffset:1,rel:30},a:3,warm:7,k:'rich',end:'money',write:4}]}}""")
            ok = me.evaluate("i=>{const e=BL.story.EVENTS.find(e=>e.id===i),w=e&&e.when();window.EV=w&&(()=>e.run(w));return !!w}", i); assert ok, i; walk(me, "EV()", 1)
    assert me.errors == []
