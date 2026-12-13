import { expect, test } from './fixtures';

test.skip(
  !process.env.E2E_USE_BUILD,
  'The dev server disables the service worker',
);

test('only serves the Actual shell for app navigations', async ({
  page,
  context,
}) => {
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

  // The static test server also returns index.html for unknown routes.
  // Check who answered each request, not just the response body.
  for (const path of [
    '/custom',
    '/custom?month=12',
    '/custom/',
    '/custom/?month=12',
    '/custom/reports/daily?month=12',
    '/custom/dashboard.js?v=1',
    '/custom/api/report',
    '/account/login',
    '/enablebanking/callback',
    '/cdn-cgi/access/login',
    '/oauth2/callback',
    '/outpost.goauthentik.io/start',
  ]) {
    const response = await page.goto(path, { waitUntil: 'commit' });
    expect.soft(response?.fromServiceWorker(), path).toBe(false);
  }

  await context.setOffline(true);
  for (const path of ['/customize', '/budget?next=/custom', '/']) {
    const response = await page.goto(path, { waitUntil: 'commit' });
    expect(response?.fromServiceWorker(), path).toBe(true);
    expect(response?.ok(), path).toBe(true);
  }
  await expect(
    page.getByRole('button', { name: 'Try the demo' }),
  ).toBeVisible();
});
