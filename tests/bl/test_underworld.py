"""One city, four families: getting in, blocks, crew, sit-downs, love, the top, and the ways out."""
import re
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{notice=()=>{};state.birthYear=1995;state.age=30;popupQueue.length=0;state.lovers.length=0;state.money=9e5}"); return page
def txt(p): return p.evaluate("document.querySelector('#blStory')?.textContent||''")
def fine(t): assert not re.search(r"\{\w+\}|undefined|\bnull\b|NaN|\[object", t), re.search(r".{60}(\{\w+\}|undefined|\bnull\b|NaN|\[object).{20}", t).group(0)
JOIN = "k=>{const d=BL.under.data();d.fam=k;d.respect=80;d.crew=[{k:'gogo',loy:60},{k:'tiny',loy:70},{k:'silk',loy:55},{k:'pixel',loy:55}]}"

def test_four_doors(life):
    for k in ("bellandi", "kurogane", "dorados", "nine"):
        for c in range(3):
            life.evaluate("([k,c])=>{state.blUnder=null;BL.under.open();document.querySelector(`[data-story=door-${k}]`).click();document.querySelector('[data-story=ask]').click();const b=document.querySelectorAll('#blStory [data-story^=choice-]');b[Math.min(c,b.length-1)].click();document.querySelector('[data-story=next]').click()}", [k, c]); fine(txt(life)); assert life.evaluate("BL.under.fam()") == k
    life.evaluate("()=>BL.under.open()"); assert life.locator(".uw-block").count() == 12; assert life.errors == []

def test_every_page_and_story(life):
    life.evaluate(JOIN, "bellandi")
    for f in ["open()", "crew()", "base()", "jobs()", "tables()", "loves()", "exits()", "throne()", "own()", "man(0)", "block('market')", "block('casino')", "block('strip')", "block('lantern')"]:
        life.evaluate("f=>eval('BL.under.'+f)", f); fine(txt(life))
    r = life.evaluate("""()=>{const D=BL.UNDER,T=BL.story,out=[];BL.under.where='market';const run=(s,o={})=>s[1].forEach((c,i)=>{for(const x of [.01,.99]){const m=Math.random;Math.random=()=>x;T.fx.loyal=()=>null;T.play({title:'t',bg:'street',text:s[0],choices:s[1],...o});Math.random=()=>x;document.querySelector(`#blStory [data-story=choice-${i}]`).click();out.push(document.querySelector('#blStory').textContent);T.close();Math.random=m}});[...D.WALK,...D.FAVOR,...D.BASE,...Object.values(D.SUNDAY)].forEach(s=>run(s));Object.entries(D.ROOM).forEach(([k,s])=>run(s,{who:BL.under.person(k,'x')}));return out}""")
    for t in r: fine(t)
    assert life.errors == []

def test_talk_favor_and_sit_down(life):
    life.evaluate(JOIN, "bellandi"); life.evaluate("()=>{Math.random=()=>.01;BL.under.persuade('market');document.querySelector('#blStory [data-story^=choice-]');for(const b of document.querySelectorAll('#blStory [data-story^=choice-]')){if(/window again/.test(b.textContent)){b.click();break}}document.querySelector('[data-story=next]').click()}"); assert life.evaluate("BL.under.data().blocks.market") == "bellandi"; fine(txt(life))
    life.evaluate("()=>{for(let i=0;i<2;i++){BL.under.favor('garment');document.querySelector('#blStory [data-story=choice-0]').click();document.querySelector('[data-story=next]').click()}}"); assert life.evaluate("BL.under.data().blocks.garment") == "bellandi"
    for k in ("kurogane", "dorados", "nine", "bellandi"):
        life.evaluate("k=>BL.under.sit(k)", k)
        for _ in range(4):
            fine(txt(life)); life.evaluate("document.querySelector(`[data-story=word-${BL.under.want}]`).click()")
        fine(txt(life)); life.evaluate("()=>{const c=document.querySelector('#blStory [data-story=choice-0]');c&&c.click()}")
    assert life.errors == []

