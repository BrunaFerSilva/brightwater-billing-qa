import type { APIRequestContext, APIResponse } from '@playwright/test';
import { ENDPOINTS } from './endpoints';
import type { PaymentMethod } from './types';

export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  login(email: string, password: string): Promise<APIResponse> {
    return this.request.post(ENDPOINTS.login, { data: { email, password } });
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
