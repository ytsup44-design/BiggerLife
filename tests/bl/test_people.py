import pytest
CLEAR = "state.parents.forEach(p=>{p.dead=true;p.diedAt=20;p.diedAge=50});state.family=[];state.lovers=[];state.exes=[];state.friends=[];"
ADD = "for(let i=0;i<N;i++)state.friends.push({first:'P'+i,last:'Q',g:i%2?'f':'m',look:randomLook(i%2?'f':'m',24),ageOffset:0,rel:100-i});"

def yard(pg, js=""):
    pg.evaluate("()=>{" + CLEAR + js + "BL.tab('people')}"); pg.wait_for_timeout(900)

@pytest.mark.parametrize("n", [0, 1, 13, 50])
def test_yard_counts(page, n):
    yard(page, ADD.replace("N", str(n)))
    assert page.locator(".bl-person:not([data-key=me])").count() == n
    assert page.inner_text(".bl-status").startswith(f"{n} {'person' if n == 1 else 'people'}.")
    me = page.locator("[data-key=me]").bounding_box()
    assert me["x"] >= 0 and me["x"] + me["width"] <= 390
    if n >= 13:
        assert 5 <= page.evaluate("[...document.querySelectorAll('.bl-person')].filter(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=390}).length") <= 8
    # nobody's face and name are buried: the point on each label hits that person
    bad = page.evaluate("""()=>[...document.querySelectorAll('.bl-person')].filter(e=>{e.scrollIntoView({inline:'center'});const r=e.querySelector('.bl-name').getBoundingClientRect();
      const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !e.contains(h)}).map(e=>e.dataset.key)""")
    assert bad == []
    assert page.errors == []

def test_ex_tagged_and_at_back(page):
    yard(page, ADD.replace("N", "3") + "state.exes.push({first:'Old',last:'Flame',g:'f',look:randomLook('f',24),ageOffset:0});")
    ex = page.locator("[data-key='ex:0']")
    assert "Ex" in ex.inner_text() and "row2" in ex.get_attribute("class")
    page.click("[data-f=love]"); assert page.locator(".bl-person:not([data-key=me])").count() == 1
    page.click("[data-f=friends]"); assert page.locator(".bl-person:not([data-key=me])").count() == 3
    page.click("[data-f=family]"); assert page.locator(".bl-person:not([data-key=me])").count() == 0
    page.click("[data-f=all]"); ex.click(position={"x": 56, "y": 10}); page.wait_for_timeout(800)
    assert page.locator("#blClose").is_visible() and "Ex," in page.inner_text(".bl-card")

def test_dead_become_portraits(page):
    yard(page)
    assert page.locator(".bl-portrait").count() == 2
    y = page.evaluate("state.birthYear")
    assert f"{y + 20 - 50} to {y + 20}" in page.inner_text(".bl-portraits")

def test_list_button_opens_classic(page):
    yard(page, ADD.replace("N", "2"))
    page.click(".bl-list"); page.wait_for_timeout(700)
    assert page.evaluate("document.getElementById('screen').classList.contains('open')")
    assert page.inner_text("#sTitle") == "RELATIONSHIPS"

def test_status_line_and_markup_name(page):
    yard(page, "state.friends.push({first:'<img/src=x>Averyveryverylongname',last:'<b>Z</b>',g:'m',look:randomLook('m',24),ageOffset:0,rel:50,seenAt:10});")
    assert "has not seen you in years" in page.inner_text(".bl-status")
    assert page.locator(".bl-person .bl-name img").count() == 0
    assert page.locator("[data-key='friend:0'] .bl-name").bounding_box()["width"] <= 110

def test_buttons(page):
    yard(page, ADD.replace("N", "2"))
    for a in ("friends", "memories", "spend"):
        page.click(f"[data-act={a}]"); page.wait_for_timeout(700)
        assert page.evaluate("!!document.querySelector('#screen.open,#evWrap.open,#jmWrap.open')") or page.locator("#blHistory, #blTown").count() > 0, a
        page.evaluate("['screen','evWrap','jmWrap'].forEach(i=>document.getElementById(i).classList.remove('open'));BL.history.close();BL.town.close&&BL.town.close();BL.tab('people')")
    page.click(".bl-tree"); page.wait_for_timeout(900)
    assert page.evaluate("document.getElementById('ftWrap').getBoundingClientRect().top") < 100


def test_everybody_shares_one_body_shape(page):
    """Broader shoulders than hips are not enough: head, body and legs keep one ratio, for men and women alike."""
    r = page.evaluate("""()=>['m','f'].map(g=>{const f=BL.figure({look:randomLook(),g,age:30,seed:'shape',outfit:{top:{type:'tee',color:'#fff'},bottom:{type:'jeans',color:'#234'},shoes:{type:'sneakers',color:'#111'}}});
      f.style.cssText+=';position:fixed;left:0;top:0;height:400px;z-index:9999';document.body.append(f);const b=q=>f.querySelector(q).getBBox(),t=b('.torso'),l=b('.leg-l'),a=b('.arm-l'),bad=/NaN|undefined/.test(f.innerHTML);f.remove();
      return {bad,torso:t.width,leg:l.height,arm:a.width,head:+f.style.getPropertyValue('--hw'),sole:l.y+l.height}})""")
    for b in r:
        assert not b["bad"] and b["head"] == 65 and b["leg"] < 68 and 188 < b["sole"] < 194, r
        assert b["torso"] > 40 and b["arm"] > 16, r
    assert abs(r[0]["leg"] - r[1]["leg"]) < 1, r


def test_every_piece_of_clothing_bends_cleanly(page):
    r = page.evaluate("""()=>{const C=BL.clothes,bad=[];for(const set of C.SETTINGS)for(const g of ['m','f'])for(let i=0;i<8;i++){const f=BL.figure({look:randomLook(),g,age:30,seed:set+i,setting:set});if(/NaN|undefined|Infinity/.test(f.querySelector('svg').innerHTML))bad.push(set+g+i)}return bad}""")
    assert r == []
