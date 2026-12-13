# Design System and Handoff

How the site looks, how the motion works, and which file to open when you
want to change something. Written after the home page redesign (December 2026).

The code is the source of truth. There is no separate token file or design
tool sync: tokens live in `src/styles/global.css` and everything else is
Tailwind classes in the components.

## Contents

- [Quick reference: where to change what](#quick-reference-where-to-change-what)
- [Principles](#principles)
- [Fonts](#fonts)
- [Type scale](#type-scale)
- [Colour](#colour)
- [Layout and spacing](#layout-and-spacing)
- [Components](#components)
- [Motion](#motion)
- [What changed in the redesign](#what-changed-in-the-redesign)
- [Not done yet](#not-done-yet)

## Quick reference: where to change what

| I want to change...                                 | Open                                | Look for                                                                 |
| --------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------ |
| The fonts                                           | `src/styles/global.css`             | `--font-sans`, `--font-label` in `@theme`                                |
| Which font files load                               | `src/layouts/Layout.astro`          | the `fonts.googleapis.com/css2?...` link                                 |
| Heading sizes, weight, letter spacing               | `src/styles/global.css`             | `@utility type-display`, `type-display-2`, `type-display-3`              |
| The small uppercase label style                     | `src/styles/global.css`             | `@utility type-label`                                                    |
| Home page copy (greeting, tagline, intro paragraph) | `src/pages/index.astro`             | the `<header>` block                                                     |
| The words in the moving band                        | `src/pages/index.astro`             | `likeToWords`, and `highlight='Learn'`                                   |
| How many recent posts show                          | `src/pages/index.astro`             | `recentPosts`                                                            |
| Social links on the home page                       | `src/pages/index.astro`             | the "LET'S CONNECT" section                                              |
| Backdrop colours                                    | `src/components/HeroBackdrop.astro` | `indigo`, `sky`, `violet`, `pink` in the fragment shader                 |
| Backdrop speed                                      | `src/components/HeroBackdrop.astro` | `SPEED` (lower is calmer)                                                |
| Backdrop shape (bigger or smaller folds)            | `src/components/HeroBackdrop.astro` | `p *= 0.72` in `main()` (lower is bigger and softer)                     |
| How strong the backdrop colour is                   | `src/components/HeroBackdrop.astro` | `tint * 0.74` (dark) and `mix(vec3(1.0), tint, 0.55)` (light)            |
| Text contrast over the backdrop                     | `src/components/HeroBackdrop.astro` | `.hero-backdrop::after` (the scrim), opacity `0.72` and `0.4`            |
| Marquee speed                                       | `src/components/WordMarquee.astro`  | `animation: word-marquee 36s` (higher is slower)                         |
| Navigation links                                    | `src/components/Navbar.astro`       | the links list                                                           |
| Footer text and links                               | `src/components/Footer.astro`       |                                                                          |
| Page background and base text colour                | `src/layouts/Layout.astro`          | the `<body>` classes                                                     |
| The accent colour                                   | search the `src` folder             | `indigo-` (see [Colour](#colour) for the pairs)                          |

## Principles

1. **Quiet by default.** One typeface, one accent colour, hairline borders
   instead of cards and shadows. Space does the grouping.
2. **Type carries the design.** Large, tight, sentence-case headings and
   small monospace labels. No uppercase headings, no gradients on text.
3. **One moving thing per screen.** The backdrop sits behind the intro and
   the word band sits below it. Nothing else animates on its own.
4. **Motion is optional.** Every ambient animation can be paused, stops for
   visitors who prefer reduced motion, and has a static fallback.
5. **Readable first.** Text over the backdrop keeps at least 4.5:1 contrast
   in both themes and on mobile.

## Fonts

| Role          | Font               | Token          | Used for                                          |
| ------------- | ------------------ | -------------- | ------------------------------------------------- |
| Base (Latin)  | Geist              | `--font-sans`  | All headings and body text                        |
| Base (Thai)   | IBM Plex Sans Thai | `--font-sans`  | Thai text. Geist has no Thai glyphs, so the browser falls through to this font |
| Label         | JetBrains Mono     | `--font-label` | Small uppercase labels: nav, dates, "More stuff"  |

Notes:

- `--font-sans` is the Tailwind default sans family, so it applies to the
  whole site, including blog pages. No `font-*` class is needed.
- Fonts load from Google Fonts in `Layout.astro` with weights 400, 500 and
  600. If you use another weight, add it to that link or the browser will
  fake it.
- To swap a font, change the family name in `global.css` **and** in the
  Google Fonts link. Keep a Thai-capable font second in the `--font-sans`
  list.

## Type scale

Use these utilities instead of one-off sizes, so pages stay consistent.

| Utility          | Size                             | Weight | Tracking | Used for                             |
| ---------------- | -------------------------------- | ------ | -------- | ------------------------------------ |
| `type-display`   | `clamp(3rem, 9.2vw, 7.5rem)`     | 500    | -0.045em | Page hero: "Hey, I'm Top.", "Let's Connect" |
| `type-display-2` | `clamp(1.875rem, 4vw, 3.25rem)`  | 500    | -0.035em | Section headings, marquee words      |
| `type-display-3` | `clamp(1.25rem, 2.2vw, 1.75rem)` | 400    | -0.02em  | Tagline under the hero               |
| `type-label`     | `0.75rem`, uppercase, mono       | 500    | 0.04em   | Nav links, dates, small links        |

Text styles that are plain Tailwind classes (no utility):

| Style        | Classes                                                                            |
| ------------ | ---------------------------------------------------------------------------------- |
| Post title   | `text-[1.25rem] leading-8 font-medium tracking-[-0.01em] md:text-[1.5rem] md:leading-9` |
| Body (small) | `text-[0.9375rem] leading-6` (`bodyClass` in `index.astro`)                        |
| Text link    | `type-label underline underline-offset-4` (`linkClass` in `index.astro`)           |

The sizes use `clamp()`, so they scale with the viewport without breakpoint
classes.

## Colour

Neutrals are Tailwind `zinc`, the accent is Tailwind `indigo`. Dark mode is
class-based (`dark` on `<html>`, set by `ThemeToggle.astro`). Always write
both halves of a pair.

| Role                       | Light        | Dark         | Classes                                                     |
| -------------------------- | ------------ | ------------ | ----------------------------------------------------------- |
| Page background            | white        | `zinc-950`   | `bg-white dark:bg-zinc-950`                                 |
| Main text, headings        | `zinc-900`   | white        | `text-zinc-900 dark:text-white`                             |
| Text on the backdrop       | `zinc-700`   | `zinc-200`   | `text-zinc-700 dark:text-zinc-200`                          |
| Secondary text, labels     | `zinc-600`   | `zinc-400`   | `text-zinc-600 dark:text-zinc-400`                          |
| Muted (inactive marquee)   | `zinc-500`   | `zinc-500`   | `text-zinc-500`                                             |
| Hairline borders           | `zinc-200`   | `zinc-800`   | `border-zinc-200 dark:border-zinc-800`                      |
| Accent: link hover         | `indigo-600` | `indigo-400` | `hover:text-indigo-600 dark:hover:text-indigo-400`          |
| Accent: small label on the backdrop | `indigo-700` | `indigo-300` | `text-indigo-700 dark:text-indigo-300`             |

Rules of thumb:

- The accent is for hover states and one small label. It is not a fill or
  a background.
- Small accent text over the backdrop uses the stronger `700 / 300` pair.
  The `600 / 400` pair dropped below 4.5:1 there on mobile.
- The backdrop has its own four colours (see [Motion](#motion)). They are
  close to Tailwind `indigo-600`, `sky-400`, `violet-500` and `pink-500`.

## Layout and spacing

- **Page shell:** `Layout.astro` wraps pages in a `max-w-4xl` column. Pass
  `fullWidth` to let a page manage its own widths. The home page does this
  so the backdrop and the word band can run edge to edge.
- **Content width:** `max-w-[70rem]` centred, for the posts list and the
  footer.
- **Reading widths:** tagline `max-w-[44rem]`, paragraphs `max-w-[32.5rem]`,
  post descriptions `max-w-[45rem]`.
- **Side padding:** `px-4`, and `md:px-10` from 768px up. The nav, sections
  and footer all use the same pair so edges line up.
- **Section rhythm:** `py-14 md:py-24` for content sections, `py-16 md:py-28`
  for the closing section, `py-10 md:py-14` for the word band.
- **Separators:** 1px `border-t` / `border-y` lines between sections and
  between list rows. No cards, no shadows, no rounded panels.
- **Breakpoint:** only `md` (768px) is used on the home page.

## Components

| Component            | File                                | Used on    | Notes                                                              |
| -------------------- | ----------------------------------- | ---------- | ------------------------------------------------------------------ |
| Navbar               | `src/components/Navbar.astro`       | every page | `h-16 md:h-20`, label-style links, no bottom border                |
| Theme toggle         | `src/components/ThemeToggle.astro`  | every page | Adds or removes `dark` on `<html>`, saved in localStorage          |
| Footer               | `src/components/Footer.astro`       | every page | Three columns with label headings                                  |
| Hero backdrop        | `src/components/HeroBackdrop.astro` | home       | Animated background plus the "Pause motion" button                 |
| Word marquee         | `src/components/WordMarquee.astro`  | home       | Props: `words: string[]`, `highlight?: string`                     |

Using the backdrop on another page: put `<HeroBackdrop />` first inside a
section that has `relative isolate`. It fills that section and sits behind
its content. Use it once per page (its script looks up a single instance).

Older animation components: `GradualSpacing.astro`, `TypingEffect.astro`
and `StaggeredFade.astro` are still used by the blog index.
`BlogCard.astro` and `RotateWords.astro` are no longer imported anywhere
and can be deleted.

## Motion

There are two ambient animations, both on the home page, and one shared
pause switch.

### 1. Hero backdrop (`HeroBackdrop.astro`)

A full-section `<canvas>` drawn by a small WebGL fragment shader. No video
file and no library.

How the picture is made, in order:

1. **Noise.** `noise()` is smooth value noise. `fbm()` adds three layers
   (octaves) of it for a cloud-like field.
2. **Domain warping.** `surface()` feeds noise into itself twice
   (`q`, then `r`, then the final value). This is what turns clouds into
   flowing folds. Time is added to the offsets, so the folds drift.
3. **Lighting.** The surface is sampled twice more, a little to the right
   and a little up, to get its slope. A fake light on that slope gives a
   soft highlight and a sense of depth.
4. **Colour.** Four colours (`indigo`, `sky`, `violet`, `pink`) are mixed
   using the warp values, so neighbouring folds get different hues.
5. **Theme.** `u_dark` picks the result: colour glowing out of near-black
   in dark mode, pastel washes on white in light mode.
6. **Dither.** A tiny amount of noise hides banding in the gradients.

CSS on top of the canvas:

- A `mask-image` fades the top and bottom edges into the page.
- `.hero-backdrop::after` is a soft scrim behind the text, so the copy
  stays readable while the edges stay vivid.
- A static CSS gradient sits underneath and shows if WebGL is unavailable
  or until the first frame is drawn. The canvas then fades in over 1.2s.

How it stays cheap:

| Measure                  | Where                       | Value                                   |
| ------------------------ | --------------------------- | --------------------------------------- |
| Low-resolution canvas    | `MAX_PIXELS`                | at most 200,000 pixels, stretched by CSS |
| Frame cap                | `FRAME_INTERVAL`            | about 30 frames per second              |
| Slow drift               | `SPEED`                     | `0.3`                                   |
| Stops off screen         | `IntersectionObserver`      | loop cancelled when the intro scrolls away |
| Stops in a hidden tab    | `visibilitychange`          |                                         |
| Low-power GPU hint       | `getContext('webgl', ...)`  | `powerPreference: 'low-power'`          |
| Context loss             | `webglcontextlost/restored` | pauses, then sets up again              |

Tuning cheat sheet:

- **Calmer or livelier:** `SPEED`.
- **Bigger, softer shapes:** lower the `0.72` in `p *= 0.72`.
- **Different colours:** the four `vec3` values. They are RGB from 0 to 1
  (divide a 0 to 255 value by 255).
- **More or less colour:** `tint * 0.74` (dark) and the `0.55` in the light
  mix. After raising either, re-check text contrast.
- **Sharper highlights:** lower the `10.0` in `pow(diffuse, 10.0)`, or
  raise `highlight * 0.14`.

### 2. Word marquee (`WordMarquee.astro`)

Pure CSS. The word list is rendered twice side by side and the track slides
left by 50% of its width over 36 seconds, then repeats. Because the second
half is identical to the first, the loop has no visible jump. The second
copy is `aria-hidden` so screen readers read the words once. It pauses
while the pointer is over it.

### 3. The pause switch and accessibility

- The **"Pause motion"** button (bottom right of the intro) sets
  `data-motion='paused'` on `<html>`. The backdrop loop reads the same
  state, and the marquee pauses through CSS
  (`[data-motion='paused'] .word-marquee-track`).
- The choice is saved in localStorage under `motion-paused` and restored on
  the next visit.
- **Reduced motion** (`prefers-reduced-motion: reduce`): the backdrop draws
  one still frame, the marquee becomes a static centred row, and the pause
  button is hidden because nothing moves.
- Both layers are decorative and hidden from assistive technology.

To make a new animation respect the switch, pause it with the same
selector:

```css
:global([data-motion='paused']) .my-animation {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .my-animation {
    animation: none;
  }
}
```

### Small transitions

Hover colour changes use `transition-colors` (150ms, Tailwind default). The
page background uses `transition-colors duration-200` for the theme switch.
There are no entrance animations and no scroll-triggered effects.

## What changed in the redesign

**Home page (`src/pages/index.astro`)** was rewritten, from about 1,180
lines to about 190:

- Before: a particle background, gradient heading text, typing and
  rotating-word effects, post cards, and several hundred lines of
  animation CSS in the page itself.
- After: four plain sections. Intro over the backdrop, the "I like to" word
  band, a list of the three newest posts, and "Let's Connect".
- Copy rewritten in a modest, still-learning voice.
- Posts now come from the shared loader `getPublishedPosts()` in
  `src/lib/posts.ts` instead of a second copy of the loading code.

**New files**

- `src/components/HeroBackdrop.astro`
- `src/components/WordMarquee.astro`
- `DESIGN_SYSTEM.md` (this file)

**Shared files (affect every page)**

- `src/styles/global.css`: font tokens and the four `type-*` utilities.
- `src/layouts/Layout.astro`: new `fullWidth` prop, new Google Fonts link
  (Geist, IBM Plex Sans Thai, JetBrains Mono; Inter, Instrument Serif and
  Prompt removed), body colours `bg-white dark:bg-zinc-950`.
- `src/components/Navbar.astro`, `Footer.astro`, `ThemeToggle.astro`:
  restyled to the new type and colours.

**Effect on other pages:** the blog index and post pages picked up the new
fonts, the near-black dark background and the new nav and footer. Their own
content (cards, gradients, blue and purple accents) is still the old style.

## Not done yet

- Blog index (`src/pages/blog/index.astro`) and post layout
  (`src/layouts/BlogPost.astro`) have not been restyled to this system.
- Wide tables and long code lines in posts make the post page scroll
  sideways on phones. This was there before the redesign.
- The backdrop has been tested in headless Chrome only. It has not been
  checked on a real phone, in Safari or in Firefox.
- `BlogCard.astro`, `RotateWords.astro` and the `framer-motion` dependency
  are unused and still in the repo.
