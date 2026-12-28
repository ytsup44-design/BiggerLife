"""Three at once, Flutter for two, the two dancers, club clothes and massages."""
import pytest
from test_big_love import SET, WALK, check, big  # noqa: F401

READ = """()=>{window.said=[];BL.cinema.enabled=()=>true;BL.cinema.play=async(sc)=>{const put=(b)=>{if(b&&!b.silent)said.push(String(b.say||b.ask));if(b&&b.silent&&b.run)b.run()};let n=0;
  for(const b of sc.beats){if(++n>400)throw Error('endless');if(b.run&&!b.silent)b.run();if(b.reply){said.push(String(b.ask));b.reply.forEach(o=>said.push(String(o.label)));if(!b.reply.length)throw Error('empty');const o=b.reply[Math.floor(Math.random()*b.reply.length)];window.pickd&&pickd(o,b);o.run&&o.run();for(const t of [].concat(o.then||[]))put(t)}else put(b)}}}"""

@pytest.fixture
def tri(big):
    big.evaluate("()=>{BL.rich.film=(l,d)=>d();state.friends.forEach(o=>{o.rel=95;BL.romance.model(BL.story.person(o)).spark=90})}"); big.evaluate(READ); return big

def said(pg):
    check(pg, pg.evaluate("said.splice(0)"))

def test_nights_for_three(tri):
    for seed in range(3, 60):
        k = tri.evaluate("""async(s)=>{walk(s*13);const ks=Object.keys(BL.THREE.PLACE).filter(k=>k!=='party'),k=ks[s%ks.length],a=BL.story.partner(),c=BL.story.person(state.friends[0]);await BL.three.night(a,c,k,s%2?{club:1}:{});return [k,said.length,said.filter(t=>/\\?$|\\.\\.\\.$/.test(t)).length]}""", seed)
        assert k[1] > 60; said(tri); tri.wait_for_timeout(10)
        assert tri.locator(".bl-ticks p").count() == 4
        if seed % 3 == 0 and tri.locator("[data-story^=t3-]").count(): tri.evaluate("(s)=>{const l=[...document.querySelectorAll('[data-story^=t3-]:not([disabled])')];l[s%l.length].click();const m=document.querySelector('[data-story^=t3n-],[data-story^=t3t-]');m&&m.click()}", seed)
        check(tri, tri.evaluate(WALK, 14)); tri.evaluate("BL.story.close()"); tri.evaluate(SET); said(tri); tri.evaluate("()=>{state.bl3=null;state.friends.forEach(o=>{o.rel=95;BL.romance.model(BL.story.person(o)).spark=90})}")

def test_ask_chat_over(tri):
    for seed in range(3, 24):
        tri.evaluate("(s)=>{walk(s);const l=BL.trio.pool();if(l.length<2)throw Error('pool '+l.length);const p=BL.trio.page();if(!/%/.test(p.innerText))throw Error('no odds');s%3===0?BL.trio.ask(l[0],l[1]):s%3===1?BL.trio.chat(l[0],l[1]):BL.trio.over()}", seed)
        check(tri, tri.evaluate(WALK, 14)); tri.evaluate("BL.story.close()"); said(tri)
    for r in ["lover", "ex", "neighbor", "work", "staff", "friend"]:
        tri.evaluate("(r)=>{const t=BL.trio.tag;BL.trio.tag=()=>({lover:'Your love',ex:'An ex',neighbor:'A neighbor',work:'From work',staff:'From your own house',friend:'A friend'})[r];const l=BL.trio.pool();BL.trio.askOne(l[0],l[1],()=>BL.story.close());BL.trio.tag=t}", r); check(tri, tri.evaluate(WALK, 3))

def test_call_a_third_in_the_middle(tri):
    r = tri.evaluate("""async()=>{let hit=0,met=0;const p=BL.story.partner();p.obj.bl3Yes=1;for(let i=0;i<30&&met<4;i++){walk(i*7+3);p.obj.blBed={n:3};const sc=BL.love.scene(p,{place:'home',touches:[],outfit:'casual',safe:true});window.pickd=null;const q=sc.beats.find(b=>b.reply&&b.reply.some(r=>/call somebody/.test(r.label)));if(!q)continue;hit++;
      const L0=q.reply;q.reply=L0.filter(r=>/call somebody/.test(r.label));window.pickd=(o,b)=>{};await BL.cinema.play(sc);const nx=BL.love.then;BL.love.then=null;if(nx){met++;const end=said.slice(-1)[0];if(!/bell/i.test(end))throw Error('cut '+end);await nx.fn();BL.story.close()}}return [hit,met]}""")
    assert r[0] >= 4 and r[1] >= 1; said(tri)

