# ZimaDesign 2.0 — Tile UI Design Specification

[English](./design-spec.md) | [简体中文](./design-spec.zh-CN.md)

This specification defines the visual language, token system, component anatomy, typography, iconography, and accessibility standards implemented by `@tile-ui/theme-zimadesign`, `@tile-ui/theme-zimadesign-fonts`, and `@tile-ui/theme-zimadesign-icons`.

It is grounded primarily in the **ZimaOS 2.0 / Zima Design System 3.0** Figma specification (`ZimaOS 2.0 Design Overview`, `Contrast Control` variables, `Setting` layout geometry, and `First-Party App Icons` taxonomy), cross-checked against live ZimaOS 2.0 system services (Dashboard, Settings, App Store, Files, Photos, PeerDrop, ZVM, Insights).

---

## 1. Design Principles

1. **Calm Precision**: Low-chroma warm-neutral canvases (`#f5f5f5` light / `#191919` dark) let content, media, and telemetry stand out without visual noise.
2. **Zima Blue as Signal**: Electric cobalt (`#0057ff` light / `#3378ff` dark) is reserved for primary actions, active states, focus halos, and primary data series.
3. **Capsule Actions, Soft Containers**: Interactive triggers (buttons, badges, segmented tabs, switches, progress) use full-pill (`9999px`) capsules, paired with calm rounded surfaces (`10px` inputs, `16px` cards, `20px` modal windows).
4. **OS-Grade Information Density**: Compact heights (`24 / 32 / 36 / 40px`) and tabular monospace numerals align forms, settings rows, and live system telemetry cleanly.
5. **Accessible by Default**: High-contrast inks, explicit focus rings (`3px` soft blue halo), and verified WCAG AA contrast pairings in both modes.

---

## 2. Color System & Elevation Layers

### 2.1 Surface Elevation Stack

| Layer | Token | Light | Dark | Figma / ZimaOS Role |
| --- | --- | --- | --- | --- |
| Sidebar | `--tile-sidebar-surface` / `--sidebar` | `#ebebeb` | `#0e0e0e` | 208px navigation rail (`Setting-left-panel`, Files, App Store) |
| Recessed / Muted | `--tile-surface-recessed` / `--muted` | `#f2f2ef` | `#181817` | Table header, disabled field, pill track |
| App Canvas | `--tile-canvas` / `--background` | `#f5f5f5` | `#191919` | Primary workspace canvas (`Background/Invert-Primary-Neutral-900`) |
| Subtle Surface | `--tile-surface-subtle` | `#fafafa` | `#242422` | Secondary neutral hover surface (`Background/Secondary-Neutral-50`) |
| Base Card | `--tile-surface-base` / `--card` | `#ffffff` | `#20201e` | Cards & grouped settings panels (`general/card`) |
| Elevated / Overlay | `--tile-surface-elevated` / `--popover` | `rgb(255 255 255 / 0.97)` | `#252523` | Dialogs, popovers, menus (`general/overlay`) |
| Selected Item | `--tile-selected-surface` | `#ffffff` + dual shadow | `#2b2b28` + 1px ring | Active sidebar item & sliding segmented tab indicator |

### 2.2 Ink & Border Opacity Ladder

| Role                   | Token                                       | Light                            | Dark                      | Figma Variable                 |
| ---------------------- | ------------------------------------------- | -------------------------------- | ------------------------- | ------------------------------ |
| Primary Ink            | `--tile-text-default` / `--foreground`      | `#191919`                        | `#f2f2ef`                 | `text/primary`                 |
| Secondary Ink          | `--tile-text-subtle` / `--muted-foreground` | `#6b6b6b` (`#63635d` on sidebar) | `#aaa9a2`                 | `text/secondary`               |
| Tertiary / Placeholder | `--tile-text-placeholder`                   | `#9b9b9b`                        | `#7c7c76`                 | `text/tertiary`                |
| Divider / Hairline     | `--tile-hairline`                           | `rgb(0 0 0 / 0.06)`              | `rgb(255 255 255 / 0.07)` | `border/divider (#0000000f)`   |
| Overlay Border         | `--tile-border-overlay`                     | `rgb(0 0 0 / 0.08)`              | `rgb(255 255 255 / 0.10)` | `border/overlay (#00000014)`   |
| Control Border         | `--tile-line` / `--border` / `--input`      | `rgb(0 0 0 / 0.12)`              | `rgb(255 255 255 / 0.12)` | `border/control (#0000001f)`   |
| Strong Border          | `--tile-line-strong`                        | `rgb(0 0 0 / 0.22)`              | `rgb(255 255 255 / 0.22)` | Outlined controls / checkboxes |

### 2.3 Brand, Semantic Status & WCAG AA Calibrations

