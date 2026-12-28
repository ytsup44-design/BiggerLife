"""The Rich Side, cousins, threesomes, affairs, pregnancy: every story can be played to the end, and nothing is left unfilled."""
import pytest
SET = """()=>{const mk=(g,a,x)=>{const o=makeLover({g,ages:[a,a]});return Object.assign(o,{rel:75},x)};
 state.age=30;state.gender=state.gender||'male';state.money=9e8;state.stats&&0;const g=PG()==='f'?'m':'f';state.lovers=[];state.friends=[];state.family=state.family.filter(o=>o.kind!=='cousin');state.babies=[];
 const w=mk(g,30,{main:true,since:20});addLover(w);w.main=true;w.intimate=true;state.friends.push(mk(g,29),mk(g,31),mk(PG(),30));
 window.g0=g;window.walk=(seed)=>{let s=seed;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647}}}"""
WALK = """async (n)=>{const seen=[];for(let i=0;i<n;i++){const s=document.getElementById('blStory');if(!s||s.hidden||!s.isConnected)break;const t=s.innerText;
 seen.push(t);const go=s.querySelector('[data-story=next]')||[...s.querySelectorAll('[data-story^=choice-]')].sort(()=>Math.random()-.5)[0];if(!go)break;go.click();await new Promise(r=>setTimeout(r,15));}
 return seen}"""
BAD = ["{n}", "{a}", "{b}", "{w}", "{o}", "undefined", "NaN", "[object", "null"]

def check(pg, seen):
    for t in seen:
        for b in BAD: assert b not in t, t[:400]
    assert pg.errors == [], pg.errors[:3]

@pytest.fixture
def big(page):
    page.evaluate(SET); return page

def test_every_event_plays(big):
    ids = big.evaluate("BL.story.EVENTS.map(e=>e.id).filter(i=>/^(cz-|tr-|af-|pg-|rs-)/.test(i))"); assert len(ids) >= 40, len(ids)

def test_cousin_story(big):
    big.evaluate("state.lovers=[]")
    for seed in range(3, 12):
        big.evaluate("(s)=>{walk(s);state.family=state.family.filter(o=>!o.blCousin&&o.kind!=='cousin');state.lovers=[];const o=BL.cousins.find();o.first='Kim'+s;window.cz=o;s%2?BL.cousins.suggest(o):BL.cousins.begin(o)}", seed); check(big, big.evaluate(WALK, 12))
        for f in ["alone", "alone", "alone", "alone", "alone", "night", "night", "ask", "dowry", "henna", "wedding"]:
            if big.evaluate("(f)=>{const o=cz;if(!o.blCousin)BL.cousins.begin(o,()=>{});BL.cousins[f](BL.story.person(o),BL.story.close);return 1}", f): check(big, big.evaluate(WALK, 20))
        big.evaluate("()=>{if(!state.lovers.includes(cz)){cz.blCousin||(cz.blCousin={});BL.cousins.marry(cz)}}")
        r = big.evaluate("()=>{const p=BL.story.person(cz);return [state.lovers.includes(cz),state.family.includes(cz),!!cz.married,BL.love.can(p),BL.flirt.can(p),BL.three.may(p)]}"); assert r == [True, False, True, False, False, False]
        for f in ["evening", "doctor"]:
            big.evaluate("(f)=>BL.cousins[f](BL.story.person(cz))", f); check(big, big.evaluate(WALK, 6))

def test_no_cousin_under_18(big):
    assert big.evaluate("()=>{state.lovers=[];state.age=17;return [BL.cousins.live(),BL.cousins.list().length]}") == [False, 0]

def test_affair(big):
    for seed in range(3, 14):
        big.evaluate("(s)=>{walk(s);const p=BL.people.list().find(p=>p.kind==='friend'&&p.g===g0);BL.social.cheat(p,true);BL.affair.start(p).t=['fun','love','taken','wild'][s%4];window.af=p;state.lovers[0].rel=80}", seed)
        for f in ["cover", "msgs", "end"]:
            big.evaluate("(f)=>{BL.affair.start(af);BL.affair[f](af,()=>BL.story.close())}", f); check(big, big.evaluate(WALK, 6))
        for k in ["hotel", "car", "theirs", "yours"]:
            big.evaluate("(k)=>{BL.social.cheat(af,true);BL.affair.start(af);BL.affair.meet(af,k,()=>BL.story.close())}", k); check(big, big.evaluate(WALK, 14)); big.evaluate("BL.story.close()")
            if big.evaluate("!state.lovers.length||state.lovers[0].first===af.obj.first"): break
        big.evaluate(SET)

