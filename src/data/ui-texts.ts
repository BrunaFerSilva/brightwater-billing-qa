export function formatMoney(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export const UI_TEXT = {
  codeApplied: 'Discount code applied.',
  codeRemoved: 'Discount code removed.',
  paymentReceived: 'Payment received.',
  discountLine: (code: string, discountCents: number) =>
    `Discount (${code}): -${formatMoney(discountCents)}`,
  totalLine: (totalCents: number) => `Total: ${formatMoney(totalCents)}`,
} as const;
