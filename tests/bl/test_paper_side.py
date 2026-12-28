"""Paper, the corner, and the three on the side: each can be played to an end, and each has a way out."""
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=34;state.birthYear=1991;popupQueue.length=0;state.money=9e6;localStorage.setItem('biggerlife-roomtip','1');screen.classList.add('open');openCrime();BL.cool.add(-100);BL.job.hold=true;window.__a='';arrest=(c)=>{window.__a=c}}"); return page
js = lambda p, s="[data-cp=c0]": p.evaluate("s=>document.querySelector('#cpPage '+s).click()", s)
h3 = lambda p: p.inner_text("#cpPage h3")
def on(p, r=0, n=40, pick=None):
    for _ in range(n):
        if not p.locator("#cpPage").count(): return
        if p.locator("#cpPage.film").count(): js(p, "[data-cp=skip]"); continue
        if p.locator("#cpPage.chase").count(): p.evaluate("()=>{BL.cool.hold=true;BL.cool.finish(true)}"); continue
        if p.evaluate("!!BL.job.end"): p.evaluate("r=>BL.job.end(r)", r); p.wait_for_timeout(470); continue
        if p.locator("#cpPage.books").count(): p.evaluate("BL.paper.books.fill()"); js(p, ".cp-card>.bd-go"); continue
        if p.locator("#cpPage.wash").count(): p.evaluate("BL.paper.wash.fill()"); js(p, ".cp-card>.bd-go"); continue
        if p.locator("#cpPage.ads").count(): js(p, "[data-cp=ad-0]"); js(p, "[data-cp=ad-0]"); continue
        s = pick(p) if pick else None; js(p, s or ("[data-cp=c0]" if p.locator("#cpPage [data-cp=c0]").count() else "[data-cp=leave]"))
    raise AssertionError("it never ends: " + h3(p))

@pytest.mark.parametrize("id", ["counterfeit", "embezzle", "launder", "betting", "darkweb"])
def test_paper(life, id):
    life.evaluate("Math.random=(o=>()=>.3+o()*.5)(Math.random)"); life.evaluate("id=>BL.alley.press(id)", id); on(life); assert life.evaluate("__a") == "" and life.locator("#bdPage").count() == 1 and life.errors == []

def test_the_press_and_the_books_by_hand(life):
    life.evaluate("()=>{BL.job.hold=false;BL.paper.counterfeit();BL.paper.align();document.querySelector('#cpPage .cp-card>.bd-go').click()}"); life.wait_for_timeout(500); assert h3(life) == "Beautiful"
    life.evaluate("BL.paper.embezzle()"); assert life.locator("#cpPage .cp-card>.bd-go").count() == 0; life.evaluate("()=>{for(let i=0;i<200&&!document.querySelector('#cpPage .cp-card>.bd-go');i++)document.querySelector('#cpPage [data-row=\"'+(i%5)+'\"]').click()}"); assert life.locator("#cpPage .cp-card>.bd-go").count() == 1; assert life.errors == []

def test_the_corner(life):
    life.evaluate("()=>{BL.PAPERS.FOLK=BL.PAPERS.FOLK.filter(x=>['Nils','Carla','A boy with a school bag','Benny'].includes(x[0]));BL.paper.drugs()}"); kid = 0
    for _ in range(20):
        if life.locator("#cpPage.film").count(): js(life, "[data-cp=skip]"); continue
        t = life.inner_text("#cpPage"); 
        if "school bag" in t: kid = 1; assert "Sell" not in t
        if "Night" in h3(life) or "Nobody Bought" in h3(life): break
        js(life)
    assert kid; life.evaluate("()=>{state.blCrime.hurt={a:1,n:'Benny'};BL.play.close();screen.classList.remove('open')}"); assert life.errors == []

def test_hiring_somebody(life):
    life.evaluate("BL.side.hire()"); assert life.locator("#cpPage .cp-man").count() == 3; js(life); js(life); js(life, "[data-cp=skip]"); assert life.locator("#cpPage .cp-card>p").count() == 2; js(life, ".pickone"); n = life.evaluate("BL.play.victims().filter(v=>v.age<18).length"); assert n == 0; js(life, "[data-cp=n0]"); js(life); assert h3(life) == "Tuesday"; js(life); assert life.errors == []

@pytest.mark.parametrize("mercy", [True, False])
def test_the_rest_can_be_left_or_done(life, mercy):
    life.evaluate("Math.random=(o=>()=>.3+o()*.5)(Math.random)"); pick = (lambda p: ".mercy" if p.locator("#cpPage .mercy").count() else None) if mercy else None
    for f in ("BL.side.contract()", "BL.side.kidnap()"): life.evaluate(f); on(life, 0, pick=pick)
    assert life.evaluate("__a") == ""; life.evaluate("BL.side.serial()"); js(life); js(life); on(life) if mercy else None; assert life.errors == []

def test_quills_side_can_be_solved(life):
    for _ in range(6):
        life.evaluate("BL.side.quill()")
        for _ in range(3): js(life, ".cp-card>.bd-go"); js(life, "[data-cp=skip]")
        ok = life.evaluate("""()=>{const l=[...document.querySelectorAll('#cpPage .cp-card>p')].slice(1).map(p=>p.textContent.replace(/^[^:]*: /,'').replace(/[.]$/,'')),s=[...document.querySelectorAll('#cpPage .suspect')].map(b=>[...b.querySelectorAll('small')].every((x,i)=>x.textContent===l[i]));return [s.filter(Boolean).length,s.indexOf(true)===BL.side.truth()]}"""); assert ok == [1, True], ok
        life.evaluate("document.querySelector('#cpPage [data-cp=s'+BL.side.truth()+']').click()"); assert "Yes" in h3(life)
    assert life.errors == []

def test_the_file_and_the_young(life):
    life.evaluate("()=>{state.blCrime.best={pickpocket:4,gta:9};state.blCrime.n={pickpocket:6};BL.alley.draw()}"); life.click("[data-bd=file]"); t = life.inner_text("#cpPage"); assert "Pockets ×4" in t and life.evaluate("BL.side.skill('wheels')") >= 3; js(life)
    life.evaluate("state.age=16"); 
    for f in ("hitman", "kidnap", "serial"): life.evaluate(f"BL.side.{f}()"); assert h3(life) == "Not You"
    assert life.errors == []
