# Brightwater Billing Portal: BW-1427 discount code tests

Playwright + TypeScript tests (API and UI) for the discount code on invoice payment.

## Run

    npm install
    npm run install:browsers   # once, for the UI tests
    npm test                   # all tests (copies .env.example to .env on first run)
    npm run test:api           # API only
    npm run test:ui            # UI only
    npm run report             # open the HTML report

Configuration comes from .env (BASE_URL, QA_EMAIL, QA_PASSWORD); see .env.example.

## Structure

- src/api: typed API client and endpoint paths.
- src/pages: Page Objects (roles and labels, no CSS classes or XPath).
- src/fixtures: cleanState (reset before each test), api (signed-in client), page fixtures.
- src/data/discount-rules.ts: PO rules and a cents-based oracle for expected totals.
- tests/api, tests/ui: specs. docs/: test plan, PO answers, bug reports, written answers.

## Design decisions

- Serial run (workers: 1): the reset endpoint is global, so parallel tests would wipe each other's data. Every test resets first.
- Warm-up in global-setup.ts: staging sleeps when idle; one long-timeout request wakes it before the first test.
- No retries: a retry can hide a flaky test.
- Money in cents: avoids floating point errors in the expected values.
- test.fail() marks a confirmed bug: the test passes while the bug exists and starts failing when it is fixed, so the marker is then removed.
- Below the code minimum the app answers 422. The PO did not define this, so it is recorded as observed behaviour in docs/po-answers.md.

## Status

All 26 tests (API and UI) pass against the staging URL. Seven of them document the six confirmed bugs with test.fail(): they pass while the bug exists and start failing when it is fixed (see docs/bug-reports/bug-reports.md). BUG-01 has two tests, one per rounding case.

Deliverables are in docs/: test plan, PO answers, bug reports, written answers and AI usage note.

To run the UI tests with Microsoft Edge instead of the downloaded Chromium, set BROWSER_CHANNEL=msedge.
