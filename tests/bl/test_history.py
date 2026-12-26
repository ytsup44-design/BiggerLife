def test_open_add_close(page):
    page.evaluate("for(let i=0;i<60;i++) say('Line '+i)")
    page.click("#blCard"); page.wait_for_timeout(400)
    assert page.locator("#log").is_visible()
    assert page.evaluate("log.scrollTop + log.clientHeight >= log.scrollHeight - 4")
    page.evaluate("say('Fresh news')")
    assert "Fresh news" in page.inner_text("#log")
    page.click("#blHistory .bl-x")
    assert not page.locator("#log").is_visible()
