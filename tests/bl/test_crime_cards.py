RUN = """async ()=>{ if(!window.FL_CRIME){ for(const f of ['crime-update-events-a','crime-update-events-b','crime-update']) await new Promise((ok,no)=>{const s=document.createElement('script');s.src='../mod/content-packs/'+f+'.js';s.onload=ok;s.onerror=no;document.head.append(s)}) } window.cards=0; jCard=()=>{cards++}; window.roll=()=>{cards=0; for(let i=0;i<60;i++){const c=FL_CRIME.CU(); c.seen={}; c.lastTickAge=-1; c.lastEventAge=-1; FL_CRIME.yearlyTick(false)} return cards} }"""

def test_crime_cards_only_come_to_criminals(page):
    page.evaluate(RUN)
    for age in (7, 16, 40):
        page.evaluate("a=>{state.age=a; state.record=0; state.crimeUpdate=null; state.gangLife=null}", age)
        assert page.evaluate("roll()") == 0, age
    page.evaluate("state.record=1"); assert page.evaluate("roll()") > 10
    page.evaluate("state.age=46"); assert page.evaluate("roll()") == 0, "an old story is over after five years"
    page.evaluate("state.gangLife={member:true}"); assert page.evaluate("roll()") > 10
    page.evaluate("state.age=9"); assert page.evaluate("roll()") == 0, "never a child"
