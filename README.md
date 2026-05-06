# Accessibility Audit — Hacker News

[![audit](https://github.com/santiagodalmas/a11y-audit/actions/workflows/audit.yml/badge.svg)](https://github.com/santiagodalmas/a11y-audit/actions/workflows/audit.yml)

A small Playwright + axe-core suite that audits six public Hacker News
pages against **WCAG 2.0 / 2.1 A and AA**, generates a structured
markdown report, and runs daily in CI. Notable violations are written
up in [`findings/`](./findings/) as QA reports (severity, repro,
expected behavior, impact, proposed fix).

## Why I built this

The other two repos in this set
([`hn-quality-monitor`](https://github.com/santiagodalmas/hn-quality-monitor),
[`restful-booker-tests`](https://github.com/santiagodalmas/restful-booker-tests))
focus on **functional** correctness — sort order, schema, contract.
This one targets a **non-functional** axis: accessibility. Same target
(HN), same reporting style, different testing dimension.

Auditing a real, widely-used public site (rather than a deliberately-broken
demo) made the output meaningful: a single run surfaces multiple
**real, fixable** WCAG violations on a site billions of pageviews touch
each year.

## Findings

Five rules fired across the six audited pages on 2026-05-06. The four
notable ones are written up:

| Severity | Rule | Title |
|---|---|---|
| Critical | `image-alt` | [Images missing `alt` text (41 nodes)](./findings/2026-05-06-image-alt.md) |
| Critical | `label` | [Form inputs missing `<label>` association (9 nodes)](./findings/2026-05-06-form-label.md) |
| Serious | `color-contrast` | [Insufficient text color contrast (920 nodes)](./findings/2026-05-06-color-contrast.md) |
| Serious | `document-title` | [Login page renders without a `<title>`](./findings/2026-05-06-document-title.md) |

The full machine-generated report is at
[`reports/snapshot-2026-05-06.md`](./reports/snapshot-2026-05-06.md).

## Setup

```bash
npm install
npx playwright install chromium   # one-time browser download
```

## Run

```bash
npm run audit                 # headed, good for inspecting visually
npm run audit:headless        # headless, good for CI

node src/audit.js --headless --out=reports/my-snapshot.md
```

The script:

1. Visits each of six HN pages (`/`, `/newest`, `/ask`, `/show`,
   `/jobs`, `/login`).
2. Injects axe-core via [`@axe-core/playwright`](https://www.npmjs.com/package/@axe-core/playwright)
   and runs the full WCAG 2.0/2.1 A+AA rule set.
3. Aggregates violations by impact (critical / serious / moderate /
   minor), by page, and by rule.
4. Writes a markdown report to `reports/latest.md` (or wherever
   `--out=` points).
5. Exits `0` if `critical ≤ 60` and `serious ≤ 1100`, else `1`.

### Why those thresholds

The thresholds are tuned **above** the current observed counts (50
critical, 926 serious) so CI acts as a *regression detector*: it goes
red only if the target gets *worse*. Pinning to a hard zero would
permanently red-badge the project for documenting an already-bad
baseline. The findings folder records the quality state — the badge
just confirms we caught no regressions.

This mirrors the approach in
[`restful-booker-tests`](https://github.com/santiagodalmas/restful-booker-tests):
green CI for known issues, with the issues themselves documented as
findings.

## CI

The `audit` workflow runs the audit on every push, every PR, daily at
**14:00 UTC**, and on manual dispatch. The full markdown report is
uploaded as an artifact (`a11y-report`) on every run, regardless of
pass/fail, so any regression can be inspected.

## Tech

- Node.js
- [Playwright](https://playwright.dev/) (chromium)
- [axe-core](https://github.com/dequelabs/axe-core) via
  [@axe-core/playwright](https://www.npmjs.com/package/@axe-core/playwright)
- GitHub Actions (free tier)
- No test framework — script is self-contained

## Possible extensions

- Audit the comment-thread pages (`/item?id=…`) — a different layout
  with potentially different violations.
- Pair with [pa11y](https://pa11y.org/) or
  [Lighthouse](https://github.com/GoogleChrome/lighthouse-ci) for a
  cross-tool sanity check (different engines surface different issues).
- Capture a screenshot of each failing element and attach it to the
  report — a visual-evidence layer for non-technical readers.
- Auto-open a draft finding markdown when a new rule first appears in
  the report (i.e. the audit detects a *new kind* of violation, not
  just a count change).

## Related

- [`hn-quality-monitor`](https://github.com/santiagodalmas/hn-quality-monitor)
  — UI, API, and cross-layer validation against HN.
- [`restful-booker-tests`](https://github.com/santiagodalmas/restful-booker-tests)
  — Postman/Newman bug-hunt against `restful-booker.herokuapp.com`.
