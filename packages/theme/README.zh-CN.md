# @tile-ui/theme-zimadesign

[English](./README.md) | [简体中文](./README.zh-CN.md) | [在线示例](https://runui.github.io/tile-ui-zimadesign/)

为 Tile UI 组件带来纯净的 **ZimaDesign 2.0** 视觉外观（温润中性表面、标志性 Zima Blue、胶囊动作按钮、柔和圆角卡片、悬浮分段 Tabs 与协调暗色模式）。适用于 `@tile-ui/react`、`@tile-ui/vue` 与 `@tile-ui/solid`。

## 安装

```bash
pnpm add @tile-ui/theme-zimadesign @tile-ui/styles
```

按需搭配离线字体包与图标包：

```bash
pnpm add @tile-ui/theme-zimadesign-fonts @tile-ui/theme-zimadesign-icons
```

## 入口导入一次

```ts
import '@tile-ui/theme-zimadesign/theme.css';
import '@tile-ui/styles/reset.css'; // 可选
```

或使用 Sass：

```scss
@use '@tile-ui/theme-zimadesign/theme.scss';
@use '@tile-ui/styles/reset.scss'; // 可选
```

请移除冲突的默认主题导入（`@tile-ui/styles/theme.css` 或 `@tile-ui/styles/globals.css`）。

## 亮暗模式切换

默认亮色，在 `<html>` 节点切换 `data-theme` 或 `.light` / `.dark`：

```js
document.documentElement.setAttribute('data-theme', 'dark');
document.documentElement.setAttribute('data-theme', 'light');
```

## Registry 安装

可通过 [`./registry/theme-zimadesign.json`](./registry/theme-zimadesign.json) 使用 shadcn CLI 复制源码，文件将写入 `styles/themes/zimadesign.scss` 与 `styles/themes/zimadesign/`，不会与 `@tile-ui/theme-kumo` 冲突。

## 许可

MIT，详见 [LICENSE](./LICENSE)。
