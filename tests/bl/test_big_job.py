"""The Big Job: a plan made from what you saw is a perfect job. Mistakes count, and the traitor can be caught."""
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=30;state.birthYear=1995;popupQueue.length=0;state.money=1000;localStorage.setItem('biggerlife-roomtip','1');screen.classList.add('open');openCrime();BL.cool.add(-100);BL.job.hold=true}"); return page
js = lambda p, s: p.evaluate("s=>document.querySelector('#cpPage '+s).click()", s)
def films(p):
    for _ in range(6):
        if not p.locator("#cpPage.film").count(): return
        js(p, "[data-cp=skip]")
def go(p, id, perfect=True, rat=False):
    p.evaluate("([id,r])=>{BL.alley.press(id);if(r)BL.job.P.rat=\"silk\"}", [id, rat])
    for _ in range(3): js(p, ".cp-pick")
    assert p.locator("#cpPage .job-notes p").count() == 3; js(p, ".bd-go")
    crew = p.evaluate("r=>Object.keys(BL.JOB.CREW).filter(k=>k!=='gogo').filter(k=>r?true:k!==BL.job.P.rat).sort((a,b)=>r?(b===BL.job.P.rat)-(a===BL.job.P.rat):0).slice(0,3)", rat)
    for k in crew: js(p, f"[data-cp=crew-{k}]"); js(p, ".bd-go")
    assert p.locator("#cpPage .job-man.in").count() == 3; js(p, ".bd-go"); assert p.locator("#cpPage .job-notes p").count() == 6
    for key in ("when", "in", "out"): p.evaluate("([k,ok])=>document.querySelector(`#cpPage [data-cp=\"${k}-${ok?BL.job.P[k]:(BL.job.P[k]+1)%3}\"]`).click()", [key, perfect])
    js(p, ".bd-go"); films(p)
    for _ in range(3): p.evaluate("()=>{if(!BL.job.P.got)BL.job.P.got=.9;BL.job.end(0)}"); p.wait_for_timeout(520); films(p)

@pytest.mark.parametrize("id", ["bank", "jewel", "art", "train"])
def test_a_good_plan_is_a_perfect_job(life, id):
    go(life, id); assert life.locator("#cpPage.crewpage .cp-pick").count() == 3; js(life, ".cp-pick"); films(life)
    assert "Ghosts" in life.inner_text("#cpPage h3"); r = life.evaluate("[state.money,BL.cool.heat(),state.blCrime.best[BL.job.P.id],!!state.blCrime.jobopen]"); assert r[0] > 20000 and r[1:] == [0, 1, False], r
    js(life, ".bd-go"); assert life.locator("#cpPage").count() == 0 and life.locator("#bdPage").count() == 1 and life.errors == []

def test_a_bad_plan_ends_in_a_chase(life):
    life.evaluate("BL.cool.hold=true"); go(life, "bank", perfect=False); assert life.locator("#cpPage.chase").count() == 1; life.evaluate("BL.cool.finish(true)"); assert life.locator("#cpPage.crewpage").count() == 1; js(life, ".cp-pick"); films(life)
    assert life.evaluate("BL.cool.heat()") >= 40 and life.evaluate("!!state.blCrime.jobopen") and life.errors == []

def test_the_traitor_lies_and_can_be_caught(life):
    life.evaluate("Math.random=(o=>()=>o()*.3)(Math.random)"); go(life, "train", rat=True); assert "Bags" in life.inner_text("#cpPage h3")
    lie = life.evaluate("()=>{const P=BL.job.P,n=BL.JOB.CREW[P.rat].n,t=P.notes.find(x=>x.startsWith(n+': ')).slice(n.length+2),B={when:BL.JOB.WHEN,in:BL.JOB.IN,out:BL.JOB.OUT};return Object.keys(B).some(k=>B[k][1][P[k]].includes(t))}"); assert lie
    js(life, "[data-cp=c0]"); assert "Wrong Bag" in life.inner_text("#cpPage h3"); js(life, ".bd-go"); assert life.evaluate("BL.job.P.crew.length") == 2; assert life.errors == []

def test_what_you_see_is_true(life):
    bad = life.evaluate("""()=>{const D=BL.JOB,B={when:D.WHEN,in:D.IN,out:D.OUT},out=[];for(let i=0;i<60;i++){BL.job.start('bank');const P=BL.job.P;while(P.looks)document.querySelector('#cpPage .cp-pick').click();for(const t of P.notes)for(const k in B)if(B[k][1][P[k]].includes(t))out.push(t)}return out}"""); assert bad == []

def test_the_games_by_hand(life):
    life.evaluate("()=>{BL.job.start('bank');BL.job.P.crew=[];BL.job.hold=false;window.__r=[];BL.job.play.dial(BL.JOB.JOBS.bank,b=>__r.push(b))}")
    for _ in range(3): life.evaluate("()=>{BL.job.dial.set();document.querySelector('#cpPage .cp-card>.bd-go').click()}")
    life.wait_for_timeout(600); life.evaluate("BL.job.play.real(BL.JOB.JOBS.art,b=>__r.push(b))"); life.evaluate("BL.job.lady().click()"); life.wait_for_timeout(600)
    life.evaluate("BL.job.play.jump(BL.JOB.JOBS.train,b=>__r.push(b))"); life.evaluate("()=>new Promise(r=>{let n=0;const t=setInterval(()=>{if(BL.job.jump.now()){document.querySelector('#cpPage .cp-card>.bd-go').click()}if(document.querySelectorAll('.lamps .on').length>=3||++n>900){clearInterval(t);r()}},15)})"); life.wait_for_timeout(700)
    life.evaluate("BL.job.play.lasers(BL.JOB.JOBS.jewel,b=>__r.push(b))"); life.evaluate("()=>new Promise(r=>{let k=0,n=0;const t=setInterval(()=>{if(k<6&&BL.job.lasers.dark()){k++;document.querySelector('#cpPage .cp-card>.bd-go').click()}if(k>=6||++n>900){clearInterval(t);r()}},25)})"); life.wait_for_timeout(700)
    life.evaluate("BL.job.play.greed(BL.JOB.JOBS.bank,b=>__r.push(b))"); life.wait_for_timeout(900); js(life, ".bd-go"); life.wait_for_timeout(600)
    assert life.evaluate("__r") == [0, 0, 0, 0, 0]; assert life.errors == []

@pytest.mark.parametrize("size", [(320, 568), (1000, 740)])
def test_the_games_fit(make_page, size):
    pg = make_page(*size); pg.evaluate(SET); pg.evaluate("()=>{state.age=30;screen.classList.add('open');openCrime();BL.job.start('bank');BL.job.hold=true}")
    for g in ("shadow", "dial", "lasers", "steady", "jump", "greed"):
        pg.evaluate("g=>BL.job.play[g](BL.JOB.JOBS.bank,()=>{})", g); pg.wait_for_timeout(800); bad = pg.evaluate("[...document.querySelectorAll('#cpPage button')].filter(b=>{const r=b.getBoundingClientRect();return r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1}).map(b=>[b.textContent,b.getBoundingClientRect().bottom,innerHeight].join())"); assert bad == [], g
    assert pg.errors == []
