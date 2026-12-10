# DESIGN.md: Anu Razin KT personal site ("Dark studio, big-type portfolio")

Chosen by the person on 9 Dec 2026. They picked the "Dark studio" mood from
[awesome-claude-design](https://github.com/VoltAgent/awesome-claude-design) and then approved a
big-type portfolio layout (giant 3D name, head-and-shoulders cut-out portrait, scroll-reveal About, white
Services list, stacking project cards). All words, photos and thumbnails are the person's own.
No other brand's logo, name or copy. When the site and this file disagree, update this file to
match the person's latest choice.

## 1. Visual Theme & Atmosphere

A near-black canvas with very large, heavy uppercase type in a cool steel gradient. The person's
cut-out portrait stands in front of the giant name and follows the pointer slightly. One white
Services section breaks the dark like a sheet of paper. Colour is rare: the steel gradient on
headings and the purple-to-orange gradient on the "Contact me" pill. Calm, confident, personal.
Never neon, never "hacker", never pastel.

## 2. Color Palette & Roles

| Token | Hex | Role |
|---|---|---|
| `--bg` | `#0c0c0c` | Page canvas, cards |
| `--soft` | `#111111` | Alternate sections, Ask panel |
| `--card` | `#141414` | Inner panels, chips, inputs |
| `--line` | `#d7e2ea2e` | Hairline borders on dark |
| `--ink` | `#d7e2ea` | Body text and card outlines on dark |
| `--muted` | `#9aa5ae` | Secondary copy (4.5:1 on dark) |
| Heading gradient | `#646973` to `#bbccd7` (top to bottom) | `.grad` big headings |
| Contact pill | `linear-gradient(123deg,#18011f 7%,#b600a8 37%,#7621b0 72%,#be4c00 100%)` | The one main action, white text, white outline |
| Services sheet | `#ffffff` bg, `#0c0c0c` text, 1px `#0c0c0c26` rules | Services list and Ask chat |
| Status | green `#59d499`, blue `#57c1ff`, red `#ff6161` | Checker results, stepper, focus |

Hero pixel liquid: `data-bg="#0c0c0c"`, grey palette `#0c0c0c,#121417,#1c2026,#2a3038,#3a434d`.

## 3. Typography Rules

- Display and body: **Kanit** (Google Fonts, 300/400/500/600/800/900).
- Labels and code: **IBM Plex Mono** 13px.
- Hero name: Kanit 900, `clamp(56px, 16.5vw, 260px)`, uppercase, line-height .95, one line.
- Section titles (`.big`): Kanit 900, `clamp(3rem, 12vw, 160px)`, uppercase, centred.
- Other h2: Kanit 800, `clamp(34px, 5vw, 64px)`, uppercase.
- Body: Kanit 300, 15 to 20px, line-height 1.55. Never below 12px.

## 4. Component Stylings

- **Hero**: grey pixel liquid behind, nav links on top (uppercase, spaced), giant gradient name
  tilted back in 3D (rotateX 16deg, stacked 1px drop-shadows for thick edges, soft shadow under),
  tagline bottom left, "Contact me" pill bottom right. Portrait `img/cutout-hs.webp` (PNG
  fallback) is a tight head-and-shoulders cut-out like the person's old profile crop (they chose
  it 10 Dec); it stands in front of the name, edges fade out, fades up on load. On fine pointers
  it drifts up to 40px x / 30px y toward the pointer while the name tilts the opposite way.
- **Ask button**: floating "Ask about Anu" pill bottom right (dark, hairline border, green dot), hidden on the hero and while the chat is on screen; it scrolls to the chat and focuses the input. Not labelled "AI": answers come from site text, no AI model.
- No thumbnail marquee under the hero (removed 10 Dec: person said it looked unprofessional).
- **About**: giant gradient "About me", paragraph whose words light up one by one on scroll.
- **Services**: white sheet with large rounded top corners; numbered rows (tabular 01/02/03,
  fixed width), uppercase h3, short paragraph; Ask chat sits inside it.
- **Projects**: stacking sticky cards, 2px `--ink` outline, radius up to 60px, each scales down
  slightly as the next covers it. Plain stacked cards at 800px and below.
- **Buttons**: pill `999px`, min-height 48px, pressed `scale(.97)`.
- **Focus**: 2px visible outline, 3px offset.

## 5. Layout Principles

- Content width 1280px, gutters `clamp(20px, 5vw, 80px)`.
- Section padding `clamp(72px, 9vw, 128px)`; spacing on a 4/8 scale.
- The hero has no section padding (its nav must sit at the top).

## 6. Depth & Elevation

Flat. Depth comes from the portrait over the name, the white sheet over the dark, and cards
stacking over each other. No drop shadows.

## 7. Do's and Don'ts

Do:
- Keep one gradient "Contact me" pill as the main action per view.
- Keep touch targets at least 44px and text contrast at least 4.5:1.
- Respect `prefers-reduced-motion`: no portrait drift, name tilt, word reveal or card scaling.
- Add any new external host to the CSP meta tag (now self + Google Fonts only).
- Use real content only; location is only "Kerala, India".

Don't:
- No light/pastel "Jasper" look (rejected), no white + single blue.
- No neon, glassmorphism or neural-network imagery. No emoji as icons.
- No other company's logo, wording or demo images. No Skills/Education section, no school name.
- No React or build step: one plain HTML file plus small JS files.
- Don't put `<style>` blocks at the end of body (causes a flash); keep them in `<head>`.

## 8. Responsive Behavior

- 800px: project cards stop stacking. 640px: portrait sits just under the nav over the name,
  tagline and pill stack centred under it, hero height fits its content. 600px: Ask chips become one swipeable row.
- No horizontal page scroll at 375px. Hero name stays on one line.

## 9. Agent Prompt Guide

- "Add a section in the style from DESIGN.md: giant gradient Kanit title, dark canvas, hairline
  borders, real content only."
- "Build this in plain HTML/CSS/JS using DESIGN.md tokens; keep it dark except the Services sheet."
- "Check this change against DESIGN.md: colours, 44px targets, contrast, reduced motion."
