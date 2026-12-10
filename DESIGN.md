# DESIGN.md: Anu Razin KT personal site ("Swiss grid, playful 3D")

Chosen by the person on 10 Dec 2026. They asked for haoqi.design as a reference only (layout,
type, motion and buttons), not a copy, with their own colours: they picked a white base. All
words, photos and thumbnails are the person's own. No other designer's text, images or name.
When the site and this file disagree, update this file to match the person's latest choice.

## 1. Visual Theme & Atmosphere

An off-white page under a faint 3x3 blueprint grid with + marks at the inner crossings. Very
wide, bold uppercase headings; mono for everything small. A glossy coral 3D "A" with an
orbiting ring is the hero centrepiece, with draggable glossy stickers around it. Playful,
precise, personal. One dark band at the very end (the contact footer). Never neon, never
pastel, never "hacker".

## 2. Color Palette & Roles

| Token | Hex | Role |
|---|---|---|
| `--bg` | `#FAFAF7` | Page canvas |
| `--card` | `#ffffff` | Panels, chat, preview cards |
| `--ink` | `#121417` | Text, solid buttons, outlines |
| `--muted` | `#5d646d` | Secondary copy (4.5:1 or better) |
| `--line` | `rgba(18,20,23,.13)` | Hairline borders and row rules |
| `--grid` / `--cross` | `rgba(18,20,23,.08)` / `.38` | Grid lines / + marks |
| `--coral` | `#FF7A59` | 3D letter, typing glyphs and cursor, corner brackets, footer accent words |
| `--yellow` | `#FFD84A` | Project category tags (dark text), selection, primary-button hover |
| `--sky` | `#5EB8FF` | Arrow sticker, small accents |
| Footer band | `#121417` bg, `#FAFAF7` text | Contact section only |

## 3. Typography Rules

- Display: **TikTok Sans** (Google Fonts), weight 800, width 120 (`font-stretch:120%` plus
  `font-variation-settings:"wdth" 120`), uppercase, line-height .95, letter-spacing -.01em.
- Body and labels: **JetBrains Mono** 400/500. Long reading text (About paragraph, project
  notes) uses Inter/TikTok Sans at normal width.
- Hero name: `clamp(40px,6.4vw,104px)`, two lines, bottom left. Section titles
  `clamp(44px,8.4vw,132px)`. Nothing below 11px.

## 4. Component Stylings

- **Top bar**: wide bold wordmark left; mono WORK / ABOUT / CONTACT and a MENU button with a
  2-line icon right. Full-screen menu with numbered giant links.
- **Buttons**: square, mono uppercase with a bracket glyph, e.g. `CONTACT ME[↗]`. Hover shows a
  2px dotted box and the label decodes through random glyphs. Primary = ink fill, yellow on hover.
  Min height 44px, pressed `scale(.97)`.
- **Hero**: 3 intro cells on top (sans line, mono tagline, mono bio), three.js glossy "A"
  (`js/hero3d.js`), 4 draggable SVG stickers (pixel cursor, glossy arrow, smiley badge, star)
  that drift from the pointer, name typed out with scrambled coral glyphs and a block cursor,
  bottom bar with Kerala IST clock + Open-Meteo temperature, pointer X/Y readout, scroll ring.
- **Loader**: thin progress bar, first visit per session only.
- **About**: photo `img/cutout-hs.webp` (PNG fallback) wipes up into a frame, coral corner
  brackets snap on, 3D tilt + glare on hover, spinning "Learning by building" badge, 4 floating
  tags with scroll parallax, facts decode, scroll-driven giant marquee band below.
- **Services**: numbered index rows. Ask chat (no AI label, answers from site text only).
- **Projects**: full-width index list: yellow category tag, wide title, mono year and
  description; hover shifts the row and a preview card follows the pointer.
- **Footer**: dark band, centred giant CTA, light-speed line canvas in site colours, mono links.
- **Floating Ask button**: square ink pill bottom right, hidden on the hero and at the chat.
- **Scroll bar**: thin vertical progress bar on the right (desktop).

## 5. Layout Principles

- Content width 1280px, gutters `clamp(20px,4vw,56px)` (20px on phones).
- Section padding `clamp(88px,11vw,160px)` (72px on phones).
- Hero is `100dvh`, no section padding.

## 6. Depth & Elevation

Flat page; depth from the 3D letter, sticker drop shadows and hard 4px offset shadows on tags.

## 7. Do's and Don'ts

Do:
- Keep touch targets at least 44px and text contrast at least 4.5:1.
- Respect `prefers-reduced-motion`: no loader, typing, decode, tilt, drift, warp or marquee motion.
- Add any new external host to the CSP meta tag (now self, Google Fonts, api.open-meteo.com).
- Use real content only; location is only "Kerala, India".

Don't:
- No neon, glassmorphism or neural-network imagery. No emoji as icons.
- No other company's or designer's logo, wording or images. No Skills/Education section, no school name.
- No React or build step: one plain HTML file plus small JS files.
- Don't put `<style>` blocks at the end of body (causes a flash); keep them in `<head>`.

## 8. Responsive Behavior

- 900px: top-bar text links hide (MENU stays), About and Crux stack.
- 760px: hero shows only the bio cell, 3D letter centred, name bottom.
- 600px: tighter sections, wrapping video titles, compact chat, chips one swipeable row.
- No horizontal page scroll at 375px.

## 9. Agent Prompt Guide

- "Add a section in the style from DESIGN.md: wide uppercase title, mono label, hairline rules,
  bracket buttons, real content only."
- "Check this change against DESIGN.md: colours, 44px targets, contrast, reduced motion."
