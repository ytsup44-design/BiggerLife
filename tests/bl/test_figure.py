def test_room_key(page):
    key = lambda s: page.evaluate("s=>BL.roomKey(s)", s)
    assert key({"age": 0, "money": 0}) == "child"
    assert key({"age": 12, "money": 9e9}) == "child"
    assert key({"age": 30, "money": 0}) == "modest"
    assert key({"age": 30, "money": 2e5}) == "comfy"
    assert key({"age": 30, "money": 5e6}) == "mansion"
    assert key({"age": 30, "money": 9e9, "prison": {"years": 2}}) == "prison"

def test_brand_clothes_drawn_plain(page):
    page.wait_for_function("BL.clothLabels && Object.keys(BL.clothLabels).length > 150")
    out = page.evaluate("""()=>{const f=l=>Object.keys(BL.clothLabels).find(k=>BL.clothLabels[k]===l);
      const w={top:f('Nike Swoosh Black Tee'),bottom:f('Khaki Cargo Pants'),shoes:f('Adidas Samba Navy')};
      const o=BL.plainOutfit(w); return {o, w}}""")
    assert out["o"]["top"] == {"color": "#2b2d33"}
    assert out["o"]["bottom"] == {"src": out["w"]["bottom"]}
    assert "src" not in out["o"]["shoes"]

def test_no_logo_clothes_slip_through(page):
    page.wait_for_function("BL.clothLabels && Object.keys(BL.clothLabels).length > 150")
    kept = page.evaluate("Object.entries(BL.clothLabels).filter(([k])=>BL.plainOutfit({top:k}).top.src).map(e=>e[1])")
    assert [k for k in kept if "logo" in k.lower() or "swoosh" in k.lower() or "icon" in k.lower()] == []
