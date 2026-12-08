import { test, expect } from '../../src/fixtures';
import type { ApiErrorBody, ApplyCodeResult, Invoice, PayResult } from '../../src/api/types';
import { INVOICES } from '../../src/data/seed';
import {
  CODES,
  EXPECTED_ERRORS,
  NONEXISTENT_CODE,
  expectedDiscount,
  type CodeRule,
} from '../../src/data/discount-rules';

// Tests marked test.fail() document a confirmed bug (see docs/bug-reports).
// They pass while the bug exists and start failing when it is fixed: then remove the marker.

test.describe('apply a valid code', () => {
  const cases = [
    { name: 'LOYAL5 (5%) on an open invoice', rule: CODES.loyal5, invoice: INVOICES.acme120 },
    { name: 'SAVE25 (fixed amount)', rule: CODES.save25, invoice: INVOICES.acme120 },
    { name: 'WELCOME10 (10%) above the minimum', rule: CODES.welcome10, invoice: INVOICES.acme500 },
    { name: 'BIGDEAL50 is capped at the per-code limit', rule: CODES.bigdeal50, invoice: INVOICES.hooli750 },
    { name: 'LOYAL5 on an overdue invoice', rule: CODES.loyal5, invoice: INVOICES.overdueGlobex1200 },
  ] as const;

  for (const { name, rule, invoice } of cases) {
    test(name, async ({ api }) => {
      const expected = expectedDiscount(rule, invoice.amountCents);

      const response = await api.applyCode(invoice.id, rule.code);

      expect(response.status()).toBe(200);
      const body = (await response.json()) as ApplyCodeResult;
      expect(body.discountCents).toBe(expected?.discountCents);
      expect(body.totalCents).toBe(expected?.totalCents);
    });
  }

  test('code is case-insensitive and ignores surrounding spaces', async ({ api }) => {
    const response = await api.applyCode(INVOICES.acme120.id, '  loyal5 ');

    expect(response.status()).toBe(200);
    expect(((await response.json()) as ApplyCodeResult).code).toBe('LOYAL5');
  });

  test('removing a code restores the original total', async ({ api }) => {
    await api.applyCode(INVOICES.acme120.id, CODES.save25.code);

    const removed = await api.removeCode(INVOICES.acme120.id);

    expect(removed.status()).toBe(200);
    const invoice = (await removed.json()) as Invoice;
    expect(invoice.appliedCode).toBeNull();
    expect(invoice.discountCents).toBe(0);
    expect(invoice.totalCents).toBe(INVOICES.acme120.amountCents);
  });
});

test.describe('rejected codes', () => {
  test('expired code: 410', async ({ api }) => {
    const response = await api.applyCode(INVOICES.acme120.id, CODES.summer15.code);

    expect(response.status()).toBe(EXPECTED_ERRORS.expired.status);
    const body = (await response.json()) as ApiErrorBody;
    expect(body.error).toEqual({
      code: EXPECTED_ERRORS.expired.code,
      message: EXPECTED_ERRORS.expired.message,
    });
  });

  test('non-existent code: 404', async ({ api }) => {
    const response = await api.applyCode(INVOICES.acme120.id, NONEXISTENT_CODE);

    expect(response.status()).toBe(EXPECTED_ERRORS.notFound.status);
    const body = (await response.json()) as ApiErrorBody;
    expect(body.error).toEqual({
      code: EXPECTED_ERRORS.notFound.code,
      message: EXPECTED_ERRORS.notFound.message,
    });
  });

  test('paid invoice: 409', async ({ api }) => {
    const response = await api.applyCode(INVOICES.paidStark2000.id, CODES.loyal5.code);

    expect(response.status()).toBe(EXPECTED_ERRORS.alreadyPaid.status);
    expect(((await response.json()) as ApiErrorBody).error.code).toBe(EXPECTED_ERRORS.alreadyPaid.code);
  });

  // The PO did not define status and message for this case: 422 is the observed behaviour.
  test('invoice below the code minimum is rejected', async ({ api }) => {
    const response = await api.applyCode(INVOICES.initech20.id, CODES.welcome10.code);

    expect(response.status()).toBe(EXPECTED_ERRORS.belowMinimum.status);
    expect(((await response.json()) as ApiErrorBody).error.code).toBe(EXPECTED_ERRORS.belowMinimum.code);
  });

  test('the same code twice on one invoice: 409', async ({ api }) => {
    await api.applyCode(INVOICES.acme120.id, CODES.loyal5.code);

    const response = await api.applyCode(INVOICES.acme120.id, CODES.loyal5.code);

    expect(response.status()).toBe(EXPECTED_ERRORS.onePerInvoice.status);
  });
});

