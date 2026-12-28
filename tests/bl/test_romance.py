import subprocess, pathlib, pytest
from test_love import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); return page

def play_through(pg, limit=70, pick=0):
    """taps to the end; returns (taps, replies)"""
    taps = replies = 0
    for _ in range(limit):
        if not pg.locator("#blCinema").count(): return taps, replies
        r = pg.evaluate("i=>{const c=document.getElementById('blCinema');if(!c)return 0;const b=[...c.querySelectorAll('.bl-choices button')];(b[i%b.length]||c).click();return b.length?2:1}", pick)
        taps += r > 0; replies += r == 2; pg.wait_for_timeout(170)
    raise AssertionError("scene did not end")

def test_lines_file():
    f = pathlib.Path(__file__).with_name("check_love_lines.mjs")
    assert subprocess.run(["node", str(f)], capture_output=True).returncode == 0

def test_bed_lines_file():
    f = pathlib.Path(__file__).with_name("check_bed_lines.mjs")
    assert subprocess.run(["node", str(f)], capture_output=True).returncode == 0

def test_bed_words_fit_the_couple_and_the_place(life):
    t = life.evaluate("""()=>{const out=[];for(let i=0;i<60;i++){const p=who('Fred');p.obj.intimate=true;const s=BL.love.scene(p,{place:'yacht',touches:[],outfit:'casual',safe:true});s.beats.forEach(b=>b.reply?b.reply.forEach(x=>[].concat(x.then||[]).forEach(t=>out.push(t.say))):out.push(b.say))}return out.join('\\n').toLowerCase()}""")
    for w in ("love you", "stairs", "candle", "undefined"): assert w not in t, w

def test_no_line_repeats_until_pool_is_used(life):
    r = life.evaluate("()=>{const n=BL_LOVE_LINES['enter.lover'].length;const a=[];for(let i=0;i<n;i++)a.push(BL.romance.pick('enter.lover'));return [n,new Set(a).size]}")
    assert r[0] == r[1]

def test_old_era_has_no_modern_words(life):
    text = life.evaluate("""()=>{const was=BL.romance.old;state.era='1800s';if(!isOldEra())return 'NOERA';const out=[];for(let i=0;i<25;i++){const p=who('Lina');p.obj.intimate=i%2;
      out.push(...BL.love.scene(p,{place:'home',touches:['music'],outfit:'cozy',safe:true}).beats.flatMap(b=>b.reply?b.reply.flatMap(x=>[x.label,...[].concat(x.then||[]).map(t=>t.say)]):[b.say]))}return out.join('\\n')}""")
    assert text != "NOERA"
    for w in ("phone", "playlist", "movie", "text me", "email", "taxi"): assert w not in text.lower(), w

def test_big_night_is_long_and_normal_night_short(life):
    n = life.evaluate("""()=>{const plan={place:'home',touches:[],outfit:'casual',safe:true};const p=who('Lina');const cnt=()=>{const a=[];for(let i=0;i<20;i++){const b=BL.love.scene(p,{...plan}).beats;a.push([b.length,b.filter(x=>x.reply).length])}return a};
      p.obj.intimate=false;const big=cnt();p.obj.intimate=true;p.obj.lovedAt=state.age;const small=cnt();return [big,small]}""")
    big, small = n
    assert all(14 <= b[0] <= 28 and b[1] >= 3 for b in big), big
    assert all(12 <= s[0] <= 26 and s[1] >= 3 for s in small), small

def test_bed_order_one_line_kiss_bed_blanket_after(life):
    r = life.evaluate("""()=>{const bad=[];for(let i=0;i<60;i++){const p=who(['Lina','Fred','Exie'][i%3]);p.obj.intimate=i%2;const plan={place:i%4?'home':'theirs',touches:i%5?[]:['dinner'],outfit:'casual',safe:true};const b=BL.love.scene(p,plan).beats;
      const kiss=b.findIndex(x=>x.duo==='kiss'),bed=b.findIndex(x=>x.pose==='bed'),un=b.findIndex(x=>x.under===true),out=b.findIndex((x,j)=>j>un&&x.under===false);
      const home=b.findIndex(x=>x.pose==='stand');if(kiss-home!==1)bad.push('talk before the kiss '+(kiss-home));if(i%5&&home!==0)bad.push('intro');
      if(!(kiss<bed&&bed<un&&un<out))bad.push('order '+[kiss,bed,un,out]);if(un-bed!==4)bad.push('bed talk '+(un-bed));if(b.slice(un,out).filter(x=>x.reply).length<1)bad.push('no choice during');
      if(b.slice(out).filter(x=>x.say).length<3)bad.push('after');if(b.some(x=>!x.reply&&!x.say))bad.push('empty');if(plan.morning!==!(i%2))bad.push('morning')}return bad}""")
    assert r == []

