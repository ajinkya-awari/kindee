# KinDee Design

Everything visual for KinDee. **Codex: attach the images, not the PDFs** — it reads images much better.

## The app mockups (start here)

![App mockups](pitch-deck-images/slide-05.png)

[`pitch-deck-images/slide-05.png`](pitch-deck-images/slide-05.png) — the 4 screens: **Home score**, **Swap card**, **Ask the agent**, **Add manually**.

Give it to Codex:
- Terminal: `codex -i docs/kindee/design/pitch-deck-images/slide-05.png`
- VS Code: drag the PNG into the Codex chat box

## Files

| File | What it is |
|---|---|
| [DESIGN-SUMMARY.md](DESIGN-SUMMARY.md) | Text summary: look, screens, architecture, score, swaps, MVP scope, open mismatches |
| [pitch-deck-images/](pitch-deck-images/) `slide-01…06.png` | The 6-slide pitch deck as images (05 = app mockups) |
| [brief-images/](brief-images/) `page-01…13.png` | The product & visual implementation brief, pages 1–13 as images |
| [pitch-deck-and-app-mockups.pdf](pitch-deck-and-app-mockups.pdf) | Original pitch deck PDF |
| [product-and-visual-implementation-brief.pdf](product-and-visual-implementation-brief.pdf) | Original 30-page brief (pages 14–30 = original spec appendix) |
| [../event/](../event/) | SEA Bridge track brief slides + our 27 Nov meeting notes |

Useful brief pages: 02 architecture · 05 logging · 06 reliability rules · 08–09 score · 10–11 swaps · 12 MVP scope.

## Colour tokens (approximate — sampled from the rendered slides)

```css
:root {
  --cream: #F7F3EC;        /* page background */
  --card: #FFFFFF;         /* phone/card surface */
  --ink: #1C2A21;          /* phone frame, dark text */
  --ink-soft: #2B372F;     /* dark slide background */
  --accent: #C15E2C;       /* buttons: Add a meal, Swap it */
  --accent-bright: #E98C5D;/* "Better" headline accent */
  --good-bg: #E5F0E8;      /* green chips: Swap idea, +4 to your score */
}
```
Check against the images and adjust — anti-aliasing can shift sampled colours slightly.
