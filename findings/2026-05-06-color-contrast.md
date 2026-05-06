# Insufficient text color contrast (920 nodes)

| Field            | Value                              |
|------------------|------------------------------------|
| Date             | 2026-05-06                         |
| axe-core rule    | [`color-contrast`](https://dequeuniversity.com/rules/axe/4.11/color-contrast) |
| Impact           | serious                            |
| WCAG criterion   | [1.4.3 Contrast (Minimum) (Level AA)](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html) |
| Pages affected   | homepage, newest, ask, show, jobs  |
| Total nodes      | 920                                |
| Status           | Open                               |

## Summary

By far the largest single class of violation: 920 text nodes across
five HN list-pages render below the 4.5:1 contrast ratio required by
WCAG 2.1 AA for normal text. Most are the small "subtext" lines under
each story (`.subtext` — author, time, comment count, vote/hide
controls), which use a light grey on a beige background (`#828282` on
`#f6f6ef`) yielding a contrast ratio around **3.8:1**.

## Affected example

```html
<span class="subtext">
  <span class="score" id="score_...">123 points</span> by
  <a href="user?id=..." class="hnuser">someone</a>
  <span class="age" title="..."><a href="...">5 hours ago</a></span> |
  <a href="hide?...">hide</a> |
  <a href="item?id=...">42&nbsp;comments</a>
</span>
```

CSS (computed): `color: #828282; background: #f6f6ef;` — contrast 3.8:1
versus the required 4.5:1.

## Expected

Per [WCAG 1.4.3](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html):

> The visual presentation of text and images of text has a contrast
> ratio of at least 4.5:1 [...]

Large text (≥18pt or ≥14pt bold) needs only 3:1, but HN's subtext is
small body text and falls under the 4.5:1 rule.

## Impact

- **Users with low vision** (~3-4% of the population at WCAG 2.1 AA
  difficulty) cannot read story metadata reliably. Since the metadata
  includes the comment count and timing — primary navigational signals
  — the impact is functional, not cosmetic.
- The story title itself meets contrast (black on beige), but everything
  used to *triage* the feed (recency, popularity, source) is harder to
  read.

## Proposed fix

Darken the `.subtext` color to `#6b6b6b` or `#666666`. Quick
verification:

```text
#828282 on #f6f6ef  →  3.81:1   (FAIL AA)
#6f6f6f on #f6f6ef  →  4.59:1   (PASS AA)
#666666 on #f6f6ef  →  5.10:1   (PASS AA, with safety margin)
```

A single CSS change closes the vast majority of the 920 nodes flagged
here. The visual change is barely perceptible — the text is still
clearly secondary — but assistive feedback improves dramatically.
