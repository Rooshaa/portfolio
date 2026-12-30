# Portfolio pages

- [Work / homepage](./index.html)
- [About](./about.html)
- [UI kit](./uikit/index.html)

## Shared layout

All shared typography uses the local Rules family from Porto-2, with Regular (400), Medium (500), Semibold (600), and Bold (700) weights. [The font stylesheet](./assets/fonts/rules/fonts.css) is loaded through the UI kit tokens, including the showcase's Tailwind sans stack. The intentional Lora italic title-word state remains unchanged.

[site.js](./site.js) renders the same header and contact footer on every portfolio page. [site.css](./site.css) holds shared page styling; components and design tokens come from [the UI kit](./uikit/components.css).

The footer year updates automatically, retaining the `@` prefix. On HTTP/HTTPS hosting it uses the same-origin server's `Date` response header from a non-blocking, uncached HEAD request; local previews and unavailable server dates fall back to the device clock. It updates at midnight and when returning to the tab, with no page refresh.

The shared footer has a full-width 1px Ink-200 top divider on every portfolio page, with 48px top padding on desktop and 32px on mobile. External top margin adds 87px on desktop, 64px on tablet, and 48px on mobile to separate the footer from page content without changing its internal spacing.

Page content is defined once in [pages.js](./pages.js). [page-router.js](./page-router.js) changes only the main content without reloading the document. The header, footer, and loaded assets remain mounted.

About opens with an open hero (`.about-hero`): the title on the left column and the portrait on the right, directly on the page. It uses the same `--work-inset` and `--work-column-gap` as the sections below: the home section intro (`.work-intro`, with the scroll-linked `data-scroll-ink` statement), two columns of copy under a hairline, and the archive rows. Below 720px the title stacks above the portrait; below 640px the copy becomes one column.

## Index expertise pill

[The pill background shader](./pill-shader.js) keeps Ink-50 predominant, with Brand-1-100 and Brand-2-200 currents distributed throughout the hero. Smooth, randomly seeded domain-warped fields continuously stretch, split, and merge; there are no fixed oval shapes, destination pauses, or short repeating paths. Neutral coverage varies as the fluid evolves. There is no grain/noise texture overlay. It responds gently to mouse movement, renders on every animation frame with a capped 1000px backing width, pauses offscreen/in hidden tabs, and stays static for reduced motion. Matching CSS radial gradients with 12px blur remain as a fallback when WebGL is unavailable.

The index hero imports the supplied prototype's headline, supporting copy, six expertise topics, ticked circle, and all six animated diagrams. [The hero script](./work-hero.js) cycles topics every five seconds until a visitor selects one, then retains their selection. Buttons support keyboard activation and expose their selected state; the canvas's accessible label describes the selected topic, without a visible caption underneath. The pill uses Rules and Brand 2, stacks responsively, pauses offscreen/in hidden tabs, renders static diagrams for reduced motion, and disposes its animation and observers on navigation. The existing Work section remains below it.

## Interactive portrait

The portrait gradient gently drifts back and forth on a roughly 14-second loop, using the same source-space color interpolation in WebGL and Canvas2D. Its size, geometry, and particle opacity are unchanged. The drift shares the portrait's existing offscreen/hidden-tab pause and is static for reduced motion.

