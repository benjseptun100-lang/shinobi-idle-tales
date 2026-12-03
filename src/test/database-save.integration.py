"""Run after lovable auth-session --json --self; copy into /tmp/browser first."""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        await page.goto('http://localhost:8080/', wait_until='domcontentloaded')
        await page.get_by_role('button', name='Ma sauvegarde', exact=True).click()
        await page.get_by_role('button', name='Synchroniser maintenant', exact=True).wait_for()
        print('Authenticated player account confirmed')
        results = await page.evaluate('''async () => {
          const {supabase}=await import('/src/integrations/supabase/client.ts');
          const {parseSave,saveKey}=await import('/src/lib/game-save.ts');
          const {data:auth}=await supabase.auth.getUser();
          if(!auth.user) throw new Error('Authenticated player required');
          const read=async () => {
            const {data,error}=await supabase.from('game_progress').select('progress,saved_at').eq('user_id',auth.user.id).single();
            if(error) throw error;
            return data;
          };
          const original=await read();
          const valid={...original.progress,savedAt:Date.now()};
          const accepted=await supabase.rpc('save_progress',{p:valid});
          const beforeAttack=await read();
          const invalid=structuredClone(valid);
          invalid.state.gold+=1000000000000;
          const rejected=await supabase.rpc('save_progress',{p:invalid});
          const afterAttack=await read();
          const save=parseSave(afterAttack.progress);
          if(!save) throw new Error('Valid private snapshot required');
          save.savedAt=Date.now();
          localStorage.setItem(saveKey(auth.user.id),JSON.stringify(save));
          localStorage.setItem(saveKey(null),JSON.stringify(save));
          return {
            existingAccepted:accepted.data===true && !accepted.error,
            implausibleRejected:rejected.data===false && !rejected.error,
            unchangedAfterRejection:beforeAttack.progress.state.gold===afterAttack.progress.state.gold,
            timestampAdvanced:Date.parse(beforeAttack.saved_at)>=Date.parse(original.saved_at)
          };
        }''')
        assert all(results.values()), results
        print('Server validation regression checks:', results)
        responses = []

        async def saved(response):
            if '/rpc/save_progress' in response.url:
                responses.append(await response.json())

        page.on('response', saved)
        await page.reload(wait_until='domcontentloaded')
        await page.get_by_text('Sauvegarde Cloud active', exact=True).wait_for()
        await page.wait_for_timeout(9500)
        assert len(responses) == 3 and all(value is True for value in responses), responses
        print('Changed gameplay saves over 9.5 seconds:', len(responses), 'accepted')
        await page.get_by_role('button', name='Ma sauvegarde', exact=True).click()
        await page.get_by_role('button', name='Synchroniser maintenant', exact=True).click()
        await page.get_by_text('Synchronisation demandée.', exact=True).wait_for()
        verified = await page.evaluate('''async () => {
          const {supabase}=await import('/src/integrations/supabase/client.ts');
          const {data:auth}=await supabase.auth.getUser();
          if(!auth.user) return false;
          const {data,error}=await supabase.from('game_progress').select('progress').eq('user_id',auth.user.id).single();
          return !error && data.progress.state.seconds>0;
        }''')
        assert verified, 'Changed gameplay did not read back'
        print('Progress read back from private Cloud row')
        await page.screenshot(path=str(Path(__file__).with_name('verified.png')))
        await browser.close()


asyncio.run(main())