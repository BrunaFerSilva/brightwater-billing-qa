# Test plan: BW-1427 discount code on invoice payment

Rules come from the PO answers (docs/po-answers.md). Where the PO was silent, I record an assumption.

## Objective and scope

Check that a customer can apply a discount code to an open or overdue invoice, see the correct total, and pay it, and that the money rules are enforced: minimum, cap, 50% limit, zero floor, rounding, one code per invoice, single use per customer, consumption on payment.
In scope: apply, remove, pay (card and bank) and the error messages, through the UI and the API. Out of scope: creating codes and managing invoices.

## Risks (highest first)

1. Wrong money: discount, rounding, cap, 50% limit, negative total.
2. A code used more than the rules allow: stacked codes, single-use code reused, code consumed without payment.
3. The API and the UI disagree (wrong total or message on screen).
4. Wrong status or message for rejected codes (expired, unknown, paid, below minimum).
5. Access: a signed-out user applying codes.

## Approach by level

| Level              | What                                                                                                                                                                                                                        | Why                                                                                              |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| API (automated)    | Each code against invoices chosen for the rule they hit: exact amounts, cap, 50% limit, rounding, minimum, expiry, paid and overdue, case and spaces, remove, one code per invoice, single use, payment and double payment. | The rules have many combinations, and API tests are fast and exact. Money is checked in cents.   |
| UI (automated)     | Few tests: sign in, happy path to payment, expired, unknown and below-minimum messages, remove code.                                                                                                                        | The UI confirms the flow and the text the customer sees. The combinations are not repeated here. |
| Manual exploratory | Double click on Pay, back button after paying, mobile layout, keyboard use, long or special characters in the code.                                                                                                         | These need judgement and change often, so automation costs more than it returns.                 |

## What I automate first, and why

First the API money rules (rounding, 50% limit, stacking, single use), because they carry the financial risk and run in seconds. Then the UI happy path, as the smoke test of the whole flow.

## Deliberately not tested

- Taxes and fees: they do not exist (PO answer 7).
- Payment failure: it is not simulated (PO answer 10). Risk left open: a code consumed without a successful payment.
- Attempt limits, accessibility and mobile as automated tests: no requirement was given.
- Concurrency, load and other customers' users: only one login is available.

## Data and environment

Staging sleeps when idle and resets its data on wake-up. A global setup wakes it up, and every test calls the reset endpoint, so tests do not depend on each other. The reset is global, so the suite runs serially. Tests use fixed seed invoices, each picked for one rule.

## Assumptions

- Below the minimum: rejected with 422 (observed, not defined by the PO).
- A second code on an invoice should be rejected with 409, like the same code twice.
- A fixed code above 50% of the invoice should be limited to 50%.

## Exit criteria

All automated tests pass or are marked as a known bug. Open bugs are in docs/bug-reports (6 found, 3 high). I would not release with BUG-02, BUG-03 or BUG-04 open, because they break money rules.
