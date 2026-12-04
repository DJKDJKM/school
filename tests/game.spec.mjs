import { test, expect } from '@playwright/test';

// Plays the first minute: pick Grade 6, answer one question right, reload, and the progress is still there.
// Logins and multiplayer are switched off for the test, so no real class data is needed.
test.beforeEach(async ({ page }) => {
  await page.route('**/accounts.js*', r => r.fulfill({ contentType: 'text/javascript', body: 'window.QUEST_ACCOUNTS=null;' }));
  await page.route('**/config.js*', r => r.fulfill({ contentType: 'text/javascript', body: "window.QUEST_SERVER='';" }));
});

test('pick a grade, answer a question, and the save survives a reload', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/index.html');

  // first screen: the grade picker
  const grade6 = page.locator('.gbtn[data-g="6"]');
  await expect(grade6).toBeVisible({ timeout: 30_000 });
  await grade6.click();
  await expect(page.locator('#modal')).toBeHidden();

  // a level-check question: click the right answer
  const before = await page.evaluate(() => S.gems);
  await page.evaluate(() => startQuiz({ placement: true }));
  await closeIntro(page);
  await expect(page.locator('.ch').first()).toBeVisible();
  const right = await page.evaluate(() => Q.q.choices.indexOf(String(Q.q.ans)));
  expect(right).toBeGreaterThanOrEqual(0);
  await page.locator('.ch').nth(right).click();
  await expect.poll(() => page.evaluate(() => S.totalRight)).toBe(1);
  const after = await page.evaluate(() => S.gems);
  expect(after).toBeGreaterThan(before);
  await page.evaluate(() => save(true));

  // reload: no grade picker again, and the gems are still there
  await page.reload();
  await expect.poll(() => page.evaluate(() => typeof S !== 'undefined' && S.grade), { timeout: 30_000 }).toBe(6);
  expect(await page.evaluate(() => S.gems)).toBe(after);
  expect(await page.evaluate(() => S.totalRight)).toBe(1);
  await expect(page.locator('.gbtn')).toHaveCount(0);

  expect(errors).toEqual([]);
});

// The level check may open with a short "how it works" screen first.
async function closeIntro(page) {
  for (let k = 0; k < 3; k++) {
    if (await page.locator('.ch').first().isVisible().catch(() => false)) return;
    const go = page.locator('#sheet button.btn').first();
    if (await go.isVisible().catch(() => false)) await go.click();
    await page.waitForTimeout(400);
  }
}
