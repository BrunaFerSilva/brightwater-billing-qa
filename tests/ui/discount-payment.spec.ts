import { test, expect } from '../../src/fixtures';
import { env } from '../../src/config/env';
import { INVOICES } from '../../src/data/seed';
import {
  CODES,
  EXPECTED_ERRORS,
  NONEXISTENT_CODE,
  appliedDiscount,
} from '../../src/data/discount-rules';
import { UI_TEXT } from '../../src/data/ui-texts';

const invoice = INVOICES.acme120;
const originalTotal = UI_TEXT.totalLine(invoice.amountCents);
const save25 = appliedDiscount(CODES.save25, invoice.amountCents);

test('user signs in with valid credentials', async ({ loginPage }) => {
  await loginPage.open();

  await loginPage.signIn(env.email, env.password);
});

test.describe('discount code on invoice payment', () => {
  test('happy path: apply a valid code, see the new total, pay by card', async ({
    invoicePage,
  }) => {
    await invoicePage.open(invoice.id);

    await invoicePage.applyCode(CODES.save25.code);

    await expect(invoicePage.message).toHaveText(UI_TEXT.codeApplied);
    await expect(invoicePage.discount).toHaveText(
      UI_TEXT.discountLine(CODES.save25.code, save25.discountCents),
    );
    await expect(invoicePage.total).toHaveText(UI_TEXT.totalLine(save25.totalCents));

    await invoicePage.pay('Card');

    await expect(invoicePage.message).toHaveText(UI_TEXT.paymentReceived);
  });

  test('BUG-06 expired code shows the wrong error message', async ({ invoicePage }) => {
    test.fail(true, 'BUG-06: the UI says the code does not exist, the API returns 410 expired');
    await invoicePage.open(invoice.id);

    await invoicePage.applyCode(CODES.summer15.code);

    await expect(invoicePage.message).toHaveText(EXPECTED_ERRORS.expired.message);
    await expect(invoicePage.total).toHaveText(originalTotal);
  });

  test('negative: non-existent code shows the error message', async ({ invoicePage }) => {
    await invoicePage.open(invoice.id);

    await invoicePage.applyCode(NONEXISTENT_CODE);

    await expect(invoicePage.message).toHaveText(EXPECTED_ERRORS.notFound.message);
    await expect(invoicePage.total).toHaveText(originalTotal);
  });

  test('negative: invoice below the code minimum shows the error message', async ({
    invoicePage,
  }) => {
    await invoicePage.open(INVOICES.initech20.id);

    await invoicePage.applyCode(CODES.welcome10.code);

    await expect(invoicePage.message).toHaveText(EXPECTED_ERRORS.belowMinimum.message);
  });

  test('BUG-05 removing a code leaves the old discount and total on screen', async ({
    invoicePage,
  }) => {
    test.fail(
      true,
      'BUG-05: after Remove code the screen still shows the discount line and the old total',
    );
    await invoicePage.open(invoice.id);
    await invoicePage.applyCode(CODES.save25.code);
    await expect(invoicePage.total).toHaveText(UI_TEXT.totalLine(save25.totalCents));

    await invoicePage.removeCode();

    await expect(invoicePage.message).toHaveText(UI_TEXT.codeRemoved);
    await expect(invoicePage.total).toHaveText(originalTotal);
    await expect(invoicePage.discount).toHaveCount(0);
  });
});
