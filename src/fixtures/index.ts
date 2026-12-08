import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../api/client';
import { ENDPOINTS } from '../api/endpoints';
import { env } from '../config/env';
import { InvoicePage } from '../pages/InvoicePage';
import { LoginPage } from '../pages/LoginPage';

interface Fixtures {
  cleanState: void;
  api: ApiClient;
  loginPage: LoginPage;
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
    const loginThroughApi = await page.request.post(ENDPOINTS.login, {
      data: { email: env.email, password: env.password },
    });
    expect(loginThroughApi.ok(), 'API login for the browser must succeed').toBeTruthy();
    await use(new InvoicePage(page));
  },
});

export { expect };
