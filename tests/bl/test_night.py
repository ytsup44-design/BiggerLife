"""Nights out, strangers, the dating app and arrangements."""
import pytest
from test_love import SET
from test_romance import play_through

SIM = """()=>{window.sim=(sc,pick=l=>Math.floor(Math.random()*l.length))=>{const out={says:[],bgs:new Set([sc.bg]),n:0};
  const one=b=>{if(b.bg)out.bgs.add(b.bg);if(b.say!=null)out.says.push(b.say)};
  for(const b of sc.beats){if(++out.n>400)throw Error('endless');if(b.reply){if(!b.reply.length)throw Error('no choices');const r=b.reply[pick(b.reply)];if(!r.label)throw Error('label');r.run&&r.run();r.then&&one(r.then)}else{b.run&&b.run();one(b)}}
  out.bgs=[...out.bgs];return out}}"""

# a player who reads the cue and answers it; pure guessing gets somebody home only once or twice in 360 nights
READER = """()=>{window.reader=n=>l=>{const C=BL.meet.CUES,at=t=>l.findIndex(x=>t.test(x.label));for(const t of [/come home/,/for a kiss/,/someone new/])if(at(t)>=0)return at(t);
  const b=n.beats.filter(b=>b.on===1&&b.say).at(-1),k=b&&Object.keys(C).find(k=>C[k].some(c=>c.split('{n}').join(n.stranger.obj.first)===b.say)),i=k?l.findIndex(x=>x.label===BL.meet.WAYS[k][0]):-1;
  return i>=0?i:Math.floor(Math.random()*l.length)}}"""

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate(SIM); page.evaluate(READER)
    page.evaluate("()=>{window.notes=[];window.cards=[];window.realNotice=notice;notice=(t,x)=>{notes.push([t,x])};jCard=c=>{cards.push(c)}}")
    return page

def test_hundreds_of_nights(life):
    r = life.evaluate("""()=>{const N=BL.night,bad=[],bgs=new Set(),homes=[];let cnt=0;for(const v of Object.keys(N.VENUES))for(let i=0;i<90;i++){state.money=90000;if(state.art)state.art.fame=i%3?0:60;
      const f=[null,who('Fred'),who('Lina')][i%3];const n=N.start(v,Object.keys(N.OUTFITS)[i%4],f);const o=sim(N.scene(n),i%2?reader(n):undefined);o.bgs.forEach(b=>bgs.add(b));cnt++;
      if(o.says.some(s=>!s||/undefined|NaN|\\{|\\[object/.test(s)))bad.push(o.says.find(s=>!s||/undefined|NaN|\\{|\\[object/.test(s)));
      if(n.home){homes.push([n.drinks,n.home.age]);if(f&&f.kind==='lover')bad.push('partner was there')}
      n.out.forEach(([k,p])=>p.age<18&&bad.push('minor'));if(o.n>90)bad.push('long '+o.n)}
      return {bad,bgs:[...bgs],homes,cnt}}""")
    assert r["bad"] == [] and r["cnt"] == 360 and len(r["homes"]) > 30
    assert all(d <= 2 and a >= 18 for d, a in r["homes"])
    assert all(life.evaluate("b=>Promise.all(b.map(x=>fetch('bl/scene-'+x+'.webp').then(r=>r.ok)))", r["bgs"]))
    assert life.errors == []

def test_as_often_as_you_like_and_eighteen(life):
    life.evaluate("async()=>{for(let i=0;i<5;i++)await BL.night.go('club','casual',null)}")
    assert life.evaluate("state.blNight.n") == 5
    life.evaluate("state.age=17;openNightlife()"); assert life.locator("#blNight").count() == 0 and "18" in life.evaluate("notes.at(-1)[1]")
    assert life.evaluate("[BL.app.can(),BL.sugar.open()]") == [False, False]

