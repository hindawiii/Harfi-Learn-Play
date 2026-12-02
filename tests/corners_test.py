"""Discovery corners: bilingual content, answer state and speech cancellation in the real UI."""
import asyncio
from playwright.async_api import async_playwright

MOCK = r'''() => {
  window.__sounds = [];
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  const synth = { speaking:false, pending:false, paused:false,
    getVoices:()=>[{lang:'ar-SA'}, {lang:'en-US'}], resume(){},
    cancel(){this.speaking=false;},
    speak(u){window.__sounds.push(u);this.speaking=true;u.onstart?.();}
  };
  Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});
  window.__end=()=>{synth.speaking=false;window.__sounds.at(-1).onend?.();};
}'''

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={"width":1280,"height":1800}, service_workers="block")
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto('http://localhost:8080/explore.html')
        await page.evaluate(MOCK)
        # A selected Arabic lesson is spoken in Arabic, regardless of interface language.
        await page.locator('#cn-learn .cn-card').first.click()
        assert await page.evaluate('__sounds.at(-1).lang') == 'ar-SA'
        assert await page.evaluate('__sounds.at(-1).text') == 'سعيد. أبتسم عندما أكون سعيدًا'
        assert await page.locator('.card.speaking').count() == 1
        await page.evaluate('__end()')
        assert await page.locator('.speaking').count() == 0
        await page.locator('#cn-learn .cn-card').first.click()
        await page.locator('[data-lang="en"]').click()
        assert await page.locator('.speaking').count() == 0
        await page.locator('#cn-learn .cn-card').first.click()
        assert await page.evaluate('__sounds.at(-1).lang') == 'en-US'
        assert await page.evaluate('__sounds.at(-1).text') == 'Happy. I smile when I am happy'
        # English lesson selection does not modify Arabic interface preference.
        assert await page.evaluate('document.documentElement.lang') == 'ar'
        await page.locator('[data-mode="quiz"]').click()
        assert await page.locator('.speaking').count() == 0
        q = await page.locator('#cn-q span').inner_text()
        target = q.removeprefix('Where is ').removesuffix('?')
        wrong = page.locator(f'#cn-opts button:not([data-w="{target}"])').first
        await wrong.click()
        assert not await page.locator('#cn-next').is_enabled()
        await page.locator(f'#cn-opts button[data-w="{target}"]').click()
        assert await page.locator('#cn-next').is_enabled()
        before = await page.evaluate('__sounds.length')
        await page.locator(f'#cn-opts button[data-w="{target}"]').click()
        assert await page.evaluate('__sounds.length') == before
        await page.locator('#cn-next').click()
        assert not await page.locator('#cn-next').is_enabled()
        await page.locator('[data-k="colors"]').click()
        await page.locator('[data-mode="mix"]').click()
        await page.locator('#cn-mix button').first.click()
        assert await page.evaluate('__sounds.at(-1).text') == 'Red and Yellow make Orange'
        await page.locator('[data-lang="ar"]').click()
        await page.locator('#cn-mix button').first.click()
        assert await page.evaluate('__sounds.at(-1).text') == 'أحمر و أصفر يصنعان برتقالي'
        await page.locator('[data-k="directions"]').click()
        assert not await page.locator('[data-mode="mix"]').is_visible()
        await page.locator('[data-mode="learn"]').click()
        await page.locator('#cn-learn button[data-i="3"]').click()
        assert await page.evaluate('__sounds.at(-1).text') == 'يمين'
        # The English interface still permits Arabic lessons, without translating them.
        await page.evaluate("localStorage.setItem('harfi_lang','en')")
        await page.reload()
        await page.evaluate(MOCK)
        await page.locator('[data-lang="ar"]').click()
        await page.wait_for_timeout(100)
        await page.locator('#cn-learn button').first.click()
        assert await page.evaluate('__sounds.at(-1).text') == 'سعيد. أبتسم عندما أكون سعيدًا'
        assert await page.evaluate('document.documentElement.lang') == 'en'
        assert not errors, errors
        print('PASS: Arabic/English speech, speech cleanup, independent language selection, answer locking, color mixes, direction speech')
        await browser.close()

asyncio.run(main())
