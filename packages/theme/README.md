# @tile-ui/theme-zimadesign

[English](./README.md) | [简体中文](./README.zh-CN.md) | [Live Playground](https://runui.github.io/tile-ui-zimadesign/)

Give your Tile UI components a clean **ZimaDesign 2.0** appearance (warm-neutral surfaces, signature Zima Blue, pill action controls, soft rounded cards, floating segmented tabs, and balanced dark mode). Works identically with `@tile-ui/react`, `@tile-ui/vue`, and `@tile-ui/solid`.

## Install

```bash
pnpm add @tile-ui/theme-zimadesign @tile-ui/styles
```

Optional companion packages:

```bash
pnpm add @tile-ui/theme-zimadesign-fonts @tile-ui/theme-zimadesign-icons
```

## Import Once

```ts
import '@tile-ui/theme-zimadesign/theme.css';
import '@tile-ui/styles/reset.css'; // Optional
```

Or with Sass:

```scss
@use '@tile-ui/theme-zimadesign/theme.scss';
@use '@tile-ui/styles/reset.scss'; // Optional
```

Remove competing default theme imports (`@tile-ui/styles/theme.css` or `@tile-ui/styles/globals.css`).

## Light and Dark Mode

Light mode is active by default. Switch modes on `<html>`:

```js
document.documentElement.setAttribute('data-theme', 'dark');
document.documentElement.setAttribute('data-theme', 'light');
```

`.light` and `.dark` root classes are also supported.

## Registry Install

Use [`./registry/theme-zimadesign.json`](./registry/theme-zimadesign.json) with the shadcn CLI to copy the Sass partials into `styles/themes/zimadesign/` and entry `styles/themes/zimadesign.scss` without colliding with other Tile UI themes.

## License

MIT. See [LICENSE](./LICENSE).