def test_every_place_plays(life):
    life.evaluate("localStorage.removeItem('biggerlife-scenes-off');BL.cinema.queue=()=>{}")
    for k in life.evaluate("Object.keys(BL.love.PLACES)"):
        bg = life.evaluate("async k=>{const p=who('Lina');p.obj.intimate=true;p.obj.lovedAt=state.age;const s=BL.love.scene(p,{place:k,touches:['massage'],outfit:'dressy',safe:true});const u=[...new Set(s.beats.map(b=>b.bg).filter(Boolean))];const ok=(await Promise.all(u.map(b=>fetch('bl/scene-'+b+'.webp').then(r=>r.ok)))).every(Boolean);void BL.cinema.play({...s,choice:BL.love.morning(p)});return ok}", k)
        assert bg, k
        life.wait_for_timeout(700); play_through(life)
    assert life.errors == []

def test_replies_change_spark_and_trust(life):
    r = life.evaluate("""()=>{const p=who('Lina');const m=BL.romance.model(p);m.conf='shy';m.style='romantic';m.spark=50;const q=BL.romance.reply(p,'room');const by=t=>q.reply.find(x=>x.tone===t);
      const a=m.spark;by('sweet').run();const b=m.spark;by('tease').run();const c=m.spark;const t=BL.social.mind(p).trust;by('honest').run();return [q.reply.length,b-a,c-b,BL.social.mind(p).trust>t]}""")
    assert r == [4, 5, -1, True]

def test_stages_path(life):
    r = life.evaluate("""()=>{const p=()=>who('Lina'),m=BL.romance.model(p()),o=p().obj,s=[BL.romance.stage(p())];m.agree='exclusive';s.push(BL.romance.stage(p()));m.home=true;s.push(BL.romance.stage(p()));o.bride=true;s.push(BL.romance.stage(p()));o.married=true;s.push(BL.romance.stage(p()));return s}""")
    assert r == [2, 3, 4, 5, 6]
    life.wait_for_timeout(200); life.evaluate("renderStats()"); life.wait_for_timeout(500)
    assert life.locator("#blRoom .bl-mate").count() == 1

def test_spark_fades_when_ignored(life):
    life.evaluate("say('A quiet day.')"); life.wait_for_timeout(300)
    life.evaluate("()=>{const p=who('Lina');BL.romance.model(p).spark=60;p.obj.seenAt=10}")
    life.evaluate("document.getElementById('ageBtn').click()"); life.wait_for_timeout(900)
    assert life.evaluate("BL.romance.model(who('Lina')).spark") <= 46

def test_open_relationship_is_not_cheating(life):
    assert life.evaluate("()=>{BL.romance.model(who('Lina')).agree='open';BL.social.cheat(who('Cora'),true);return !(state.blSecrets&&state.blSecrets.list.length)}")

def test_opposite_gender_only(life):
    assert life.evaluate("()=>{const o={first:'Same',last:'G',g:PG(),look:randomLook(PG(),24),ageOffset:0,rel:90};state.friends.push(o);const p=who('Same');return [BL.flirt.can(p),BL.dates.can(p),BL.love.chance(p,{place:'home',touches:[]})]}") == [False, False, 0]
    assert life.evaluate("Array.from({length:12},()=>BL.people.stranger().g!==PG()&&BL.people.stranger().age>=18).every(Boolean)")

def _flirt(life, luck, spark=60):
    life.evaluate("(s)=>{const p=who('Lina');BL.romance.model(p).spark=s;window.r0=window.r0||Math.random;BL.flirt.open(p,{place:BL.FLIRT.PLACE.friend[0]})}", spark); life.evaluate("v=>{Math.random=()=>v}", luck); life.wait_for_timeout(500)

def test_flirt_goes_back_and_forth_and_leads_somewhere(life):
    _flirt(life, 0.05); seen = set()
    for _ in range(9):
        if life.locator("[data-story^=end-]").count(): break
        said = life.inner_text(".fl-bub"); assert said not in seen; seen.add(said)
        assert life.locator("[data-story^=say-]").count() == 3; life.locator("[data-story^=say-]").first.click(); life.wait_for_timeout(250)
    assert life.locator("[data-story=end-kiss]").count() == 1 and life.locator("[data-story=end-home]").count() == 1
    life.click("[data-story=end-kiss]"); life.wait_for_timeout(300); life.evaluate("Math.random=window.r0")
    assert life.evaluate("BL.romance.model(who('Lina')).kissed") and life.evaluate("BL.romance.model(who('Lina')).spark") > 60
    life.click("[data-story=next]"); life.wait_for_timeout(200); assert life.locator("#blStory").count() == 0 and life.errors == []

