"""Every life has relatives: a new one from the start, and an old save gets them once."""
KINDS = "()=>{const c={};state.family.filter(o=>!o.dead).forEach(o=>c[o.kind]=(c[o.kind]||0)+1);return c}"

def test_a_new_life_has_a_family(make_page):
    pg = make_page(age=0); pg.wait_for_function("state.blFolks===1", timeout=9000); c = pg.evaluate(KINDS)
    assert c["cousin"] >= 3 and c["auntuncle"] >= 2 and c.get("grandparent", 0) >= 1, c
    assert pg.evaluate("()=>{const l=BL.people.list().filter(p=>p.obj.kind==='cousin');return l.length>=3&&new Set(l.map(p=>p.g)).size===2&&l.every(p=>p.age>=0)}") and pg.errors == []

def test_an_old_save_gets_cousins_once(make_page):
    pg = make_page(age=30); pg.wait_for_function("state.blFolks===1", timeout=9000)
    for a in (8, 30, 55, 80):
        pg.evaluate("a=>{state.family=[{kind:'child',first:'Ida',last:'X',g:'f',rel:70,look:randomLook('f',2),ageOffset:2-a}];state.age=a;delete state.blFolks;BL.folks.fill()}", a); c = pg.evaluate(KINDS)
        assert c["cousin"] >= 3 and c["child"] == 1 and "sibling" not in c, c
        assert pg.evaluate("state.family.every(o=>state.age+o.ageOffset<=88&&state.age+o.ageOffset>=0)"); n = pg.evaluate("state.family.length"); assert pg.evaluate("BL.folks.fill()") is False and pg.evaluate("state.family.length") == n
    assert "My cousins were all there" in pg.inner_text("#log") and pg.errors == []