@pytest.mark.parametrize("how", ["walk", "seen", "other", "self"])
def test_found_out(big, how):
    for seed in range(3, 9):
        big.evaluate("([s,h])=>{walk(s);const p=BL.people.list().find(p=>p.kind==='friend'&&p.g===g0);BL.social.cheat(p,false);BL.affair.start(p);BL.affair.out(state.blSecrets.list[0],state.lovers[0],h)}", [seed, how])
        check(big, big.evaluate(WALK, 12)); assert big.evaluate("state.blSecrets.list.length") == 0; big.evaluate(SET)

def test_events_run(big):
    out = big.evaluate("""async (walkSrc)=>{const W=eval('('+walkSrc+')');const res=[];const p=BL.people.list().filter(p=>p.kind==='friend'&&p.g===g0);
      for(const e of BL.story.EVENTS.filter(e=>/^(tr-|af-|pg-|rs-|cz-)/.test(e.id))){ for(let k=0;k<3;k++){ walk(k*77+5); let a; state.babies=[];
        const w=state.lovers[0]; if(!w){res.push(['nolover',e.id]);break}
        if(/^pg-/.test(e.id)) state.babies=[{due:31,keep:true,blTold:true,blHush:e.id==='pg-oops'?1:0,other:{first:w.first,last:w.last,g:w.g,look:w.look}}];
        if(/^af-/.test(e.id)){const t={'af-stay':'love','af-other':'taken','af-door':'wild','af-friends':'wild','af-baby':'wild','af-fun':'fun'}[e.id]; if(t||e.id==='af-buzz'){BL.social.cheat(p[0],true);Object.assign(BL.affair.start(p[0]),{t:t||'fun',heat:90,msg:4})} else {state.blSecrets={v:1,list:[]};delete p[0].obj.blAf} if(e.id==='af-heal')w.blHeal=2; if(e.id==='af-revenge'){w.blCheated=20;delete w.blPaid}}
        if(/^tr-(marry|kids|ask|mum|two)/.test(e.id)){const q=BL.story.person(p[1].obj);if(!state.lovers.includes(p[1].obj))BL.story.together(p[1]);state.bl3={n:1,trio:{a:w.first+' '+w.last,b:p[1].name,at:20}}}
        if(/^tr-(couple|two$)/.test(e.id)&&e.id!=='tr-two') state.lovers=[];
        try{a=e.when()}catch(x){res.push(['when',e.id,String(x)]);break}
        if(!a){res.push(['no',e.id]);} else {try{e.run(a)}catch(x){res.push(['run',e.id,String(x.stack).slice(0,300)]);break} const s=await W(10); res.push(['ok',e.id,s.join('|')]);}
        BL.story.close(); (%s)(); p.splice(0,9,...BL.people.list().filter(p=>p.kind==='friend'&&p.g===g0)); state.bl3={n:0};
      }} return res}""" % SET, WALK)
    bad = [r for r in out if r[0] in ("when", "run")]; assert not bad, bad[:4]
    print(sorted({r[1] for r in out if r[0] == "no"} - {r[1] for r in out if r[0] == "ok"}))
    check(big, [r[2] for r in out if r[0] == "ok"])

def test_three(big):
    for seed in range(3, 12):
        r = big.evaluate("(s)=>{walk(s);const a=BL.story.partner(),c=BL.people.list().find(p=>p.kind==='friend'&&p.g===g0);let sc;const p0=BL.cinema.play;BL.cinema.play=(x)=>{sc=x;return Promise.resolve()};BL.three.night(a,c,'home');BL.cinema.play=p0;const l=[];sc.beats.forEach(b=>{if(b.run)b.run();l.push(b.say||'',b.ask||'');(b.reply||[]).forEach(o=>{l.push(o.label);[].concat(o.then||[]).forEach(t=>l.push(t.say))})});return l.join('|')}", seed)
        check(big, [r]); big.wait_for_timeout(60); check(big, big.evaluate(WALK, 12)); big.evaluate("BL.story.close()"); big.evaluate(SET); big.evaluate("state.bl3=null")

def test_bed_language(big):
    for c in ["ph", "lb", "ae", "eg", "ma", "mx", "es", "br", "in", "ru", "pl", "tr", "ir", "jp", "kr", "cn", "th", "it", "fr", "gr", "de", "se", "gb", "us", "ng", "jo"]:
        r = big.evaluate("(c)=>{const o=state.lovers[0];o.blFrom=c;delete o.blBed;const p=BL.story.partner();const plan={place:'home',outfit:'casual',touches:[]};const sc=BL.love.scene(p,plan);const l=[];sc.beats.forEach(b=>{l.push(b.say||'',b.ask||'');(b.reply||[]).forEach(x=>{l.push(x.label);[].concat(x.then||[]).forEach(t=>l.push(t.say))})});return [BL.landOf(p),l.join('|'),BL.tongues.line(p,'hot')]}", c)
        assert r[0] and r[2], c; assert "[" not in r[2] and "<" not in r[2], r; check(big, [r[1]])