def test_a_real_night_on_screen(make_page):
    pg = make_page(390, 844); pg.evaluate(SET); pg.evaluate("localStorage.removeItem('biggerlife-scenes-off');BL.cinema.queue=()=>{}")
    pg.evaluate("BL.night.leave=null;openNightlife()"); pg.wait_for_timeout(300)
    assert pg.locator("#blNight .bl-venues button").count() == 4
    pg.click("[data-key=rooftop]"); pg.click("[data-wear=vip]"); pg.click("[data-friend^='friend:']"); pg.click("#blNight .bl-go"); pg.wait_for_timeout(1200)
    for _ in range(12):
        if pg.locator(".bl-choices button").count(): break
        pg.evaluate("document.getElementById('blCinema').click()"); pg.wait_for_timeout(250)
    pg.locator(".bl-choices button").first.click(); pg.wait_for_selector(".bl-beat", timeout=5000)
    for _ in range(40):
        if not pg.locator(".bl-beat").count(): break
        pg.evaluate("document.querySelector('.bl-beat')?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); pg.wait_for_timeout(300)
    assert pg.locator(".bl-beat").count() == 0
    for _ in range(140):
        if not pg.locator("#blCinema").count(): break
        pg.evaluate("()=>{const c=document.getElementById('blCinema');if(!c)return;const g=c.querySelector('.bl-beat');if(g)return c.querySelector('.bl-skip').click();const b=[...c.querySelectorAll('.bl-choices button')];(b.at(-1)||c).click()}"); pg.wait_for_timeout(170)
    assert pg.locator("#blCinema").count() == 0
    assert pg.evaluate("[state.blNight.n,who('Fred').obj.seenAt]") == [1, 24] and pg.errors == []

def test_shifts(life):
    for job, kind in {"Disk Jockey": "dj", "Bartender": "bar", "Bouncer": "door"}.items():
        r = life.evaluate("""async([t,k])=>{state.job={...state.job,t,perf:50};delete state.blNight;const o=sim(BL.night.shiftScene(k).scene);const m=state.money;await BL.night.shift();await BL.night.shift();await BL.night.shift();return [BL.night.job(),o.says.length>1,state.money>m,state.blNight.shifts]}""", [job, kind])
        assert r == [kind, True, True, 2]
    assert life.errors == []

def test_strangers_have_their_own_words(life):
    r = life.evaluate("""()=>{const W=BL.meet.WHO;const all=Object.values(W).flatMap(w=>[w.bio,w.hello,...Object.values(w.hit),w.home[1],w.room,w.morning,w.later]);
      const bg=new Set();for(let i=0;i<90;i++){const p=BL.meet.make();const s=BL.love.scene(p,{place:'theirs',touches:[],outfit:'casual',safe:true});if(!s.beats.some(b=>b.say===W[p.obj.blWho].home[1]))return 'no home line '+p.obj.blWho;s.beats.forEach(b=>b.bg&&bg.add(b.bg));if(p.age<18)return 'minor'}
      return [Object.keys(W).length,all.length,new Set(all).size,bg.size>=6]}""")
    assert r[0] == 20 and r[1] == r[2] and r[3], r

def test_a_fling_comes_back(life):
    r = life.evaluate("""()=>{const out=[];for(const k of Object.keys(BL.meet.AGAIN)){const n=cards.length;for(let c=0;c<3;c++){const p=BL.meet.make();state.lovers=c%2?[]:state.lovers;BL.meet.AGAIN[k].go(p);const ch=cards.at(-1).choices;ch[c%ch.length][1]()}out.push(cards.length-n)}return out}""")
    assert r == [3] * 5
    life.evaluate("()=>{const p=BL.meet.make();BL.love.after(p,{place:'theirs',touches:[],outfit:'casual',safe:true})}")
    assert life.evaluate("state.blFlings.length") == 1
    assert life.evaluate("()=>{state.age++;popupQueue.length=0;const k=BL.meet.meetAgain();return [!!k,state.blFlings.length]}") == [True, 0]
    assert life.errors == []

def test_app_every_kind_of_profile(life):
    r = life.evaluate("""()=>{const A=BL.app,out={};state.blApp=null;const seen=new Set();state.age=24;for(let i=0;i<400;i++){const p=A.make();const k=p.obj.blApp.kind;seen.add(k);if(p.age<18)throw 1;if(!p.obj.blApp.bio)throw 2;
      for(let s=0;s<3&&!p.obj.blApp.gone;s++)A.say(p,i%4);const c=p.obj.blApp.chat;if(c.some(x=>!x[1]))throw 3;if(!out[k]){const n=cards.length;const how=A.meet(p);if(cards.length>n)cards.at(-1).choices.forEach(x=>{p.obj.blApp||={kind:k,goal:'fun',mood:1};x[1]()});BL.closeup.close();out[k]=how}}return [seen.size,Object.keys(out).length]}""")
    assert r == [5, 5]
    r = life.evaluate("()=>{state.blApp=null;let m=0;for(let i=0;i<30;i++)m+=BL.app.swipe(BL.app.make(),'yes');return [m<=10,state.blApp.n,state.blApp.list.length<=5]}")
    assert r == [True, 10, True] and life.errors == []

def test_app_on_screen(make_page):
    for w, h in [(390, 844), (320, 568)]:
        pg = make_page(w, h); pg.evaluate(SET); pg.evaluate("BL.app.open()")
        pg.click("[data-app=goal-love]"); pg.click("[data-app=line-funny]"); pg.click("[data-app=start]"); pg.wait_for_timeout(300)
        assert pg.locator(".bl-profile").count() == 1
        pg.evaluate("state.blApp.now.blApp.kind='real'")  # some profiles stop answering on purpose
        pg.evaluate("window.r0=Math.random;Math.random=()=>0.01"); pg.click("[data-app=yes]"); pg.wait_for_timeout(600)
        pg.click("[data-app=chat]"); pg.evaluate("Math.random=window.r0")
        for _ in range(3): pg.click("[data-app=say-1]"); pg.wait_for_timeout(80)
        assert pg.locator("[data-app=meet]").count() == 1
        assert pg.evaluate("document.getElementById('blApp').scrollWidth<=innerWidth"); assert pg.errors == []

def test_saved_life_keeps_the_new_things(life):
    r = life.evaluate("""()=>{const A=BL.app;A.swipe(A.make(),'yes');const p=BL.sugar.make();BL.sugar.agree(p,BL.sugar.fresh());const c=JSON.parse(JSON.stringify({f:state.friends,a:state.blApp,n:state.blNight,g:state.blFlings}));return c.f.some(f=>f.blSugar)}""")
    assert r is True

def test_arrangement_terms_matter(life):
    r = life.evaluate("""()=>{const G=BL.sugar,p=G.make();const f=G.fresh();const m=d=>G.mood(p,{...f,...d});return [m({pay:0})>m({pay:4}),m({time:2})>m({time:0}),m({quiet:true})>m({}),m({limits:['own','life']})<m({}),G.allowance(p,{pay:4})>G.allowance(p,{pay:0}),p.age-state.age]}""")
    assert r[:5] == [True] * 5 and 10 <= r[5] <= 25
    gap = life.evaluate("()=>{state.age=40;const a=[];for(let i=0;i<40;i++){const p=BL.sugar.make('me');a.push([p.age>=18,40-p.age])}state.age=24;return a}")
    assert all(ok and 10 <= g <= 25 for ok, g in gap)

def test_every_sugar_event_and_choice(life):
    r = life.evaluate("""()=>{const G=BL.sugar;const out=[];for(const side of ['them','me'])for(const k of Object.keys(G.EVENTS)){const e=G.EVENTS[k];if(e.side!=='any'&&e.side!==side)continue;
      for(let c=0;c<3;c++){state.friends=state.friends.filter(f=>!f.blSugar);const p=G.agree(G.make(side),G.fresh());cards.length=0;notes.length=0;e.go(p);const card=cards[0];if(!card)return k;const ch=card.choices[c%card.choices.length];ch[1]();
        const txt=[card.title,card.lead,ch[0],...notes.flat()].join(' ');if(/undefined|NaN|\\[object/.test(txt))return k+': '+txt;if(!notes.length)return 'silent '+k;out.push(k)}}
      return out.length}""")
    assert isinstance(r, int) and r >= 40, r
    assert life.errors == []

def test_allowance_and_mixups(life):
    r = life.evaluate("""()=>{const G=BL.sugar;state.lovers=[];state.friends=state.friends.filter(f=>!f.blSugar);const a=G.agree(G.make(),G.fresh());const m=state.money;G.year();const one=state.money-m;
      const b=G.agree(G.make(),G.fresh());G.mixup(a,b);const n=cards.at(-1).choices.length;cards.at(-1).choices[1][1]();return [one===a.obj.blSugar?.pay||one>0,n,G.title(a).startsWith('Sugar')]}""")
    assert r == [True, 3, True]

def test_negotiation_on_screen(make_page):
    pg = make_page(320, 568); pg.evaluate(SET); pg.evaluate("()=>{window.p=BL.sugar.make();p.obj.blRich.type='lonely';BL.sugar.table(p)}")
    before = pg.inner_text(".bl-step b >> nth=0"); pg.click("[data-deal=pay1]"); assert pg.inner_text(".bl-step b >> nth=0") != before
    pg.click("[data-deal='pay-1']"); pg.click("[data-deal='pay-1']"); pg.click("[data-deal=time1]")
    assert pg.evaluate("document.getElementById('blDeal').scrollWidth<=innerWidth")
    pg.click("#blDeal .bl-go"); pg.wait_for_timeout(300)
    assert pg.evaluate("BL.sugar.deals().length") == 1
    pg.evaluate("document.querySelector('.notice-wrap')?.click();BL.closeup.open(BL.sugar.deals()[0])"); pg.wait_for_timeout(500)
    ids = pg.evaluate("[...document.querySelectorAll('.bl-grid button')].map(b=>b.dataset.do)")
    assert {"trip-gala", "renegotiate", "endsugar", "makelove"} <= set(ids) and "Sugar" in pg.inner_text(".bl-sub")
    assert pg.errors == []

def test_town_has_the_new_places(life):
    life.evaluate("openActivities()"); life.wait_for_timeout(400)
    for k in ("nightlife", "datingapp", "highsociety"): assert life.locator(f"[data-act={k}]").count() == 1
    life.locator("[data-act=highsociety]").click(); life.wait_for_timeout(300); assert life.locator("#blLux .bl-venues button").count() == 3
    assert life.errors == []

def test_vacation_fling(life):
    r = life.evaluate("""async()=>{Math.random=()=>0.2;state.vacationAt=state.age;say('I went on vacation.');await new Promise(r=>setTimeout(r,600));runPopupQueue&&runPopupQueue();await new Promise(r=>setTimeout(r,900));const n=cards.length;BL.meet.vacation();cards.at(-1).choices[1][1]();return [n,state.friends.at(-1).blMem.length>0]}""")
    assert r[0] == 1 and r[1] and life.errors == []

def test_jobs_fit_ages(life):
    assert life.evaluate("()=>{state.age=18;for(let i=0;i<60;i++){const p=BL.meet.make();if(p.age<24&&!['magician','drummer','heir','comic','baker'].includes(p.obj.blWho))return p.obj.blWho}return 'ok'}") == "ok"

def test_vacation_rolls_once_and_not_again_after_loading(life):
    r = life.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));Math.random=()=>0.9;state.vacationAt=state.age;say('I went on vacation.');await w(300);const a=state.blVac===state.age;
      Math.random=()=>0.2;say('Something else.');await w(300);return [a,popupQueue.length,cards.length]}""")
    assert r == [True, 0, 0] and life.errors == []

def test_flings_end_when_you_keep_them_even_after_a_reload(life):
    r = life.evaluate("""()=>{const M=BL.meet,night=p=>BL.love.after(p,{place:'theirs',touches:[],outfit:'casual',safe:true}),n=()=>state.blFlings.length,out=[];state.friends=[];
      let p=M.make();night(p);out.push(n());M.keep(p);out.push(n());
      p=M.make();night(p);BL.social.keep(p);out.push(n());
      p=M.make();night(p);const copy=JSON.parse(JSON.stringify(p.obj));state.friends.push(copy);state.age++;out.push(M.meetAgain());return out}""")
    assert r == [1, 0, 0, ""] and life.errors == []

def test_strangers_without_lines_can_come_back(life):
    r = life.evaluate("""()=>Object.keys(BL.meet.AGAIN).map(k=>{const p=BL.people.stranger();BL.meet.AGAIN[k].go(p);const c=cards.at(-1);c.choices[1][1]();return /undefined/.test(c.lead+notes.flat().join())})""")
    assert r == [False] * 5 and life.errors == []

def test_famous_strangers_and_the_boss_on_the_shelf(life):
    r = life.evaluate("""()=>{const M=BL.meet,s=M.make({celeb:true});const seen=new Set();const look=()=>{for(let i=0;i<60;i++){const plan={place:'theirs'},l=M.lines(M.make(),plan);seen.add(plan.surprise[0]+':'+l.surprise[1])}return [...seen].filter(x=>x.startsWith('boss')).join()};
      state.job.boss.g='f';const f=look();seen.clear();state.job=null;return [!!s.obj.blWho,f,look()]}""")
    assert r == [False, "boss:Oh, that's my aunt. Do you know her?", ""]

def test_vip_respects_your_no_and_your_partner(life):
    r = life.evaluate("""()=>{const N=BL.night,run=(f,no)=>{state.blNoSugar=no;let k=0;for(let i=0;i<60;i++){state.money=90000;const n=N.start('club','casual',f);sim(N.scene(n),l=>Math.max(0,l.findIndex(x=>/VIP/.test(x.label))));k+=!!n.sugar}return k};return [run(null,false)>0,run(null,true),run(who('Lina'),false)]}""")
    assert r == [True, 0, 0]

def test_a_stranger_leaves_when_you_came_alone(life):
    assert life.evaluate("""()=>{const N=BL.night;for(let i=0;i<40;i++){const n=N.start('rooftop','casual',null);sim(N.scene(n),l=>Math.max(0,l.findIndex(x=>x.label==='Talk to someone new'),l.findIndex(x=>/good night|nice to meet/.test(x.label))));if(n.home||n.met<2)continue;
      const sw=n.beats.filter(b=>b.swap&&b.swap[0]===1);if(sw.at(-1).swap[1])return 'still there'}return 'gone'}""") == "gone"

def test_dinner_waits_until_the_night_is_over(life):
    r = life.evaluate("""async()=>{const N=BL.night,w=ms=>new Promise(r=>setTimeout(r,ms)),s0=N.start,m0=BL.sugar.meet;let met=0;BL.sugar.meet=()=>met++;N.start=(...a)=>{const n=s0(...a);n.out.push(['sugar',BL.sugar.make()]);n.home=BL.meet.make();return n};
      await N.go('club','casual',null);await w(700);const during=met;BL.closeup.close();for(let i=0;i<20&&!met;i++)await w(200);N.start=s0;BL.sugar.meet=m0;return [during,met]}""")
    assert r == [0, 1] and life.errors == []

def test_prison_keeps_you_in(life):
    r = life.evaluate("()=>{state.prison={years:3};openNightlife();BL.app.open();BL.sugar.out();return ['blNight','blApp','blLux'].filter(i=>document.getElementById(i))}")
    assert r == [] and life.evaluate("notes.length") == 1

def test_married_match_is_not_married_to_you(life):
    r = life.evaluate("""()=>{const A=BL.app;state.lovers=[];state.blApp=null;let p;do p=A.make();while(p.obj.blApp.kind!=='married');A.meet(p);cards.at(-1).choices[2][1]();BL.social.keep(p);const q=who(p.obj.first);BL.closeup.close();return [q.kind,BL.social.voice(q),BL.romance.stage(q),q.obj.blMem.some(m=>/married/.test(m.t))]}""")
    assert r == ["lover", "lover", 2, True]

def test_sugar_ends_with_death_or_a_breakup(life):
    r = life.evaluate("""()=>{const G=BL.sugar;state.lovers=[];state.friends=[];const p=G.agree(G.make(),G.fresh());BL.love.promote(p);const l=BL.people.find(p.obj),when=G.EVENTS.will.when(l.obj.blSugar,{...l,age:80});
      G.real(l);const once=state.lovers.filter(x=>x===p.obj).length;
      p.obj.blSugar={side:'them',type:'wild',level:0,pay:500,feel:0,limits:[],time:1};state.lovers=[];state.exes.push(p.obj);const m=state.money;G.year();const paid=state.money-m,left=!!p.obj.blSugar;
      const q=G.agree(G.make(),G.fresh());G.EVENTS.will.go(q);cards.at(-1).choices[2][1]();return [when,once,paid,left,!!BL.people.find(q.obj)]}""")
    assert r == [False, 1, 0, False, False]

def test_sugar_terms_do_something(life):
    r = life.evaluate("""()=>{const G=BL.sugar,E=G.EVENTS;state.friends=[];const p=G.agree(G.make(),{...G.fresh(),pay:4,limits:['space']}),s=p.obj.blSugar;const quiet=E.call.when(s);E.spouse.go(p);
      return [quiet,E.call.when({limits:[]}),E.call.w({time:2})>E.call.w({time:0}),s.tier,E.marry.when({...s,feel:20,wed:false})]}""")
    assert r == [False, True, True, 4, False]

def test_mixup_card_does_not_give_the_sender_away(life):
    r = life.evaluate("()=>{const G=BL.sugar;state.friends=[];const a=G.agree(G.make(),G.fresh()),b=G.agree(G.make('me'),G.fresh());const first=new Set();for(let i=0;i<30;i++){G.mixup(a,b);first.add(cards.at(-1).choices[0][0])}return [!!cards.at(-1).person,first.size]}")
    assert r == [False, 3]

def test_treating_someone_uses_their_words(life):
    r = life.evaluate("""async()=>{const G=BL.sugar,out=[];state.money=9e6;for(const side of ['them','me']){const p=G.agree(G.make(side),G.fresh());delete p.obj.blSugar.trip;await G.trip(p,'penthouse');out.push(p.obj.blMem.some(m=>/own key/.test(m.t)))}BL.closeup.close();const l=log.innerText;return [...out,/with my own key/.test(l),/with your/.test(l)]}""")
    assert r == [True, False, True, False] and life.errors == []

def test_words_that_have_to_be_right(life):
    r = life.evaluate("""()=>{state.job=null;state.school=null;const G=BL.sugar;const p=G.agree(G.make(),G.fresh());cards.length=0;G.EVENTS.gossip.go(p);
      const f=[];for(const g of ['m','f']){const q=BL.app.make();q.g=q.obj.g=g;q.obj.blApp.kind='real';q.obj.blApp.step=2;const r=Math.random;Math.random=()=>0;BL.app.say(q,2);Math.random=r;f.push(q.obj.blApp.chat.at(-1)[1])}
      state.job={t:'Head Bouncer',ladder:[{t:'Bouncer'}]};return [/at work/.test(cards[0].lead),f.some(x=>/He brought/.test(x)),BL.night.job()]}""")
    assert r == [False, False, "door"]

def test_nobody_rich_calls_a_teenager(life):
    r = life.evaluate("""()=>{Math.random=()=>0.01;state.friends=[];state.stats.Looks=90;const at=a=>{state.age=a;popupQueue.length=0;BL.sugar.year();return popupQueue.length};return [at(18),at(24)]}""")
    assert r == [0, 1]

def test_dancers_and_making_out(life):
    r = life.evaluate("""()=>{const bad=[],homes=[],labels=new Set();let seen=0,kiss=0;for(let i=0;i<240;i++){state.money=90000;const f=[null,who('Fred'),who('Lina')][i%3];const n=BL.night.start(i%2?'club':'underground','sparkle',f);
      const o=sim(BL.night.scene(n),l=>{l.forEach(x=>labels.add(x.label.replace(/ \\(.*/,'')));const w=l.findIndex(x=>/dancers|Tip them|Make out|Kiss them slowly|come home/.test(x.label));return w>=0&&Math.random()<.8?w:Math.floor(Math.random()*l.length)});
      if(n.dancer)seen++;if(n.kissed)kiss++;if(n.kissed&&n.drinks>2&&n.kissed===n.home)bad.push('drunk');if(o.says.some(s=>!s||/undefined|NaN/.test(s)))bad.push('text');if(n.home&&(n.home.age<18||n.drinks>2))bad.push('home');if(n.home&&f===who('Lina'))bad.push('partner');homes.push(!!n.home)}
      return {bad,seen,kiss,homes:homes.filter(Boolean).length,l:[...labels]}}""")
    assert r["bad"] == [] and r["seen"] > 100 and r["kiss"] > 20 and r["homes"] > 5, r
    assert "Make out with Lina in the corner" in r["l"] and life.errors == []
    assert life.evaluate("()=>{for(let i=0;i<80;i++)if(BL.meet.DANCERS.includes(BL.meet.make().obj.blWho))return false;return true}")
