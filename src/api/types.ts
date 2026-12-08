/** Error format confirmed by the PO (answer 11): { error: { code, message } }. */
export interface ApiErrorBody {
  error: { code: string; message: string };
}

export type InvoiceStatus = 'open' | 'overdue' | 'paid';
export type PaymentMethod = 'card' | 'bank';

export interface Invoice {
  id: string;
  customer: string;
  amountCents: number;
  currency: string;
  status: InvoiceStatus;
  dueDate: string;
  lines: { description: string; amountCents: number }[];
  appliedCode: string | null;
  discountCents: number;
  totalCents: number;
}

export interface ApplyCodeResult {
  invoiceId: string;
  code: string;
  discountCents: number;
  totalCents: number;
}

export interface PayResult {
  invoiceId: string;
  status: InvoiceStatus;
  chargedCents: number;
  receiptId: string;
}