| Semantic Role | Light Value | Dark Value | Contrast Notes |
| --- | --- | --- | --- |
| Brand Emphasis | `#0057ff` | `#3378ff` | Focus rings, progress, charts, switches |
| Brand Solid Fill | `#0057ff` + `#ffffff` (**5.52:1 AA**) | `#2468f2` + `#ffffff` (**4.84:1 AA**) | Dark fill calibrated from `#3378ff` (3.98:1) for AA compliance |
| Link Text | `#0047db` (**6.59–7.18:1 AA+**) | `#669fff` (**6.19:1 AA**) | Calibrated from dark `#3378ff` (4.10:1 on card) |
| Success | `#22c55e` / tint `#edf8f0` / ink `#176b3a` | `#54c979` / tint `rgb(84 201 121 / 0.14)` / ink `#8fe3a8` | Matches Figma `semantic/success` |
| Warning | `#d99100` / tint `#fff7e2` / ink `#765000` | `#ffb224` / tint `rgb(255 178 36 / 0.15)` / ink `#ffd077` | Storage & capacity thresholds |
| Danger / Destructive | `#e25735` / fill `#d14322` + `#ffffff` (**4.63:1 AA**) / tint `#fff1ec` / ink `#a13923` | `#ff795d` + `#121211` (**7.27:1 AAA**) / tint `rgb(255 121 93 / 0.14)` / ink `#ff9e8a` | Light fill calibrated from `#e25735` (3.72:1) |
| Info | `#0057ff` / tint `#ebf3ff` / ink `#0047bd` | `#3378ff` / tint `rgb(51 120 255 / 0.14)` / ink `#99c1ff` | Notices and info toasts |
| Chart Palette (`--chart-1..5`) | `#0057ff`, `#22c55e`, `#d99100`, `#7c3aed`, `#e25735` | `#3378ff`, `#54c979`, `#ffb224`, `#a78bfa`, `#ff795d` | CPU, Memory, Disk, Network, Alerts |

---

## 3. Typography Specification

Packaged offline in `@tile-ui/theme-zimadesign-fonts` (100% SIL OFL 1.1):

| Style | Family | Size | Line Height | Weight | Tracking | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| Display / Hero | `Space Grotesk Variable` | `28px` (`1.75rem`) | `1.25` | `600` | `-0.03em` | Page hero & display headings (open-source companion for commercial _Britti Sans_) |
| Heading (`2xl`) | `Inter Variable` | `22px` (`1.375rem`) | `1.25` | `600` | `-0.02em` | Section headers |
| Card / Modal Title (`xl` / `lg`) | `Inter Variable` | `18px` / `16px` | `1.35` | `600` | `-0.015em` | Dialog titles, card titles |
| Base Strong (Figma `Base-strong`) | `Inter Variable` | `14px` (`0.875rem`) | `16–21px` | `500` | `-0.015em` | Primary controls, settings labels |
| Body (`base`) | `Inter Variable` | `14px` (`0.875rem`) | `1.5` | `400` | `0` | Body text, form values |
| Compact (`sm`) | `Inter Variable` | `13px` (`0.8125rem`) | `1.4` | `400–500` | `0` | Sidebar items, tabs, helper copy |
| Label (Figma `Label`) | `Inter Variable` | `12px` (`0.75rem`) | `16px` | `500` | `0` | Badges, captions, chart axes, table headers |
| Telemetry (`mono`) | `JetBrains Mono Variable` | `12–20px` | `1.35` | `400–600` | `0` | `font-variant-numeric: tabular-nums` metrics, Liveline, CLI |

---

## 4. Geometry, Spacing, Radius & Elevation

### 4.1 Control Height Scale (Aligned to Figma `Setting`)

| Size      | Height             | Radius (Button) | Radius (Input / Select) | Font Size | Figma Reference                                             |
| --------- | ------------------ | --------------- | ----------------------- | --------- | ----------------------------------------------------------- |
| `xs`      | `24px` (`1.5rem`)  | `9999px`        | `6px`                   | `12px`    | Inline settings buttons, segmented controls, compact inputs |
| `sm`      | `32px` (`2rem`)    | `9999px`        | `8px`                   | `13px`    | `Buttons/M` (`32×32`), `Drop down` (`240×32`), sidebar rows |
| `default` | `36px` (`2.25rem`) | `9999px`        | `10px`                  | `14px`    | Standard form buttons, inputs, select triggers, tabs        |
| `lg`      | `40px` (`2.5rem`)  | `9999px`        | `12px`                  | `14px`    | Prominent CTA buttons, ZVM floating header capsules         |

### 4.2 Radius Scale

| Token                                                 | Value    | Target Components                                                                |
| ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------- |
| `--tile-radius-xs`                                    | `4px`    | Kbd, micro chips                                                                 |
| `--tile-radius-sm`                                    | `8px`    | Sidebar items, menu items, tooltips, small inputs, skeleton                      |
| `--radius`                                            | `10px`   | Inputs, Textarea, Select trigger, InputOTP                                       |
| `--tile-radius-md`                                    | `12px`   | Attachments, items, calendar                                                     |
| Panel                                                 | `14px`   | DropdownMenu, Select panel, Popover, Alert, Sonner Toast                         |
| `--tile-radius-lg`                                    | `16px`   | Card, Empty, Command, Sidebar floating panel                                     |
| Dialog (Figma `Radius/Containers/xl`)                 | `20px`   | Dialog, AlertDialog                                                              |
| `--tile-radius-full` (Figma `Radius/Containers/Full`) | `9999px` | Button, ButtonGroup, Badge, Switch, Slider, Progress, Tabs capsule, Close button |

