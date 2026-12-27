import pytest
from test_love import SET

def test_tap_the_figure_for_stats(make_page):
    for w, h in [(390, 844), (320, 568)]:
        pg = make_page(w, h); pg.evaluate(SET)
        for n in ["Lina", "Fred", "Exie", "Cuz", "Cora", "Bo", "Emp"]:
            pg.evaluate("n=>BL.closeup.open(who(n))", n); pg.wait_for_timeout(450)
            pg.locator(".bl-stage .bl-fig").click(force=True); pg.wait_for_timeout(100)
            t = pg.inner_text(".bl-profbox")
            assert "Relationship status" in t and "undefined" not in t and "NaN" not in t, (n, t)
            assert pg.locator(".bl-statgrid [data-stat]").count() == 8
            assert pg.evaluate("(()=>{const c=document.querySelector('.bl-card');return c.scrollWidth<=c.clientWidth+1})()")
            pg.click(".bl-info"); assert pg.locator(".bl-profbox").count() == 0 and pg.locator(".bl-tabs").count() == 1
        assert pg.errors == []

def test_status_tells_who_is_taken(page):
    page.evaluate(SET)
    r = page.evaluate("()=>{const s=n=>BL.profile.status(who(n));const a=s('Lina').text;const f=who('Fred').obj;profileOf(f,24).marital='Married to Bob Stone';const b=s('Fred');f.prof.marital='Single';const c=s('Fred');return [a.startsWith('Dating'),b.text,b.taken,b.name,c.taken]}")
    assert r == [True, "Married to Bob Stone", True, "Bob", False]
    assert page.evaluate("()=>{const p={...who('Fred'),age:16};return BL.profile.status(p)}") is None
