import { expect, test as base } from '@playwright/test';

export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const failures = [];
    const origin = new URL(baseURL).origin;
    page.on('pageerror', (error) => failures.push(error.message));
    await page.context().route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin === origin || url.protocol === 'data:') return route.continue();
      failures.push('Unexpected network request to ' + url.origin);
      return route.abort();
    });
    await use(page);
    expect(failures).toEqual([]);
  },
});

export { expect };
export const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' });
export const script = (page) => page.getByRole('textbox', { name: 'Describe your video or paste a script' });

export async function createVideo(page, text) {
  await script(page).fill(text);
  await expect(script(page)).toHaveValue(text);
  await button(page, 'Create video').click();
  await expect(page).toHaveURL(/#\/studio\/[^/?]+$/);
  await expect(page.locator('.ed-text').first()).toBeAttached();
}

export async function choosePresenter(page) {
  await button(page, /^Avatar:/).click();
  await page.getByRole('menuitem', { name: 'Mina' }).click();
  const dialog = page.getByRole('dialog');
  const save = button(dialog, 'Save and use avatar');
  await expect(save).toBeDisabled();
  await dialog.getByRole('radio', { name: /fictional|generated|synthetic/i }).check();
  await expect(save).toBeDisabled();
  await dialog.getByRole('checkbox').check();
  await save.click();
  await expect(button(page, 'Avatar: Mina')).toBeVisible();
}
