/**
 * Business rules, copied from the PO answers in docs/po-answers.md.
 * The PO is the only source of truth: do not add rules that are not written there.
 * Money is handled in integer cents to avoid floating point surprises.
 */

export interface CodeRule {
  code: string;
  kind: 'percent' | 'fixed';
  /** Percent (e.g. 10) or fixed amount in cents (e.g. 2500). */
  value: number;
  minInvoiceCents?: number;
  capCents?: number;
  singleUsePerCustomer?: boolean;
  expired?: boolean;
}

export const CODES = {
  welcome10: { code: 'WELCOME10', kind: 'percent', value: 10, minInvoiceCents: 5_000, singleUsePerCustomer: true },
  save25: { code: 'SAVE25', kind: 'fixed', value: 2_500 },
  bigdeal50: { code: 'BIGDEAL50', kind: 'percent', value: 50, minInvoiceCents: 50_000, capCents: 10_000 },
  summer15: { code: 'SUMMER15', kind: 'percent', value: 15, expired: true },
  loyal5: { code: 'LOYAL5', kind: 'percent', value: 5 },
} as const satisfies Record<string, CodeRule>;

export const NONEXISTENT_CODE = 'NOPE-DOES-NOT-EXIST';

/** Messages and statuses given by the PO (answer 11). */
export const EXPECTED_ERRORS = {
  expired: { status: 410, code: 'CODE_EXPIRED', message: 'This discount code has expired.' },
  notFound: { status: 404, code: 'CODE_NOT_FOUND', message: 'This discount code does not exist.' },
  alreadyPaid: { status: 409, code: 'INVOICE_ALREADY_PAID' },
  belowMinimum: { status: 422, code: 'MIN_AMOUNT_NOT_MET', message: 'This code requires a minimum invoice of $50.00.' }, // observed, not given by the PO
  onePerInvoice: { status: 409, code: 'ONE_CODE_PER_INVOICE' },
} as const;

export interface ExpectedResult {
  discountCents: number;
  totalCents: number;
}

/**
 * Test oracle for valid codes. Rules (PO answers 5 to 8):
 * - percent discounts round half up to the cent
 * - a per-code cap applies when defined
 * - total discount never exceeds 50% of the invoice; total never goes below zero
 *
 * Returns undefined when the invoice is below the code's minimum, because the PO
 * did not define the status or message for that case (see docs/po-answers.md, gaps).
 *
 * Open question: how the 50% limit rounds on an odd number of cents. Floor is used here;
 * avoid invoice amounts that make this matter, or record the observed behaviour.
 */
export function expectedDiscount(rule: CodeRule, invoiceCents: number): ExpectedResult | undefined {
  if (rule.minInvoiceCents !== undefined && invoiceCents < rule.minInvoiceCents) {
    return undefined;
  }

  let discount =
    rule.kind === 'percent' ? Math.floor((invoiceCents * rule.value + 50) / 100) : rule.value;

  if (rule.capCents !== undefined) discount = Math.min(discount, rule.capCents);
  discount = Math.min(discount, Math.floor(invoiceCents / 2));

  return { discountCents: discount, totalCents: invoiceCents - discount };
}


