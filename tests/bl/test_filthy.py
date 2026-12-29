"""Make Love: beach clothes, new places, jobs, orders, a diary. Grown-ups only."""
from test_hearts import walk, wife
from test_ties import MK, WALK, me

def test_every_job_and_lover_has_a_night(me):
    wife(me); ks = me.evaluate("Object.keys(BL.WHO.K).filter(k=>/^(jb|fk)-/.test(k))"); assert len(ks) == 16 or len(ks) == 17, ks
    bad = me.evaluate("""()=>{const out=[],K=BL.WHO.K;for(const [k,x] of Object.entries(K)){if(x.a.length<2||x.d.length<4||x.z.length<2||x.m.length<2||x.t.length<2)out.push(k)}const all=Object.values(K).flatMap(x=>[...x.a,...x.d,...x.z]);if(new Set(all).size!==all.length)out.push('twice');return out}"""); assert bad == []
    for k in ks:
        me.evaluate("()=>{window.WP=mk('')}"); walk(me, f"BL.who.play(WP,BL.WHO.K['{k}'].open,{{}},BL.story.close)", 1); walk(me, f"BL.who.play(WP,BL.WHO.K['{k}'].dawn,{{}},BL.story.close)", 1)
    assert me.evaluate("()=>['Nurse','Firefighter','Pilot','Police Officer','Personal Trainer','Chef','Mechanic','Lawyer','Bartender','DJ','Bodyguard','CEO'].map(j=>[1,2,3,4].map(()=>{const p=mk('');p.obj.job=j;p.obj.prof={job:j};delete p.obj.blWho;return BL.who.of(p)}).find(k=>/^jb-/.test(k))||'').filter(k=>!/^jb-/.test(k))") == []
    assert me.errors == []

def test_scenes_everywhere_in_beach_clothes(me):
    r = me.evaluate("""()=>{const out=[],seen={};for(const pl of Object.keys(BL.love.PLACES))for(let i=0;i<14;i++){state.friends=[];const p=mk('');p.obj.blBed={n:i};const plan={place:pl,touches:i%3?[]:['dinner','candles'],outfit:'casual',safe:true},sc=BL.love.scene(p,plan),s=JSON.stringify(sc.beats);if(/undefined|\\{[a-z]\\}|NaN/.test(s))out.push([pl,s.match(/.{40}(undefined|\\{[a-z]\\}|NaN).{20}/)?.[0]]);const w=sc.beats.some(b=>b.wear);if(!sc.cast.every(c=>c.bedOutfit.look==='lovebeach'))out.push('bed');if(sc.beats[0].bg==='restaurant'?!w:!sc.cast.every(c=>c.outfit.look==='lovebeach'))out.push([pl,'wear']);if(BL.FILTHY.AT[pl])seen[pl]=s.includes(JSON.stringify(BL.romance.fill(BL.FILTHY.AT[pl][0],p)).slice(1,30))}return [out.slice(0,5),seen]}""")
    assert r[0] == [] and all(r[1].values()), r

def test_children_never_wear_it(me):
    assert me.evaluate("()=>[8,15,17].every(a=>['f','m'].every(g=>{const o=BL.clothes.pick('lovebeach',g,'x'+a,a);return !/bikini/.test(JSON.stringify(o))&&!/towel/.test(JSON.stringify(o.bottom||''))}))")
    assert me.evaluate("()=>{const f=BL.clothes.pick('lovebeach','f','a',30),m=BL.clothes.pick('lovebeach','m','a',30);return /bikini/.test(f.dress.type)&&m.bottom.type==='towel'&&m.top.type==='bare'}")

def test_after_the_diary_and_meeting(me):
    for i in range(12): me.evaluate("()=>{window.WP=mk('best');BL.love.then=null;BL.love.after(WP,{place:'jet',touches:[],outfit:'casual',safe:true});const t=BL.love.then;t&&t.fn()}"); walk(me, "", 0)
    assert me.evaluate("state.blNightBook.d.length") >= 12; me.evaluate("BL.filthy.diary()"); assert me.locator(".fz-day").count() >= 12
    for k in ["shy", "boss", "fight", "old"]: walk(me, f"BL.filthy.meet('{k}')", 1)
    assert me.evaluate("BL.people.list().filter(p=>p.obj.blFk&&p.age<18).length") == 0 and me.errors == []

def test_a_night_out_does_not_break_the_diary(me):
    """the club counts its nights under blNight; the diary has got a book of its own"""
    me.evaluate("()=>{const p=mk('');p.obj.intimate=true;BL.romance.add(p,60);state.blNight={age:state.age,n:1};BL.closeup.open(BL.people.find(p.obj))}"); assert me.locator("#blClose").is_visible() and me.errors == []
