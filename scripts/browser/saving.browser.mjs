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

function failNextSave(page) {
  return page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name !== 'projects') return put.apply(this, args);
      IDBObjectStore.prototype.put = put;
      throw new DOMException('Storage full', 'QuotaExceededError');
    };
  });
}

test('discarding a failed save leaves the last saved draft intact', async ({ page }) => {
  await page.goto('./');
  await createVideo(page, 'First draft.');
  const script = page.getByLabel('Script for scene 1', { exact: true });
  await failNextSave(page);
  await script.fill('Recovered draft.');
  await button(page, 'Save again').click();
  await expect(button(page, 'Saved in this browser. Save now')).toBeVisible();

  await failNextSave(page);
  await script.fill('Discard this edit.');
  await expect(button(page, 'Save again')).toBeVisible();
  await button(page, 'Back to projects').click();
  await button(page, 'Leave and lose them').click();
  await expect(page).toHaveURL(/#\/projects$/);
  await page.getByRole('link', { name: 'Open First draft' }).click();
  await expect(script).toHaveValue('Recovered draft.');
});

test('immediate Back after discarding an edit reopens a writable draft', async ({ page }) => {
  await page.goto('./');
  await createVideo(page, 'Keep this draft.');
  const original = page.url();
  const script = page.getByLabel('Script for scene 1', { exact: true });
  await failNextSave(page);
  await script.fill('Discard this edit.');
  await expect(button(page, 'Save again')).toBeVisible();
  await button(page, 'Back to projects').click();

  // Go back as soon as the address changes, before the projects page paints.
  await page.evaluate(() => {
    addEventListener('popstate', () => history.back(), { once: true });
  });
  await button(page, 'Leave and lose them').click();
  await expect(page).toHaveURL(original);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(script).toHaveValue('Keep this draft.');

  await script.fill('Edited after going back.');
  await button(page, /Save now/).click();
  await expect(button(page, 'Saved in this browser. Save now')).toBeVisible();
  await page.reload();
  await expect(script).toHaveValue('Edited after going back.');
});
