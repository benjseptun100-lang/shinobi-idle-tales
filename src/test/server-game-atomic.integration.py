import asyncio
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True);context=await signed_in_context(browser);page=await context.new_page()
  await page.goto('http://localhost:8080/',wait_until='domcontentloaded');await page.get_by_text('Progression vérifiée dans le Cloud',exact=True).wait_for()
  result=await page.evaluate('''async()=>{
   const {supabase}=await import('/src/integrations/supabase/client.ts');const {gameAction}=await import('/src/utils/game.functions.ts');
   const {data:{user}}=await supabase.auth.getUser();if(!user?.email?.startsWith('agent-test+'))throw Error('Disposable test user required');
   const read=async()=>{const x=await supabase.from('game_progress').select('progress').eq('user_id',user.id).single();if(x.error)throw x.error;return x.data.progress.state;};
   const before=await read();const contribution=await supabase.rpc('contribute_guild',{target_guild:'c6030000-0000-4000-8000-000000000001'});if(contribution.error)throw contribution.error;
   const after=await read();const repeated=await supabase.rpc('contribute_guild',{target_guild:'c6030000-0000-4000-8000-000000000001'});
   const request={data:{requestId:crypto.randomUUID(),environment:'sandbox',action:{type:'summon',pool:'leaf'}}};
   const [a,b]=await Promise.all([gameAction(request),gameAction(request)]);const final=await read();
   let forgedDenied=false;try{await gameAction({data:{requestId:crypto.randomUUID(),environment:'sandbox',action:{type:'attack',damage:999999}}});}catch{forgedDenied=true;}
   return {goldDebit:before.gold-after.gold===500,gemsReward:after.gems-before.gems===20,contribution:contribution.data===500,repeatRejected:!!repeated.error,oneSummon:final.summons===after.summons+1,oneGemDebit:final.gems===after.gems-150,forgedDenied};
  }''')
  assert all(result.values()),result;print('Atomic contribution and duplicate request tests:',result)
  await browser.close()
asyncio.run(main())
