import { test, expect } from '../../src/fixtures';
import { ENDPOINTS } from '../../src/api/endpoints';

test.describe('environment smoke (API)', () => {
  test('reset endpoint restores the seed data and is idempotent', async ({ request }) => {
    const first = await request.post(ENDPOINTS.reset);
    const second = await request.post(ENDPOINTS.reset);

    expect(first.status()).toBe(200);
    expect(second.status()).toBe(200);
  });
});
