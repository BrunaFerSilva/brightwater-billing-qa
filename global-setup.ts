import { request } from '@playwright/test';
import { env } from './src/config/env';
import { ENDPOINTS } from './src/api/endpoints';

const WAKE_UP_BUDGET_MS = 120_000;
const RETRY_DELAY_MS = 3_000;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * The staging server sleeps when idle and the first request can take about a minute.
 * Wake it up once here, with a long timeout, so no individual test pays for it.
 * Waking up also restores the seed data, so we reset explicitly afterwards.
 */
export default async function globalSetup(): Promise<void> {
  const api = await request.newContext({ baseURL: env.baseUrl });
  const deadline = Date.now() + WAKE_UP_BUDGET_MS;
  let lastError: unknown;

  try {
    while (Date.now() < deadline) {
      try {
        const response = await api.get('/', { timeout: 30_000 });
        if (response.ok()) {
          const reset = await api.post(ENDPOINTS.reset);
          if (!reset.ok()) {
            throw new Error(`Reset failed with status ${reset.status()}`);
          }
          return;
        }
        lastError = new Error(`Warm-up got status ${response.status()}`);
      } catch (error) {
        lastError = error;
      }
      await sleep(RETRY_DELAY_MS);
    }
    throw new Error(`Staging did not wake up within ${WAKE_UP_BUDGET_MS / 1000}s: ${String(lastError)}`);
  } finally {
    await api.dispose();
  }
}