def test_the_games_give_blocks(life):
    life.evaluate(JOIN, "nine"); life.evaluate("BL.under.spoil('station')"); life.wait_for_selector("#cpPage"); life.evaluate("BL.job.end(0)"); life.wait_for_selector("[data-story=next]", timeout=9000); life.evaluate("document.querySelector('[data-story=next]').click()"); assert life.evaluate("BL.under.data().blocks.station") == "nine"
    life.evaluate("BL.under.fight('garment')"); life.wait_for_selector("#cpPage"); life.evaluate("BL.job.end(0)"); life.wait_for_selector("[data-story=next]", timeout=9000); assert life.evaluate("BL.under.data().blocks.garment") == "nine"
    life.evaluate("()=>{const o=makeLover({g:'f',ages:[29,30]});state.friends.push(o);BL.under.rescue(BL.people.find(o),'dorados')}"); life.wait_for_selector("#cpPage"); life.evaluate("BL.job.end(0)"); life.wait_for_timeout(1500); life.evaluate("BL.job.end&&BL.job.end(0)"); life.wait_for_selector("#blStory [data-story=choice-0]", timeout=9000); assert "came" in txt(life)
    life.evaluate("()=>{BL.story.close();BL.under.jobs();document.querySelector('[data-story=job-bank]').click()}"); life.wait_for_selector("#cpPage"); assert life.evaluate("BL.job.P.under") == 1; assert life.errors == []

@pytest.mark.parametrize("k", ["crew", "child", "enemy", "cop"])
def test_love_stories(life, k):
    for pick in (0, 1, 2):
        for r in (0.02, 0.98):
            out = life.evaluate("""([k,pick,r])=>{const T=BL.story;state.lovers.length=0;state.age=30;T.db().arcs.length=0;state.blUnder=null;const d=BL.under.data();d.fam='kurogane';d.respect=60;const m=Math.random;let z=0;Math.random=()=>(z=(z*16807+11)%2147483647,.3+(z%97)/200);BL.under.rescue=()=>T.close();BL.under.startLove(k);Math.random=()=>r;const out=[];let g=0;while(g++<30){const c=document.querySelectorAll('#blStory [data-story^=choice-]');if(c.length){out.push(document.querySelector('#blStory').textContent);c[Math.min(pick,c.length-1)].click();out.push(document.querySelector('#blStory').textContent);document.querySelector('#blStory [data-story=next]').click();continue}const a=T.db().arcs[0];if(!a)break;state.age=a.next;T.step(a)}Math.random=m;T.close();return out}""", [k, pick, r])
            assert len(out) >= 4; [fine(x) for x in out]
            if pick == 0 and r < 0.5: assert life.evaluate("state.lovers.length") == 1
    assert life.errors == []

def test_top_and_exits(life):
    life.evaluate(JOIN, "bellandi"); life.evaluate("()=>{BL.under.own();document.querySelector('[data-story=sign]').click()}"); life.wait_for_timeout(300); life.evaluate("document.querySelector('.film-skip').click()"); life.wait_for_selector("[data-story=next]"); assert life.evaluate("BL.under.fam()") == "mine" and life.evaluate("BL.under.rank()") == 5; life.evaluate("BL.under.open()"); fine(txt(life))
    life.evaluate("()=>{BL.UNDER.BLOCKS.forEach(b=>BL.under.data().blocks[b[0]]='mine');BL.under.crownCity()}"); life.wait_for_timeout(300); life.evaluate("document.querySelector('.film-skip').click()"); life.wait_for_selector("[data-story=next]")
    life.evaluate("()=>{BL.under.exits();document.querySelector('[data-story=witness]').click();document.querySelector('#blStory [data-story=choice-0]').click();document.querySelector('#blStory [data-story=next]').click()}"); assert life.evaluate("BL.under.fam()") == "" and life.evaluate("state.blOldName"); fine(txt(life)); assert life.errors == []
