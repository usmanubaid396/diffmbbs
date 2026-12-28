"""Run with Python Playwright and Chromium against a local npm run preview."""
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page()
    page.set_default_timeout(7000)
    requests = []
    blocked = False

    def intercept(route):
        requests.append(route.request.url)
        if blocked:
            route.abort()
        else:
            route.continue_()

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    page.route("**/practice-data/**", intercept)
    page.goto(os.getenv("QUIZ_URL", "http://localhost:4173/#final-year"))
    click("Timed")
    page.locator("#size").press("End")
    click("Start quiz")
    page.locator(".option").last.wait_for()
    page.wait_for_load_state("networkidle")
    assert len(requests) == 4 and len(set(requests)) == 4
    page.locator(".option").last.click()
    click("Next")
    page.locator(".option").last.wait_for()
    page.wait_for_load_state("networkidle")
    assert len(requests) == 5
    blocked = True
    click("Question map")
    click("Question 100, Unanswered")
    page.get_by_role("button", name="Retry").wait_for()
    clock = page.get_by_role("timer")
    remaining = clock.inner_text()
    page.wait_for_timeout(1250)
    assert remaining == clock.inner_text()
    blocked = False
    click("Retry")
    page.locator(".option").first.wait_for()
    assert requests[-1] == requests[-2]
    click("Question map")
    click("Question 1, Answered")
    assert page.locator(".option").last.get_attribute("aria-pressed") == "true"
    print("Passed chunk loading, prefetch, timer pause, retry and answer retention")
