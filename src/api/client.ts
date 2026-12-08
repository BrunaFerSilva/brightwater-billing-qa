import type { APIRequestContext, APIResponse } from '@playwright/test';
import { ENDPOINTS } from './endpoints';
import type { Invoice, PaymentMethod } from './types';

/**
 * Thin typed wrapper over Playwright's request context. The session is a cookie,
 * which the request context keeps. Methods return the raw APIResponse so each test
 * asserts status and body itself.
 */
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post(ENDPOINTS.login, { data: { email, password } });
  }

  async invoices(): Promise<Invoice[]> {
    const response = await this.request.get(ENDPOINTS.invoices);
    return (await response.json()) as Invoice[];
  }

  getInvoice(id: string): Promise<APIResponse> {
    return this.request.get(ENDPOINTS.invoice(id));
  }

  applyCode(invoiceId: string, code: string): Promise<APIResponse> {
    return this.request.post(ENDPOINTS.discount(invoiceId), { data: { code } });
  }

  removeCode(invoiceId: string): Promise<APIResponse> {
    return this.request.delete(ENDPOINTS.discount(invoiceId));
  }

  pay(invoiceId: string, method: PaymentMethod): Promise<APIResponse> {
    return this.request.post(ENDPOINTS.pay(invoiceId), { data: { method } });
  }
}
