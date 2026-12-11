# SEER UI KIT

**English** · [中文](README.md)

A dark dashboard-style, zero-dependency static UI layer: near-black ground, low-luminance neon glow, monospaced numeric readouts.
Split into four layers — **tokens → components → motion → runtime** — so a new page can reproduce the same visual language by pulling in only what it needs.

**Live preview**: [style manual](https://hwk1984.github.io/seer-ui/seer-kit-demo.html) · [landing page](https://hwk1984.github.io/seer-ui/) · [Releases](https://github.com/hwk1984/seer-ui/releases)

```
seer-ui/
├── seer-tokens.css     Design tokens (color / type / radius / spacing / glow / easing)
├── seer-ui.css         Component layer (layout, headings, tables, badges, panels, controls…)
├── seer-motion.css     Motion layer (glow, hover ring, flip, breathing dot, reveal, fallback)
├── seer-ui.js          Interaction runtime (canvas DPR, unit highlighting, flip, checklist, wiring, tooltip)
├── seer-ui.all.css     Import everything (@import of the three CSS files above)
├── seer-kit-demo.html  Style manual / self-check page — open it to see every component and animation
├── README.en.md        This file
└── README.md           中文说明
```

Everything is a **static zero-dependency file**: view the [style manual](https://hwk1984.github.io/seer-ui/seer-kit-demo.html) online, or download the repo and double-click `seer-kit-demo.html` to preview offline (all paths are relative — no local server needed).

---

## Quick start

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <link rel="stylesheet" href="seer-ui/seer-tokens.css">
  <link rel="stylesheet" href="seer-ui/seer-ui.css">
  <link rel="stylesheet" href="seer-ui/seer-motion.css">
</head>
<body class="seer-body">

  <div class="seer-topbar" data-seer="nav">
    <div class="seer-brand"><b>SEER</b><span>Subtitle</span></div>
    <nav class="seer-nav">
      <a href="#s1">Section one</a>
      <a href="#s2">Section two</a>
    </nav>
  </div>

  <main class="seer-main">
    <section class="seer-section" id="s1">
      <div class="seer-sec-head">
        <span class="seer-sec-num">01</span>
        <h2 class="seer-h2">Heading</h2>
      </div>
      <p class="seer-sec-sub">Sub-heading. Dimension words such as ms and % get colored automatically.</p>
    </section>
  </main>

  <script src="seer-ui/seer-ui.js"></script>
</body>
</html>
```

`seer-ui.js` runs `SeerUI.autoInit()` on DOMContentLoaded: it scans `data-seer="nav|flip|check|seg|highlight"`, wires up flip cards and checklists, applies unit highlighting, and takes over resize-driven redraws.
To keep the whole page out of the highlighting pass, add `data-no-unit` to `<body>`.

---

## 1. Tokens (seer-tokens.css)

### Semantic colors

| Token | Value | Role |
|---|---|---|
| `--seer-green` | `#3dffa2` | Primary accent: pass / healthy / primary data |
| `--seer-cyan` | `#57d6ff` | Secondary accent: formulas / structure / supporting highlights |
| `--seer-amber` | `#ffc45e` | Notice: watch out / to be confirmed |
| `--seer-red` | `#ff6b8a` | Alert: abnormal / needs action |
| `--seer-violet` | `#a78bfa` | Unit label color 01 |
| `--seer-pink` | `#f472b6` | Unit label color 02 |
| `--seer-coral` | `#ff8f6b` | Unit label color 03 |
| `--seer-blue` | `#8ab4ff` | Unit label color 04 |
| `--seer-slate` | `#9fb8b2` | Unit label color 05 |

> The last five are **unit label colors**: they only tell different dimension labels apart and carry no semantics. Badges expose eight color slots (`.seer-unit--dbfs … --ms`); the slot names are placeholders, and the number-to-color mapping is fixed — swapping the label text does not change the palette.

### Surfaces and text

`--seer-bg` `#05080a` · `--seer-panel` `#0b1417` · `--seer-panel-2` `#091013` ·
`--seer-canvas-bg` `#060b0d` · `--seer-line` `#16262b` ·
`--seer-text` `#d9e8e4` · `--seer-muted` `#7c948e` · `--seer-faint` `#5f7f77`

### Motion rhythm

`--seer-dur-fast` 150ms · `--seer-dur` 220ms · `--seer-dur-slow` 550ms
`--seer-ease` `cubic-bezier(.2,.7,.2,1)` · `--seer-lift` `-3px` · `--seer-pulse-dur` 2.6s

### RGB components

When you need the same hue at a different opacity, use the component tokens:

```css
background: rgba(var(--seer-green-rgb), .07);   /* → rgba(61,255,162,.07) */
```

### Legacy aliases

The end of the file keeps short aliases (`--green` `--line` `--mono` `--sans` …) so that older markup — including inline `style="color:var(--green)"` — keeps working without edits.
**New code should use `--seer-*`.**

---

## 2. Components (seer-ui.css)

| Class | Description |
|---|---|
| `.seer-body` | Page root: three radial glows plus base typography |
| `.seer-topbar` `.seer-brand` `.seer-nav` | Sticky top bar (frosted glass, pill links, scroll-spy highlight) |
| `.seer-main` `.seer-section` `.seer-hero` | Content shell / section / hero |
| `.seer-eyebrow` | Eyebrow pill with a breathing `i` dot |
| `.seer-h1` `.seer-h2` `.seer-sec-num` | Heading scale; `<em>` picks up the green glow |
| `.seer-lead` `.seer-sec-sub` `.seer-note` | Lead paragraph / section sub-heading / footnote |
| `.seer-panel` `.seer-panel--tight` | Panel card (faint green halo on hover) |
| `.seer-table-wrap` `.seer-table` | Table wrapper plus table itself |
| `.seer-chip--g/c/a/r` | Four-level verdict chips |
| `.seer-canvas` | Canvas: height overrides via `--seer-canvas-h` (260px default) |
| `.seer-legend` `.lg/.lc/.la/.lr` | Legend; each color maps to one line |
| `.seer-lab-grid` `--even` `--wide` | Chart-left / controls-right two-column; collapses below 880px |
| `.seer-ctrl` `.seer-seg` `.seer-range` | Control block / segmented group / range slider |
| `.seer-readout` + `.row.good/.warn/.bad/.cy` | Monospaced readout box in four state colors |
| `.seer-status-grid` `.seer-mock` `.seer-mrow` `.seer-detail` | Status panel plus detail pane |
| `.seer-verdict-grid` `.seer-verdict` `.formula` | Verdict card plus formula strip |
| `.seer-flip` `-inner` `-front` `-back` | 3D flip card (height overrides via `--seer-flip-h`) |
| `.seer-checklist` `.box` `.txt` | Checkable list |
| `.seer-flow-svg` | SVG flow diagram (green strokes get a drop-shadow automatically) |
| `.seer-unit--dbfs/dbtp/db/lufs/pct/rho/hz/ms` | Unit color badges |
| `.seer-unit-table` `.seer-unit-cell` `.seer-unit-desc` | Unit legend grid (table semantics, grid layout) |
| `.seer-lissa-guide` `.seer-lg-item` `.seer-lissa-rules` | Trajectory figures (five parameter steps) |
| `.seer-fig-cell` | Figure cell inside a table |
| `.seer-pop-wrap` `.seer-pop` | Hover tooltip (30% opacity plus frosted glass) |
| `.seer-footer` | Footer |
| `.seer-stack` `.seer-row-flex` `.seer-mono` `.seer-muted` `.seer-mt` `.seer-mb` | Utilities |

### State classes

| Class | Effect |
|---|---|
| `.is-on` | Selected state (panel row / table row / segmented button) |
| `.is-done` | Checklist item checked |
| `.is-flipped` | Flip card turned over |
| `.is-active` | Current section in the nav |
| `.is-pending` / `.is-in` | Before / after the reveal animation |
| `.is-show` | Tooltip visible |

> `.seer-unit` also accepts the short alias `.u` (`.seer-unit, .u { … }`), but modifiers must be written `--seer-unit--dbfs`.

### Design rules

1. **Class selectors only**: nothing depends on private page ids, so the same styles can be reused across pages and positions.
2. **Fixed dimensions are variables**: flip-card height `--seer-flip-h`, canvas height `--seer-canvas-h`, and legend card width are all overridable by the page.
3. **Everything is prefixed `seer-`**: no collisions with the host page.

---

## 3. Motion (seer-motion.css)

| # | Name | Implementation |
|---|---|---|
| 1 | Breathing indicator | `@keyframes seer-pulse` over 2.6s, 6px → 16px + 32px double halo |
| 2 | Hover lift + diffuse ring | `translateY(-3px)` + wide-blur `::before` and tight-blur `::after` |
| 3 | Three-layer halo | Three stacked `box-shadow` bands (near / mid / far) colored by `--uc` |
| 4 | 3D flip | `rotateY(180deg)` over 550ms with `preserve-3d` and `backface-visibility` |
| 5 | Panel / card halo transition | `box-shadow` over 220ms |
| 6 | Selected row inner glow | `inset` glow plus a 2px green edge on the left |
| 7 | Text glow on badges, buttons, readouts | Same-hue `text-shadow` |
| 8 | Reveal rise | `@keyframes seer-rise` with `[data-seer-reveal]` and `data-seer-delay="1..6"` |
| 9 | Sweep bar | `@keyframes seer-sweep` on `.seer-sweeping` (loading / processing) |
| 10 | Degradation | `@media (prefers-reduced-motion: reduce)`: lift and sweep off, transition duration zero, final state only |

The ring color comes from `--uc` on the element (an `"r,g,b"` triple):

```html
<div class="seer-unit-cell" style="--uc:87,214,255"> … </div>
```

---

## 4. Runtime (seer-ui.js)

Everything hangs off `window.SeerUI`: no dependencies, ES5 syntax, plain `<script src>`.

### Canvas

```js
const { ctx, w, h } = SeerUI.fit(canvas);      // DPR scaling plus size cache (no reset when unchanged)
SeerUI.glow(ctx, '#3dffa2', 10);               // turn the glow on
SeerUI.noGlow(ctx);
SeerUI.hLine(ctx, x0, x1, y, color, dash, width);
SeerUI.polyline(ctx, [{x,y}, …], color, width, dash);
SeerUI.dot(ctx, x, y, r, color, blur);
SeerUI.lissajousPoints(rho, cx, cy, R, steps);   // rho ranges −1 → +1; closer to ±1 gives a straighter line
SeerUI.onRedraw(drawFn);                       // register a redraw, called on resize (120ms throttle)
SeerUI.redrawAll();
```

### Numbers and tokens

```js
SeerUI.fmtDb(-2.43);        // "−2.43" (true minus sign, not an ASCII hyphen)
SeerUI.fmtDb(-Infinity);    // "−∞"
SeerUI.fmtSigned(0.66);     // "+0.66"
SeerUI.token('--seer-green', '#3dffa2');   // read a CSS token into JS
```

### Unit highlighting

```js
SeerUI.highlight(document.body);
// Custom: only the dimensions you care about, with your own class prefix
SeerUI.highlight(el, {
  regex: /\b(ms|%)\b/g,
  classFor: m => (m === 'ms' ? 'ms' : 'pct'),
  baseClass: 'seer-unit'
});
```

Skipped automatically: `script/style/title/pre/code/textarea/input`, SVG text, existing `.seer-unit`,
the inside of `.seer-unit-table`, and any container with `data-no-unit`. It is **idempotent** — repeated calls never nest.

### Components

```js
SeerUI.initNav(scope);                     // scroll-spy nav (IntersectionObserver)
SeerUI.initFlip(scope);                    // 3D flip cards, keyboard accessible
SeerUI.initChecklist(scope);               // checkable lists
SeerUI.initSeg(scope);                     // segmented groups, emits seer:seg
SeerUI.setSeg(group, value);               // sync the selected state manually (no event)
SeerUI.bindRange(input, (v, raw) => {});   // range binding, fires once immediately
SeerUI.initTableRows('#table', row => {}); // table row interaction
SeerUI.setTableRow(table, key, 'data-key');// select a row by key
SeerUI.hoverBand(canvas, popEl, (x, y) => ({ y, text }) || null, { tolerance: 10 });
SeerUI.reveal(scope);                      // reveal animation
```

### Status panel in one call

```js
SeerUI.initMock(mockEl, detailEl, [
  { key: 'Metric B', value: '−2.13', tone: '',
    title: 'Metric B', meaning: 'Peak estimated with 4x resampling.',
    judge: 'The cap is usually −1.0.' }
], { defaultIndex: 1 });
```

`tone` accepts `''` / `'is-red'` / `'is-amber'`.

### data-\* auto-init

| Attribute | Equivalent call |
|---|---|
| `data-seer="nav"` | `initNav` |
| `data-seer="flip"` | `initFlip` |
| `data-seer="check"` | `initChecklist` |
| `data-seer="seg"` | `initSeg` |
| `data-seer="highlight"` | `highlight` |
| `data-seer-reveal` | `reveal` (`data-seer-reveal="fade"` for a plain fade) |
| `data-seer-delay="1..6"` | Staggered reveal delay |

---

## 5. Notes

1. **Load order is fixed**: tokens → ui → motion. `seer-ui.all.css` already `@import`s them in that order, but it serializes requests — production pages should link the three files directly.
2. **Canvas size belongs to CSS**: `.seer-canvas` uses `width:100%` plus `--seer-canvas-h`; `SeerUI.fit()` only handles DPR scaling, so never set `width`/`height` attributes on the canvas.
3. **Under `prefers-reduced-motion`**: the breathing dot and sweep stop, flip cards jump straight to the back, and `SeerUI.reducedMotion` is `true` — rAF animations should stop accordingly (the demo shows how).
4. **Unit highlighting is a destructive DOM operation**: it wraps text nodes. Add `data-no-unit` to containers whose text must stay intact, or set the attribute on `<body>` before `autoInit` and call `highlight` on specific regions yourself.
5. **No build step, no CDN, no network requests**: everything works offline. Fonts use the system stack (Inter / PingFang SC / Microsoft YaHei when present, otherwise `system-ui`).