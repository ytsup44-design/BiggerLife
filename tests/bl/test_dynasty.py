"""Generations: the family house, its secrets, and going on as somebody who comes after you."""
import pytest
from test_big_love import SET, WALK, check, big  # noqa: F401

LINE = """()=>{BL.rich.film=(l,d)=>d();state.money=5e6;const d=BL.dynasty.db(),mk=(n,b,a,k,r)=>({first:n,last:SURNAME,g:'f',look:randomLook('f',60),born:b,died:b+a,age:a,job:'Singer',famous:60,kind:k,rep:r,star:'music'});
 d.line=[mk('Otto',1890,71,'rich','feared'),mk('Rosa',1921,80,'famous','famous')];d.last=d.line[1];d.gen=3;d.rep='famous';d.friends=[{...mk('Hugo',1930,70),age:66,rel:80}];
 for(const [k,a] of [['child',8],['child',26],['nibling',12],['grandchild',3]]){const g=Math.random()<.5?'m':'f';state.family.push({kind:k,g,first:uname(g),last:SURNAME,ageOffset:a-state.age,look:randomLook(g,a),rel:80})}}"""

@pytest.fixture
def dyn(big):
    big.evaluate(LINE); return big

def test_every_page_of_the_house(dyn):
    for p in ["page", "tree", "stairs", "attic", "things", "trads", "graves", "build", "words"]:
        dyn.evaluate("(p)=>BL.dynasty[p]()", p); t = dyn.locator("#blStory").inner_text(); check(dyn, [t]); assert len(t) > 40, (p, t)
        assert dyn.evaluate("document.documentElement.scrollWidth<=innerWidth"), p
    assert dyn.evaluate("()=>{BL.dynasty.tree();return document.querySelectorAll('.bl-famtree .fr').length}") >= 8

def test_all_the_stories(dyn):
    for seed in range(3, 15):
        dyn.evaluate("(s)=>walk(s*7)", seed)
        for f in ["BL.dynasty.first()", "BL.dynasty.reunion()", "BL.dynasty.lose()", "BL.dynasty.win()", "BL.dynasty.grave(BL.dynasty.db().last)", "BL.dynasty.trad({k:Object.keys(BL.DYN.TRAD)[%d],by:'Otto',g:1,a:1900})" % (seed % 6)]:
            dyn.evaluate(f"()=>{{{f}}}"); check(dyn, dyn.evaluate(WALK, 9)); dyn.evaluate("BL.story.close()")
        for k in ["sibling", "money", "love"]:
            for _ in range(3): dyn.evaluate("(k)=>BL.dynasty.secret(k)", k); check(dyn, dyn.evaluate(WALK, 4))
        dyn.evaluate("BL.dynasty.db().sec={}")

def test_every_event(dyn):
    ids = dyn.evaluate("BL.story.EVENTS.map(e=>e.id).filter(i=>i.startsWith('dy-'))"); assert len(ids) >= 13
    for i in ids:
        for seed in range(5, 11):
            dyn.evaluate("""([id,s])=>{walk(s*31);BL.story.db().arcs=[];const d=BL.dynasty.db();d.did={};d.lost=0;d.things=[{k:'ring',luck:s%2?'good':'bad',from:'Otto'}];d.trad=[{k:'soup',by:'Otto',g:1,a:1900}];d.rep=['famous','feared','hated','loved'][s%4];d.last.kind=['famous','rich','crook','work','warm','hard'][s%6];
              state.age=id==='dy-follow'?20:30;state.money=/lose/.test(id)?(id==='dy-lose'?-9e6:10):5e6;state.lovers.length=/again|foe/.test(id)?0:state.lovers.length;if(id==='dy-starfam'){state.lovers.length||addLover(makeLover({g:g0,ages:[30,30]}));state.lovers[0].blStar='actor';state.lovers[0].main=true}
              const e=BL.story.EVENTS.find(x=>x.id===id),c=id==='dy-foe'?1:e.when();if(!c)throw Error('never happens: '+id);BL.story.run(e,c)}""", [i, seed]); check(dyn, dyn.evaluate(WALK, 8)); dyn.evaluate("BL.story.close()")
    for s in range(3, 15):
        dyn.evaluate("(s)=>{walk(s);state.lovers=[];BL.story.db().arcs=[];const a=BL.story.begin('foechild',makeLover({g:g0,ages:[30,30]}));for(let i=0;i<0;i++);BL.story.step(a)}", s)
        for _ in range(5): check(dyn, dyn.evaluate(WALK, 4)); dyn.evaluate("()=>{const a=BL.story.running('foechild');a&&BL.story.step(a)}")
        dyn.evaluate("BL.story.close()")

def test_grandchildren_are_born(dyn):
    dyn.evaluate("()=>{state.family.filter(o=>o.kind==='child').forEach(o=>o.ageOffset=30-state.age);for(let i=0;i<60;i++)BL.dynasty.yearly()}")
    assert dyn.evaluate("()=>{const p=BL.people.list().find(p=>p.obj.kind==='grandchild'&&p.obj.blOf);return !!p}")

@pytest.mark.parametrize("kind", ["child", "grandchild", "nibling"])
def test_the_next_life(dyn, kind):
    """You die, you pick somebody, and the house, the name and the sentence you wrote come with you."""
    who = dyn.evaluate("""(k)=>{const o=state.family.find(o=>o.kind===k&&relAge(o)<20);const d=BL.dynasty.db();d.adds=[{k:'porch',by:'Otto',a:1900}];d.things=[{k:'ring',luck:'good',from:'Otto'}];d.note[o.first]=BL.DYN.NOTE[0];o.blMem=[{a:20,t:'You taught me to swim'}];BL.school.skill('performing',80);
      window.dead0=state.first;const w=document.getElementById('deathWrap');w.classList.add('open');BL.dynasty.pick(w);return [o.first,relAge(o),state.first,state.family.filter(q=>['child','grandchild','nibling','cousin'].includes(q.kind)&&!q.dead).length]}""", kind)
    assert dyn.locator("[data-heir]").count() == who[3]; b = dyn.locator(f"[data-heir={kind}]", has_text=who[0]).first; assert "\"" in b.inner_text()
    b.click(); dyn.wait_for_function("(n)=>{try{return state.first===n&&state.blDyn&&state.blDyn.last}catch{return false}}", arg=who[0], timeout=40000)
    r = dyn.evaluate("({age:state.age,gen:state.blDyn.gen,last:state.blDyn.last.first,adds:state.blDyn.adds.length,note:!!state.blDyn.note[state.first],mem:state.blDyn.mem,skill:BL.school.skill('performing'),gp:state.family.some(o=>o.kind==='grandparent'&&o.first===state.blDyn.last.first),line:state.blDyn.line.length})")
    assert r["age"] == who[1] and r["last"] == who[2] and r["adds"] == 1 and r["note"] and r["skill"] >= 25 and r["line"] == 3, r
    assert r["gen"] == (5 if kind == "grandchild" else 4), r
    if kind == "grandchild": assert r["gp"]
    if kind == "child": assert dyn.evaluate("state.parents.some(p=>p.first===state.blDyn.last.first)"), dyn.evaluate("state.parents.map(p=>p.first)")
    check(dyn, [])
