# AI usage

Tool: Claude Code (Anthropic). The app was treated as a black box. The rules come only from the PO answers (docs/po-answers.md).

| What I asked                                     | What I did with the answer                                                          | How I verified it                                                                                                  |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Project skeleton: config, fixtures, Page Objects | Kept it and adapted it to the real page                                             | `npx tsc --noEmit` passes; no fixed waits, no hardcoded credentials or URLs                                        |
| Discover the real API endpoints                  | Used a temporary Playwright script that recorded the network calls, then deleted it | Compared the endpoints and responses with what the UI sends                                                        |
| API and UI tests for the discount rules          | Kept them; money is checked in cents with an oracle function                        | Ran the suite; for each bug I removed `test.fail()` and read the failure (for example, expected 556, received 555) |
| Drafts of the bug reports and the test plan      | Rewrote them in my own words                                                        | Each bug has a reproducible call or steps and an automated test                                                    |

Where it ran: against the real staging URL. All 26 tests pass, and the 6 bugs reproduce there.

Rejected or corrected AI output:

- dotenv read the `#` in the password as a comment, so every test failed at login. I put the value in quotes.
- The first `tsconfig.json` used a module setting that TypeScript 7 removed. I changed it to `nodenext`.
- The UI showed "does not exist" for an expired code. I did not change the test to match the screen: I reported BUG-06, because the API returns 410 with the right message.
