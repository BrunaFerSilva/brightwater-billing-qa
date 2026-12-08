export interface CodeRule {
  code: string;
  kind: 'percent' | 'fixed';
  value: number;
  minInvoiceCents?: number;
  capCents?: number;
  singleUsePerCustomer?: boolean;
  expired?: boolean;
}

export const CODES = {
  welcome10: {
    code: 'WELCOME10',
    kind: 'percent',
    value: 10,
    minInvoiceCents: 5_000,
    singleUsePerCustomer: true,
  },
  save25: { code: 'SAVE25', kind: 'fixed', value: 2_500 },
  bigdeal50: {
    code: 'BIGDEAL50',
    kind: 'percent',
    value: 50,
    minInvoiceCents: 50_000,
    capCents: 10_000,
  },
  summer15: { code: 'SUMMER15', kind: 'percent', value: 15, expired: true },
  loyal5: { code: 'LOYAL5', kind: 'percent', value: 5 },
} as const satisfies Record<string, CodeRule>;

export const NONEXISTENT_CODE = 'NOPE-DOES-NOT-EXIST';

export const EXPECTED_ERRORS = {
  expired: { status: 410, code: 'CODE_EXPIRED', message: 'This discount code has expired.' },
  notFound: { status: 404, code: 'CODE_NOT_FOUND', message: 'This discount code does not exist.' },
  alreadyPaid: { status: 409, code: 'INVOICE_ALREADY_PAID' },
  belowMinimum: {
    status: 422,
    code: 'MIN_AMOUNT_NOT_MET',
    message: 'This code requires a minimum invoice of $50.00.',
  },
  onePerInvoice: { status: 409, code: 'ONE_CODE_PER_INVOICE' },
} as const;

export interface ExpectedResult {
  discountCents: number;
  totalCents: number;
}

function percentRoundedHalfUp(cents: number, percent: number): number {
  return Math.floor((cents * percent + 50) / 100);
}

export function expectedDiscount(rule: CodeRule, invoiceCents: number): ExpectedResult | undefined {
  const belowMinimum = rule.minInvoiceCents !== undefined && invoiceCents < rule.minInvoiceCents;
  if (belowMinimum) return undefined;

  const baseDiscount =
    rule.kind === 'percent' ? percentRoundedHalfUp(invoiceCents, rule.value) : rule.value;
  const cappedDiscount = Math.min(baseDiscount, rule.capCents ?? baseDiscount);
  const halfOfInvoice = Math.floor(invoiceCents / 2);
  const discountCents = Math.min(cappedDiscount, halfOfInvoice);

  return { discountCents, totalCents: invoiceCents - discountCents };
}

export function appliedDiscount(rule: CodeRule, invoiceCents: number): ExpectedResult {
  const result = expectedDiscount(rule, invoiceCents);
  if (!result)
    throw new Error(`${rule.code} does not apply to an invoice of ${invoiceCents} cents`);
  return result;
}
