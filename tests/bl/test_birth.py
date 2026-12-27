import pytest
from test_love import SET

def test_new_life_starts_with_earth_then_parents(browser, url):
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, service_workers="block")
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("http://127.0.0.1", "data:")) else r.abort())
    pg = ctx.new_page(); errors = []; pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(url); pg.locator("#picker [data-g=m]").click(timeout=25000); pg.locator("#picker [data-i='0']").click()
    for _ in range(80):
        if pg.locator("#blCinema.earth").count(): break
        pg.evaluate("()=>{const t=document.getElementById('tut');t&&t.click();const n=document.querySelector('.notice-wrap');n&&n.click()}"); pg.wait_for_timeout(200)
    assert pg.locator("#blCinema.earth canvas").count() == 1
    pg.wait_for_function("document.querySelector('.bl-where.on')", timeout=20000)
    assert pg.evaluate("document.querySelector('.bl-where b').textContent === COUNTRIES[state.country][0]")
    pg.wait_for_function("document.querySelector('#blCinema.pov')", timeout=20000); pg.wait_for_timeout(3500)
    boxes = pg.evaluate("[...document.querySelectorAll('#blCinema .bl-face')].map(e=>{const r=e.getBoundingClientRect();return r.left+r.width/2})")
    assert len(boxes) == 2 and abs(boxes[0] - boxes[1]) > 120
    assert errors == []; ctx.close()

def test_baby_shapes(page):
    k = page.evaluate("[0,1,2,3,20].map(a=>BL.figure({look:state.look,g:'m',age:a}).classList[1])")
    assert k == ["newborn", "sitting", "sitting", "grown", "grown"]

@pytest.mark.parametrize("w,h", [(390, 844), (375, 600), (320, 568), (844, 390)])
def test_heads_keep_their_size_next_to_the_body(make_page, w, h):
    pg = make_page(w, h); pg.evaluate(SET); pg.evaluate("BL.tab('people')"); pg.wait_for_timeout(700)
    ratio = """()=>[...document.querySelectorAll('.bl-fig')].filter(f=>f.offsetParent).map(f=>f.querySelector('.bl-face').offsetHeight/f.offsetHeight)"""
    for state in ("", "BL.closeup.open(who('Lina'))", "BL.closeup.duo('hug',60000)"):
        if state: pg.evaluate(f"()=>{{{state}}}"); pg.wait_for_timeout(500)
        assert all(0.27 <= r <= 0.345 for r in pg.evaluate(ratio)), (state, pg.evaluate(ratio))
    f = pg.evaluate("document.querySelector('.bl-stage .bl-fig').offsetHeight"); assert f >= 130, f

def test_no_two_heads_no_addiction_face(page):
    r = page.evaluate("""async()=>{const px=async l=>{const c=await composeFace(3,'happy',l,'m',null,{genes:1});return c.getContext('2d').getImageData(0,0,250,250).data.join()};
      const base={...state.look};delete base.addict;const a=await px(base);return [a===await px({...base,addict:{lv:3}}),a===await px({...base,twin:1}),a===await px({...base,fur:1}),BIRTH_TRAITS.find(t=>t.id==='chimera').base,BIRTH_TRAITS.find(t=>t.id==='hypertrichosis').base]}""")
    assert r == [True, True, True, 0, 0]

def test_badges_gone_from_home(page):
    assert not page.locator("#heirBtn").is_visible() and not page.locator("#discordLink").is_visible()

def test_world_map_loads(page):
    assert page.evaluate("glLoad().then(()=>glFeat.length)") > 150
