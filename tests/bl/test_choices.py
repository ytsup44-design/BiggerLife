import pytest
from test_love import SET

@pytest.fixture
def life(page):
    page.evaluate(SET); return page

def ids(pg, name):
    pg.evaluate("n=>BL.closeup.open(who(n))", name); pg.wait_for_timeout(250)
    return pg.evaluate("[...document.querySelectorAll('.bl-grid [data-cat],.bl-grid [data-do]')].reduce((o,e)=>{e.dataset.cat?(o._=e.dataset.cat,o[o._]=[]):o[o._].includes(e.dataset.do)||o[o._].push(e.dataset.do);return o},{})")

def test_every_row_of_the_old_menu_is_on_the_card(life):
    life.evaluate("state.lovers.push({...state.lovers[0],first:'Wife',main:false,married:true},{...state.lovers[0],first:'Fia',main:false,bride:true})")
    for n in ["Lina", "Wife", "Fia", "Exie", "Fred", "Cuz", "Sis", "Cora", "Bo", "Emp"]:
        card = ids(life, n); have = life.evaluate("[...document.querySelectorAll('.bl-grid button')].length")
        flat = {x for k, v in card.items() if k != "_" for x in v}
        rows = life.evaluate("n=>{BL.people.openMenu(who(n));return [...sList.querySelectorAll('.row')].filter(r=>!r.classList.contains('dis')&&(r.classList.contains('sm')||r.dataset.a)).map(r=>r.dataset.a||r.dataset.mg||r.dataset.exAct||(r.dataset.prof?'prof':'?'))}", n)
        life.evaluate("document.getElementById('screen').classList.remove('open')")
        same = {"makelove": "makelove", "hookup": "makelove", "reconcile": "reunite", "propose": "bigask", "wedding": "bigday"}
        missing = [r for r in rows if r not in flat and same.get(r) not in flat]
        assert rows and not missing, (n, missing, flat)
        assert have >= 14, (n, have)
    assert life.errors == []

def test_groups_make_sense(life):
    c = ids(life, "Fred"); assert "askout" in c["love"] and "insult" in c["drama"] and "gift" in c["give"] and "talk" in c["talk"]
    c = ids(life, "Cora"); assert "askout" in c["love"] and "rumor" in c["drama"]
    assert all(len(set(v)) == len(v) for k, v in c.items() if k != "_")

def test_ask_out_works_from_the_card(life):
    ids(life, "Cora"); life.click("[data-tab=love]"); life.wait_for_timeout(200); life.click("[data-do=askout]"); life.wait_for_timeout(900)
    assert life.evaluate("!!document.querySelector('.notice-wrap,#evWrap.open,#jmWrap.open')")
    assert life.errors == []

def test_teens_have_no_adult_choices(life):
    life.evaluate("state.age=16"); c = ids(life, "Fred")
    assert "love" not in c and not {"hookup", "makelove", "flirt"} & {x for k, v in c.items() if k != "_" for x in v}

@pytest.mark.parametrize("w,h", [(390, 844), (320, 568)])
def test_jump_buttons(make_page, w, h):
    pg = make_page(w, h); pg.evaluate(SET); ids(pg, "Lina")
    pg.click("[data-tab=drama]"); pg.wait_for_timeout(200)
    x = pg.evaluate("(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();const c=r('.bl-card'),h=r('.bl-card .bl-x');return document.elementFromPoint(h.left+h.width/2,h.top+h.height/2)===document.querySelector('.bl-card .bl-x')&&h.right<=c.right})()"); assert x
    b = pg.evaluate("(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();const c=r('.bl-card'),h=r('[data-cat=drama]');return [h.top>=c.top,h.bottom<=c.bottom,document.querySelector('.bl-card').scrollWidth<=document.querySelector('.bl-card').clientWidth+1]})()")
    assert all(b), b
