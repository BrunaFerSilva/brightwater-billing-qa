import { expect, type Locator, type Page } from '@playwright/test';

/** Invoice detail screen with the discount code field (BW-1427). No CSS classes: roles, labels and texts. */
export class InvoicePage {
  readonly codeInput: Locator;
  readonly applyButton: Locator;
  readonly removeButton: Locator;
  readonly paymentMethod: Locator;
  readonly payButton: Locator;
  readonly message: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly total: Locator;
  readonly cookieConsent: Locator;

  constructor(private readonly page: Page) {
    this.codeInput = page.getByLabel('Discount code');
    this.applyButton = page.getByRole('button', { name: 'Apply' });
    this.removeButton = page.getByRole('button', { name: 'Remove code' });
    this.paymentMethod = page.getByLabel('Payment method');
    this.payButton = page.getByRole('button', { name: 'Pay invoice' });
    this.message = page.getByRole('status');
    this.subtotal = page.getByText(/^Subtotal:/);
    this.discount = page.getByText(/^Discount \(/);
    this.total = page.getByText(/^Total:/);
    this.cookieConsent = page.getByRole('button', { name: 'Accept cookies' });
  }

  async open(invoiceId: string): Promise<void> {
    await this.page.goto(`/invoices/${invoiceId}`);
    await expect(this.page.getByRole('heading', { name: `Invoice ${invoiceId}` })).toBeVisible();
    if (await this.cookieConsent.isVisible()) await this.cookieConsent.click();
  }

  async applyCode(code: string): Promise<void> {
    await this.codeInput.fill(code);
    await this.applyButton.click();
  }

  async removeCode(): Promise<void> {
    await this.removeButton.click();
  }

  async pay(method: 'Card' | 'Bank transfer'): Promise<void> {
    await this.paymentMethod.selectOption({ label: method });
    await this.payButton.click();
  }
}
