"""The crime page: every object really opens its crime, ages make sense, fraud can be played to every end."""
from test_uni import clean
from test_love_updates import SET

OPEN = "a=>{state.birthYear=1995;state.age=a;BL.story.close();document.querySelectorAll('.open').forEach(e=>{if(e.id!=='screen')e.classList.remove('open')});openCrime();screen.classList.add('open')}"

def go(page, age=30): page.evaluate(OPEN, age); page.wait_for_selector("#bdPage")

def test_ages(page):
    page.evaluate(SET)
    for age, yes, no in ((3, [], ["launder", "smuggle", "fraud", "counterfeit", "streetrace", "trespass", "betting"]), (12, ["mischief", "trespass", "shoplift"], ["bank", "launder", "streetrace", "murder"]), (30, ["bank", "launder", "fraud", "streetrace", "murder"], [])):
        go(page, age); off = page.evaluate("[...document.querySelectorAll('.bd-item.off')].map(e=>e.dataset.bd)"); assert not set(yes) & set(off) and set(no) <= set(off), (age, off)
    assert page.errors == []

def test_every_object_opens_something(page):
    page.evaluate(SET); go(page); ids = page.evaluate("[...document.querySelectorAll('.bd-item:not(.off)')].map(e=>e.dataset.bd)"); assert len(ids) >= 28; dead = []
    for i in ids + ["network"]:
        go(page); page.evaluate("()=>{window.__n=0;window.notice=()=>{__n++}}"); before = page.evaluate("document.body.innerText.length+sTitle.textContent")
        if i == "network": page.click("[data-bd=network]")
        else:
            page.evaluate("i=>document.querySelector(`.bd-item[data-bd=${i}]`).click()", i); assert page.locator(".bd-card h3").count() == 1; page.click("[data-bd=go]")
        page.wait_for_timeout(350); ok = page.evaluate("()=>!!document.querySelector('.bd-sheet,.notice-wrap,#cpPage')||window.__n||sTitle.textContent!=='CRIME'||[...document.querySelectorAll('.open')].some(e=>e.id!=='screen')||[...document.body.querySelectorAll('*')].some(e=>getComputedStyle(e).position==='fixed'&&e.offsetHeight>400&&!e.contains(screen)&&!screen.contains(e))")
        if not ok: dead.append(i)
        page.evaluate("()=>{BL.alley.leave()}")
    assert dead == [], dead

def test_fraud(page):
    page.evaluate(SET); page.evaluate("()=>{state.money=1000;state.prison=null}")
    go(page); page.evaluate("BL.alley.press('fraud')")
    for _ in range(4): page.click("[data-bd=right]"); page.click("[data-bd=next]")
    page.click("[data-bd=keep]"); page.click("[data-bd=next]"); assert page.evaluate("state.money") > 2000 and page.locator(".bd-item em").count() == 1
    page.evaluate("BL.alley.press('fraud')"); page.click("[data-bd=right]"); page.click("[data-bd=stop]"); m = page.evaluate("state.money"); page.click("[data-bd=giveback]"); assert page.evaluate("state.money") == m; page.click("[data-bd=next]")
    page.evaluate("()=>{window.__b=0;const b=busted;window.busted=x=>{__b=x}}"); page.evaluate("BL.alley.press('fraud')"); page.locator("[data-bd=wrong]").first.click(); page.click("[data-bd=next]"); page.locator("[data-bd=wrong]").first.click(); page.click("[data-bd=next]"); assert page.evaluate("__b") == "fraud"; assert page.errors == []

def test_fits_and_leaves(make_page):
    for w, h in ((320, 568), (390, 844), (820, 1180)):
        pg = make_page(w, h); go(pg); assert pg.evaluate("bdPage.scrollWidth-bdPage.clientWidth") <= 0
        assert pg.evaluate("()=>[...document.querySelectorAll('.bd-item')].filter(e=>e.scrollWidth>e.clientWidth+6||e.offsetHeight<44).map(e=>e.dataset.bd)") == []
        pg.locator(".bd-back").click(); pg.wait_for_timeout(100); assert pg.locator("#bdPage").count() == 0
