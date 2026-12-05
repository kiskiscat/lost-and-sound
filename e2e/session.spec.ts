import { test, expect } from '@playwright/test';
test('Reveal the room map after one guess', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Lost & Sound', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Draw a recording', exact: true }).click();
  await page.getByText('Listen to clue').click();
  const id = new URL(page.url()).searchParams.get('room');
  expect(await (await page.request.get('/api/rooms/' + id)).json()).not.toHaveProperty(
    'answer',
  );
  await page.getByRole('button', { name: /Kitchen/ }).click();
  await expect(page.getByText(/Your pin: Kitchen/)).toBeVisible();
  await expect(page.getByText(/other pins/)).toHaveCount(4);
  if (process.env.CAPTURE_PREVIEW && test.info().project.name === 'desktop')
    await page.screenshot({ path: 'docs/preview.png', fullPage: true });
  const width = page.viewportSize()!.width;
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(width);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveCount(1);
});
