from test_uni import clean, choose
from test_love_updates import SET
from test_marriage import KID, end

def test_words(page):
    r = page.evaluate("""()=>{const T=BL.story,D=BL.PHONE,bad=[],seen=new Set(),known=/^(hap|hea|sma|loo|rel|tru|res|spk|mon|perf|fame)$/,fx=(id,f)=>String(f||'').split(' ').filter(Boolean).forEach(x=>{const m=x.match(/^([a-z0-9]+)[+-]\\d+$/); if(!m||!(known.test(m[1])||T.fx[m[1]])) bad.push(id+' fx '+x)});
      const one=(id,text,cs)=>{ if(seen.has(text)) bad.push(id+' twice'); seen.add(text); if(cs.length!==3) bad.push(id+' few'); cs.forEach(c=>{ if(c[1]&&!c[4]) bad.push(id+' no miss '+c[0]); fx(id,c[3]); fx(id,c[5]); }) };
      D.CALL.concat(D.RIDER).forEach((s,i)=>one('c'+i,s[0],s[1])); Object.values(D.CHAT).flat().forEach((s,i)=>{const o=s[s.length-1]; if(o.length!==3||o.some(x=>x.length!==3)) bad.push('chat '+i); o.forEach(x=>fx('chat'+i,x[2]))}); D.SHOP.forEach((s,i)=>fx('s'+i,s[4])); return bad }""")
    assert r == []

def test_every_app(page):
    page.evaluate(SET); page.evaluate(KID, 20); page.evaluate("()=>{for(const g of ['m','f']){const o=makeLover({g,ages:[28,32]});o.rel=70;state.friends.push(o)}state.birthYear=1995;BL.tab('home')}"); page.wait_for_timeout(300); page.click("#blPhoneBtn"); page.wait_for_timeout(200); clean(page); assert page.locator("[data-story^=app-]").count() == 13
    for a in ("picto", "camera", "photos", "news", "bank", "food", "shop", "call", "groups"): page.evaluate("BL.phone.open()"); page.click(f"[data-story=app-{a}]"); page.wait_for_timeout(80); clean(page)
    for k in page.evaluate("Object.keys(BL.PHONE.POST)"): page.evaluate("k=>{BL.phone.data().left=4;BL.phone.data().fans=9000;BL.phone.post(k)}", k); end(page) if page.locator("[data-story^=choice-]").count() else None
    page.evaluate("BL.phone.picto()"); clean(page); page.click("[data-story=deal]"); choose(page, 1)
    page.evaluate("()=>{BL.phone.data().left=4;BL.phone.camera()}"); page.locator("[data-story^=cam-]").nth(1).click(); page.click("[data-story=spot-rooftop]"); page.click("[data-story=snap]"); page.wait_for_timeout(700); assert page.locator("[data-story=postit]").count(); page.locator("[data-story=postit]").first.click(); page.wait_for_timeout(100); end(page) if page.locator("[data-story^=choice-]").count() else None
    for k in ("family", "friends"):
        for i in range(4):
            page.evaluate("()=>{BL.phone.data().chat=0;BL.phone.groups()}"); page.click(f"[data-story=chat-{k}]"); page.wait_for_selector("[data-story=reply-0]", timeout=8000); page.click(f"[data-story=reply-{i % 3}]"); page.wait_for_selector("[data-story=next]"); clean(page); page.click("[data-story=next]")
    for i in range(4): page.evaluate("BL.phone.calls()"); page.locator("[data-story=callwho]:not([disabled])").first.click(); choose(page, i % 3)
    for i in range(6): page.evaluate("()=>{BL.phone.data().food=0;BL.phone.food()}"); page.click(f"[data-story=food-{i}]"); end(page) if page.locator("[data-story^=choice-]").count() else page.click("[data-story=next]"); page.evaluate("BL.phone.shop()"); page.click(f"[data-story=shop-{i}]"); clean(page); page.click("[data-story=next]")
    page.evaluate("BL.phone.send()"); page.locator("[data-story=sendto]").first.click(); clean(page)
    assert page.errors == []