def test_an_unwanted_touch_ends_touching(life):
    _flirt(life, 0.05); life.click("[data-story=mv-touch]"); assert life.locator("[data-story^=do-]").count() >= 3
    life.evaluate("()=>{let i=0;Math.random=()=>i++?0.3:0.99}"); life.locator("[data-story^=do-]").first.click(); life.wait_for_timeout(300); life.evaluate("Math.random=window.r0")
    assert life.locator("[data-story=mv-touch]").is_disabled() and life.locator("[data-story^=say-]").count() == 3

def test_waiting_too_long_costs_heat(life):
    _flirt(life, 0.5); h = lambda: float(life.get_attribute(".fl-heat", "aria-valuenow")); a = h()
    life.wait_for_timeout(15600); assert h() < a and life.locator("[data-story^=say-]").count() == 3

def test_nobody_young_can_be_flirted_with(life):
    assert life.evaluate("()=>{const a=state.age;state.age=17;BL.flirt.open(who('Lina'));const r=document.querySelectorAll('.fl-heat').length;state.age=a;return r}") == 0

def test_no_touching_at_work(life):
    assert life.evaluate("BL.flirt.ways(who('Emp')).some(k=>BL.flirt.WAYS[k][5])") is False

def test_every_date_plays(life):
    life.evaluate("localStorage.removeItem('biggerlife-scenes-off');BL.cinema.queue=()=>{}")
    for i, k in enumerate(life.evaluate("Object.keys(BL.dates.VENUES)")):
        assert life.evaluate("async k=>{const v=BL.dates.VENUES[k];const ok=(await fetch('bl/scene-'+v.bg+'.webp')).ok;const s={n:0},p=who('Lina');void BL.cinema.play({...BL.dates.scene(p,k,s),choice:BL.dates.ending(p,s)});return ok}", k), k
        life.wait_for_timeout(700); taps, replies = play_through(life, pick=i)
        assert replies >= 4, k
    assert life.errors == []

def test_date_costs_and_is_remembered(life):
    r = life.evaluate("()=>{const p=who('Lina'),o=p.obj;const b=o.rel=60;BL.dates.finish(p,'dinner',{n:5});return [o.rel>b,o.blMem.length,o.seenAt===state.age]}")
    assert r == [True, 1, True]

def test_messages_send_receive_and_text_only(life):
    life.evaluate("()=>{state.lovers[0].last='<img src=x>';window.p=who('Lina');BL.messages.send(p,'deep');BL.messages.thread(p)}")
    assert life.locator(".bl-chat p").count() == 2 and life.locator("#blPhone img").count() == 0
    life.click(".bl-pback")
    life.evaluate("()=>{Math.random=()=>0.01;state.lovers[0].seenAt=10;BL.messages.incoming()}")
    assert life.evaluate("BL.messages.unread()") >= 1
    life.evaluate("BL.tab('home')"); life.wait_for_timeout(300); life.click("#blMail"); life.locator(".bl-threads button").first.click()
    life.locator("[data-msg=answer-0]").click(); assert life.locator("[data-msg=answer-0]").count() == 0
    assert life.evaluate("BL.messages.unread()") <= 1 and life.errors == []

def test_family_and_kids_get_no_romantic_messages(life):
    bad = life.evaluate("()=>[...BL.people.list()].filter(p=>p.kind==='parent'||p.kind==='fam').flatMap(p=>Object.keys(BL.messages.KINDS).filter(k=>['flirt','dare','morning','night'].includes(k)&&BL.messages.KINDS[k][1](p)))")
    assert bad == []

def test_hold_runs_fast_and_stops_at_choice(life):
    life.evaluate("()=>{localStorage.removeItem('biggerlife-scenes-off');BL.cinema.queue=()=>{};void BL.cinema.play({...BL.dates.scene(who('Lina'),'hike',{n:0})})}"); life.wait_for_timeout(900)
    life.mouse.move(195, 400); life.mouse.down(); life.wait_for_timeout(1300)
    assert life.locator(".bl-choices").is_visible(); life.mouse.up()

def test_sound_settings(life):
    life.evaluate("BL.audio.openSettings()")
    life.evaluate("()=>{const i=document.querySelector('[data-set=text]');i.value=100;i.oninput();const m=document.querySelector('[data-set=music]');m.value=0;m.oninput()}")
    assert life.evaluate("[localStorage.getItem('biggerlife-text'),BL.audio.vol.music]") == ["1", 0]
    life.click(".bl-done"); assert life.errors == []