### 4.3 Layout Constants & Shadows

- **Layout rhythm**: Sidebar `208px`, Window header `64px`, Section padding `24px`, Card padding `16px`, Setting row height `56px` (single-line) / `66px` (with description), Spacing base `6px` (`Spacing/1_5`) and `8px` (`Spacing/2`).
- **Elevation**:
    - `shadow-xs`: `0 1px 2px rgb(25 25 24 / 0.055)` (light) / `0 1px 2px rgb(0 0 0 / 0.28)` (dark)
    - `shadow-sm`: `0 2px 8px rgb(25 25 24 / 0.07)` (light) / `0 4px 12px rgb(0 0 0 / 0.32)` (dark)
    - `shadow-md`: `0 8px 24px rgb(25 25 24 / 0.10)` (light) / `0 12px 32px rgb(0 0 0 / 0.42)` (dark)
    - `shadow-lg`: `0 16px 32px rgb(0 0 0 / 0.12), 0 4px 12px rgb(0 0 0 / 0.06)` (light, aligned to Figma `overlay-blur-shadow`) / `0 24px 56px rgb(0 0 0 / 0.56)` (dark)

---

## 5. Component Specifications

All 62 `@tile-ui/styles` components are styled exclusively through CSS custom properties without altering component DOM structure or props:

- **Button**: Flat vivid Zima Blue primary (no heavy gradient bevels), soft translucent neutral secondary, white outlined surface with hairline hover border, full-pill corners across all sizes, soft `3px` blue focus halo.
- **Input / Textarea / Select / Combobox / InputOTP**: Crisp `10px` rounded control surface (`#ffffff` / `#20201e`), subtle `1px` border (`12%` neutral), Zima Blue focus border + `3px` translucent blue ring.
- **Tabs**: Floating capsule segmented control (`--tile-tabs-indicator-display: block`, pill track `rgb(0 0 0 / 0.065)` / `rgb(255 255 255 / 0.07)`) with elevated animated sliding indicator (`#ffffff` + dual shadow in light, `#2b2b28` + subtle hairline ring in dark). Line variant uses crisp `2px` Zima Blue underline.
- **Switch / Checkbox / Radio / Slider / Progress**: Full-pill `40×22px` switch (2px inset math, `18px` thumb, `100%` travel), `18px` checkbox (`6px` radius) and circular radio both filling with Zima Blue when checked, pill progress track (`6%` / `7%` neutral) with Zima Blue indicator.
- **Card / Sidebar / Table**: `16px` white/charcoal cards with `6–7%` hairline border; `#ebebeb` / `#0e0e0e` recessed sidebar with floating active pill item; clean minimal table with recessed `#f2f2ef` / `#181817` header and subtle hover tint.
- **Dialog / AlertDialog / Sheet / Drawer / Popover / Menu / Tooltip**: `20px` modal radius with circular close button and scrim overlay (`42%` light / `62%` dark); `14px` popover/menu panels with `8px` highlighted items; inverted high-contrast dark tooltip (`rgb(25 25 25 / 0.94)` light, `#2e2e2b` dark).
- **Alert & Sonner Toast**: `14px` rounded tinted status surfaces with coordinated semantic border and high-contrast semantic text.
- **Chart & Liveline**: Automatic light/dark adaptation via `--tile-color-mode`, monospace tabular values, dashed subtle gridlines, and the 5-color telemetry palette.

---

## 6. Iconography Specification

Implemented in `@tile-ui/theme-zimadesign-icons` (72 original MIT icons):

- **Canvas**: `24 × 24` px (`viewBox="0 0 24 24"`), `2px` outer safe margin (`20 × 20` live area).
- **Stroke**: `1.75px` default weight, `stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"`, `stroke="currentColor"`.
- **Taxonomy**:
    - `ui/` (42 icons): navigation, actions, view controls, visibility, security, theme switching, alerts.
    - `system/` (30 icons): ZimaDesign mark, first-party OS domains (`app-store`, `files`, `backup`, `photos`, `movie`, `collection`, `peer-drop`, `insights`, `virtual-machine`, `terminal`, `settings`, `agent`), and hardware/infrastructure (`nas-device`, `server`, `cpu`, `memory`, `gpu`, `hard-drive`, `ssd`, `raid`, `mount`, `usb`, `network`, `wifi`, `ethernet`, `cloud`, `container`, `power`).

---

## 7. Offline Figma Design Assets & Token Sync

All machine-readable tokens and offline Figma design assets live in:

- W3C DTCG Tokens: [`docs/tokens/zimadesign.tokens.json`](./tokens/zimadesign.tokens.json)
- Offline Figma Kit (Variables JSON, SVG Component Sheets, and Offline Native Figma Kit Generator Plugin): [`docs/figma/README.md`](./figma/README.md)
