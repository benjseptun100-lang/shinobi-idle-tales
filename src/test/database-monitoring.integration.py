import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser, viewport={"width":414,"height":765})
        page = await context.new_page()
        errors=[]
        page.on('pageerror', lambda error: errors.append(str(error)))
        await page.goto('http://localhost:8080/', wait_until='domcontentloaded')
        await page.get_by_text('Sauvegarde Cloud active', exact=True).wait_for()
        await page.get_by_role('button', name='Espace', exact=True).click()
        monitor = page.get_by_role('region', name='Suivi de la base', exact=True)
        await monitor.wait_for()
        await monitor.get_by_text('Dernier relevé :', exact=False).wait_for()
        assert await monitor.get_by_text('03/12/2026', exact=False).count() > 0
        before=await monitor.get_by_text('Dernier relevé :', exact=False).inner_text()
        await monitor.get_by_role('button', name='Actualiser les relevés', exact=True).click()
        await monitor.get_by_role('button', name='Actualiser les relevés', exact=True).wait_for()
        assert before==await monitor.get_by_text('Dernier relevé :', exact=False).inner_text()
        await monitor.screenshot(path='/tmp/browser/database-monitoring/mobile.png')
        assert await page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'Mobile page overflow'
        metrics=await page.evaluate('''async () => {
          const {supabase}=await import('/src/integrations/supabase/client.ts');
          const {data,error}=await supabase.from('database_activity_samples').select('sample_day').limit(1);
          const collected=await supabase.rpc('capture_database_activity');
          return {adminRead: !error && data.length===1, collectionDenied: collected.error?.code==='42501'};
        }''')
        assert all(metrics.values()), metrics
        await page.set_viewport_size({'width':1440,'height':1000})
        await monitor.screenshot(path='/tmp/browser/database-monitoring/desktop.png')
        print('Admin signed-in UI: reference visible, refresh read-only, mobile fits; checks:', metrics)
        anon=await browser.new_context()
        public=await anon.new_page()
        await public.goto('http://localhost:8080/',wait_until='domcontentloaded')
        await public.get_by_role('button',name='Espace',exact=True).click()
        await public.wait_for_timeout(1000)
        assert await public.get_by_role('region',name='Suivi de la base').count()==0
        denied=await public.evaluate('''async () => {
          const {supabase}=await import('/src/integrations/supabase/client.ts');
          const read=await supabase.from('database_activity_samples').select('sample_day');
          const collect=await supabase.rpc('capture_database_activity');
          return {readDenied: read.error?.code==='42501', collectionDenied: collect.error?.code==='42501'};
        }''')
        assert all(denied.values()), denied
        print('Anonymous UI and Cloud access denied:',denied)
        print('Runtime page errors:',len(errors))
        assert not errors, errors
        await browser.close()
asyncio.run(main())
