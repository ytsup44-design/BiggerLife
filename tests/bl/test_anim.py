"""Softer movement."""
from test_romance import life  # noqa: F401


def test_faces_blink_and_melt(life):
    assert life.evaluate("()=>{const f=BL.figure({look:{...randomLook('f',25),npcAcc:{eyewear:null}},g:'f',age:25,seed:'x'});return f.querySelectorAll('.bl-lids g').length}") == 2
    n = life.evaluate("()=>{const f=BL.figure({look:randomLook('f',25),g:'f',age:25,seed:'x'});document.body.append(f);window.FF=f;f.setMood('sad');return f.querySelectorAll('.bl-face').length}")
    life.wait_for_timeout(700); assert n == 2 and life.evaluate("FF.querySelectorAll('.bl-face').length") == 1
