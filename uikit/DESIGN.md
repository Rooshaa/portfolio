# UI Kit Design Specification

This document records the current UI kit design values as of December 19, 2026. Sizes in pixels assume a 16px root font size.

## Source of truth

The live showcase is [index.html](./index.html). Foundation variables live in [tokens.css](./tokens.css), with semantic type classes in [typography.css](./typography.css). The showcase combines Tailwind utilities with dedicated component modules; it does **not** load [components.css](./components.css). Where the standalone stylesheet differs, those differences are documented separately below.

### Current configuration

- Buttons support text-only, right-icon, and icon-only layouts in S, M, and L.
- Neutral pill labels use core Ink (#1C2230) in every size; Outline pill labels and borders remain Ink 800.
- Long Text Reveal has only two examples: Body L and Body S. Other page text is not animated.
- Text reveal uses GSAP with a 1.4-second line animation and a 0.25-second distributed stagger.
- The latest experimental blur, 3D tilt, and spring effects are removed; the current reveal is the simpler slide-and-skew version.

## Design language

- Ink replaces pure black for text, fills, and borders.
- Brand purple is used for emphasis; branded button states use Brand 950.
- Controls have compact proportions, centered labels, and smooth state changes.
- Buttons, pills, and segmented tabs are fully rounded.
- White surfaces and ink-tinted elevations provide depth.
- Accent colors and accent pills are removed.

## 1. Colors

### Core and supporting tokens

| Token | Value | Purpose |
| --- | --- | --- |
| `--color-brand-1` | `#D500FF` | Brand 1 |
| `--color-brand-2` | `#FF4D00` | Brand 2; optional secondary palette |
| `--color-brand` | `var(--color-brand-1)` | Active brand; Brand 900 |
| `--color-brand-hover` | `var(--color-brand-950)` | Brand hover alias |
| `--color-ink` | `#1C2230` | Core ink; Ink 950 |
| `--color-bg` | `#F7F8FB` | Standalone page background endpoint |
| `--color-surface` | `#FFFFFF` | Surface |
| `--color-border` | `#E8EBF2` | Standalone border |
| `--color-muted` | `#6B7280` | Standalone muted text |

### Brand gradient

`--gradient-brand` is a left-to-right gradient from Brand 1 (`#D500FF`) to Brand 2 (`#FF4D00`): `linear-gradient(90deg, var(--color-brand-1) 0%, var(--color-brand-2) 100%)`. Use `background: var(--gradient-brand)` for gradient surfaces.

### Automatically derived ramps

Ink 50–400 mix against `--color-ink-tint` instead of pure white for a subtle blue cast. This near-white endpoint is derived entirely from core Ink: `oklch(from var(--color-ink) 98.5% calc(c * 0.25) h)`. It keeps Ink's hue, uses 25% of its chroma, and sets lightness to 98.5%. Ink 500–950 and the core Ink color remain unchanged. No separate blue core color is introduced.

Brand 1, Brand 2, and Ink ramps each have 11 steps. Brand 2 uses `--color-brand-2-50` through `--color-brand-2-950` with the same mixing percentages as Brand 1. Brand 1 remains the active brand. Never hard-code ramp shades independently of the core colors. Mixing is in **sRGB**, using CSS `color-mix()`.

| Step | Brand | Ink |
| --- | --- | --- |
| 50 | 4% core brand + 96% white | 4% core ink + 96% ink-derived tint |
| 100 | 8% core brand + 92% white | 8% core ink + 92% ink-derived tint |
| 200 | 14% core brand + 86% white | 14% core ink + 86% ink-derived tint |
| 300 | 20% core brand + 80% white | 20% core ink + 80% ink-derived tint |
| 400 | 30% core brand + 70% white | 30% core ink + 70% ink-derived tint |
| 500 | 42% core brand + 58% white | 42% core ink + 58% white |
| 600 | 56% core brand + 44% white | 56% core ink + 44% white |
| 700 | 68% core brand + 32% white | 68% core ink + 32% white |
| 800 | 80% core brand + 20% white | 80% core ink + 20% white |
| 900 | 100% core brand | 90% core ink + 10% white |
| 950 | 90% core brand + 10% core ink | 100% core ink |

Variable names follow `--color-brand-{step}` and `--color-ink-{step}`. Brand 950 is approximately `#5B03EA` with the current cores; the formula, not the rounded hex, is authoritative. Changing Ink also changes Brand 950. [colors.js](./colors.js) updates displayed core values when root style/class mutations occur.

The preview also uses Tailwind neutrals: zinc-50 `#FAFAFA`, slate-100 `#F1F5F9`, slate-200 `#E2E8F0`, slate-400 `#94A3B8`, slate-500 `#64748B`, and slate-600 `#475569`. These are fixed utility colors, not generated ink ramp tokens.

## 2. Spacing and corners

| Token | rem | px |
| --- | --- | --- |
| `--space-1` | 0.25 | 4 |
| `--space-2` | 0.5 | 8 |
| `--space-3` | 0.75 | 12 |
| `--space-4` | 1 | 16 |
| `--space-5` | 1.25 | 20 |
| `--space-6` | 1.5 | 24 |

| Radius | Value | Uses |
| --- | --- | --- |
| `--radius-sm` | 10px | Foundation small radius |
| `--radius-md` | 12px | Inputs, dropdown trigger/menu, elevation samples |
| `--radius-lg` | 16px | Cards |
| Full | 9999px Tailwind; 999px module CSS | Buttons, pills, tabs, radios |
| Other local radii | 6px / 8px | Checkbox and ramp swatches / dropdown options |

## 3. Typography

### Font family

Foundation `--font-main`:

```css
"Rules", "Helvetica Neue", Arial, sans-serif
```

Preview Tailwind sans uses the same Rules family. The shared tokens load local WOFF2 files for Regular (400), Medium (500), Semibold (600), and Bold (700) from [the font stylesheet](../assets/fonts/rules/fonts.css).

### Primitive tokens

| Font-size token suffix | rem | px |
| --- | --- | --- |
| 100 | 0.75 | 12 |
| 200 | 0.875 | 14 |
| 300 | 1 | 16 |
| 400 | 1.125 | 18 |
| 500 | 1.25 | 20 |
| 600 | 1.5 | 24 |
| 700 | 1.875 | 30 |

Font-size variables use `--font-size-{suffix}`.

| Category | Token suffix and value |
| --- | --- |
| `--font-weight-*` | regular 400; medium 500; semibold 600; bold 700 |
| `--line-height-*` | tight 1.2; normal 1.5; relaxed 1.65 |
| `--letter-spacing-*` | tight −0.02em; normal 0; wide 0.02em |

### Semantic type styles

| Class / role | Size | Line height | Weight | Tracking |
| --- | --- | --- | --- | --- |
| `.type-display-lg` | 30px | 1.2 / 36px | 700 | −0.02em |
| `.type-display-md` | 24px | 1.2 / 28.8px | 600 | −0.02em |
| `.type-display-sm` | 20px | 1.5 / 30px | 600 | 0 |
| `.type-body-lg` | 18px | 1.65 / 29.7px | 400 | 0 |
| `.type-body-md` | 16px | 1.5 / 24px | 400 | 0 |
| `.type-body-sm` | 14px | 1.5 / 21px | 400 | 0 |
| `.type-caption-md` | 14px | 1.5 / 21px | 500 | 0.02em |
| `.type-caption-sm` | 12px | 1.5 / 18px | 500 | 0.02em |

Each class applies the foundation font family and four tokens named `--type-{role}-{size}-size`, `-line-height`, `-weight`, and `-letter-spacing`.

## 4. Elevation

All layers mix core Ink with transparent in sRGB. Geometry is horizontal offset / vertical offset / blur; spread defaults to 0.

| Level | Label | Token alias | Shadow layers: geometry; ink opacity |
| --- | --- | --- | --- |
| 0 | Flat; not displayed | `--elevation-0: none` | None |
| 1 | Subtle | `--shadow-sm` | 0 / 1 / 3px; 9% |
| 2 | Raised | `--shadow-md` | 0 / 4 / 12px; 6% + 0 / 1 / 3px; 2.5% |
| 3 | Floating | `--shadow-lg` | 0 / 10 / 28px; 6.5% + 0 / 2 / 6px; 3% |
| 4 | Elevated | `--shadow-xl` | 0 / 16 / 40px; 7.5% + 0 / 3 / 9px; 3.5% |
| 5 | Overlay | `--shadow-2xl` | 0 / 20 / 48px; 7% + 0 / 4 / 12px; 3.5% |

Levels 1–5 use `--elevation-{level}` aliases. The table normalizes floating-point percentages; the exact source declarations are included in the registry below.

Elevation samples have white backgrounds, 12px corners, 16px padding, and 96px minimum height. The sample grid has 20px padding/gaps and changes from one to two columns at 640px. There is no gray sample backdrop.

**Preview card exception:** Tailwind `shadow-sm` is `0 1px 2px 0 rgb(0 0 0 / 0.05)`, not the ink-based `--shadow-sm` token.

## 5. Buttons

### Sizes

| Size | Height | Font | Weight | Horizontal padding | Line height |
| --- | --- | --- | --- | --- | --- |
| S | 28px | 12px | 600 | 10px | 16px |
| M | 36px | 14px | 600 | 14px | 20px |
| L | 44px | 15px | 600 | 18px | 22.5px |

All preview buttons have full corners and no shadow.

### Variants and states

| Variant | Default background | Default label / border | Hover |
| --- | --- | --- | --- |
| Primary | Ink | White label; no visible border | Brand 950 background; white label |
| Secondary | Brand 950 | White label; no visible border | Brand 950 background; white label |
| Tertiary | Transparent | Ink label; 1px Ink border | Transparent background; Brand 950 label and border |

Color transitions take 200ms with `cubic-bezier(0.4, 0, 0.2, 1)`. Reduced-motion disables transitions. The preview does not add hover lift. No custom disabled/loading state is defined.

### Right-icon and icon-only options

Source: [buttons.css](./buttons.css). Both options are available for Primary, Secondary, and Tertiary in S, M, and L. They inherit the same colors, rounded corners, no-shadow styling, and 200ms color transitions as text-only buttons.

Use `.ui-btn-with-icon` for a label followed by an icon, or `.ui-btn-icon-only` for an icon without a visible label. Size modifiers are `.ui-btn-icon-sm`, `.ui-btn-icon-md`, and `.ui-btn-icon-lg`; SVGs use `.ui-btn-icon`. These are layout modifiers, used with the existing button variant styles.

| Size | Icon size | Icon-to-label gap | Icon-only dimensions |
| --- | --- | --- | --- |
| S | 14px | 6px | 28 × 28px |
| M | 16px | 8px | 36 × 36px |
| L | 18px | 8px | 44 × 44px |

Right-icon buttons place the icon after the label and retain the text-only horizontal padding and typography. Icon-only buttons have zero padding, equal width and height, and centered icons. Both use inline-flex centering, no shrinking, and no label wrapping.

Icons use currentColor, a 24 × 24 viewBox, 1.75 stroke width, and rounded line caps/joins. Decorative SVGs use aria-hidden and focusable=false. Icon-only buttons require an accessible action label; showcase examples also include a title. Focus-visible uses a 2px Ink outline with a 3px offset.

The size modifiers set `--button-icon-size` and `--button-control-size`. Without a size modifier, SVG dimensions fall back to 16px and icon-only button dimensions fall back to 36px.

## 6. Pills

Source: [pills.css](./pills.css). The [UI kit showcase](./index.html) uses these shared component classes, and the [main page](../index.html) imports the same library. The main page header now uses links instead of pills.

| Size | Height | Font | Horizontal padding |
| --- | --- | --- | --- |
| XS | 20px | 10px | 8px |
| S | 24px | 11px | 10px |
| M | 28px | 12px | 12px |
| L | 32px | 12px | 14px |
| XL | 36px | 14px | 16px |
| 2XL | 40px | Inherits XL (currently 14px) | 20px |

All sizes use weight **500**, line-height **1**, full corners, inline-flex centering on both axes, no wrapping, and no flex shrinking. L keeps M's 12px font size; XL uses the next typography step, 14px, for both Outline and Neutral. Combine `.ui-pill-xl` with `.ui-pill-2xl` for the larger dimensions: the latter overrides only height and padding, so changes to XL typography automatically carry through. The UI kit showcase continues to display XS through XL.

| Variant | Background | Label | Border |
| --- | --- | --- | --- |
| Outline | Transparent | Ink 800 | 1px solid currentColor / Ink 800 |
| Neutral | Ink 50 | Ink (core / 950) | None |

Neutral labels use `var(--color-ink)` (currently `#1C2230`) for XS, S, M, L, and XL. Their backgrounds remain `var(--color-ink-50)`, with no border. Only the label color has darkened; font weight, dimensions, padding, and alignment are unchanged. Outline labels and borders continue to use `var(--color-ink-800)`.

Only Outline and Neutral are displayed. The former Brand pill is now Outline; Accent is removed.

## 7. Minimal link

Source: [links.css](./links.css), [links.js](./links.js).

- Brand 950 label; 16px font; weight 600; inherited 24px line height.
- No underline in default or hover states.
- Pointer entry runs one fast scramble: 240ms total, updates at least 30ms apart, letters/digits substituted, spaces preserved, original text progressively restored left to right.
- Width is held during scrambling to prevent layout jitter.
- Pointer leave immediately restores the original text.
- Reduced-motion skips scrambling.
- Accessible original label remains via `aria-label`; the scrambling span is hidden from assistive technology.
- Focus-visible: 2px core Brand outline, offset 4px.

## 8. Segmented tabs

Source: [tabs.css](./tabs.css), [tabs.js](./tabs.js).

| Property | Value |
| --- | --- |
| Group | White background; no border; full radius; Elevation 2 |
| Group padding / gap | 4px / 2px |
| Overall height | 40px |
| Item height / horizontal padding | 32px / 10px |
| Label | 12px; weight 500; inherited line-height 1.5 |
| Inactive / selected / hover text | Ink 800 / Ink / Ink |
| Selected indicator | Ink 50; full corners; top and bottom inset 4px |
| Indicator width | Matches selected item |
| Sliding animation | Transform and width: 240ms, cubic-bezier(0.22, 1, 0.36, 1) |
| Text transition | 240ms ease |
| Focus-visible | 2px Brand 950 outline; offset 2px |

Clicking changes the selected item smoothly. ResizeObserver keeps the indicator aligned. Reduced-motion disables transitions. The implementation uses native buttons with `aria-pressed` inside a group, not a tablist with associated tab panels.

## 9. Inputs

| Property | Value |
| --- | --- |
| Label | 12px; weight 500; slate-600; bottom margin 8px |
| Input height / width | 44px / 100% |
| Background / text | White / Ink |
| Border | 1px slate-200 |
| Radius / horizontal padding | 12px / 12px |
| Font / line height | 14px; weight 400 / 20px |
| Hover | Border becomes Ink 400 only |
| Focus | Border becomes core Brand; no ring or shadow |
| Transition | Border color 240ms, cubic-bezier(0.4, 0, 0.2, 1) |

Hover/focus do not change the background. Reduced-motion disables the transition. Placeholder styling is inherited from Tailwind's reset. No additional validation, error, or disabled design is defined.

## 10. Custom dropdown

Source: [dropdown.css](./dropdown.css), [dropdown.js](./dropdown.js). The preview does not use a native select menu.

### Trigger

| Property | Value |
| --- | --- |
| Label | Same as input label |
| Height / width | 44px / 100% |
| Background / text | White / Ink |
| Border / radius | 1px Ink 200 / 12px |
| Padding / internal gap | 12px / 12px |
| Font | 14px; weight 400 |
| Hover border | Ink 400 |
| Open / focus-visible border | Brand 950 |
| Transition | Border color 240ms ease-in-out |
| Chevron | 16px; stroke 1.75; Ink 800; right inset 12px; vertically centered |
| Chevron motion | Rotates 180° when open; 240ms ease-in-out |

The trigger has no shadow or focus glow. Hover changes only the border.

### Menu and options

| Property | Value |
| --- | --- |
| Menu background / border | White / 1px Ink 100 |
| Menu radius / shadow | 12px / Elevation 2 |
| Placement | 8px below trigger; trigger width; z-index 10 |
| Menu padding / maximum height | 4px / 240px; overflow auto |
| Option minimum height | 36px |
| Option padding | 8px vertical; 12px left; 32px right |
| Option radius / font / line height | 8px / 14px / 1.25 |
| Option text / highlighted fill | Ink / Ink 50 |
| Selected check | Ink 800; right inset 12px |

Keyboard behavior: ArrowUp/ArrowDown, Home/End, Enter/Space selection, Escape/Tab closing, and typeahead with a 600ms reset. Outside pointer interaction and focus leaving close the menu. A hidden input named `selection` stores the value; selection emits a bubbling change event.

ARIA wiring uses combobox, listbox, options, expanded, controls, active-descendant, and selected attributes. Reduced-motion disables component transitions.

## 11. Radios and checkboxes

Source: [choices.css](./choices.css). Styled native inputs preserve native selection behavior.

| Property | Value |
| --- | --- |
| Control | 20 × 20px |
| Label minimum height / gap | 36px / 10px |
| Label typography | 14px; weight 400; line-height 1.5; Ink |
| Unchecked | White background; 1.5px Ink 400 border |
| Hover | Ink border |
| Checked | Ink background and border |
| Radio corners / dot | Full / 8px white dot |
| Checkbox corners / check icon | 6px / 14px white SVG |
| Check stroke | 2.25; rounded caps and joins |
| Press feedback | Scale 0.94 |
| Focus-visible | 2px Ink outline; offset 3px |

Indicator border/background/transform transitions: 200ms ease. Radio dot scales from 0 to 1 over 220ms with `cubic-bezier(0.34, 1.56, 0.64, 1)`. Checkbox path uses pathLength 1 and animates dash offset 1 → 0 over 200ms ease. Reduced-motion disables transitions.

## 12. Showcase layout

| Element | Values |
| --- | --- |
| Body | Vertical gradient zinc-50 → slate-100; Ink text; antialiasing; base 16px / 24px, weight 400 |
| Main | Centered; width 100%; max-width 768px; padding 48px vertical, 20px horizontal |
| Page heading / subtitle | Display L / Body S; subtitle top margin 8px |
| Section | Top margin 32px; one-column grid; gap 20px |
| Cards | White; 1px slate-200 border; radius 16px; padding 20px; Tailwind shadow-sm |
| Card title | 16px; weight 600; line-height 24px |
| Description | 12px; weight 400; line-height 16px; slate-500; margin 4px top, 16px bottom |
| Core color sample | 40 × 40px; radius 12px; 1px slate-200 border |
| Core sample layout | Wrapping row; gap 24px; sample-to-label gap 12px |
| Ramp grid | 11 equal columns; gap 6px |
| Ramp swatch | Height 28px; radius 6px; 1px slate-200 border |
| Ramp labels | 10px; slate-400; centered |
| Type sample row | Columns 90px + remaining width; gap 12px |
| General control stack | Wrapping flex row; gap 12px |
| Elevation grid breakpoint | 640px: one → two columns |

## 13. Standalone stylesheet differences

[components.css](./components.css) imports the foundation and all component CSS modules, but is not loaded by the current preview. Its older local rules should not be mistaken for the preview values.

| Area | Standalone difference |
| --- | --- |
| Body / page | Gradient #FCFCFD → background token; page max-width 1080px; padding 48px 20px 64px |
| Grid / card | Grid max-width 760px; gap 20px; card uses border and ink shadow tokens; title weight 650 |
| Heading | clamp(1.75rem, 3vw, 2.4rem), weight 700 |
| Buttons | 999px radius; line-height 1.1; tracking 0.01em; 200ms ease-in-out; hover translateY(−1px), active resets |
| Pills | Uses the same shared pill module as the preview; no separate local rules |
| Input | Padding 0.72rem 0.9rem; font 0.92rem; token border; no explicit 44px height; border transition 240ms ease-in-out |
| Label | 0.84rem; weight 500; #4B5565; bottom margin 0.45rem |
| Old select | Native appearance removed; static #586477 SVG chevron, 16px, right 12px; right padding 40px; not used |
| Old choices | Legacy brand-colored choice/focus styling; not used by the preview |

The exact standalone CSS remains available in the linked stylesheet. This document records existing behavior; it does not migrate or change these rules.

## 14. Long text scroll reveal

Source: [text-reveal.css](./text-reveal.css), [text-reveal.js](./text-reveal.js). The showcase includes a Long Text Reveal section demonstrating two sizes: Body L and Body S.

### Demo typography

| Example | Class | Font size | Line height | Weight | Text color |
| --- | --- | --- | --- | --- | --- |
| Large | `.type-body-lg` | 18px | 29.7px | 400 | Ink |
| Small | `.type-body-sm` | 14px | 21px | 400 | Ink 800 |

The examples are separated by 20px. The medium example is removed from this section; the Body M foundation token remains available elsewhere.

Text reveal is opt-in only through data-text-reveal. On this page, only the two demo paragraphs carry that attribute and receive the text-reveal class; all other text remains unanimated, regardless of length. Set data-text-reveal="off" to opt out. Empty or rich-text blocks, interactive controls, live regions, and dropdown content are left unchanged.

| Property | Value |
| --- | --- |
| Engine | GSAP 3.13.0 with ScrollTrigger and SplitText, loaded from jsDelivr |
| Trigger | ScrollTrigger start: top 85% (paragraph top reaches 85% of viewport height) |
| Playback | Once per passage per page load |
| Effect | Masked line-by-line upward slide with slight skew; no opacity fade |
| Initial / final vertical offset | yPercent 100 / 0 |
| Initial / final skew | skewY 7° / 0° |
| Line duration | 1.4 seconds |
| Easing | power4.out |
| Stagger | 0.25 seconds distributed across all lines |
| Maximum total duration | 1.65 seconds |
| Transform origin | Left center |
| Colors / typography | Inherited from the original text |

SplitText groups actual rendered lines inside overflow-hidden masks and automatically re-splits when fonts load or widths change. Returning the GSAP animation from onSplit preserves animation progress during re-splitting; completed paragraphs remain revealed after resize. Line transforms do not move surrounding layout. SplitText's aria auto mode preserves the original accessible label while hiding split descendants from assistive technology.

GSAP matchMedia disables splitting and animation for reduced motion, and reverts prepared text when that preference changes. If any GSAP dependency is unavailable, original text remains visible. Include the CSS, all three pinned GSAP dependency scripts, and the deferred local script when using the effect outside the showcase. Timing is defined in the GSAP tween, not a CSS keyframe animation.

### Integration

Load the scripts in this order, as in [index.html](./index.html):

```html
<link rel="stylesheet" href="./text-reveal.css" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js" defer></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js" defer></script>
<script src="./text-reveal.js" defer></script>
```

Add `data-text-reveal` only to intended plain-text elements. The script adds `.text-reveal` during setup, SplitText generates `.text-reveal-line` elements and clipping masks, and `.is-revealed` marks completed paragraphs. No automatic long-text scanning, hover trigger, scrub, extra delay, blur, opacity fade, 3D rotation, or spring easing is used.

## 15. Exact foundation token registry

The following is the complete declaration registry from [tokens.css](./tokens.css), including semantic aliases. Prefer these variables over duplicating values in new components.

```css
:root {
  --color-brand-1: #D500FF;
  --color-brand: var(--color-brand-1);
  --color-brand-hover: var(--color-brand-950);
  --color-ink: #1c2230;

  --color-brand-50: color-mix(in srgb, var(--color-brand) 4%, white);
  --color-brand-100: color-mix(in srgb, var(--color-brand) 8%, white);
  --color-brand-200: color-mix(in srgb, var(--color-brand) 14%, white);
  --color-brand-300: color-mix(in srgb, var(--color-brand) 20%, white);
  --color-brand-400: color-mix(in srgb, var(--color-brand) 30%, white);
  --color-brand-500: color-mix(in srgb, var(--color-brand) 42%, white);
  --color-brand-600: color-mix(in srgb, var(--color-brand) 56%, white);
  --color-brand-700: color-mix(in srgb, var(--color-brand) 68%, white);
  --color-brand-800: color-mix(in srgb, var(--color-brand) 80%, white);
  --color-brand-900: var(--color-brand);
  --color-brand-950: color-mix(in srgb, var(--color-brand) 90%, var(--color-ink));

  --color-ink-tint: oklch(from var(--color-ink) 98.5% calc(c * 0.25) h);
  --color-ink-50: color-mix(in srgb, var(--color-ink) 4%, var(--color-ink-tint));
  --color-ink-100: color-mix(in srgb, var(--color-ink) 8%, var(--color-ink-tint));
  --color-ink-200: color-mix(in srgb, var(--color-ink) 14%, var(--color-ink-tint));
  --color-ink-300: color-mix(in srgb, var(--color-ink) 20%, var(--color-ink-tint));
  --color-ink-400: color-mix(in srgb, var(--color-ink) 30%, var(--color-ink-tint));
  --color-ink-500: color-mix(in srgb, var(--color-ink) 42%, white);
  --color-ink-600: color-mix(in srgb, var(--color-ink) 56%, white);
  --color-ink-700: color-mix(in srgb, var(--color-ink) 68%, white);
  --color-ink-800: color-mix(in srgb, var(--color-ink) 80%, white);
  --color-ink-900: color-mix(in srgb, var(--color-ink) 90%, white);
  --color-ink-950: var(--color-ink);

  --color-bg: #f7f8fb;
  --color-surface: #ffffff;
  --color-border: #e8ebf2;
  --color-muted: #6b7280;

  --radius-sm: 10px;
  --radius-md: 12px;
  --radius-lg: 16px;

  --shadow-sm: 0 1px 3px color-mix(in srgb, var(--color-ink) 9%, transparent);
  --shadow-md: 0 4px 12px color-mix(in srgb, var(--color-ink) 6%, transparent), 0 1px 3px color-mix(in srgb, var(--color-ink) 2.5%, transparent);
  --shadow-lg: 0 10px 28px color-mix(in srgb, var(--color-ink) 6.5%, transparent), 0 2px 6px color-mix(in srgb, var(--color-ink) 3%, transparent);
  --shadow-xl: 0 16px 40px color-mix(in srgb, var(--color-ink) 7.5%, transparent), 0 3px 9px color-mix(in srgb, var(--color-ink) 3.5000000000000004%, transparent);
  --shadow-2xl: 0 20px 48px color-mix(in srgb, var(--color-ink) 7.000000000000001%, transparent), 0 4px 12px color-mix(in srgb, var(--color-ink) 3.5000000000000004%, transparent);

  --elevation-0: none;
  --elevation-1: var(--shadow-sm);
  --elevation-2: var(--shadow-md);
  --elevation-3: var(--shadow-lg);
  --elevation-4: var(--shadow-xl);
  --elevation-5: var(--shadow-2xl);

  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;

  --font-main: "Rules", "Helvetica Neue", Arial, sans-serif;

  --font-size-100: 0.75rem;
  --font-size-200: 0.875rem;
  --font-size-300: 1rem;
  --font-size-400: 1.125rem;
  --font-size-500: 1.25rem;
  --font-size-600: 1.5rem;
  --font-size-700: 1.875rem;

  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  --line-height-tight: 1.2;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.65;

  --letter-spacing-tight: -0.02em;
  --letter-spacing-normal: 0;
  --letter-spacing-wide: 0.02em;

  --type-display-lg-size: var(--font-size-700);
  --type-display-lg-line-height: var(--line-height-tight);
  --type-display-lg-weight: var(--font-weight-bold);
  --type-display-lg-letter-spacing: var(--letter-spacing-tight);

  --type-display-md-size: var(--font-size-600);
  --type-display-md-line-height: var(--line-height-tight);
  --type-display-md-weight: var(--font-weight-semibold);
  --type-display-md-letter-spacing: var(--letter-spacing-tight);

  --type-display-sm-size: var(--font-size-500);
  --type-display-sm-line-height: var(--line-height-normal);
  --type-display-sm-weight: var(--font-weight-semibold);
  --type-display-sm-letter-spacing: var(--letter-spacing-normal);

  --type-body-lg-size: var(--font-size-400);
  --type-body-lg-line-height: var(--line-height-relaxed);
  --type-body-lg-weight: var(--font-weight-regular);
  --type-body-lg-letter-spacing: var(--letter-spacing-normal);

  --type-body-md-size: var(--font-size-300);
  --type-body-md-line-height: var(--line-height-normal);
  --type-body-md-weight: var(--font-weight-regular);
  --type-body-md-letter-spacing: var(--letter-spacing-normal);

  --type-body-sm-size: var(--font-size-200);
  --type-body-sm-line-height: var(--line-height-normal);
  --type-body-sm-weight: var(--font-weight-regular);
  --type-body-sm-letter-spacing: var(--letter-spacing-normal);

  --type-caption-md-size: var(--font-size-200);
  --type-caption-md-line-height: var(--line-height-normal);
  --type-caption-md-weight: var(--font-weight-medium);
  --type-caption-md-letter-spacing: var(--letter-spacing-wide);

  --type-caption-sm-size: var(--font-size-100);
  --type-caption-sm-line-height: var(--line-height-normal);
  --type-caption-sm-weight: var(--font-weight-medium);
  --type-caption-sm-letter-spacing: var(--letter-spacing-wide);
}
```

