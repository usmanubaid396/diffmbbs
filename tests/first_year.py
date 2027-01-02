"""Browser regression test. Build first and run npm run preview on port 4173."""
import os
from playwright.sync_api import sync_playwright

base = os.getenv('APP_URL', 'http://127.0.0.1:4173').rstrip('/')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width, height in [(390,844),(1280,900),(320,568)]:
        errors = []
        page = browser.new_page(viewport={"width":width,"height":height}, has_touch=width<600)
        page.set_default_timeout(9000)
        page.on('pageerror',lambda error:errors.append(str(error)))

        def click(name):
            page.get_by_role("button",name=name,exact=True).first.click()

        def check_layout():
            assert page.evaluate("document.documentElement.scrollWidth") <= width

        page.goto(base+'/')
        page.locator('main a[href="/first-year/"]').click()
        page.get_by_text("12,072 questions available",exact=True).wait_for()
        page.evaluate("document.fonts.ready")
        check_layout()
        if os.getenv("SCREENSHOTS"):
            page.screenshot(path=f"../first-{width}.png",full_page=True,animations="disabled")
        for name, total in [('Block 1','4,958'),('Block 2','3,054'),('Block 3','4,060')]:
            click(name)
            page.get_by_text(total+" questions available",exact=True).wait_for()
        click("Reset to all")
        for name, total in [('Foundation-I','3,919'),('Hematopoietic & Lymphatic','1,039'),
                            ('Musculoskeletal & Locomotion-I','3,054'),('Cardiovascular-I','2,375'),
                            ('Respiratory-I','1,685')]:
            click(name)
            page.get_by_text(total+" questions available",exact=True).wait_for()
        click("Block 2")
        page.get_by_label('Subject',exact=True).select_option(label="Anatomy")
        search=page.get_by_role('searchbox')
        search.fill("MS-A-004")
        page.get_by_text('48 questions available',exact=True).wait_for()
        page.locator(".subtopics button:visible").first.click()
        search.fill("MS-A-059")
        page.locator(".subtopics button:visible").first.click()
        page.get_by_text("66 questions available",exact=True).wait_for()
        click("Reset to all")
        search.fill("no result exists")
        assert page.get_by_role("button",name="Start quiz").is_disabled()
        search.fill("F-A-002")
        page.get_by_text("47 questions available",exact=True).wait_for()
        page.locator("#size").press("Home")
        click("Start quiz")
        page.locator(".option").last.wait_for()
        assert page.locator(".option").count()==5
        assert "Bones (Osteology)" in page.locator(".quiz-topic").inner_text()
        page.locator(".option").last.click()
        page.locator(".feedback .outcome").wait_for()
        assert "Printed page " in page.locator(".feedback").inner_text()
        assert "F-A-002" in page.locator(".feedback a").inner_text()
        check_layout()
        click("Submit quiz")
        page.locator("dialog .primary").click()
        page.locator(".results").wait_for()
        click("New quiz")
        click("Reset to all")
        page.get_by_label('Module',exact=True).select_option(label="Respiratory-I")
        search.fill("Pneumothorax")
        click("Timed")
        click("Start quiz")
        page.locator(".option").first.click()
        assert not page.locator(".feedback").count()
        click("Submit quiz")
        page.locator("dialog .primary").click()
        page.locator(".feedback").first.wait_for()
        assert "Re-P-025" in page.locator(".feedback").first.inner_text()
        assert not errors, errors
        print(width, "passed block, module, subject, search, combined topics, tutor, timed and references",flush=True)
        page.close()
    browser.close()
