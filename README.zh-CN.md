# @tile-ui/theme-zimadesign

[English](./README.md) | [简体中文](./README.zh-CN.md) | [在线示例](https://runui.github.io/tile-ui-zimadesign/)

面向 [Tile UI](https://github.com/zmide/tile-ui) 的独立开源 **ZimaDesign 2.0** 主题包、离线可变字体包、跨框架几何图标包与组件化离线 Figma 设计资产套件。

严格遵循 Tile UI 的纯 CSS 变量主题架构：**无 JavaScript 主题运行时、无 Theme Provider、不拷贝组件源码**，一次引入即可在 **React、Vue、Solid** 三框架下统一呈现 ZimaOS 2.0 亮暗双色视觉语言。

## 包含的包

| 包名                              | 路径                                 | 用途                                                                                       |
| --------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------ |
| `@tile-ui/theme-zimadesign`       | [`packages/theme`](./packages/theme) | 纯 Sass/CSS Tile UI 主题（亮暗双模式）+ 可选 shadcn `registry:theme` JSON                  |
| `@tile-ui/theme-zimadesign-fonts` | [`packages/fonts`](./packages/fonts) | 离线自托管 SIL OFL 1.1 可变字体（`Inter`、`Space Grotesk`、`JetBrains Mono`）              |
| `@tile-ui/theme-zimadesign-icons` | [`packages/icons`](./packages/icons) | 72 枚 Clean-Room MIT 几何图标（`Raw SVG` / `Sprite` / `Core` / `React` / `Vue` / `Solid`） |

## 快速开始

### 1. 安装

可仅安装轻量主题包（约 10 KB），也可按需组合安装离线字体包与图标包：

```bash
# 仅主题包
pnpm add @tile-ui/theme-zimadesign @tile-ui/styles

# 完整套件（主题 + 离线可变字体 + 图标）
pnpm add @tile-ui/theme-zimadesign @tile-ui/theme-zimadesign-fonts @tile-ui/theme-zimadesign-icons @tile-ui/styles
```

### 2. 在应用入口导入一次

```ts
import '@tile-ui/theme-zimadesign/theme.css';
import '@tile-ui/theme-zimadesign-fonts/fonts.css'; // 可选：离线自托管可变字体
import '@tile-ui/styles/reset.css'; // 可选：项目已有 CSS reset 时可省略
```

如果使用 Sass 管线，可将 `.css` 替换为 `.scss`：

```scss
@use '@tile-ui/theme-zimadesign/theme.scss';
@use '@tile-ui/theme-zimadesign-fonts/fonts.scss';
@use '@tile-ui/styles/reset.scss';
```

> **注意**：请移除 `@tile-ui/styles/theme.css` 或 `@tile-ui/styles/globals.css` 等默认主题导入，避免两套调色板互相覆盖。`@tile-ui/theme-zimadesign` 已完整包含 shadcn 语义令牌、Tile 扩展令牌与 62 个组件的视觉变量。

### 3. 切换亮色与暗色模式

默认亮色。在 `<html>` 上切换 `data-theme` 或 `.light` / `.dark` 即可：

```js
document.documentElement.setAttribute('data-theme', 'dark');
document.documentElement.setAttribute('data-theme', 'light');
```

挂载到 `body` 的 Portal 浮层（`Dialog`、`Select`、`Popover`、`Tooltip`、`DropdownMenu`）、SVG `Chart` 以及 Canvas `Liveline` 都会通过 `--tile-color-mode` 自动跟随切换。

### 4. 使用 ZimaDesign 图标

```tsx
// React
import { SettingsIcon, HardDriveIcon, ZimaMarkIcon } from '@tile-ui/theme-zimadesign-icons/react';

// Vue 3
import { SettingsIcon, HardDriveIcon } from '@tile-ui/theme-zimadesign-icons/vue';

// SolidJS
import { SettingsIcon, HardDriveIcon } from '@tile-ui/theme-zimadesign-icons/solid';
```

### 5. 可选 shadcn Registry 复制安装

可通过生成产物 [`packages/theme/registry/theme-zimadesign.json`](./packages/theme/registry/theme-zimadesign.json) 将纯 Sass 文件复制到项目中：

```bash
pnpm dlx shadcn@latest add https://raw.githubusercontent.com/runui/tile-ui-zimadesign/main/packages/theme/registry/theme-zimadesign.json
```

安装后从入口导入 `styles/themes/zimadesign.scss`。所有 partial 文件均隔离在 `styles/themes/zimadesign/` 子目录中，不会与 `@tile-ui/theme-kumo` 冲突。

## 可选消费端毛玻璃增强配方

`@tile-ui/styles ^1.1.6` 尚未内置 `--tile-*-backdrop-filter` 变量。为了保持主题包纯 CSS 变量、导入顺序无关且零选择器权重竞争，ZimaOS 2.0 设计规范中的毛玻璃模糊（`overlay-blur-shadow: blur(28px)`）作为可选配方提供给消费端应用按需启用：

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

## 在线示例、设计规范与组件化 Figma 离线设计文件

- 在线示例：[https://runui.github.io/tile-ui-zimadesign/](https://runui.github.io/tile-ui-zimadesign/)
- 设计规范文档：[English](./docs/design-spec.md) | [简体中文](./docs/design-spec.zh-CN.md)
- W3C 设计令牌表（DTCG）：[`docs/tokens/zimadesign.tokens.json`](./docs/tokens/zimadesign.tokens.json)
- 离线 Figma 设计资产（Variables JSON、分层组件化 SVG 画板、零依赖离线 Figma 组件库生成插件）：[`docs/figma/README.zh-CN.md`](./docs/figma/README.zh-CN.md)

## 本地开发与验证

```bash
pnpm install
pnpm --dir example install
pnpm verify
pnpm example:dev
```

## 开源许可

MIT。`@tile-ui/theme-zimadesign-fonts` 中的开源字体文件遵循 SIL Open Font License 1.1，详见 [LICENSE](./LICENSE)。