test.describe('known bugs', () => {
  const roundingCases: { rule: CodeRule; invoice: { id: string; amountCents: number } }[] = [
    { rule: CODES.welcome10, invoice: INVOICES.globex5555 }, // 555.5 cents rounds to 556 (PO example)
    { rule: CODES.loyal5, invoice: INVOICES.globex5555 }, // 277.75 cents rounds to 278
  ];

  for (const { rule, invoice } of roundingCases) {
    test(`BUG-01 rounding is not half up: ${rule.code} on ${invoice.id}`, async ({ api }) => {
      test.fail(true, 'BUG-01: percentage discounts are truncated instead of rounded half up');
      const expected = expectedDiscount(rule, invoice.amountCents);

      const response = await api.applyCode(invoice.id, rule.code);

      const body = (await response.json()) as ApplyCodeResult;
      expect(body.discountCents).toBe(expected?.discountCents);
    });
  }

  test('BUG-02 fixed discount above the 50% limit makes the total negative', async ({ api }) => {
    test.fail(true, 'BUG-02: SAVE25 on a 20.00 invoice gives a total of -5.00');
    const invoice = INVOICES.initech20;

    const response = await api.applyCode(invoice.id, CODES.save25.code);

    const body = (await response.json()) as ApplyCodeResult;
    expect(body.discountCents).toBeLessThanOrEqual(invoice.amountCents / 2);
    expect(body.totalCents).toBeGreaterThanOrEqual(0);
  });

  test('BUG-03 a second, different code stacks on the first one', async ({ api }) => {
    test.fail(true, 'BUG-03: only one code per invoice is allowed, but SAVE25 stacked on LOYAL5');
    await api.applyCode(INVOICES.acme120.id, CODES.loyal5.code);

    const response = await api.applyCode(INVOICES.acme120.id, CODES.save25.code);

    expect(response.status()).toBe(EXPECTED_ERRORS.onePerInvoice.status);
  });

  test('BUG-04 a single-use code can be paid on two invoices of the same customer', async ({ api }) => {
    test.fail(true, 'BUG-04: WELCOME10 is single use per customer, but the second payment is accepted');
    await api.applyCode(INVOICES.acme120.id, CODES.welcome10.code);
    await api.applyCode(INVOICES.acme500.id, CODES.welcome10.code);
    const first = await api.pay(INVOICES.acme120.id, 'card');
    expect(first.status()).toBe(200);

    const second = await api.pay(INVOICES.acme500.id, 'card');

    expect(second.status()).toBe(409);
  });
});

test.describe('payment', () => {
  test('charges the discounted total and returns a receipt', async ({ api }) => {
    const applied = (await (
      await api.applyCode(INVOICES.acme120.id, CODES.save25.code)
    ).json()) as ApplyCodeResult;

    const response = await api.pay(INVOICES.acme120.id, 'bank');

    expect(response.status()).toBe(200);
    const body = (await response.json()) as PayResult;
    expect(body.status).toBe('paid');
    expect(body.chargedCents).toBe(applied.totalCents);
    expect(body.receiptId).toMatch(/^RCPT-\d+$/);
  });

  test('paying twice is rejected with 409', async ({ api }) => {
    await api.pay(INVOICES.acme120.id, 'card');

    const response = await api.pay(INVOICES.acme120.id, 'card');

    expect(response.status()).toBe(409);
  });
});
