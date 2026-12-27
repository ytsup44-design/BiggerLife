def test_town_has_sections_and_loses_nothing(page):
    page.evaluate("BL.tab('home')"); page.click("#blTabs [data-bl=town]"); page.wait_for_timeout(700)
    r = page.evaluate("""()=>({parts:[...sList.querySelectorAll('.bl-part')].map(e=>e.dataset.part),
      acts:[...sList.querySelectorAll('.row[data-act]')].map(e=>e.dataset.act), more:[...sList.querySelectorAll('.row[data-act][data-part=more]')].map(e=>e.dataset.act)})""")
    assert {"fun", "love", "self", "health", "money", "travel", "crime"} <= set(r["parts"])
    assert len(r["acts"]) == len(set(r["acts"])) and {"doctor", "crime", "vacation", "salon", "love", "shopping", "will"} <= set(r["acts"])
    page.click(".bl-townbar [data-show=health]")
    assert page.evaluate("[...sList.querySelectorAll('.row[data-act]')].filter(e=>e.offsetParent).every(e=>e.dataset.part==='health')")
    page.click(".row[data-act=doctor]"); page.wait_for_timeout(500)
    assert "ACTIVITIES" not in page.inner_text("#sTitle")
    assert page.errors == []
