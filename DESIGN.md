# DESIGN.md: Anu Razin KT personal site ("Reel-style studio portfolio")

Chosen by the person on 10 Dec 2026 after a viral portfolio reel. References were used for layout and
motion only (Nithin M Warrier, Podium, Agentura): never copy their text, images, logos or names.
All words, photos and thumbnails are the person's own. When the site and this file disagree, update
this file to match the person's latest choice.

## 1. Visual Theme & Atmosphere

Warm cream page with a faint dot grid and two hairline rails down the page edges. Big, plain
uppercase type in Inter Tight, mono microcopy in the corners. Scroll drives the story: a coral photo
panel opens to full screen, a dark torn-paper band lights up word by word, services take turns.
One coral footer with a giant faded name behind the cut-out photo. Confident, warm, personal.

## 2. Color Palette & Roles

| Token | Hex | Role |
|---|---|---|
| `--bg` | `#F4EFE9` | Page canvas (cream) |
| `--bg-2` | `#EDE6DD` | Soft panels |
| `--card` | `#FFFDFA` | Cards, chat |
| `--ink` | `#1D1D1B` | Text, dark band, pills |
| `--muted` | `#6B665F` | Secondary copy (4.5:1+) |
| `--faint` | `#B9B1A6` | Inactive service titles only |
| `--line` | `rgba(29,29,27,.14)` | Hairlines |
| `--coral` | `#FF6A45` | Accent: photo panel, footer, Menu pill, active numbers, signature |
| Videos | `#0E0E0D` | ODDLYX section only |

## 3. Typography Rules

- Sans: **Inter Tight** 400/500/600/700 (Google Fonts). Headings 500, uppercase, letter-spacing -.03em, line-height .95.
- Mono: **Geist Mono** 400/500 for labels, corners, chips (12px, uppercase, .06em tracking).
- Hero name `clamp(52px,8.6vw,136px)`, two lines ("Anu" / "Razin KT"). Big titles `clamp(40px,7.2vw,112px)`.

## 4. Component Stylings

- **Preloader**: cream screen, pulsing ink dot centre, percent top right, dot grows to fill, then fades. Once per session.
- **Corner chrome**: fixed mono text, name top left, Kerala IST clock top right, `mix-blend-mode:difference`.
- **Menu**: coral pill fixed bottom centre ("Menu" + two lines), opens a full-screen ink menu with a circle wipe; Escape closes.
- **Hero**: coral signature line draws, name letters rise, side labels with coral rules, coral "Curious? Have a look" pill.
- **Photo panel**: sticky; coral dotted panel opens from a rounded card to full screen, cut-out photo rises, 3 ink tags pop in, giant faded "Learning by building" drifts.
- **About band**: ink background with torn SVG edges (mask), statement words fade from 18% to full as you scroll, a white trail draws with a coral-bordered cube badge riding it, fact chips, coral Contact pill.
- **Services**: sticky; big title + 01/03 counter, numbered rows (active opens with description and tags), coral progress bar, card with coral top strip swapping visuals.
- **Ask**: chat (no AI label, answers from site text only). Floating ink "Ask about Anu" pill bottom right (icon-only on phones).
- **Projects**: 2-column hairline grid; year top, visual centre, title + category bottom, status pill, coral arrow on hover.
- **Videos**: dark grid of 4 vertical thumbnails with uppercase titles.
- **Footer**: coral dotted band, giant faded name, cut-out photo, "Let's build something / Worth learning from", outline icon buttons.
- **Pills**: 48px min height, round, ink fill, coral on hover, magnetic on desktop.

## 5. Layout Principles

- Content width 1280px, gutters `clamp(20px,4vw,56px)`; rails at `clamp(16px,3vw,40px)`.
- Sections `clamp(96px,11vw,160px)` vertical padding. Hero `100dvh`.

## 6. Depth & Elevation

Mostly flat. Hard 10px ink offset shadows on mock cards and phones; soft shadow on the services card and floating pills.

## 7. Do's and Don'ts

Do:
- Keep touch targets 44px+ and text contrast 4.5:1+.
- Respect `prefers-reduced-motion`: no loader, no smooth scroll, no scrub; show final states.
- Add any new external host to the CSP meta tag (self, Google Fonts, api.open-meteo.com).
- Use real content only; location is only "Kerala, India".

Don't:
- No other designer's logo, wording, images or name. No Skills/Education section, no school name.
- No React or build step: one HTML file plus small JS files (`js/site.js`, vendored `js/lenis.min.js`, MIT).
- Don't put `<style>` blocks at the end of body; keep them in `<head>`.

## 8. Responsive Behavior

- 1000px: notes stack, videos 2 columns.
- 900px: services card on top, project grid and repos 1 column, footer stacks.
- 700px: hero labels stack, corner chrome scrolls away, clock hidden, Ask pill icon-only, service tags hidden.
- No horizontal page scroll at 375px.
