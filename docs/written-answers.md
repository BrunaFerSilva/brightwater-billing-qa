# Part D: written answers (max 150 words each)

## 1. Why CSS-class and XPath selectors are fragile

CSS classes and XPath paths describe how the page is built, not what the user sees. A designer renames `btn-primary`, a developer wraps a button in another `div`, and the test breaks while the feature still works. That costs time on false failures and teaches the team to ignore red tests.

The fix is to select by what the user perceives: role and accessible name (`getByRole('button', { name: 'Pay invoice' })`), label (`getByLabel('Discount code')`) and visible text. They survive layout changes, and they also confirm the page is usable with a screen reader.

When no accessible locator exists, I ask the developers for a stable `data-testid` and agree that it does not change without notice. I never use a position-based selector such as `div:nth-child(3)`.

In this project I used role, label and text locators only. No CSS class or XPath appears in the Page Objects.

## 2. Release tomorrow, 4 hours left: what do I do, in order?

1. **Hour 1, align on risk.** I ask the product owner and the developers what changed and what the release must not break. I list the top risks: money, access, data loss.
2. **Hour 1 to 3, test the risk, not everything.** First I run the existing automated smoke and regression suite on the release build. Then I test by hand the changed areas and the highest risks. For a payment feature, for example: discount rules and a full payment.
3. **Hour 3, triage.** Each bug gets a severity and a recommendation. A wrong-money or security bug blocks the release. A cosmetic bug does not.
4. **Hour 4, report.** I give a clear go or no-go with the evidence: what I tested, what I did not, and the open risks. The decision is the product owner's, and it is made with this information.

## 3. AI tools: what for, and how I verified the output

I used Claude Code (Anthropic) for the project structure, the API discovery script, the first version of the Page Objects, fixtures and tests, and the drafts of the bug reports and test plan. The details are in `docs/ai-usage.md`.

I did not trust the output. I ran every test. Each bug is proven by a test marked `test.fail()`, and I confirmed that each one fails for the right reason: I removed the marker and checked that the failure message matched the bug (for example, expected 556, received 555).

The AI got things wrong along the way. The `#` in the password was read as a comment by dotenv, and the first TypeScript config was rejected by TypeScript 7. I fixed both after running the code.

The rules come only from the PO answers, and the app was treated as a black box.
