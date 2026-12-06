---
name: "Rantai Kata"
description: "A tactile, playful editorial design system for a bilingual (IND/ENG) word transition game with crisp alabaster surfaces, burnt sienna ink accents, and chunky letter tiles."
---

## Overview

Rantai Kata is a calm, bilingual word-transition puzzle game designed for Indonesian and English players who enjoy unhurried, tactile brainteasers. The visual identity blends warm editorial print craft with chunky, physical letter-tile playfulness: crisp alabaster paper surfaces, burnt sienna primary actions, ochre gold highlights, and crisp 2px ink borders with subtle offset solid shadows.

## Colors

The palette pairs a crisp alabaster surface (`#F8F9FA`) with a rich burnt sienna primary (`#973311` / `#B84A27` container) and an ochre gold secondary (`#7F5700` / `#FDBA45` container). Deep charcoal ink (`#191C1D`) anchors typography and tactile tile borders.

- **Primary (Burnt Sienna):** Drives primary CTAs, active selections, and key interactive states.
- **Secondary (Ochre Gold):** Highlights letter-count badges, example transition arrows, and playful accents.
- **Tertiary (Deep Teal):** Reserved for language indicators and secondary informational tags.

```yaml
colors:
  accent: "#D99B26"
  success: "#1F6E43"
  on-success: "#FFFFFF"
  light:
    primary: "#973311"
    on-primary: "#FFFFFF"
    primary-container: "#B84A27"
    on-primary-container: "#FFECE7"
    secondary: "#7F5700"
    on-secondary: "#FFFFFF"
    secondary-container: "#FDBA45"
    on-secondary-container: "#432C00"
    tertiary: "#005C7A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#00769B"
    on-tertiary-container: "#E1F3FF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F8F9FA"
    on-background: "#191C1D"
    surface: "#F8F9FA"
    surface-dim: "#D9DADB"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F4F5"
    surface-container: "#EDEEEF"
    surface-container-high: "#E7E8E9"
    surface-container-highest: "#E1E3E4"
    on-surface: "#191C1D"
    surface-variant: "#FCDCD3"
    on-surface-variant: "#57423C"
    outline: "#8B716A"
    outline-variant: "#DEC0B8"
    ink-border: "#191C1D"
  dark:
    primary: "#FFB59F"
    on-primary: "#5E1600"
    primary-container: "#B84A27"
    on-primary-container: "#FFECE7"
    secondary: "#FDBA45"
    on-secondary: "#432C00"
    secondary-container: "#C08508"
    on-secondary-container: "#342100"
    tertiary: "#7DD1FA"
    on-tertiary: "#003547"
    tertiary-container: "#00769B"
    on-tertiary-container: "#E1F3FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111415"
    on-background: "#E1E3E4"
    surface: "#111415"
    surface-dim: "#111415"
    surface-bright: "#373A3B"
    surface-container-lowest: "#0C0F10"
    surface-container-low: "#191C1D"
    surface-container: "#1D2021"
    surface-container-high: "#282A2B"
    surface-container-highest: "#323536"
    on-surface: "#E1E3E4"
    surface-variant: "#57423C"
    on-surface-variant: "#DEC0B8"
    outline: "#A68B83"
    outline-variant: "#57423C"
    ink-border: "#E1E3E4"
```

## Typography

**Bricolage Grotesque** brings expressive, playful character to display titles and section headings. **Inter** handles all functional UI copy, descriptions, and rules with high legibility. **Space Mono** is dedicated to letter tiles, word-length numerals, and step counters so every character aligns on a crisp monospace grid.

```yaml
typography:
  display-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 46px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-tile:
    fontFamily: "Space Mono"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0.5px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.25px
```

## Layout & Spacing

A fluid single-column container on mobile (`max-w-md`, 16px–20px horizontal padding) expands into a centered, airy setup canvas on desktop (`max-w-3xl`, 32px padding) with generous vertical breathing room. All spacing follows a strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 20px
```

## Elevation & Depth

Hierarchy relies on **chunky ink borders and crisp offset solid shadows** rather than soft diffused blurs. Interactive cards, letter tiles, and primary buttons sit on a `2px` solid `#191C1D` border with a `0 4px 0 #191C1D` bottom lip (`shadow-[0_4px_0_0_#191C1D]`), pressing down cleanly on active state. Secondary containers use tonal surface steps (`surface-container-low`) with subtle `1.5px` outlines.

## Shapes

The shape language is chunky and tactile: `16px` (`md`) for individual letter tiles and length-selector cards, `28px` (`xl`) for main setup panels and modals, and `9999px` (`full`) for the IND/ENG segmented toggle and primary action pills.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and tactile. Pressing a letter tile or length card translates the element down by `2px` in `80ms` to match its solid bottom-lip shadow. Switching languages updates the sample word ladder with a quick `150ms` opacity and vertical settle.

```yaml
motion:
  tile-press:
    duration: 80ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
```

## Voice & Content Strategy

- **Tone of voice:** Friendly, relaxed, and encouraging—never rushed or punishing. Avoid timer anxiety or aggressive streak language.
- **Capitalisation:** Sentence case for headings, helper text, and buttons; uppercase monospace (`PLAY`, `THUS`, `KATA`, `BUKU`) for letter tiles and language codes (`IND`, `ENG`).
- **Terminology:** Use "word transition" or "rantai kata", "letters" / "huruf", and "steps" / "langkah".
- **Action labels:** Clear verb phrases like "Start Puzzle" / "Mulai Bermain" and "How to Play" / "Cara Bermain".

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
