"""Landing actions, brand greeting and accessible parent-review interactions in the real UI."""
import asyncio
from playwright.async_api import async_playwright

URL = 'http://localhost:8080/index.html'

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            viewport={'width': 390, 'height': 844},
            locale='ar',
            service_workers='block',
        )
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        await page.goto(URL, wait_until='networkidle')
        await page.wait_for_selector('.quote')

        # Paired actions stay on one phone row and use soft squircle corners.
        for selector in ('.hero-actions', '.cta-actions'):
            boxes = [await page.locator(f'{selector} a').nth(i).bounding_box() for i in range(2)]
            assert abs(boxes[0]['y'] - boxes[1]['y']) < 2
        radius = await page.locator('.hero-actions .btn-primary').evaluate(
            'el => parseFloat(getComputedStyle(el).borderRadius)'
        )
        assert 12 <= radius <= 20
        assert await page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')

        # The brand responds without starting audio.
        await page.locator('#brand-lockup').click()
        assert await page.locator('#brand-lockup').evaluate("el => el.classList.contains('is-cheering')")

        # Section cards remain manual; only review cards drift slowly.
        sections = page.locator('#carousel-track')
        section_before = await sections.evaluate('el => el.scrollLeft')
        await page.wait_for_timeout(600)
        assert await sections.evaluate('el => el.scrollLeft') == section_before

        reviews = page.locator('#q-track')
        review_before = await reviews.evaluate('el => el.scrollLeft')
        await page.wait_for_timeout(1200)
        review_after = await reviews.evaluate('el => el.scrollLeft')
        assert abs(review_after - review_before) > 3, (review_before, review_after)

        # Contact freezes the drift immediately.
        await reviews.scroll_into_view_if_needed()
        box = await reviews.bounding_box()
        await page.mouse.move(box['x'] + box['width'] / 2, box['y'] + 70)
        await page.mouse.down()
        paused_at = await reviews.evaluate('el => el.scrollLeft')
        await page.wait_for_timeout(450)
        assert abs(await reviews.evaluate('el => el.scrollLeft') - paused_at) < 1
        await page.mouse.up()

        # Premium review content replaces the aggregate badge and long star rows.
        assert await page.locator('.reviews-heading h2').inner_text() == 'آراء الأهل'
        assert await page.locator('.q-summary').count() == 0
        assert await page.locator('.quote > .stars').count() == 0
        assert await page.locator('.quote .q-rating').count() == 4

        # Likes and parent-authored reviews persist locally.
        like = page.locator('.q-like').first
        old_likes = int(await like.locator('span').inner_text())
        await like.click()
        assert int(await like.locator('span').inner_text()) == old_likes + 1
        assert await like.get_attribute('aria-pressed') == 'true'

        await page.locator('#open-review').click()
        await page.locator('#rv-name').fill('أم لين')
        await page.locator('#rv-age').fill('6')
        await page.locator('#rv-text').fill('تجربة جميلة وواضحة لطفلي، وأحب الأنشطة التفاعلية.')
        await page.locator('#review-form button[type=submit]').click()
        assert await page.locator('.quote').count() == 5
        assert 'أم لين' in await page.locator('.q-name').first.text_content()
        assert await page.locator('#q-dots .dot').count() == 5
        assert not await page.locator('#review-modal').is_visible()

        await page.reload(wait_until='networkidle')
        assert 'أم لين' in await page.locator('.q-name').first.text_content()
        assert await page.locator('.q-like').nth(1).get_attribute('aria-pressed') == 'true'

        # Interface translation updates the new landing content.
        await page.evaluate("localStorage.setItem('harfi_lang', 'en')")
        await page.reload(wait_until='networkidle')
        assert await page.locator('.reviews-heading h2').inner_text() == 'Parent reviews'
        assert await page.locator('html').get_attribute('dir') == 'ltr'
        assert 'Start the journey' in await page.locator('.hero-actions').inner_text()

        # OS-level reduced motion disables review autoplay entirely.
        reduced = await browser.new_context(
            viewport={'width': 1280, 'height': 900},
            reduced_motion='reduce',
            service_workers='block',
        )
        reduced_page = await reduced.new_page()
        await reduced_page.goto(URL, wait_until='networkidle')
        reduced_track = reduced_page.locator('#q-track')
        reduced_before = await reduced_track.evaluate('el => el.scrollLeft')
        await reduced_page.wait_for_timeout(700)
        assert await reduced_track.evaluate('el => el.scrollLeft') == reduced_before
        await reduced.close()

        assert not errors, errors
        print('PASS: squircle phone actions, brand greeting, manual sections, pausable review drift, local reviews/likes, English UI and reduced motion')
        await browser.close()

asyncio.run(main())
