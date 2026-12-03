"""Run with an admin session first (admin), then a temporary player (player).
Both runs require lovable auth-session; keep state and screenshots in /tmp/browser.
"""
import asyncio
import json
import sys
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

OUTPUT = Path('/tmp/browser/role-security')
OUTPUT.mkdir(parents=True, exist_ok=True)

async def main():
    mode = sys.argv[1]
    assert mode in ('admin', 'player')
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto('http://localhost:8080/', wait_until='domcontentloaded')
        result = await page.evaluate('''async () => {
          const {supabase}=await import('/src/integrations/supabase/client.ts');
          const {data:auth,error}=await supabase.auth.getUser();
          if(error || !auth.user) throw new Error('Authenticated account required');
          const role=await supabase.rpc('has_role',{_user_id:auth.user.id,_role:'admin'});
          if(role.error) throw new Error('Own role check unavailable');
          return {userId:auth.user.id,admin:role.data};
        }''')
        if mode == 'admin':
            assert result['admin'] is True
            (OUTPUT / 'admin-id.json').write_text(json.dumps(result['userId']))
            await page.get_by_role('button', name='Espace', exact=True).click()
            await page.get_by_role('region', name='Suivi de la base', exact=True).wait_for()
            await page.get_by_role('region', name='Suivi de la base', exact=True).get_by_text('Dernier relevé :', exact=False).wait_for()
            await page.get_by_role('region', name='Suivi de la base', exact=True).screenshot(path=str(OUTPUT / 'admin.png'))
            print('Own admin role and authenticated admin screen preserved')
        else:
            assert result['admin'] is False
            admin_id = json.loads((OUTPUT / 'admin-id.json').read_text())
            assert result['userId'] != admin_id
            checks = await page.evaluate('''async (adminId) => {
              const {supabase}=await import('/src/integrations/supabase/client.ts');
              const [role,roles,samples]=await Promise.all([
                supabase.rpc('has_role',{_user_id:adminId,_role:'admin'}),
                supabase.from('user_roles').select('role').eq('user_id',adminId),
                supabase.from('database_activity_samples').select('sample_day').limit(1)
              ]);
              return {foreignRoleHidden: !role.error && role.data===false,
                      foreignRowsHidden: !roles.error && roles.data.length===0,
                      adminMetricsHidden: !samples.error && samples.data.length===0};
            }''', admin_id)
            assert all(checks.values()), checks
            await page.get_by_role('button', name='Espace', exact=True).click()
            await page.wait_for_timeout(800)
            assert await page.get_by_role('region', name='Suivi de la base').count() == 0
            print('Authenticated ordinary player cannot discover real admin role, role rows or admin metrics')
        anonymous = await browser.new_context()
        public = await anonymous.new_page()
        await public.goto('http://localhost:8080/', wait_until='domcontentloaded')
        denied = await public.evaluate('''async () => {
          const {supabase}=await import('/src/integrations/supabase/client.ts');
          const role=await supabase.rpc('has_role',{_user_id:'00000000-0000-0000-0000-000000000000',_role:'admin'});
          return role.error?.code==='42501';
        }''')
        assert denied
        assert not errors, errors
        print('Anonymous role lookup denied; no runtime errors')
        await browser.close()

asyncio.run(main())