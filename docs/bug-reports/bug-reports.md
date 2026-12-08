# Bug reports: BW-1427 discount code on invoice payment

Environment: staging build, seed data after `POST /api/test/reset`, signed in as the QA candidate user.
Each bug is proven by an automated test marked `test.fail()`: it passes while the bug exists and starts failing when it is fixed.

| ID     | Title                                                                  | Found through | Severity | Proven by                                    |
| ------ | ---------------------------------------------------------------------- | ------------- | -------- | -------------------------------------------- |
| BUG-01 | Percentage discounts are truncated, not rounded half up                | API           | Medium   | `tests/api/discount-rules.spec.ts` (2 tests) |
| BUG-02 | A fixed discount ignores the 50% limit and can make the total negative | API           | High     | `tests/api/discount-rules.spec.ts`           |
| BUG-03 | A second, different code stacks on the first one                       | API           | High     | `tests/api/discount-rules.spec.ts`           |
| BUG-04 | A single-use code can be paid on two invoices of the same customer     | API           | High     | `tests/api/discount-rules.spec.ts`           |
| BUG-05 | Removing a code leaves the old discount and total on screen            | UI            | Medium   | `tests/ui/discount-payment.spec.ts`          |
| BUG-06 | An expired code shows "does not exist" on screen                       | UI            | Low      | `tests/ui/discount-payment.spec.ts`          |

---

## BUG-01: Percentage discounts are truncated, not rounded half up

- Found through: API (also visible in the UI). Automated test: yes.
- Severity: Medium (every percentage discount can be one cent short; priority High because it affects money).
- Rule: per PO answer 8, percentages round half up to the cent. The PO example is 10% of $55.55 = $5.56.

Steps to reproduce

1. Reset the data and sign in.
2. `POST /api/invoices/INV-1004/discount` with `{"code":"WELCOME10"}` (INV-1004 is $55.55).
3. Repeat on a fresh invoice with `LOYAL5` (5%).

Expected: WELCOME10 gives 556 cents ($5.56). LOYAL5 gives 278 cents ($2.78).
Actual: WELCOME10 gives 555 cents (total 5000). LOYAL5 gives 277 cents (total 5278).
Also: `LOYAL5` on INV-1005 ($19.99) gives 99 cents; half up would be 100. Exact cases (5% of $120.00 = 600) are correct, so the value is truncated.

Evidence: response bodies `{"invoiceId":"INV-1004","code":"WELCOME10","discountCents":555,"totalCents":5000}` and `{"invoiceId":"INV-1004","code":"LOYAL5","discountCents":277,"totalCents":5278}`.

## BUG-02: A fixed discount ignores the 50% limit and can make the total negative

- Found through: API. Automated test: yes.
- Severity: High (a negative total on an invoice).
- Rule: per PO answer 6, the total discount never exceeds 50% of the invoice and the total never goes below zero.

Steps to reproduce

1. Reset the data and sign in.
2. `POST /api/invoices/INV-1006/discount` with `{"code":"SAVE25"}` (INV-1006 is $20.00).

Expected: discount of at most 1000 cents; total at least 1000.
Actual: `{"invoiceId":"INV-1006","code":"SAVE25","discountCents":2500,"totalCents":-500}`.

Not covered: what happens if this invoice is then paid (charged amount, receipt). Worth a follow-up, since the total is negative.

## BUG-03: A second, different code stacks on the first one

- Found through: API. Automated test: yes.
- Severity: High (customers can add discounts without limit, apart from the 50% rule, which is also broken, see BUG-02).
- Rule: per PO answer 6, only one code per invoice.

Steps to reproduce

1. Reset the data and sign in.
2. `POST /api/invoices/INV-1001/discount` with `{"code":"LOYAL5"}`: 200, discount 600.
3. `POST /api/invoices/INV-1001/discount` with `{"code":"SAVE25"}`.

Expected: 409 `ONE_CODE_PER_INVOICE`, as when the same code is sent twice.
Actual: 200 `{"invoiceId":"INV-1001","code":"SAVE25","discountCents":3100,"totalCents":8900}`. The discount is 600 + 2500, so both codes apply.

## BUG-04: A single-use code can be paid on two invoices of the same customer

- Found through: API. Automated test: yes.
- Severity: High (the single-use rule can be bypassed).
- Rule: per PO answers 4 and 9, WELCOME10 is single use per customer and is consumed when the invoice is paid.

Steps to reproduce

1. Reset the data and sign in.
2. Apply `WELCOME10` to INV-1001 and to INV-1002 (both Acme Corp). Both return 200.
3. `POST /api/invoices/INV-1001/pay` with `{"method":"card"}`: 200.
4. `POST /api/invoices/INV-1002/pay` with `{"method":"card"}`.

Expected: the second payment is rejected (409), because the code was already consumed by Acme Corp.
Actual: 200, `chargedCents` 45000, receipt `RCPT-0002`. Both invoices were paid with the same single-use code.

Not covered: applying `WELCOME10` to a second invoice after the first one was paid (a different order of steps).

## BUG-05: Removing a code leaves the old discount and total on screen

- Found through: UI. Automated test: yes (UI).
- Severity: Medium (the API is correct, but the customer sees a wrong total before paying).
- Rule: per PO answer 10, after removing a code the original total returns immediately in the API and the UI.

Steps to reproduce

1. Reset the data, sign in and open INV-1001 ($120.00).
2. Apply `SAVE25`: the screen shows "Discount (SAVE25): -$25.00" and "Total: $95.00".
3. Click "Remove code".

Expected: the discount line disappears and the total is "Total: $120.00".
Actual: the message says "Discount code removed.", the discount line stays and the total stays at "Total: $95.00" (checked for 7 seconds). `DELETE /api/invoices/INV-1001/discount` returns the original total (12000), so the problem is in the screen. Reloading the page was not tested.

## BUG-06: An expired code shows "does not exist" on screen

- Found through: UI. Automated test: yes (UI).
- Severity: Low (wrong message; the code is correctly rejected).
- Rule: per PO answer 11, an expired code shows "This discount code has expired." (410).

Steps to reproduce

1. Reset the data, sign in and open INV-1001.
2. Enter `SUMMER15` and click "Apply".

Expected: "This discount code has expired."
Actual: "This discount code does not exist."
Evidence: the screen sends `POST /api/invoices/INV-1004/discount` with `{"code":"SUMMER15"}` and receives `410 {"error":{"code":"CODE_EXPIRED","message":"This discount code has expired."}}`, but displays the 404 message. The API is correct; the screen maps the response to the wrong text.
