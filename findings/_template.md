# [Specific WCAG violation title]

| Field            | Value                              |
|------------------|------------------------------------|
| Date             | YYYY-MM-DD                         |
| axe-core rule    | `rule-id`                          |
| Impact           | critical / serious / moderate / minor |
| WCAG criterion   | e.g. 1.1.1 Non-text Content (Level A) |
| Pages affected   | homepage, newest, ...              |
| Total nodes      | N                                  |
| Status           | Open / Investigating / Mitigated / Closed |

## Summary

One paragraph. What was observed, on which surface(s), and why it matters.

## Steps to reproduce

```bash
npm run audit:headless
# or open the snapshot report at reports/snapshot-YYYY-MM-DD.md
```

## Affected example

A representative failing element:

```html
<!-- page: /, selector: ... -->
<offending markup>
```

## Expected

The required behavior per [WCAG ###](link).

## Impact

Who is affected: screen reader users, keyboard-only users, users with low
vision, users with cognitive disabilities, etc. What they experience.

## Proposed fix

Concrete change to the markup or CSS.
