import asyncio
from pathlib import Path
Path('/tmp/browser/combat-effects').mkdir(parents=True, exist_ok=True)
from playwright.async_api import async_playwright

async def main():
  async with async_playwright() as p:
    browser=await p.chromium.launch(headless=True)
    context=await browser.new_context(viewport={'width':414,'height':765})
    # Observe actual audio signal without loading any sound files.
    await context.add_init_script('''const NativeAudio=window.AudioContext;
      window.__audioStarts=0; window.__audioEvents=[]; window.__audioContexts=[];
      if(NativeAudio) window.AudioContext=class extends NativeAudio {
        constructor(...args) { super(...args); this.meter=this.createAnalyser(); this.meter.fftSize=256; this.meter.connect(this.destination); window.__audioContexts.push(this); this.observedPeak=0; this.sampler=setInterval(()=>{const data=new Float32Array(256); this.meter.getFloatTimeDomainData(data); this.observedPeak=Math.max(this.observedPeak,...data.map(Math.abs));},4); }
        createOscillator() { const node=super.createOscillator(); const start=node.start.bind(node); node.start=(...args)=>{ window.__audioStarts++; window.__audioEvents.push(["start",this.currentTime,...args]); return start(...args); }; return node; }
        createGain() { const gain=super.createGain(); gain.connect(this.meter); return gain; }
      };''')
    page=await context.new_page(); errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    await page.goto('http://localhost:8080/',wait_until='domcontentloaded')
    await page.get_by_text('Sauvegarde sur cet appareil',exact=True).wait_for()
    if await page.get_by_role('button',name='Mettre le combat en pause',exact=True).count():
      await page.get_by_role('button',name='Mettre le combat en pause',exact=True).click()
    assert await page.evaluate('window.__audioStarts')==0
    attack=page.get_by_role('button',name='Attaque manuelle',exact=True)
    await attack.scroll_into_view_if_needed()
    await attack.click()
    await page.locator('.click-impact').evaluate('(el)=>el.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=85;})')
    await page.wait_for_timeout(35)
    signal=await page.evaluate('''() => { const ctx=window.__audioContexts[0]; const samples=new Float32Array(256); ctx.meter.getFloatTimeDomainData(samples); return {state:ctx.state,starts:window.__audioStarts,peak:ctx.observedPeak,time:ctx.currentTime,events:window.__audioEvents,contexts:window.__audioContexts.length}; }''')
    print('Observed audio:',signal)
    assert signal['starts']==2 and signal['state']=='running',signal
    await page.locator('.battle').screenshot(path='/tmp/browser/combat-effects/attack-mobile.png')
    await page.wait_for_timeout(500)
    assert await page.locator('.click-impact').count()==0
    await attack.wait_for(state='visible')
    await page.wait_for_timeout(600)
    await attack.click()
    assert await page.locator('.click-impact').count()==1
    await page.wait_for_timeout(550)
    peak=await page.evaluate('window.__audioContexts[0].observedPeak')
    print('Repeated attack audio peak:',peak)
    assert peak>0,peak
    print('Mobile attacks: repeatable bounded effects, real audio signal',signal)
    await page.get_by_role('button',name='Couper les effets sonores',exact=True).click()
    starts=await page.evaluate('window.__audioStarts')
    await page.wait_for_timeout(550); await attack.click(); await page.wait_for_timeout(150)
    assert await page.evaluate('window.__audioStarts')==starts
    await page.reload(wait_until='domcontentloaded')
    await page.get_by_role('button',name='Activer les effets sonores',exact=True).wait_for()
    await page.get_by_role('button',name='Activer les effets sonores',exact=True).click()
    await page.get_by_role('button',name='Invocation',exact=True).click()
    await page.get_by_role('button',name='Invoquer · 150',exact=False).first.click()
    dialog=page.get_by_role('dialog')
    await dialog.get_by_text('Un nouveau lien !',exact=True).wait_for()
    await dialog.locator('.summon-reveal').evaluate('(el)=>el.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=120;})')
    await dialog.screenshot(path='/tmp/browser/combat-effects/summon-mobile.png')
    assert await page.evaluate('window.__audioStarts')==3
    assert await dialog.locator('.summon-reveal img').evaluate('(img)=>img.complete && img.naturalWidth>0')
    await dialog.get_by_role('button',name='Voir mes ninjas',exact=False).click()
    await page.get_by_role('heading',name='Vos shinobis.',exact=True).wait_for()
    print('Mobile summon: successful recruitment, reveal and three-note sound; mute persisted across reload')
    assert await page.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
    await page.emulate_media(reduced_motion='reduce')
    await page.get_by_role('button',name='Aventure',exact=True).click()
    if await page.get_by_role('button',name='Mettre le combat en pause',exact=True).count():
      await page.get_by_role('button',name='Mettre le combat en pause',exact=True).click()
    await page.get_by_role('button',name='Attaque manuelle',exact=True).click()
    assert await page.locator('.click-impact').evaluate('(el)=>getComputedStyle(el).display')=='none'
    await page.get_by_role('button',name='Invocation',exact=True).click()
    await page.get_by_role('button',name='Invoquer · 150',exact=False).nth(1).click()
    await page.get_by_role('dialog').wait_for()
    assert await page.locator('.summon-reveal').evaluate('(el)=>getComputedStyle(el,"::after").display')=='none'
    assert await page.locator('.summon-reveal .modal-portrait').evaluate('(el)=>getComputedStyle(el).animationName')=='none'
    print('Reduced motion: slash/seal animations disabled, successful summon remains visible')
    await page.get_by_role('button',name='Voir mes ninjas',exact=False).click()
    await page.emulate_media(reduced_motion='no-preference')
    await page.set_viewport_size({'width':1440,'height':1000})
    await page.get_by_role('button',name='Aventure',exact=True).click()
    await page.get_by_role('button',name='Attaque manuelle',exact=True).click()
    await page.locator('.click-impact').evaluate('(el)=>el.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=85;})')
    await page.locator('.battle').screenshot(path='/tmp/browser/combat-effects/attack-desktop.png')
    print('Desktop layout checked; runtime errors:',len(errors))
    assert not errors,errors
    await browser.close()
asyncio.run(main())
