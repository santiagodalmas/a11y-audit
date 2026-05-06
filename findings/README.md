# Findings

WCAG 2.1 AA accessibility violations observed in the daily audit of
Hacker News. Each finding follows the format in
[`_template.md`](./_template.md).

The full machine-generated audit (every rule × node × page) lives in
[`../reports/`](../reports/). The files here are *curated* — only
violations notable enough for a write-up land here, with a stated WCAG
criterion, an affected example, and a proposed fix.

## Open findings

| Severity | axe-core rule | Title |
|---|---|---|
| Critical | `image-alt` | [Images missing `alt` text](./2026-05-06-image-alt.md) |
| Critical | `label` | [Form inputs missing `<label>` association](./2026-05-06-form-label.md) |
| Serious | `color-contrast` | [Insufficient text color contrast (920 nodes)](./2026-05-06-color-contrast.md) |
| Serious | `document-title` | [Login page renders without a `<title>`](./2026-05-06-document-title.md) |

## Note on severity

axe-core's `impact` field maps roughly to:

- **critical** — blocks assistive-tech users from completing core tasks
  (no alt on a functional image, missing label on a form field).
- **serious** — significantly impedes the experience but doesn't fully
  block (low contrast, missing landmarks, missing page title).
- **moderate** / **minor** — quality issues, best-practice deviations.

For a public, widely-used site, both **critical** and **serious**
findings are worth fixing. The volume of color-contrast violations
(920) is the most striking single number in this audit but
collapses to roughly *two CSS color values* — a small fix surface for
a large user-impact win.
