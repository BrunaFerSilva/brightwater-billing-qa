import { test, expect } from '../../src/fixtures';
import { env } from '../../src/config/env';
import { INVOICES } from '../../src/data/seed';
import { CODES, EXPECTED_ERRORS, NONEXISTENT_CODE } from '../../src/data/discount-rules';

// The UI confirms the flow. The many rule combinations live in the API tests.

test('user signs in with valid credentials', async ({ loginPage }) => {
  await loginPage.open();

  await loginPage.signIn(env.email, env.password);
});

test.describe('discount code on invoice payment', () => {
  test('happy path: apply a valid code, see the new total, pay by card', async ({ invoicePage }) => {
    await invoicePage.open(INVOICES.acme120.id);

    await invoicePage.applyCode(CODES.save25.code);

    await expect(invoicePage.message).toHaveText('Discount code applied.');
    await expect(invoicePage.discount).toHaveText('Discount (SAVE25): -$25.00');
    await expect(invoicePage.total).toHaveText('Total: $95.00');

    await invoicePage.pay('Card');

    await expect(invoicePage.message).toHaveText('Payment received.');
  });

  test('BUG-06 expired code shows the wrong error message', async ({ invoicePage }) => {
    test.fail(true, 'BUG-06: the UI says the code does not exist, the API returns 410 expired');
    await invoicePage.open(INVOICES.acme120.id);

    await invoicePage.applyCode(CODES.summer15.code);

    await expect(invoicePage.message).toHaveText(EXPECTED_ERRORS.expired.message);
    await expect(invoicePage.total).toHaveText('Total: $120.00');
  });

  test('negative: non-existent code shows the error message', async ({ invoicePage }) => {
    await invoicePage.open(INVOICES.acme120.id);

    await invoicePage.applyCode(NONEXISTENT_CODE);

    await expect(invoicePage.message).toHaveText(EXPECTED_ERRORS.notFound.message);
    await expect(invoicePage.total).toHaveText('Total: $120.00');
  });

  test('negative: invoice below the code minimum shows the error message', async ({ invoicePage }) => {
    await invoicePage.open(INVOICES.initech20.id);

    await invoicePage.applyCode(CODES.welcome10.code);

    await expect(invoicePage.message).toHaveText(EXPECTED_ERRORS.belowMinimum.message);
  });

  test('BUG-05 removing a code leaves the old discount and total on screen', async ({ invoicePage }) => {
    test.fail(true, 'BUG-05: after Remove code the screen still shows the discount line and the old total');
    await invoicePage.open(INVOICES.acme120.id);
    await invoicePage.applyCode(CODES.save25.code);
    await expect(invoicePage.total).toHaveText('Total: $95.00');

    await invoicePage.removeCode();

    await expect(invoicePage.message).toHaveText('Discount code removed.');
    await expect(invoicePage.total).toHaveText('Total: $120.00');
    await expect(invoicePage.discount).toHaveCount(0);
  });
});
