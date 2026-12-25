# @tile-ui/theme-zimadesign-icons

[English](./README.md) | [简体中文](./README.zh-CN.md) | [在线示例](https://runui.github.io/tile-ui-zimadesign/#icons)

为 `@tile-ui/theme-zimadesign` 原创打造的 72 枚 Clean-Room MIT 几何图标集，覆盖日常 UI 控件与 OS / NAS / 硬件 / 存储 / 虚拟化 / 遥测场景。

## 绘制规范

- 视口网格：`24 × 24`（`viewBox="0 0 24 24"`）
- 视觉安全区：`20 × 20`（四周保留 `2px` 边距）
- 描边参数：`1.75px`、`stroke-linecap="round"`、`stroke-linejoin="round"`、`stroke="currentColor"`

## 安装

```bash
pnpm add @tile-ui/theme-zimadesign-icons
```

## 使用方式

### React

```tsx
import { SettingsIcon, HardDriveIcon, ZimaIcon } from '@tile-ui/theme-zimadesign-icons/react';
```

### Vue 3

```tsx
import { SettingsIcon, ZimaIcon } from '@tile-ui/theme-zimadesign-icons/vue';
```

### SolidJS

```tsx
import { SettingsIcon, ZimaIcon } from '@tile-ui/theme-zimadesign-icons/solid';
```

### 无框架 Core / SVG Sprite

```ts
import { renderIconSvg, iconNames } from '@tile-ui/theme-zimadesign-icons';
```

也可以直接加载 `@tile-ui/theme-zimadesign-icons/sprite.svg` 并通过 `<use href="#zima-icon-settings" />` 复用。

## 许可

MIT，详见 [LICENSE](./LICENSE)。
