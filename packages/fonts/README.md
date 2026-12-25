# @tile-ui/theme-zimadesign-fonts

[English](./README.md) | [简体中文](./README.zh-CN.md) | [Live Playground](https://runui.github.io/tile-ui-zimadesign/#fonts)

Offline, self-hosted SIL OFL 1.1 variable fonts paired with `@tile-ui/theme-zimadesign`. Zero external CDN requests — ideal for local-first dashboards, NAS interfaces, Electron apps, and air-gapped environments.

## Included Fonts

| Role                  | Family                              | CSS Variable                      | License     |
| --------------------- | ----------------------------------- | --------------------------------- | ----------- |
| UI Sans               | `Inter Variable` (100–900)          | `--font-sans`, `--tile-font-sans` | SIL OFL 1.1 |
| Geometric Display     | `Space Grotesk Variable` (300–700)  | `--font-display`                  | SIL OFL 1.1 |
| Telemetry & Code Mono | `JetBrains Mono Variable` (100–800) | `--font-mono`, `--tile-font-mono` | SIL OFL 1.1 |

> **Commercial display font note:** ZimaOS marketing visuals use the commercial typeface _Britti Sans_. To keep this package 100% open-source and redistributable, `Space Grotesk Variable` is shipped as the geometric display companion. If your organization holds a _Britti Sans_ license, override `--font-display` in your app stylesheet.

## Install & Import

```bash
pnpm add @tile-ui/theme-zimadesign-fonts
```

Import all three families together:

```ts
import '@tile-ui/theme-zimadesign/theme.css';
import '@tile-ui/theme-zimadesign-fonts/fonts.css';
```

Or import individual families only:

```ts
import '@tile-ui/theme-zimadesign-fonts/inter.css';
import '@tile-ui/theme-zimadesign-fonts/jetbrains-mono.css';
```

All default bindings use `:where(:root)` (zero selector specificity) so application-level overrides work without `!important`.

## License

Packaging & CSS: MIT. Bundled variable font binaries: SIL Open Font License 1.1 (see [OFL-1.1.txt](./OFL-1.1.txt)).
