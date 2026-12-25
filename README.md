# @tile-ui/theme-zimadesign

[English](./README.md) | [简体中文](./README.zh-CN.md) | [Live Playground](https://runui.github.io/tile-ui-zimadesign/)

An independent open-source **ZimaDesign 2.0** theme, offline variable font suite, cross-framework icon set, and componentized offline Figma design kit for [Tile UI](https://github.com/zmide/tile-ui).

Built strictly on Tile UI's opt-in CSS-variable theme architecture: **no JavaScript theme runtime, no Theme Provider, no component forks**, working identically across **React, Vue, and Solid** with dynamic Light and Dark modes.

## Packages

| Package                           | Path                                 | Purpose                                                                                     |
| --------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------- |
| `@tile-ui/theme-zimadesign`       | [`packages/theme`](./packages/theme) | Pure Sass/CSS opt-in Tile UI theme (Light & Dark modes) + shadcn `registry:theme` JSON      |
| `@tile-ui/theme-zimadesign-fonts` | [`packages/fonts`](./packages/fonts) | Offline self-hosted SIL OFL 1.1 Variable Fonts (`Inter`, `Space Grotesk`, `JetBrains Mono`) |
| `@tile-ui/theme-zimadesign-icons` | [`packages/icons`](./packages/icons) | 72 clean-room MIT geometric icons (`Raw SVG`, `Sprite`, `Core`, `React`, `Vue`, `Solid`)    |

## Quick Start

### 1. Install

Install only the theme package (~10 KB CSS), or combine with the offline font and icon packages:

```bash
# Theme only
pnpm add @tile-ui/theme-zimadesign @tile-ui/styles

# Full ZimaDesign suite (theme + offline fonts + icons)
pnpm add @tile-ui/theme-zimadesign @tile-ui/theme-zimadesign-fonts @tile-ui/theme-zimadesign-icons @tile-ui/styles
```

### 2. Import once in your application root

```ts
import '@tile-ui/theme-zimadesign/theme.css';
import '@tile-ui/theme-zimadesign-fonts/fonts.css'; // Optional: offline variable fonts
import '@tile-ui/styles/reset.css'; // Optional if your app already ships a reset
```

For a Sass pipeline, replace `.css` imports with `.scss`:

```scss
@use '@tile-ui/theme-zimadesign/theme.scss';
@use '@tile-ui/theme-zimadesign-fonts/fonts.scss';
@use '@tile-ui/styles/reset.scss';
```

> **Important:** Remove competing default theme imports (`@tile-ui/styles/theme.css` or `@tile-ui/styles/globals.css`). `@tile-ui/theme-zimadesign` already supplies all shadcn semantic tokens, Tile extension tokens, and component visual variables.

### 3. Switch Light and Dark modes

Light mode is active by default. Toggle either `data-theme` or `.light`/`.dark` on `<html>`:

```js
document.documentElement.setAttribute('data-theme', 'dark');
document.documentElement.setAttribute('data-theme', 'light');
```

Portaled overlays (`Dialog`, `Select`, `Popover`, `Tooltip`, `DropdownMenu`), SVG `Chart`, and Canvas `Liveline` automatically follow the root mode via `--tile-color-mode`.

### 4. Use ZimaDesign Icons

```tsx
// React
import { SettingsIcon, HardDriveIcon, ZimaMarkIcon } from '@tile-ui/theme-zimadesign-icons/react';

// Vue 3
import { SettingsIcon, HardDriveIcon } from '@tile-ui/theme-zimadesign-icons/vue';

// SolidJS
import { SettingsIcon, HardDriveIcon } from '@tile-ui/theme-zimadesign-icons/solid';
```

### 5. Optional shadcn Registry Install

Instead of installing the theme npm package, copy the file-only Sass theme via shadcn CLI using the generated registry artifact [`packages/theme/registry/theme-zimadesign.json`](./packages/theme/registry/theme-zimadesign.json):

```bash
pnpm dlx shadcn@latest add https://raw.githubusercontent.com/runui/tile-ui-zimadesign/main/packages/theme/registry/theme-zimadesign.json
```

Then import `styles/themes/zimadesign.scss` from your app entry. Partials live under `styles/themes/zimadesign/` so they never collide with `@tile-ui/theme-kumo`.

## Optional Consumer Glassmorphism Recipe

`@tile-ui/styles ^1.1.6` does not yet expose `--tile-*-backdrop-filter` tokens. To keep `@tile-ui/theme-zimadesign` strictly import-order independent and pure CSS variables, frosted glass blur (`blur(28px)` from the ZimaOS 2.0 `overlay-blur-shadow` spec) is documented as an opt-in consumer enhancement:

```css
@supports (backdrop-filter: blur(28px)) {
	:root:not(.background-blur-disabled) [role='dialog'],
	:root:not(.background-blur-disabled) [role='menu'],
	:root:not(.background-blur-disabled) [role='listbox'] {
		backdrop-filter: blur(28px) saturate(160%);
		-webkit-backdrop-filter: blur(28px) saturate(160%);
	}
}

@media (prefers-reduced-transparency: reduce) {
	[role='dialog'],
	[role='menu'],
	[role='listbox'] {
		backdrop-filter: none;
		-webkit-backdrop-filter: none;
	}
}
```

## Design Spec, Live Playground & Offline Figma Kit

- Live Playground: [https://runui.github.io/tile-ui-zimadesign/](https://runui.github.io/tile-ui-zimadesign/)
- Design Specification: [English](./docs/design-spec.md) | [简体中文](./docs/design-spec.zh-CN.md)
- W3C Design Tokens (DTCG): [`docs/tokens/zimadesign.tokens.json`](./docs/tokens/zimadesign.tokens.json)
- Offline Figma Kit (Variables JSON, Native-Importable SVG Component Sheets, and Zero-Dependency Offline Figma Component Kit Plugin): [`docs/figma/README.md`](./docs/figma/README.md)

## Local Development & Verification

```bash
pnpm install
pnpm --dir example install
pnpm verify
pnpm example:dev
```

## License

MIT. Font binaries in `@tile-ui/theme-zimadesign-fonts` are distributed under the SIL Open Font License 1.1. See [LICENSE](./LICENSE).
