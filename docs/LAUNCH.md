# Before launch: what only people can do

`npm run launch-check` lists what is still missing. One line per task.

## Supply facts and approvals
- Team facts: fill every `null` in `content/site.json`.
- Reviewer: approve the wording and fill `approvedBy` and `approvedOn` in `content/approvals.json`.
- After the first real values go into `content/site.json`, delete the test "no team fact has been filled in" in `tests/unit/base.test.ts`.

## Accounts and hosting
- GitHub: turn on secret scanning and Dependabot alerts (Settings, Code security).
- After the first deployment: open `/help`, and check in the network panel that the `Content-Security-Policy` header has `sha256-` values and the page has no console errors.
- After the first deployment: check that the production site shows no "Preview, not open to the public" line.

## Decide
- Heading font: Newsreader is used, because Gambetta's licence does not allow its files in a public repository (`docs/BUILD-PROGRESS.md`). Keep it, or ask Indian Type Foundry for permission.
- Hallmark `audit` skill (DESIGN.md 22): install after reading its licence, or drop that check.
