"""Neighbors, in-laws, three people in a club: every way in, every place, every way it comes out."""
import pytest
from test_big_love import SET, WALK, check, big  # noqa: F401

@pytest.fixture
def near(big):
    big.evaluate("()=>{BL.cinema.enabled=()=>false;BL.rich.film=(l,d)=>d();const w=state.lovers[0];w.blQ&&0;BL.street.data()}"); return big

def test_neighbors(near):
    assert near.evaluate("BL.street.data().list.map(h=>h.role)") == ["single", "couple", "nosy", "party", "strict", "new"]
    seen = set()
    for seed in range(3, 30):
        r = near.evaluate("(s)=>{walk(s);const l=BL.street.data().list.filter(h=>h.role!=='nosy');const i=BL.street.data().list.indexOf(l[s%l.length]);const h=BL.street.data().list[i];h.o.rel=90;if(h.o.blQ){h.o.blQ.noN=0;h.o.blQ.asked=0}BL.street.door(i);const ok=!!document.querySelector('[data-story=qlove]');const p=BL.story.person(h.o);if(!BL.close.can(p))return [ok,0];BL.close.door(h,p,()=>BL.story.close());return [ok,1]}", seed)
        if r[1]: assert r[0]
        check(near, near.evaluate(WALK, 4))
        for k in ("theirs", "garden", "tub", "laundry", "stairs", "mine"):
            r = near.evaluate("""([s,k])=>{walk(s*7);const l=BL.street.data().list.filter(h=>h.role!=='nosy'&&BL.close.can(BL.story.person(h.o)));if(!l.length||!state.lovers.length)return 0;const h=l[s%l.length],p=BL.story.person(h.o);BL.close.after(h,p,h.m&&!h.divorced?BL.story.person(h.m):null,k,s%3?0.9:0,()=>BL.story.close());return 1}""", [seed, k])
            t = near.evaluate(WALK, 16); check(near, t); seen |= {x.split("\n")[0].strip() for x in t}; near.evaluate("BL.story.close()")
        near.evaluate(SET); near.evaluate("()=>{delete state.blStreet;state.lovers[0].bl3Yes=0}")
    print(seen); assert any("Bell" in s for s in seen) and any("Everything You Own" in s for s in seen)

def test_night_scene_is_filled(near):
    r = near.evaluate("""async()=>{const out=[];BL.cinema.enabled=()=>true;BL.cinema.play=(sc)=>{sc.beats.forEach(b=>{b.run&&b.run();out.push(b.say||'',b.ask||'');(b.reply||[]).forEach(o=>{out.push(o.label);[].concat(o.then||[]).forEach(t=>out.push(t.say))})});return Promise.resolve()};
      for(const h of BL.street.data().list){const p=BL.story.person(h.o);if(!BL.close.can(p))continue;for(const k of Object.keys(BL.CLOSE.WHERE)){walk(k.length*31+h.role.length);await BL.close.night(p,k,{places:BL.CLOSE.WHERE,into:BL.CLOSE.INTO,a:h.m?BL.story.person(h.m):BL.story.partner()},()=>{})}}
      const w=BL.story.partner(),l=BL.inlaws.list(w).filter(k=>BL.inlaws.may(BL.inlaws.entry(k)));for(const k of l)await BL.close.night(BL.inlaws.entry(k),'kitchen',{places:BL.CLOSE.KWHERE,into:BL.CLOSE.KINTO,a:w},()=>{});return [out.join('|'),l.map(k=>k.role)]}""")
    check(near, [r[0]]); assert "ex" in "".join(r[1])

def test_inlaws(near):
    for seed in range(3, 22):
        near.evaluate("(s)=>{walk(s);const p=BL.story.partner();delete p.obj.blBanned;BL.inlaws.open(p);const l=BL.inlaws.list(p).filter(k=>BL.inlaws.may(BL.inlaws.entry(k)));window.k0=l[s%l.length];if(!document.querySelector(`[data-story=kq-${k0.role}]`))throw Error('no button');s%2?BL.close.kin(p,BL.inlaws.entry(k0),()=>BL.story.close()):BL.close.kfound(p,BL.inlaws.entry(k0),()=>BL.story.close())}", seed); check(near, near.evaluate(WALK, 14))
        near.evaluate("BL.story.close()")
        if near.evaluate("state.lovers.length") and seed % 4 == 0:
            near.evaluate("()=>{const p=BL.story.partner();BL.inlaws.open(p)}"); check(near, near.evaluate(WALK, 1)); near.evaluate("()=>{const q=BL.inlaws.entry(k0);BL.close.love(q,()=>BL.story.close())}"); check(near, near.evaluate(WALK, 10)); near.evaluate("BL.story.close()")
        near.evaluate(SET)

def test_never_the_parents(near):
    assert near.evaluate("BL.inlaws.list(BL.story.partner()).filter(k=>/mother|father/.test(k.role)&&BL.inlaws.may(BL.inlaws.entry(k))).length") == 0
    assert near.evaluate("()=>{state.age=17;return BL.street.data().list.some(h=>BL.close.can(BL.story.person(h.o)))}") is False

@pytest.mark.parametrize("k", ["dance", "dare", "vip", "pair", "staff", "show", "star", "partner"])
def test_club(near, k):
    near.evaluate("()=>{BL.cinema.play=()=>Promise.resolve()}")
    for seed in range(3, 8):
        near.evaluate("([s,k])=>{walk(s);state.lovers[0].blNo3=0;if(s%2)state.lovers[0].bl3Yes=1;BL.close.club();document.querySelector(`[data-story=c3-${k}]`).click()}", [seed, k]); check(near, near.evaluate(WALK, 10))
        if near.locator("[data-story=c3w-booth]").count(): near.evaluate("(s)=>{const l=[...document.querySelectorAll('[data-story^=c3w-]')];l[s%l.length].click()}", seed); near.wait_for_timeout(60); check(near, near.evaluate(WALK, 12)); assert near.evaluate("state.blClub3.n") >= 1
        near.evaluate("BL.story.close()"); near.evaluate(SET); near.evaluate("()=>{state.bl3=null}")
    near.evaluate("()=>{state.blClub3={n:7,life:{o:state.friends[0]}};BL.close.club();BL.story.close();BL.story.LATER.cqlife()}"); check(near, near.evaluate(WALK, 4))
