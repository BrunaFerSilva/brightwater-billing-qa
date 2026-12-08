# Part 0: PO answers (source of truth)

Numbering follows my questions. Cite as "per PO answer N" in bug reports.

1. Open and overdue invoices only. A paid invoice returns 409. Overdue is an open invoice with a due date before today. The environment date is 20/11/2026.
2. Any signed-in customer user who can pay the invoice. Usage limits are tracked per customer.
3. Not case-sensitive. Leading and trailing spaces are ignored.
4. Codes can expire. WELCOME10 is single-use per customer. Usage is tracked per customer, not per tenant.
5. Both percentage and fixed amount.
6. Minimum is checked against the original invoice amount. Percentage codes can have a cap. Total discount never exceeds 50% of the invoice and the total never goes below zero. One code per invoice.
7. No separate taxes or fees. The discount applies to the invoice amount.
8. Percentages round half up to the cent. Example: 10% of $55.55 = $5.56.
9. The code is consumed when the invoice is paid with it (card or bank), not when applied.
10. Payment failure is not simulated. The code can be removed before paying and the original total returns immediately. To replace a code, remove it and apply the new one.
11. Expired: 410 "This discount code has expired." Non-existent: 404 "This discount code does not exist." Already used or invoice paid: 409. Errors: { error: { code, message } }.
12. Priorities are up to me. Test codes: WELCOME10 (10%, min $50, single use per customer), SAVE25 ($25 fixed), BIGDEAL50 (50%, min $500, cap $100), SUMMER15 (15%, expired 30/09/2026), LOYAL5 (5%).

## Gaps (not answered, recorded as assumptions or observations)

- Status and message when the invoice is below a code minimum.
- Fixed code larger than 50% of a small invoice: capped or rejected?
- Second code on the same invoice: rejected or replaced, and with which status.
- How the 50% limit rounds on an odd number of cents.
- Endpoints: the README does not list them (found through the browser Network tab).

## Observed behaviour for the gaps (black-box exploration, not PO rules)

- Below the code minimum: 422 MIN_AMOUNT_NOT_MET, "This code requires a minimum invoice of $50.00."
- Same code twice on one invoice: 409 ONE_CODE_PER_INVOICE. A different second code is accepted and stacks (BUG-03).
- Fixed code larger than 50% of a small invoice: not capped, total can go negative (BUG-02).
- Paid invoice: 409 INVOICE_ALREADY_PAID. Unknown invoice: 404. Empty code: 400. Not signed in: 401. Invalid payment method: 400.
- Endpoints (README does not list them): POST /api/login (cookie session), GET /api/invoices, GET /api/invoices/:id, POST and DELETE /api/invoices/:id/discount, POST /api/invoices/:id/pay.
