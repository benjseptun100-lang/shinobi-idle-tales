import asyncio
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  context=await signed_in_context(browser,viewport={'width':414,'height':765})
  page=await context.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:8080/',wait_until='domcontentloaded')
  await page.get_by_role('button',name='Ma sauvegarde',exact=True).click()
  await page.get_by_role('button',name='Synchroniser maintenant',exact=True).wait_for()
  await page.get_by_role('dialog').get_by_role('button',name='Close',exact=True).click()
  await page.get_by_text('Progression vérifiée dans le Cloud',exact=True).wait_for(timeout=30000)
  print('Connected game opened and server-owned save confirmed')
  if await page.get_by_role('button',name='Mettre le combat en pause',exact=True).count():
   await page.get_by_role('button',name='Mettre le combat en pause',exact=True).click()
  await page.get_by_role('button',name='Reprendre le combat',exact=True).wait_for()
  baseline=await page.evaluate('''async()=>{const {supabase}=await import('/src/integrations/supabase/client.ts');const {data:{user}}=await supabase.auth.getUser();const {data}=await supabase.from('game_progress').select('progress').eq('user_id',user.id).single();return {gems:data.progress.state.gems,ninjas:data.progress.state.ninjas.length,summons:data.progress.state.summons};}''')
  checks=await page.evaluate('''async()=>{
   const {supabase}=await import('/src/integrations/supabase/client.ts');
   const {data:{user}}=await supabase.auth.getUser();if(!user)throw Error('No signed-in player');
   const own=await supabase.from('guild_members').select('user_id').eq('guild_id','c6030000-0000-4000-8000-000000000001');
   const foreign=await supabase.from('guild_members').select('user_id').eq('guild_id','c6030000-0000-4000-8000-000000000002');
   const read=()=>supabase.from('game_progress').select('progress').eq('user_id',user.id).single();
   const before=await read();const bad=structuredClone(before.data.progress);bad.state.gold=200000;
   const legacy=await supabase.rpc('save_progress',{p:bad});
   const direct=await supabase.from('game_progress').update({progress:bad}).eq('user_id',user.id);
   const commit=await supabase.rpc('commit_game_action',{player:user.id,expected_revision:0,expected_progress:before.data.progress,next_progress:bad,next_runtime:{}});
   const after=await read();
   localStorage.setItem('shinobi-progress-v1:guest',JSON.stringify(bad));localStorage.setItem('shinobi-progress-v1:'+user.id,JSON.stringify(bad));
   return {ownRoster:!own.error&&own.data.length===2,foreignHidden:!foreign.error&&foreign.data.length===0,legacyRejected:legacy.data===false,directDenied:!!direct.error,commitDenied:!!commit.error,unchanged:before.data.progress.state.gold===after.data.progress.state.gold};
  }''')
  assert all(checks.values()),checks;print('Access and forged snapshot checks:',checks)
  await page.reload(wait_until='domcontentloaded');await page.get_by_text('Progression vérifiée dans le Cloud',exact=True).wait_for()
  assert await page.get_by_role('button',name='Reprendre le combat',exact=True).count()==1
  attack=page.get_by_role('button',name='Attaque manuelle',exact=True)
  await attack.click();await page.wait_for_timeout(1500)
  await page.get_by_role('button',name='Couper les effets sonores',exact=True).click()
  await page.reload(wait_until='domcontentloaded');await page.get_by_role('button',name='Activer les effets sonores',exact=True).wait_for()
  await page.get_by_role('button',name='Invocation',exact=True).click()
  await page.get_by_role('button',name='Invoquer · 150',exact=False).first.click()
  await page.get_by_role('dialog').get_by_text('Un nouveau lien !',exact=True).wait_for(timeout=30000)
  await page.get_by_role('dialog').screenshot(path='/tmp/browser/server-game/summon.png')
  await page.get_by_role('button',name='Voir mes ninjas',exact=False).click()
  saved=await page.evaluate('''async()=>{const {supabase}=await import('/src/integrations/supabase/client.ts');const {data:{user}}=await supabase.auth.getUser();const {data}=await supabase.from('game_progress').select('progress').eq('user_id',user.id).single();return {gems:data.progress.state.gems,ninjas:data.progress.state.ninjas.length,summons:data.progress.state.summons};}''')
  assert saved=={'gems':baseline['gems']-150,'ninjas':baseline['ninjas']+1,'summons':baseline['summons']+1},saved
  await page.reload(wait_until='domcontentloaded');await page.get_by_text('Progression vérifiée dans le Cloud',exact=True).wait_for();await page.get_by_role('button',name='Ninjas',exact=True).click()
  await page.get_by_role('heading',name='Vos shinobis.',exact=True).wait_for()
  assert await page.locator('.collection-grid .ninja-card').count()==baseline['ninjas']+1
  await page.emulate_media(reduced_motion='reduce');await page.get_by_role('button',name='Invocation',exact=True).click()
  await page.get_by_role('button',name='Invoquer · 150',exact=False).nth(1).click();await page.get_by_role('dialog').wait_for()
  assert await page.locator('.summon-reveal .modal-portrait').evaluate('(e)=>getComputedStyle(e).animationName')=='none'
  await page.get_by_role('dialog').screenshot(path='/tmp/browser/server-game/reduced-summon.png')
  await page.get_by_role('button',name='Voir mes ninjas',exact=False).click()
  await page.get_by_role('button',name='Aventure',exact=True).click();await attack.click()
  assert await page.locator('.click-impact').evaluate('(e)=>getComputedStyle(e).display')=='none'
  print('Mobile authenticated attack, summon, persistence, mute and reduced motion passed')
  assert not errors,errors
  public=await browser.new_context();anon=await public.new_page();await anon.goto('http://localhost:8080/',wait_until='domcontentloaded')
  denied=await anon.evaluate('''async()=>{const {supabase}=await import('/src/integrations/supabase/client.ts');const x=await supabase.from('guild_members').select('guild_id');return !!x.error||x.data.length===0;}''')
  assert denied;print('Anonymous guild roster access denied')
  await browser.close()
asyncio.run(main())
