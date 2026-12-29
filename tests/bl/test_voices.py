"""Labels in the Love tab, new parts to play, and voices by country and job."""
import re
from test_love_updates import SET
import pytest

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("""()=>{state.age=34;state.birthYear=1990;popupQueue.length=0;state.money=9e6;localStorage.setItem('biggerlife-roomtip','1');state.lovers.length=0;state.friends.length=0;
      const mk=(g,x)=>{const o=makeLover({g,ages:[28,32]});o.rel=70;Object.assign(o,x);return o};const w=mk('f',{main:true});state.lovers.push(w,mk('f',{main:false}));
      const s={v:1,side:'me',type:'kind',level:0,heart:'real',limits:[],feel:4,missed:0,time:1};state.friends.push(mk('f',{blSugar:{...s}}),mk('f',{blSugar:{...s}}),mk('m',{blSugar:{...s}}),mk('f',{blSugar:{...s,side:'them'}}));
      const f=mk('f',{});f.blLove={fwb:true};state.friends.push(f,mk('m',{}))}"""); return page

def test_love_tab_says_who_is_who(life):
    life.evaluate("BL.tab('people')"); life.wait_for_timeout(300); life.click("#blPeople [data-f=love]"); life.wait_for_timeout(500)
    t = life.evaluate("[...document.querySelectorAll('#blPeople .bl-name em.tie')].map(e=>e.textContent)")
    assert sorted(t) == sorted(["Girlfriend", "Side chick", "Sugar mommy", "Friends with benefits", "Sugar baby", "Sugar baby", "Sugar baby"]), t
    assert life.inner_text(".bl-sidesign") == "The ones you spoil"
    x = life.evaluate("""()=>{const at=(s)=>[...document.querySelectorAll('#blPeople .bl-person')].filter(b=>b.querySelector(s)).map(b=>b.parentNode.offsetLeft+parseFloat(b.style.left));return [Math.max(...at('.main,.sugar,.fwb,.side')),Math.min(...at('.client'))]}"""); assert x[1] > x[0], x
    life.click("#blPeople [data-f=friends]"); assert life.locator(".bl-sidesign").count() == 0 and life.errors == []

def test_voices_fit_country_and_job(life):
    r = life.evaluate("""()=>{const V=BL.voices,out=[],all=[];for(const [n,B] of [['land',V.LAND],['job',V.JOB]])for(const [k,x] of Object.entries(B))for(const w of ['flirt','bed','after']){if(!x[w]||x[w].length<2)out.push(k+w);all.push(...x[w])}if(new Set(all).size!==all.length)out.push('twice');return [out,all]}""")
    assert r[0] == []; bad = [x for x in r[1] if len(x) > 170 or re.search(r"\b(porn|cock|naked|breast|orgasm|thrust|nipple)\b", x, re.I)]; assert bad == [], bad
    k = life.evaluate("""()=>{const V=BL.voices,o=(x)=>({age:30,g:'f',kind:'lover',name:'A B',obj:{...x}});return [V.kind(o({job:'Adult Film Star'})),V.kind(o({job:'Dancer'})),V.kind(o({job:'Singer',celeb:true})),V.kind(o({celeb:true})),V.kind(o({job:'Nurse'})),V.land(o({blFrom:'jp'})),V.land(o({blFrom:'ng'})),V.say(o({blFrom:'it'}),'flirt').length>5]}"""); assert k == ["adult", "dancer", "music", "celeb", "doctor", "jp", "africa", True]
    miss = life.evaluate("()=>Object.keys(COUNTRIES).filter(c=>!BL.voices.land({age:30,obj:{blFrom:BL.names.culture(c)}}))"); assert len(miss) < 25, miss

def test_new_parts_can_be_played_to_the_end(life):
    ks = life.evaluate("()=>['spies','thief','masseur','crown','mechanic'].filter(k=>BL.HEAT.NIGHTS[k]&&BL.HEAT.NIGHTS[k][3].length===3)"); assert len(ks) == 5
    for k in ks:
        life.evaluate("k=>{const p=BL.people.list().find(x=>x.kind==='lover');p.obj.blNights=null;BL.romance.model(p).spark=95;Math.random=()=>0.42;BL.heat.night(p,k)}", k)
        for _ in range(3):
            life.wait_for_selector("#blStory [data-story=choice-0]", timeout=5000); life.evaluate("document.querySelector('#blStory [data-story=choice-0]').click()"); life.evaluate("document.querySelector('#blStory [data-story=next]').click()")
        assert life.locator("#blStory").count() == 1; life.evaluate("BL.story.close()")
    assert life.errors == []
