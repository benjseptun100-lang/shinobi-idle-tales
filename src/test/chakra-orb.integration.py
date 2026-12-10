"""Regression: a visible orb can be collected during normal, non-busy play."""
import asyncio
import json
import re
from pathlib import Path

from playwright.async_api import async_playwright


async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 414, "height": 896})
        await page.goto("http://localhost:8080", wait_until="domcontentloaded")
        await page.get_by_role("button", name="Mettre le combat en pause", exact=True).click()
        orb = page.get_by_role("button", name="Ramasser l’orbe de chakra", exact=True)
        await orb.wait_for(state="visible", timeout=35000)
        before = await page.evaluate("JSON.parse(localStorage.getItem('shinobi-progress-v1:guest'))")
        await orb.click()
        notice = page.get_by_text(re.compile(r"Orbe de chakra · (\+\d+ ryō !|ultime rechargé !)"), exact=True)
        await notice.wait_for(state="visible", timeout=5000)
        message = await notice.inner_text()
        after = await page.evaluate("JSON.parse(localStorage.getItem('shinobi-progress-v1:guest'))")
        assert before and after, "Guest progression must be saved"
        reward = re.search(r"\+(\d+) ryō", message)
        if reward:
            assert after["state"]["gold"] - before["state"]["gold"] == int(reward.group(1))
        else:
            assert await page.get_by_role("button", name="Libérer le Rasengan", exact=True).is_enabled()
        assert await orb.count() == 0, "The collected orb must disappear"
        screenshot = Path("/tmp/browser/chakra-orb.png")
        screenshot.parent.mkdir(parents=True, exist_ok=True)
        await page.screenshot(path=str(screenshot))
        print(json.dumps({"reward": message, "gold_before": before["state"]["gold"], "gold_after": after["state"]["gold"]}, ensure_ascii=False))
        await browser.close()


asyncio.run(main())