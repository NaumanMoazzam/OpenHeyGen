import { button, createVideo, expect, test } from './fixtures.mjs';

test('a second tab can load a newer edit instead of overwriting it', async ({ page, context }) => {
  await page.goto('./');
  await createVideo(page, 'First draft.');
  const second = await context.newPage();
  await second.goto(page.url());
  const field = (tab) => tab.getByLabel('Script for scene 1', { exact: true });
  await expect(field(second)).toHaveValue('First draft.');
  await field(second).fill('Revised in a second tab.');
  await button(second, /Save now/).click();
  await expect(button(second, 'Saved in this browser. Save now')).toBeVisible();
  await second.close();

  await page.bringToFront();
  await button(page, /Save now/).click();
  await button(page, 'Load the other version').click();
  await expect(field(page)).toHaveValue('Revised in a second tab.');
});

test('discarding a failed save leaves the last saved draft intact', async ({ page }) => {
  await page.goto('./');
  await createVideo(page, 'First draft.');
  const original = page.url();
  const script = page.getByLabel('Script for scene 1', { exact: true });
  const failNextSave = () => page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name !== 'projects') return put.apply(this, args);
      IDBObjectStore.prototype.put = put;
      throw new DOMException('Storage full', 'QuotaExceededError');
    };
  });

  await failNextSave();
  await script.fill('Recovered draft.');
  await button(page, 'Save again').click();
  await expect(button(page, 'Saved in this browser. Save now')).toBeVisible();

  await failNextSave();
  await script.fill('Discard this edit.');
  await expect(button(page, 'Save again')).toBeVisible();
  await button(page, 'Back to projects').click();
  await button(page, 'Leave and lose them').click();
  await expect(page).toHaveURL(/#\/projects$/);
  await page.goto(original);
  await expect(script).toHaveValue('Recovered draft.');
});
