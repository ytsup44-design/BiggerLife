"""Swearing for grown-ups, never around children. And bed talk that depends on who it is."""
import re
import pytest
from test_love_updates import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); page.evaluate("()=>{state.age=34;state.birthYear=1991;popupQueue.length=0;state.lovers.length=0;const o=makeLover({g:'f',ages:[33,34]});o.rel=80;o.main=true;o.since=30;state.lovers.push(o)}"); return page
LOVER = "BL.people.list().find(p=>p.kind==='lover')"
SW = re.compile(r"fuck|shit|asshole|bastard|bitch|goddamn", re.I)

def test_grown_ups_swear_and_children_do_not(life):
    L = ['"What are you doing?" he says.', '"I hate you," says Rosa.', '"That\'s nonsense," she says.', '"I messed up," he says.', '"You\'re lying," she says.', '"Who did that?" says somebody.', '"Are you kidding?" he asks.', '"Nobody cares," she says.', '"Thank God," he says.', '"Oh no," she says.']
    on = life.evaluate("l=>l.map(BL.text)", L); assert sum(a != b for a, b in zip(L, on)) >= 5, on
    kid = [x.replace("he says", "says the little boy").replace("she says", "says your daughter") for x in L]; kid = [k for k in kid if "boy" in k or "daughter" in k]; assert life.evaluate("l=>l.map(BL.text)", kid) == kid
    assert life.evaluate("BL.text('A plain line with no talking. What are you doing')") == "A plain line with no talking. What are you doing"
    life.evaluate("state.age=14"); out = life.evaluate("l=>l.map(BL.text)", ['"What the fuck is that?" he says.', '"Oh, shit," she says. "You asshole."', '"You absolute bastard, get the hell out."']); assert not any(SW.search(x) for x in out), out
    life.evaluate("()=>{state.age=34;BL.salt.kid=1}"); assert not SW.search(life.evaluate("BL.text('\"Holy shit,\" he says.')")); assert life.errors == []

def test_nobody_young_hears_it_in_the_new_stories(life):
    life.evaluate("state.age=12"); r = life.evaluate("()=>{const l=[];for(const d of Object.values(BL.KEEPERS))d[6].concat(d[7].flatMap(s=>[s[0],...s[1].flatMap(c=>[c[0],c[2],c[4]||''])])).forEach(t=>l.push(BL.text(t)));return l}"); assert [x for x in r if SW.search(x)] == []

def test_lines_change_with_who_it_is(life):
    f = """([job,from])=>{const p=%s;p.obj.job=job;p.obj.celeb=false;p.obj.blFrom=from;p.obj.blBed={n:3};const s=new Set();for(let i=0;i<40;i++)s.add(BL.bed.during(p));return [...s]}""" % LOVER
    a = life.evaluate(f, ["Professor", "de"]); b = life.evaluate(f, ["Adult Film Star", "br"]); c = life.evaluate(f, ["Police Officer", "jp"]); assert min(map(len, (a, b, c))) >= 10
    assert any("footnote" in x or "Greek" in x or "conclusion" in x for x in a) and any("Schei" in x for x in a) and any("Caralho" in x or "Porra" in x for x in b) and len(set(a) & set(b)) <= 6 and len(set(b) & set(c)) <= 6
    every = life.evaluate("()=>{const B=BL.bed,V=BL.voices,l=[];const go=x=>typeof x==='string'?l.push(x):Array.isArray(x)?x.forEach(go):x&&typeof x==='object'&&Object.values(x).forEach(go);[B.TIME,B.AGE,B.LAST,B.LEAD,B.WHERE,B.SAY,V.LAND,V.JOB].forEach(go);return l}")
    assert len(every) > 480; bad = [x for x in every if re.search(r"\b(cock|dick|pussy|cunt|cum|penis|vagina|breasts?|nipples?|orgasm|penetrat\w*|thrust\w*|daddy|girl|boy)\b", x, re.I)]; assert bad == [], bad

def test_a_whole_night_and_they_remember(life):
    life.evaluate("()=>{const p=%s;BL.romance.model(p).spark=90;window.__s=BL.love.scene?BL.love.scene(p,{place:'home',touches:[],outfit:'casual'}):null}" % LOVER)
    asks = life.evaluate("()=>{const out=[];const see=(b)=>b.forEach(x=>{if(x&&x.ask){out.push(x.ask);x.reply.forEach(r=>out.push('- '+r.label))}});see(__s.beats);return out}"); t = "\n".join(asks); assert "Who's in charge tonight?" in t and "Where?" in t and "mouth to their ear" in t
    life.evaluate("()=>{const q=t=>__s.beats.find(b=>b.ask===t);q(\"Who's in charge tonight?\").reply[1].run();q('Where?').reply[1].run();q('Do you...').reply[1].run();BL.bed.done(%s)}" % LOVER); r = life.evaluate("%s.obj.blBed" % LOVER); assert r["lead"] == "them" and r["pace"] == "tease" and r["place"] in ("wall", "shower", "kitchen", "car") and r["n"] >= 1
    m = life.evaluate("()=>{const p=%s;for(let i=0;i<20;i++){const x=BL.bed.memory(p);if(x)return x}}" % LOVER); assert m; assert life.errors == []
