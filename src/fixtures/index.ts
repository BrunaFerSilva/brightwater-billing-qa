import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import { env } from '../config/env';
import { InvoicePage } from '../pages/InvoicePage';
import { LoginPage } from '../pages/LoginPage';

interface Fixtures {
  /** Restores the seed data before every test, so tests never depend on each other. */
  cleanState: void;
  /** API client, already signed in. */
  api: ApiClient;
  loginPage: LoginPage;
  /** Invoice page of a browser that is already signed in (login done through the API, not the UI). */
  invoicePage: InvoicePage;
}

export const test = base.extend<Fixtures>({
  cleanState: [
    async ({ request }, use) => {
      const reset = await request.post(ENDPOINTS.reset);
      expect(reset.ok(), 'staging reset must succeed').toBeTruthy();
      await use();
    },
    { auto: true },
  ],

  api: async ({ request, cleanState }, use) => {
    void cleanState;
    const api = new ApiClient(request);
    const login = await api.login(env.email, env.password);
    expect(login.ok(), 'API login must succeed').toBeTruthy();
    await use(api);
  },

  loginPage: async ({ page, cleanState }, use) => {
    void cleanState;
    await use(new LoginPage(page));
  },

  invoicePage: async ({ page, cleanState }, use) => {
    void cleanState;
    // page.request shares cookies with the page, so this signs the browser in without the UI.
    const login = await page.request.post(ENDPOINTS.login, {
      data: { email: env.email, password: env.password },
    });
    expect(login.ok(), 'API login for the browser must succeed').toBeTruthy();
    await use(new InvoicePage(page));
  },
});

export { expect };