def test_ask_is_respected(big):
    r = big.evaluate("()=>{const p=BL.story.partner();p.obj.blNo3=1;return BL.three.may(p)}"); assert r is False

def test_birth(big):
    for seed in range(3, 14):
        big.evaluate("(s)=>{walk(s);window.bdone=0;const f=BL.rich.film;BL.rich.film=(l,d)=>d();BL.baby.birth(BL.story.partner(),()=>{window.bdone=1});BL.rich.film=f}", seed); check(big, big.evaluate(WALK, 14)); assert big.evaluate("window.bdone") == 1

def test_family_without_limits(big):
    big.evaluate("()=>{walk(9);BL.inlaws.open(BL.story.partner())}")
    for i in range(12):
        big.evaluate("(i)=>{const l=[...document.querySelectorAll('.bl-kinrow button')].filter(b=>/^(keat|khelp|kgift|kin-)/.test(b.dataset.story));if(l.some(b=>b.disabled&&!/kflirt/.test(b.dataset.story)))throw Error('off');l[i%l.length].click()}", i); check(big, big.evaluate(WALK, 2))

def test_rich_side_opens(big):
    """every door, and every button behind it, twice over"""
    big.evaluate("()=>{walk(5);BL.rich.open()}"); ids = big.evaluate("[...document.querySelectorAll('#blStory [data-rs]')].filter(b=>!b.disabled).map(b=>b.dataset.rs)"); assert len(ids) >= 12, ids
    big.evaluate("()=>{window.f1=BL.rich.film;BL.rich.film=(l,d)=>d()}")
    GO = """async ([i,k])=>{BL.story.close();state.money=9e8;if(state.blMoney){state.blMoney.left=6;state.blMoney.did={}}BL.rich.open();const d=document.querySelector(`#blStory [data-rs='${i}']`);if(!d||d.disabled)return null;d.click();await new Promise(r=>setTimeout(r,20));const s=document.getElementById('blStory');if(!s)return ['',0];const t=s.innerText;const l=[...s.querySelectorAll('[data-story],[data-rs]')].filter(b=>!b.disabled&&b.dataset.story!=='back');const n=l.length;if(k<n)l[k].click();await new Promise(r=>setTimeout(r,20));return [t+(document.getElementById('blStory')||{innerText:''}).innerText,n]}"""
    big.set_default_timeout(60000)
    for i in ids:
        k = 0
        while k < 12:
            r = big.evaluate(GO, [i, k])
            if r is None: break
            check(big, [r[0]] + big.evaluate(WALK, 8)); k += 1
            if k >= r[1]: break

def test_moves_are_different_every_time(big):
    r = big.evaluate("""()=>{const JOBS={Chef:'chef',Doctor:'doctor','Police Officer':'cop',Lawyer:'lawyer'};const out={};let bad=[];
      for(const [j,k] of Object.entries(JOBS)){const o=state.lovers[0];o.job=j;if(o.prof)o.prof.job=j;delete o.blBed;const p=BL.story.partner();const seen=[];
        for(let i=0;i<6;i++){const sc=BL.love.scene(p,{place:['home','car','suite'][i%3],outfit:'casual',touches:[]});const asks=sc.beats.filter(b=>b.reply&&b.reply.length===4&&Object.values(BL.moves.all).some(m=>BL.romance.fill(m[0],p)===b.reply[0].label));if(asks.length<2)bad.push('few '+asks.length);asks.forEach(b=>{seen.push(b.reply.map(x=>x.label).sort().join('/'));if(new Set(b.reply.map(x=>x.label)).size!==4)bad.push('same');b.reply[0].run()});if(sc.beats.some(b=>b.ask==='Do you...'||b.ask==='You...'&&b.reply.some(x=>x.label==='Kiss their neck')))bad.push('old')}
        out[k]=[new Set(seen).size,seen.length,seen.some(s=>BL.MOVES.JOB[k].some(m=>s.includes(BL.romance.fill(m[0],p))))]}
      const ids=Object.values(BL.moves.all),t=ids.map(m=>m[0]);return [bad,out,ids.length,t.length-new Set(t).size,ids.filter(m=>!m[2]||!m[3]).length]}""")
    assert r[0] == [] and r[3] == 0 and r[4] == 0 and r[2] > 110, r
    for k, v in r[1].items(): assert v[0] == v[1] and v[2], (k, v)
    assert big.errors == []
