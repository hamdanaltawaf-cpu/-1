# Batch 7 — Contrast & Accessibility QA (Nutqo)

Computed with the WCAG 2.x relative-luminance formula over the Nutqo palette
(BRAND-SPEC.md). Thresholds: AA text ≥ 4.5:1, AA large/UI ≥ 3:1.

## Text pairs — all pass AA

| Pair | Ratio | Verdict |
| --- | --- | --- |
| Lapis `#3B4FD9` on paper `#F6F7FC` | 5.94:1 | AA ✅ |
| Lapis on white | 6.35:1 | AA ✅ |
| White on Lapis (primary button) | 6.35:1 | AA ✅ |
| `#2E3FB4` on white | 8.45:1 | AA ✅ |
| Ink `#17203F` on paper / white | 14.93 / 15.97:1 | AA ✅ |
| Muted `#5B6482` on paper / white | 5.47 / 5.85:1 | AA ✅ |
| Ink on coral bg `#FFEDE7` (translated text) | 14.09:1 | AA ✅ |
| Mint fg `#0E5A45` on mint `#CFF1E4` (saved) | 6.76:1 | AA ✅ |
| Error `#A62440` on white | 7.12:1 | AA ✅ |
| Dark fg `#EEF0FA` on `#0E1430` / `#17203F` | 15.91 / 14.06:1 | AA ✅ |
| Dark muted `#A3ABCB` on bg / surface | 7.96 / 7.03:1 | AA ✅ |
| Dark action `#7C8CFF` on bg / surface | 6.07 / 5.36:1 | AA ✅ |
| Dark fg on coral-dark bg `#3A2530` | 12.43:1 | AA ✅ |

## Checked and resolved

- **White on coral `#FF7A59` = 2.57:1 (fail)** — forbidden by spec; verified no
  CSS pairs white text with the coral token. Coral is bar/background only, and
  translated text on it is ink (14.09:1). Coral bar itself (2.26:1 vs its bg)
  is a non-text indicator and never the sole signal: translated blocks also
  differ by position, background tint and the bilingual layout.
- **White glyph on dark action `#7C8CFF` = 2.98:1 (fail)** — found in the popup
  `.selection-preview-icon` badge. Fixed in batch 7: dark mode keeps the badge
  on `#3B4FD9` (6.35:1). Primary buttons in both themes use the
  `#3B4FD9 → #2E3FB4` gradient with white text (≥ 6.35:1).
- Leftover pink shadows `rgba(233,50,103,…)` on the popup translate button
  replaced with lapis `rgba(59,79,217,…)`.

## Structural checks

- RTL/LTR: brand surfaces use logical properties (`border-inline-start`,
  `padding-inline-start`, `margin-inline-*`); covered by
  `tests/rtlUiSurfaces.test.ts`.
- Skins: the 12 user-selectable interface skins and translation-display
  presets are user choices and were left untouched by the rebrand; covered by
  `tests/interfaceSkinReadability.test.ts` / `interfaceAppearance`.
- Focus visibility: `:focus-visible` outlines retained on popup, settings and
  document surfaces (lapis outline, 2–3px with offset).
