# Form inputs missing `<label>` association

| Field            | Value                              |
|------------------|------------------------------------|
| Date             | 2026-05-06                         |
| axe-core rule    | [`label`](https://dequeuniversity.com/rules/axe/4.11/label) |
| Impact           | critical                           |
| WCAG criterion   | [1.3.1 Info and Relationships (Level A)](https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html), [3.3.2 Labels or Instructions (Level A)](https://www.w3.org/WAI/WCAG21/Understanding/labels-or-instructions.html) |
| Pages affected   | homepage, newest, ask, show, jobs, login |
| Total nodes      | 9                                  |
| Status           | Open                               |

## Summary

Several form inputs across HN have no programmatically associated
label — neither a wrapping `<label>`, a `for=`/`id=` pairing, nor an
`aria-label`/`aria-labelledby` attribute. Screen readers announce these
as bare "edit text" with no indication of what value the user is
expected to enter.

## Affected example

The login form (most-visited unlabelled input on the site):

```html
<form action="login" method="post">
  <input type="hidden" name="goto" value="news">
  <table>
    <tr><td>username:</td><td><input type="text" name="acct" size="20" autocorrect="off" spellcheck="false" autocapitalize="off" autofocus="true"></td></tr>
    <tr><td>password:</td><td><input type="password" name="pw" size="20"></td></tr>
  </table>
  <input type="submit" value="login">
</form>
```

The visual cue ("username:" in an adjacent `<td>`) is positioned next
to the input but has no programmatic relationship to it.

## Expected

Per [WCAG 1.3.1](https://www.w3.org/WAI/WCAG21/Understanding/info-and-relationships.html)
and [3.3.2](https://www.w3.org/WAI/WCAG21/Understanding/labels-or-instructions.html),
every input that accepts user data must have a programmatically
discoverable label. Acceptable approaches:

```html
<!-- Option A: wrap -->
<label>username: <input name="acct" /></label>

<!-- Option B: for/id -->
<label for="login-acct">username:</label>
<input id="login-acct" name="acct" />

<!-- Option C: aria-label -->
<input name="acct" aria-label="username" />
```

## Impact

- **Screen reader users** trying to log in hear: *"edit text … edit
  text protected"* with no indication of which field is which. They
  can usually recover by exploring the prior table cell, but it's a
  cognitive cost on every visit.
- **Voice control users** ("click username") cannot target the field
  by its visible label.
- **Autofill** signal to browsers/password managers is weakened —
  HN already mitigates with `name="acct"`/`name="pw"`, which are common
  enough that most password managers infer correctly, but the
  programmatic label is the primary signal.

## Proposed fix

Add `for=`/`id=` pairs to the login form's labels (Option B above).
For the hidden `goto` input, axe-core does not flag hidden inputs;
this is specifically about visible interactive controls.
