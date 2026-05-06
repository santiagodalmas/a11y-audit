# Login page renders without a `<title>`

| Field            | Value                              |
|------------------|------------------------------------|
| Date             | 2026-05-06                         |
| axe-core rule    | [`document-title`](https://dequeuniversity.com/rules/axe/4.11/document-title) |
| Impact           | serious                            |
| WCAG criterion   | [2.4.2 Page Titled (Level A)](https://www.w3.org/WAI/WCAG21/Understanding/page-titled.html) |
| Pages affected   | login                              |
| Total nodes      | 1                                  |
| Status           | Open                               |

## Summary

`https://news.ycombinator.com/login` is served without a `<title>`
element in the document head. Every other audited page (`/`, `/newest`,
`/ask`, `/show`, `/jobs`) renders the standard `Hacker News` title; the
login page is the only outlier.

## Affected example

```html
<head>
  <meta name="referrer" content="origin">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="stylesheet" type="text/css" href="news.css?...">
  <link rel="shortcut icon" href="favicon.ico">
  <link rel="alternate" type="application/rss+xml" title="RSS" href="rss">
  <!-- no <title> -->
</head>
```

## Expected

Per [WCAG 2.4.2](https://www.w3.org/WAI/WCAG21/Understanding/page-titled.html):

> Web pages have titles that describe topic or purpose.

Something specific like:

```html
<title>Login | Hacker News</title>
```

## Impact

- **Screen reader users** hear "Untitled document" or the URL when the
  page loads — no context as to where they have landed.
- **Browser tabs** show a blank or fallback title, harder to scan when
  multiple tabs are open.
- **Search engines and link previews** omit a meaningful title in the
  result snippet for the login page (less of an issue here since login
  pages aren't typically shared, but still inconsistent with the rest
  of the site).

## Proposed fix

Single-line change in the login page template: add
`<title>Hacker News | Login</title>` to the `<head>`.

The fact that this is the only page without a title suggests it's an
oversight in the login template specifically rather than a site-wide
pattern — likely a quick one-line fix.
