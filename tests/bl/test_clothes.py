from test_love import SET

def test_everything_draws(page):
    r = page.evaluate("""()=>{const C=BL.clothes,bad=[];let n=0;const draw=(w,g)=>{n++;const h=BL.figure({look:state.look,g,age:30,seed:'q',outfit:w,body:true}).innerHTML;if(/undefined|NaN/.test(h))bad.push(JSON.stringify(w))};const c=C.COLORS.red;
      for(const g of ['m','f']){for(const t in C.TOPS)for(const p in C.PATTERNS)draw({top:{type:t,color:c,pat:p},bottom:{type:'jeans',color:c}},g);for(const b in C.LOWS)draw({top:{type:'tee',color:c},bottom:{type:b,color:c}},g);for(const s in C.SHOES)draw({top:{type:'tee',color:c},shoes:{type:s,color:c}},g);for(const e in C.EXTRAS)draw({top:{type:'tee',color:c},extra:[e]},g)}
      for(const d in C.DRESSES)draw({dress:{type:d,color:c}},'f');return [bad,n]}""")
    assert r[0] == [] and r[1] > 800

def test_under_eighteen_gets_no_adult_clothes(page):
    r = page.evaluate("""()=>{const C=BL.clothes,bad=[];for(const s of C.SETTINGS)for(const g of ['m','f'])for(let i=0;i<60;i++)for(const a of [5,14,17]){const w=C.pick(s,g,'k'+i,a);const it=[w.top&&C.TOPS[w.top.type],w.dress&&C.DRESSES[w.dress.type],w.bottom&&C.LOWS[w.bottom.type]];if(it.some(x=>x&&x.adult))bad.push([s,g,a])}return bad}""")
    assert r == []

def test_same_person_same_clothes_and_place_matters(page):
    assert page.evaluate("""()=>{const C=BL.clothes,j=JSON.stringify;return [j(C.pick('club','f','Ann',25))===j(C.pick('club','f','Ann',25)),j(C.pick('club','f','Ann',25))!==j(C.pick('beach','f','Ann',25)),C.forScene('gala'),C.forScene('street')]}""") == [True, True, "formal", "street"]

def test_closet_keeps_your_choice(make_page):
    pg = make_page(320, 568); pg.evaluate(SET); pg.click("#blRoom .bl-player .bl-fig"); pg.wait_for_timeout(500)
    pg.click("[data-item=top-leather]"); pg.get_by_text("Night out").click(); pg.click("[data-item=top-satin]"); pg.locator(".bl-swatches button").nth(3).click()
    assert pg.evaluate("[state.blCloset.street.top.type,state.blCloset.club.top.type,BL.clothes.mine('club').top.type]") == ["leather", "satin", "satin"]
    assert pg.evaluate("document.getElementById('blCloset').scrollWidth<=innerWidth"); pg.get_by_text("Surprise me").click(); assert pg.errors == []
