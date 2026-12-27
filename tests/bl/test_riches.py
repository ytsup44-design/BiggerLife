from test_uni import clean, choose
from test_love_updates import SET
from test_marriage import KID, end
from test_words import CHECK

def test_words(page):
    assert page.evaluate("(src)=>{const D=BL.RICHES;return eval(src)([...D.DRIVE,...D.ISLE,...D.BASH,...D.GUEST],[...D.GIFT.love,...D.GIFT.ok,...D.GIFT.no].map(x=>x[1]).concat(Object.values(D.ITEM).map(x=>x[6])))}", CHECK) == []

def test_the_good_life(page):
    page.evaluate(SET); page.evaluate(KID, 34); page.evaluate("()=>{state.money=9e8;const o=makeLover({g:'f',ages:[25,30]});o.rel=70;state.friends.push(o);state.cars.push({type:'sports',color:'red',price:90000,cond:90,name:'Red thing'});BL.riches.open()}"); clean(page)
    page.click("[data-story=rich-shops]"); clean(page)
    for i, (shop, it) in enumerate((("clothes", "bagL"), ("scent", "own"), ("jewel", "moon"))):
        page.evaluate("k=>BL.riches.shop(k)", shop); clean(page); page.click(f"[data-story=buy-{it}]"); page.click("[data-story=next]"); page.click("[data-story=keep]")
    assert page.evaluate("()=>{const a=BL.riches.collection();state.age+=10;return BL.riches.collection()>a}")
    page.evaluate("BL.riches.closet()"); clean(page); page.locator("[data-story=own]").first.click(); clean(page); page.click("[data-story=sellit]"); page.click("[data-story=next]")
    page.locator("[data-story=own]").first.click(); page.click("[data-story=wrap]"); page.locator("[data-story=giveto]:not([disabled])").first.click(); clean(page); page.click("[data-story=next]")
    assert page.evaluate("state.blRich.items.length") == 1
    for i in range(4): page.evaluate("()=>{state.cars.forEach(c=>delete c.blOut);BL.riches.garage()}"); clean(page); page.locator("[data-story=ride]").first.click(); choose(page, i % 3)
    page.click("[data-story=rare]"); clean(page); page.click("[data-story=rare-1]"); page.click("[data-story=next]"); assert page.locator("[data-story=ride]").count() == 2
    page.evaluate("BL.riches.richest()"); clean(page); assert page.locator(".bl-said .me").count() == 1; assert page.errors == []

def test_your_own_island(page):
    page.evaluate(SET); page.evaluate(KID, 34); page.evaluate("()=>{state.money=9e8;for(let i=0;i<3;i++){const o=makeLover({g:'f',ages:[25,30]});o.rel=70;state.friends.push(o)}BL.riches.island()}"); clean(page); page.locator("[data-story=isle-buy]").first.click(); page.click("[data-story=next]"); page.fill(".bl-namebox", "Goat Rock"); clean(page); page.click("[data-story=saveisle]"); assert page.evaluate("state.blRich.isle.name") == "Goat Rock"
    for i in range(4): page.evaluate("()=>{state.blRich.isle.day=0;BL.riches.island()}"); page.click("[data-story=isle-day]"); choose(page, i % 3)
    for i in range(3): page.evaluate("()=>{state.blRich.isle.party=0;BL.riches.island()}"); page.click("[data-story=isle-party]"); choose(page, i % 3)
    page.click("[data-story=isle-resort]"); clean(page)
    for i in range(3): page.evaluate("()=>{state.blRich.isle.resort.seen=0;BL.riches.resort()}"); page.click("[data-story=style-green]"); page.click("[data-story=guests]"); choose(page, i % 3)
    assert page.evaluate("()=>{const r=state.blRich.isle.resort.stars;return r>=1&&r<=5}")
    page.evaluate("BL.townRows.find(r=>r[0]==='goodlife')[6]()"); clean(page); assert page.errors == []