About uses the UI kit Brand Gradient (`--gradient-brand`, Brand 1 #D500FF → Brand 2 #FF4D00) for highlighted title-word states. The portrait interpolates those same endpoints across its source positions in both WebGL and Canvas2D, preserving particle motion and opacity. These gradient overrides are scoped to About; Work keeps its solid Brand content accents. Shared header/footer links and mobile menu controls use solid Brand 2 (#FF4D00) on hover on both pages.

### Tablet and mobile layout

- Desktop layouts above 1100px retain their existing composition.
- Tablet (641–1100px): 32px side padding and a two-column hero with a 55:45 text/portrait split and a 24px gap. The portrait is enlarged to 143% of its column, shifted right to crop roughly 25% at the viewport edge, and lifted 32px plus 10% of its height to balance the title. The title scales from 28–38px, with 64px before the accordion heading. Compact tablet headers use the mobile Menu disclosure at 720px and below.
- Mobile (640px and below): 20px side padding, a compact logo-and-Menu header that progressively reveals navigation, a 26–32px title with tighter line spacing, 48px before the accordion heading, and a portrait capped at 420px above the title, overlapping it by 20% of the portrait height.
- Mobile accordion labels wrap naturally, icons align with their first line, and descriptions keep a matching 30px indent. Trigger rows retain generous touch targets and keyboard focus styles.
- The mobile Menu button opens a top-aligned, 48%-viewport-height panel inset 16px with 20px rounded corners, 50%-opacity Ink and 24px backdrop blur. Centered white Work/About links use 56px display typography with Medium (500) weight; LinkedIn, Contact, and location share a Body S bottom row. The Menu label changes to a top-right close icon while open; navigation, outside clicks, Escape, and viewport changes close it. Background scrolling and interaction are disabled while open, and keyboard focus stays in the menu controls. Collapsed links are inert and hidden from assistive technology. Wider tablet and desktop layouts above 720px keep their inline navigation.
- Footer content stacks below 800px; mobile uses a 28–36px headline, compact contact spacing, and a full-width LinkedIn/year row. Portrait interactions leave normal touch scrolling intact.

The particle portrait retains the default arrow cursor; its pointer, click, and keyboard interactions are unchanged.

The three expandable row labels use Medium (500), one step above Regular; their Body M descriptions remain Regular (400).

The rows are introduced by “What I'm best at”, a Body M Semibold (600) heading in Ink-950, with 96px of spacing above it to separate it from the subtitles. The list references this heading as its accessible label.

Below the rows, “I'm also exploring how AI can improve the way design teams research, ideate, and work together.” uses Body S and Ink-800, with a 24px top margin.

The rows form a single-open accordion: opening one automatically collapses the others and restores their plus icons. Clicking the open row collapses it, allowing all rows to be closed. Expansion and collapse use a fast 200ms height transition and 160ms opacity fade.

The About title uses `clamp(28px, 3.4vw, 64px)` with a 1.14 line height, `clamp(22px, 3.2vw, 36px)` below 1100px and `clamp(24px, 7.6vw, 44px)` below 720px.

After the title reveal completes, “experiences”, “shaped”, and “measured” independently roll vertically to identical duplicate labels inside content-sized clipped containers, alternating Ink and Brand. Every word has its own timer and animation; there is no single-highlight handoff or serialized sequence. Duplicates are hidden from assistive technology. The effect pauses offscreen or in hidden tabs, respects reduced motion, and is cleaned up on navigation or responsive line re-splitting.

During the initial title reveal, one randomly selected word starts in Brand. Afterward, two or all three words may remain in Brand simultaneously. Each word independently waits 1.6–4.4 seconds between its own flips and uses a freshly randomized 380–650ms power3.inOut duration; its two labels share that duration. Flips can overlap across words. The last settled Brand word waits before returning to Ink, ensuring at least one highlighted word stays visible. Incoming duplicates carry their next colors, using live UI kit tokens.

Word flips use 30% vertical overlap: the incoming label starts at 70% of the container height while the outgoing label travels up by 100%. A simultaneous crossfade keeps the overlapping labels soft and the resting word clean, with no layout shift.

“Protected” alternates between the regular title font and Google Fonts Lora Italic (400) after the title reveal, at randomized 2.4–4.8 second intervals with a subtle 180ms crossfade. Both entry pages load Lora; Georgia/serif provide fallbacks. Both styles share a fixed-size inline grid to prevent layout shifts. This independent loop pauses offscreen/while the tab is hidden, respects reduced motion, and cleans up on navigation or re-splitting.

The About title and the two copy paragraphs opt into the UI kit’s Long Text Reveal through `data-text-reveal`. Both entry pages load the shared GSAP/ScrollTrigger/SplitText dependencies and [UI kit reveal script](./uikit/text-reveal.js). Text starts hidden via CSS until SplitText has created line masks and GSAP has applied the starting transforms; `data-text-reveal-ready` then makes it visible for animation, avoiding a flash of completed text before initialization. Its existing 1.4-second slide-and-skew line animation with 0.25-second stagger runs when visible on load, and starts as the transition cover begins clearing when navigating to About, removing the extra 560ms wait. Reveal instances are reverted before replacing page content; reduced-motion preferences leave the text static, and unavailable animation dependencies restore visible text. The section intro, the rows and the portrait do not use this reveal.

“What I'm best at” lists three numbered rows in the home page’s archive style, with every description visible. Rows fade in from top to bottom through `data-fade-reveal` (700ms each, 160ms stagger).

[portrait.js](./portrait.js) renders the supplied [portrait](./assets/osh.jpg) as a WebGL 3D point cloud of roughly 8,000 circular Brand particles. A wider 35–100% opacity range derived from the source photo improves fine detail and separates light and dark areas, with gently antialiased circle edges. Photo detail and the soft bottom silhouette are also encoded through deterministic dot density. Sampling every 2 pixels increases detail; small dots relative to the enlarged canvas retain breathing room. White background pixels remain transparent. The grayscale photo and an estimated facial relief map create individual XYZ positions for the nose, cheeks, eye sockets, hair, and shoulders. This is an artistic depth estimate from one photo, not a measured 3D scan.

- **3D point cloud:** perspective camera and softly damped cursor rotation reveal the depth. Rotation follows the cursor across the entire page using viewport-normalized coordinates; particle spacing remains local to the canvas. Leaving the page or blurring the window gently returns the rotation to neutral. Page-level listeners are removed when the portrait unmounts, and touch/reduced-motion behavior is preserved.
- **Living sculpture:** the assembled portrait stays at a stable size and position while idle: no global breathing scale, shared depth oscillation, or autonomous rotation. A softly blended elliptical face-protection mask removes local waves and independent drift from the face; only hair and the outer silhouette receive small 0.025/0.01 depth waves and the continuous edge-assembly effect. Cursor-driven rotation remains interactive. Each dot stays circular and Brand-colored. Ambient animation uses elapsed time independently of the capped physics step so low frame rates do not artificially slow the edge movement.
- **Touch-and-reform:** a broad, soft cursor field (radius 0.48 world units) increases spacing between outer particles. Lateral displacement is proportional to distance from the cursor (gain 0.28), so the center stays populated rather than becoming a clear hole; depth displacement is limited to 0.025. Particles return through damped springs (stiffness 70, damping 12). The same face-protection mask preserves facial features during cursor interaction.
- **Depth ripples:** clicks/taps or Enter/Space launch an expanding depth wave over hair and the silhouette, leaving the face rigid; up to three ripples can overlap.
- **Continuous edge assembly:** particles in a 14-source-pixel band along the outer silhouette drift outward and in depth, fade away, then return to their original positions in staggered ~10.5-second cycles. Filled silhouette envelopes prevent light facial features from being mistaken for outer edges; the face-protection mask also remains active. The effect runs on the already assembled portrait without mouse input and is disabled for reduced motion. Both WebGL and Canvas2D render circular particles with the same departure/return behavior.
- **Initial display:** reloads and route mounts show the completed portrait immediately when its source is ready. There is no entrance reveal, particle ribbon, scatter/reassembly, or whole-image fade/zoom. The instruction caption and Reassemble control are removed; ongoing edge motion, page-wide perspective, gentle cursor spacing, and click/keyboard ripples remain active.

The portrait uses native WebGL without external dependencies; a canvas renderer supports browsers without WebGL. It pauses offscreen/in hidden tabs, disposes GPU resources when navigating away, recovers after WebGL context loss, and displays a still portrait for reduced-motion preferences. As the portrait scrolls away its particles lift off, spread and fade (`uDrift`), and re-form when scrolling back. It also scrolls 18% slower than the page, up to 140px. The header leaves with the same scroll timing as on the home page (`mountHeroTilt`). [The embedded source](./assets/portrait-source.js) supports canvas sampling in local-file previews too. Both entry pages initialize it, and the router cleans up/reinitializes it when switching pages.

Script order: pages, shared layout, [link interactions](./uikit/links.js), then router. Link interactions can be initialized again on newly inserted content without duplicating listeners.

## Navigation and transitions

Work, About, and registered project links use History API navigation, including browser Back/Forward and direct page loading. Each page change uses a brand-gradient wave of dots: dots grow outward from the clicked link until they join into a solid cover (620ms), then shrink away from the same point to open the new page (720ms). Browser Back/Forward starts from the center of the screen. The dots are drawn by one WebGL shader, capped at 4 million pixels, with a plain fade where WebGL is unavailable. The cover is a left-to-right gradient of the live UI kit tokens `--color-brand-600` and `--color-brand-2-600`. The solid cover holds until page content, eager/visible images, and fonts are ready. Incoming content stays still beneath the dots, and the shared header and footer remain mounted. Reduced-motion and hidden tabs skip motion but still wait for readiness.

If readiness takes more than 250ms after the incoming sweep, a centered “Loading” label appears on the gradient cover: UI kit Body S (14px), Medium (500), Ink, with no spinner or progress bar. The text gently fades in and out on a repeating 1.6-second ease-in-out cycle, and the label fades away over 180ms before the reveal starts. Reduced-motion disables the fade animation. Quick transitions never show the label. Failed page loads leave the previous page in place and show “Couldn’t load this page. Please try again.” in Ink-600 for four seconds. Image/font waits are capped at eight seconds so unavailable assets cannot trap navigation.

For future asynchronous pages, add `load: async ({ signal }) => { /* return the page HTML string */ }` to their entry in [pages.js](./pages.js). Loading starts during the incoming sweep; use the supplied AbortSignal with fetch. Page loaders have a 15-second timeout. Existing inline HTML pages work without a loader.

The file preview uses routes such as `index.html#/about` because local-file navigation cannot safely rewrite paths without a reload. HTTP hosting uses normal page paths. Contact remains an in-page jump rather than a page transition. Links to the work section scroll there over 1.6 seconds (`glideTo` in [page-router.js](./page-router.js)); scrolling, tapping or pressing a key takes over at once, and reduced motion jumps directly.

## Future project pages

Add a project entry to [pages.js](./pages.js) with a unique id, path, title, and HTML content. Copy the entry-page structure of [about.html](./about.html) and set the matching id as `data-page` on its body. Keep the `data-site-header`, main, and `data-site-footer` regions.

For pages inside a project folder, adjust stylesheet and script paths to `../site.css`, `../pages.js`, `../site.js`, `../page-router.js`, and `../uikit/…`. Shared logo and navigation URLs are resolved relative to the layout script, so Work and About links still return to the correct pages.

Add each project link to the homepage when its page is ready. Contact links jump to the shared footer; its email is a working mailto link. LinkedIn still needs the actual profile URL.
