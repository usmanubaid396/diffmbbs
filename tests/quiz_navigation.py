"""With Python Playwright and Chromium installed, run against npm run preview."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for w,h,timed in [(320,568,False),(375,667,True),(1024,720,False),(667,320,True)]:
        p=b.new_page(viewport={'width':w,'height':h},has_touch=True)
        p.set_default_timeout(15000)
        p.on('pageerror',lambda e:print(e))
        p.goto(os.getenv('QUIZ_URL', 'http://localhost:4173/#final-year'))
        # Simulate the hosting overlay when testing against local static files.
        if not p.locator("#nl-badge-frame").count():
            p.evaluate("""()=>{
                const badge=document.createElement('iframe');
                badge.id='nl-badge-frame';
                badge.style.cssText='position:fixed;right:0;bottom:0;width:194px;height:64px;z-index:9999';
                document.body.append(badge);
            }""")
        def click(name): p.get_by_role('button',name=name,exact=True).first.click()
        click("Medicine")
        if timed:click('Timed')
        p.locator('#size').press('End')
        click('Start quiz')
        p.locator('.option').first.wait_for()
        p.evaluate("""()=>{document.querySelector('.study-stem').textContent+=' A long clinical vignette.'.repeat(40);
                document.querySelectorAll('.option span:nth-child(2)').forEach(o=>o.textContent+=' A long option.'.repeat(8))}""")
        def nav():
            assert p.evaluate("""()=>[...document.querySelectorAll('.session nav button')].every(b=>{
            let r=b.getBoundingClientRect(); if(!r.width)return true; return r.top>=0 && r.bottom<=innerHeight+1 && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})"""),p.locator('nav').bounding_box()
            assert p.evaluate('document.documentElement.scrollWidth')<=w
        nav()
        p.mouse.move(w//2,h//2)
        p.mouse.wheel(0,3600)
        p.wait_for_function("document.querySelector('.study-reading').scrollTop>0")
        assert p.locator('.study-reading').evaluate('el=>el.scrollTop')>0
        nav()
        p.locator('.option').last.tap()
        if not timed:p.locator('.feedback').first.wait_for()
        nav()
        click('Next')
        p.get_by_text('Question 2 of 100',exact=True).first.wait_for(state='attached')
        nav()
        click('Previous')
        assert p.locator('.option').last.get_attribute('aria-pressed')=='true'
        click('Question map')
        click('Unanswered 99')
        assert p.locator('.numbers button').count()==99
        click('Question 100, Unanswered')
        nav()
        click('Submit quiz')
        click('Keep practising')
        click('Previous')
        click('Submit')
        p.locator('dialog .primary').click()
        p.locator('.results').wait_for()
        nav()
        assert p.locator('article:visible').count()==100
        click('Unanswered 99')
        p.locator('summary').first.click()
        click('Question 2, Unanswered')
        p.locator('.feedback:visible').first.wait_for()
        assert p.locator('article:visible').count()==99
        assert p.locator('article:visible').first.locator('li').count()==5
        click('Back to score')
        click('New quiz')
        p.locator('.settings').wait_for()
        print(w,'passed',flush=True)
        p.close()
