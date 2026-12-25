# Offline Componentized Figma Design Kit

[English](./README.md) | [简体中文](./README.zh-CN.md)

This directory contains the synchronized, offline-ready Figma design kit for `@tile-ui/theme-zimadesign`. All files are generated deterministically from the theme SCSS and SVG icon sources via `pnpm docs:build` and verified by `pnpm test:docs`.

## Contents

| Asset | Path | Purpose |
| --- | --- | --- |
| W3C Design Tokens (DTCG) | [`../tokens/zimadesign.tokens.json`](../tokens/zimadesign.tokens.json) | Canonical token interchange for tooling, docs, and Tokens Studio |
| Figma Variables JSON | [`./variables/zimadesign-figma-variables.json`](./variables/zimadesign-figma-variables.json) | Offline Figma Variables defining 2 collections: `ZimaDesign / Semantic` (`Light`, `Dark`) and `ZimaDesign / Geometry` (`Default`) |
| Foundations Vector Sheet | [`./sheets/01-foundations.svg`](./sheets/01-foundations.svg) | Directly drag-and-drop into Figma: color swatches, typography scale, radius & elevation |
| Light Component Matrix | [`./sheets/02-components-light.svg`](./sheets/02-components-light.svg) | Directly drag-and-drop into Figma: all 16 core Tile UI components in Light mode |
| Dark Component Matrix | [`./sheets/02-components-dark.svg`](./sheets/02-components-dark.svg) | Directly drag-and-drop into Figma: all 16 core Tile UI components in Dark mode |
| Icon Library Sheet | [`./sheets/03-icons-sheet.svg`](./sheets/03-icons-sheet.svg) | Directly drag-and-drop into Figma: all 72 named `24×24` vector icons (`ui/*` & `system/*`) |
| Native Offline Figma Kit Plugin | [`./plugin/manifest.json`](./plugin/manifest.json) + [`./plugin/code.js`](./plugin/code.js) | Zero-dependency local Figma plugin that builds native `VariableCollection`s with live variable bindings, `TextStyle`s, `EffectStyle`s, all 16 component primitives, and 72 icon `ComponentNode`s directly inside Figma |

## Variable Collections

Both [`zimadesign-figma-variables.json`](./variables/zimadesign-figma-variables.json) and the native offline plugin emit the exact same **2 Variable Collections**:

1. **`ZimaDesign / Semantic`** (Modes: `Light`, `Dark`) — surfaces, text, borders, accents, semantic status, focus rings, overlays, charts, and controls (`COLOR` variables bound to fills and strokes via `setBoundVariableForPaint`).
2. **`ZimaDesign / Geometry`** (Mode: `Default`) — radii, spacing scale, and control heights (`FLOAT` variables bound to component corner radii via `setBoundVariable`).

## Included 16 Components

Both the vector sheets (`02-components-light.svg` / `02-components-dark.svg`) and the native Figma plugin (`02 · Components`, with Light source components and a Dark mode live variable-preview frame) cover the exact same **16 components**:

1. `Button` (`variant=primary | secondary | outline | ghost | danger` × `size=sm | md | lg`)
2. `Input` (`state=default | focus | invalid | disabled`)
3. `Badge` (`tone=neutral | info | success | warning | danger`)
4. `Switch` (`checked=false | true`)
5. `Checkbox` (`checked=false | checked=true | indeterminate=true`)
6. `Radio` (`selected=false | true`)
7. `Tabs` (`variant=segmented | underline`)
8. `Card` (`surface=default | elevated | glass-recipe`)
9. `Alert` (`tone=info | success | warning | danger`)
10. `Toast` (`tone=neutral | success | danger`)
11. `Tooltip` (inverted floating pill)
12. `Dialog` (20px modal surface with header, body, and footer actions)
13. `Sidebar` (208px ZimaOS navigation rail with active item pill)
14. `Progress` (`value=35 | value=72 | tone=success`)
15. `Slider` (recessed track, active brand range, and 18px circular thumb)
16. `Select` (`state=closed | open` with dropdown menu)

## Workflow 1: Instant Offline Import (SVG Sheets + Variables)

1. Open any local or cloud Figma file.
2. Drag and drop `sheets/01-foundations.svg`, `sheets/02-components-light.svg`, `sheets/02-components-dark.svg`, and `sheets/03-icons-sheet.svg` directly onto the Figma canvas. Every artboard, component group, and icon preserves clean layer naming.
3. Import `variables/zimadesign-figma-variables.json` using Tokens Studio or Figma's Variables Import/Export plugin.

## Workflow 2: Generate a Native `.fig` Component Library File Offline

Figma's `.fig` binary uses a proprietary Kiwi schema that should only be written by Figma itself to guarantee schema validity across Figma releases. Use the included zero-dependency local plugin to create a 100% native componentized Figma library and save it as `.fig`:

1. Open **Figma Desktop** and create a blank Design file.
2. Go to **Plugins → Development → Import plugin from manifest...** and select `docs/figma/plugin/manifest.json`.
3. Run **Tile UI ZimaDesign Kit Generator** from **Plugins → Development**.
4. The plugin automatically creates 4 pages:
    - `00 · Cover`
    - `01 · Foundations` (Light & Dark swatch panels bound to native `ZimaDesign / Semantic` Figma Variables, plus `ZimaDesign / Geometry` radii and Text/Effect Styles)
    - `02 · Components` (all 16 variable-bound `ComponentSetNode` / `ComponentNode` primitives with live Light & Dark Variable Mode showcase frames)
    - `03 · Icons (72)` (all 72 icons as native `24×24` `ComponentNode`s)
5. Click **File → Save local copy...** to save the official offline `tile-ui-zimadesign.fig` archive.
