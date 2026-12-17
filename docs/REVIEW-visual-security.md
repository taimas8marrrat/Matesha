# Review: geometry, design, security (2026-12-17)

How it was checked: every figure type drawn with edge-case numbers; each screen (Today, Library, Plan, ENT, Progress, Help, topic, quiz) at 360×740 in ru/kk/en, light and dark, run through axe-core (WCAG 2 A/AA) and a horizontal-overflow check; bottom bar at 320/360/412 px; code read for XSS, CSP, service worker and CI.

## Found and fixed
| Area | Problem | Fix |
|---|---|---|
| Geometry | Triangle "find angle x" had one fixed shape whatever the angles (40° and 40° looked like 53° and 55°) | Shape built from the given angles; labels sit inside each corner, further out for sharp angles |
| Geometry | Right triangle always 125×95: legs 5 and 12 looked almost equal | Legs drawn in their real ratio (also for the sin/cos/tg task, α stays at the top) |
| Geometry | Vector drawn as a segment with dots, no direction | Arrowhead at the end |
| Geometry | Number-line labels crowded (−6 … 6) | Smaller labels with a true minus sign |
| Design | Bottom bar: "Библиотека" cut to "Библиоте…" at 360 px | Tabs size to their label; smaller text under 340 px. No cut labels at 320/360/412 in ru/kk/en |
| Design | Active "?" tab: 48 px pill in a 40 px slot stuck out of the screen | Narrower pill for that tab |
| A11y | Answer field in a task had no label (screen readers) | aria-label "Твой ответ" |
| Security | Imported progress file: `target` (goal score) was printed into the page unchecked | Forced to a number 5–50 on load/import (CSP already blocked scripts; this closes the HTML injection) |
| CI | APK workflow: actions on moving tags | Pinned to SHAs, checkout without stored token |
| CI | Every job had Pages write and OIDC rights; actions referenced by moving tags | Read-only by default, Pages rights only in deploy; actions pinned to commit SHAs; checkout without stored token; Dependabot updates the pins monthly |

Contrast: axe found no colour-contrast failures in any language or theme.

## Checked, no change needed
- CSP meta: `default-src 'none'; script-src 'self'` — no inline scripts or eval; inline handlers blocked.
- All user/stored text goes through `esc()`; links only http(s), `rel="noopener noreferrer"`.
- Service worker: same-origin GET only, old caches cleaned, 4 s timeout.
- No secrets in the repository.

## Left
- **APK signing key is public.** `android-app/matesha-public.keystore` and its password are in the repo, so anyone can sign a fake APK that Android accepts as an update of Matesha. Fix: make a private key and put it in the repository secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` (the workflow already uses them). Note: phones with the current APK must reinstall once after the key changes.
- Grade chips in the Library scroll sideways with a hidden scrollbar; fine, but a fade at the edge would hint there are more.
- `style-src 'unsafe-inline'` stays: the 14-day chart uses inline heights.

Screenshots: docs/screens/review/.