def test_flutter_for_two(tri):
    tri.evaluate("()=>{state.birthYear=1996;state.blApp={v:1,mode:'three',goal:'fun',line:'honest',ready:true,where:'near',from:'',age:30,n:0,list:[]}}")
    for seed in range(3, 26):
        tri.evaluate("(s)=>{walk(s);if(s%4===0){state.lovers[0].bl3Yes=1;(state.blApp.duo||={list:[]}).us=1}else if(state.blApp.duo)state.blApp.duo.us=0;if(s%5===0)state.blApp.club={level:'black',until:99};BL.app.open();const e=document.querySelector('#blAppBody');if(!/%/.test(e.innerText))throw Error(e.innerText.slice(0,200));const c=BL.flutter3.card();document.querySelectorAll('#blApp').forEach(x=>x.remove());s%2?BL.flutter3.call(c.a,c.b,c.k):s%6===0?BL.flutter3.both(BL.story.partner(),c.a,c.b):s%6===2?BL.flutter3.know(c.a,c.b):BL.flutter3.bar(c.a,c.b)}", seed)
        for _ in range(4):
            check(tri, tri.evaluate(WALK, 12)); tri.evaluate("(s)=>{const l=[...document.querySelectorAll('[data-story^=fl3-]:not([disabled])')];if(l.length)l[s%l.length].click()}", seed); tri.wait_for_timeout(5)
        said(tri); tri.evaluate("BL.story.close()"); tri.evaluate(SET); tri.evaluate("state.bl3=null")
    tri.evaluate("()=>{BL.flutter3.tonight();BL.story.close();BL.app.open();document.querySelector('[data-app=fl3-yes]')||document.querySelector('[data-story=fl3-yes]')}")

def test_dancers(tri):
    for seed in range(3, 12):
        tri.evaluate("(s)=>{walk(s);delete state.blDance;state.money=1e6}", seed)
        for i in range(12):
            tri.evaluate("()=>{BL.dancers.page();document.querySelector('[data-story=dn-after],[data-story=dn-visit]').click()}"); check(tri, tri.evaluate(WALK, 6))
            if tri.locator("[data-story^=dn-booth],[data-story=dn-roof]").count(): tri.evaluate("()=>{const l=[...document.querySelectorAll('[data-story=dn-booth],[data-story=dn-dj],[data-story=dn-roof]')];l[Math.floor(Math.random()*l.length)].click()}"); check(tri, tri.evaluate(WALK, 12)); break
        said(tri); assert tri.evaluate("state.blDance.s") >= 5; tri.evaluate("BL.story.close()"); tri.evaluate(SET); tri.evaluate("state.bl3=null")

def test_club_clothes_and_door(tri):
    tri.evaluate("()=>{BL.night.open();if(!document.querySelector('.bl-clubmirror .bl-fig'))throw Error('mirror');document.querySelector('[data-wear=vip]').click();document.querySelector('[data-extra=shades]').click();if(!document.querySelector('.bl-clubmirror .bl-headwear'))throw Error('shades');document.querySelectorAll('.bl-sheet').forEach(e=>e.remove())}")
    bad = tri.evaluate("""()=>{const bad=[];for(const v of Object.keys(BL.night.VENUES))for(const w of Object.keys(BL.night.OUTFITS))for(let s=1;s<14;s++){walk(s*31);const n=BL.night.start(v,w,null);if(!n.beats.length||(!n.beats.some(b=>b.reply)))bad.push(v+w)}return bad}"""); assert bad == []
    for seed in range(3, 20):
        tri.evaluate("(s)=>{walk(s);BL.night.go=()=>{};BL.night.leave('club','tight',null)}", seed); check(tri, tri.evaluate(WALK, 4))
    assert tri.evaluate("()=>{state.age=16;const c=BL.clothes;return Object.keys(c.EXTRAS).length>0&&!BL.story.free()}")

def test_massage(tri):
    off = 0
    for seed in range(3, 40):
        tri.evaluate("(s)=>{walk(s);if(s%9===3)delete state.blMass;state.money=1e6;const k=['spa','parlor','home'][s%3];BL.massage.open();BL.massage.place(k);const c=BL.massage.crew(k),ks=['back','stones','oil','couple','four','secret'].filter(x=>!(x==='four'&&k==='home'));BL.massage.menu(k,c[0],c);BL.massage.start(k,c[0],ks[s%ks.length],c)}", seed)
        for _ in range(3): check(tri, tri.evaluate(WALK, 16)); tri.wait_for_timeout(10)
        said(tri); off += tri.evaluate("Object.values((state.blMass||{who:{}}).who).filter(o=>o.blMs.off).length"); tri.evaluate("BL.story.close()"); tri.evaluate("state.bl3=null")
        if seed % 5 == 0: tri.evaluate(SET)
    assert off > 3
    tri.evaluate("()=>{const c=BL.massage.crew('parlor');c[0].obj.blMs.off=1;delete c[0].obj.blMsAsked;for(let i=0;i<4;i++)BL.massage.learn();const e=BL.story.EVENTS.find(x=>x.id==='ms-love');e.run(c[0])}"); check(tri, tri.evaluate(WALK, 4)); assert tri.evaluate("BL.massage.D||1")
    for seed in range(3, 9): tri.evaluate("(s)=>{walk(s);BL.massage.smell(BL.story.partner()||BL.massage.crew('spa')[0]);}", seed); check(tri, tri.evaluate(WALK, 5))
    tri.evaluate("()=>{const c=BL.massage.crew('spa');BL.massage.date(c[0])}"); check(tri, tri.evaluate(WALK, 5)); tri.evaluate("()=>BL.massage.known('parlor',BL.story.person(state.friends[0]))"); check(tri, tri.evaluate(WALK, 5))
