/** Seed invoices restored by POST /api/test/reset. Amounts in cents. */
export const INVOICES = {
  acme120: { id: 'INV-1001', customer: 'Acme Corp', amountCents: 12_000 },
  acme500: { id: 'INV-1002', customer: 'Acme Corp', amountCents: 50_000 },
  globex5555: { id: 'INV-1004', customer: 'Globex', amountCents: 5_555 },
  initech1999: { id: 'INV-1005', customer: 'Initech', amountCents: 1_999 },
  initech20: { id: 'INV-1006', customer: 'Initech', amountCents: 2_000 },
  hooli750: { id: 'INV-1009', customer: 'Hooli', amountCents: 75_000 },
  overdueGlobex1200: { id: 'INV-1003', customer: 'Globex', amountCents: 120_000 },
  paidStark2000: { id: 'INV-1011', customer: 'Stark Ind.', amountCents: 200_000 },
} as const;
