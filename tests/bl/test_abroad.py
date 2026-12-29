import pytest
from test_love import SET
from test_night import SIM, life

def test_modes_places_and_nationality(life):
    r = life.evaluate("""()=>{const A=BL.app,bad=[];const set=(m,w,f)=>{state.blApp={v:1,goal:'love',line:'funny',mode:m,where:w,from:f,age:state.age,n:0,list:[],ready:true};state.blWorld={cc:f?[f]:[],live:w==='far'?'there':'here',body:'',hair:'',eyes:'',goal:''}};
      const other=state.country==='jp'?'fr':'jp';
      for(let i=0;i<40;i++){set('date','far',other);let p=A.make();if(p.obj.livesIn!==other||p.obj.blNat!==other||p.age<18)bad.push('far');
        set('date','near',other);p=A.make();if(p.obj.livesIn||p.obj.blNat!==other)bad.push('near');
        set('spoiled','near','');p=A.make();if(p.obj.blRich.side!=='them'||p.age-state.age<10)bad.push('rich');
        set('spoil','near','');p=A.make();if(p.obj.blRich.side!=='me'||p.age<18||p.age>state.age+12)bad.push('spoil '+p.age)}
      return bad}""")
    assert r == []

def test_sugar_parent_from_eighteen(life):
    assert life.evaluate("()=>{state.age=18;state.money=1e6;const a=BL.sugar.canSpoil();const p=BL.sugar.make('me');state.age=17;return [a,p.age>=18,BL.sugar.canSpoil()]}") == [True, True, False]

def test_flying_to_meet_and_going_back(life):
    r = life.evaluate("""async()=>{state.blApp={v:1,goal:'love',line:'funny',mode:'date',where:'far',from:state.country==='jp'?'fr':'jp',age:state.age,n:0,list:[],ready:true};state.blWorld={cc:[state.blApp.from],live:'there',body:'',hair:'',eyes:'',goal:''};
      let p;do p=BL.app.make();while(p.obj.blApp.kind!=='real');BL.app.meet(p);const c=cards.at(-1).choices;c[1][1]();const now=BL.people.find(p.obj);const far=BL.abroad.far(p.obj),can=BL.dates.can(now);
      const m=state.money;await BL.abroad.visit(now);const here=!BL.abroad.far(p.obj)&&BL.dates.can(BL.people.find(p.obj));const paid=state.money<m;BL.closeup.close();
      state.age++;renderStats();say('x');await new Promise(r=>setTimeout(r,500));return [c.length,far,can,here,paid,BL.abroad.far(p.obj)]}""")
    assert r == [3, True, False, True, True, True]
    assert life.errors == []

def test_far_away_choices_on_the_card(life):
    life.evaluate("()=>{state.lovers[0].livesIn=state.country==='jp'?'fr':'jp';state.lovers[0].blNat='jp';BL.closeup.open(who('Lina'))}"); life.wait_for_timeout(400)
    ids = life.evaluate("[...document.querySelectorAll('.bl-grid button')].map(b=>b.dataset.do)")
    assert {"videocall", "flyout", "flyin", "movehere"} <= set(ids) and "makelove" not in ids
    life.click("[data-do=videocall]"); life.click(".bl-info"); assert "Lives in" in life.inner_text(".bl-profbox")
    for _ in range(9): life.evaluate("BL.abroad.event(BL.people.find(state.lovers[0]))")
    assert life.evaluate("cards.length>=9&&cards.every(c=>!/undefined/.test(c.lead))") and life.errors == []

def test_just_for_tonight(life):
    r = life.evaluate("""()=>{const out=new Set();state.blApp={v:1,goal:'love',line:'bold',mode:'tonight',where:'near',from:'',age:state.age,n:0,list:[],ready:true};let q='';
      for(let i=0;i<120;i++){const p=BL.app.make();if(p.age<18)return 'minor';const k=p.obj.blApp.kind;for(let s=0;s<2&&!p.obj.blApp.gone;s++)BL.app.say(p,(i+s)%4);if(p.obj.blApp.chat.some(c=>!c[1]))return 'empty';p.obj.blApp.mood=2;const how=BL.app.meet(p);out.add(k+':'+how);
        if(how==='tonight'&&!q){q=[...document.querySelectorAll('.bl-grid button')].map(b=>b.dataset.do).join()}BL.closeup.close()}return [[...out].sort(),q]}""")
    assert "real:tonight" in r[0] and "place-theirs" in r[1] and "back" in r[1], r
    assert life.errors == []
