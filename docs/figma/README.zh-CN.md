# 组件化 Figma 离线设计文件与生成套件

[English](./README.md) | [简体中文](./README.zh-CN.md)

本目录存放与 `@tile-ui/theme-zimadesign` 源码单一真源同步的离线 Figma 设计资产。所有文件均由 `pnpm docs:build` 自动生成，并由 `pnpm test:docs` 校验与 SCSS 令牌及 72 枚图标 100% 一致。

## 目录内容

| 资产 | 路径 | 用途 |
| --- | --- | --- |
| W3C 设计令牌（DTCG） | [`../tokens/zimadesign.tokens.json`](../tokens/zimadesign.tokens.json) | 通用设计令牌交换格式，兼容 Tokens Studio 与工程文档 |
| Figma Variables 离线 JSON | [`./variables/zimadesign-figma-variables.json`](./variables/zimadesign-figma-variables.json) | 含 2 组原生变量集合：`ZimaDesign / Semantic`（`Light` / `Dark`）与 `ZimaDesign / Geometry`（`Default`） |
| 基础规范矢量画板 | [`./sheets/01-foundations.svg`](./sheets/01-foundations.svg) | 直接拖入 Figma 即可编辑：明暗色板、字阶排版、圆角与阴影层次 |
| 亮色组件矩阵画板 | [`./sheets/02-components-light.svg`](./sheets/02-components-light.svg) | 直接拖入 Figma：全部 16 个核心组件亮色全状态与变体规范 |
| 暗色组件矩阵画板 | [`./sheets/02-components-dark.svg`](./sheets/02-components-dark.svg) | 直接拖入 Figma：全部 16 个核心组件暗色全状态与变体规范 |
| 图标库矢量画板 | [`./sheets/03-icons-sheet.svg`](./sheets/03-icons-sheet.svg) | 直接拖入 Figma：全部 72 枚 `24×24` 命名矢量图标（`ui/*` 与 `system/*`） |
| 离线原生 Figma 组件库插件 | [`./plugin/manifest.json`](./plugin/manifest.json) + [`./plugin/code.js`](./plugin/code.js) | 零外部依赖的本地插件：在 Figma Desktop 内用官方原生 API 一键生成真实绑定明暗 Variables 的 16 个组件与 72 枚图标 |

## 变量集合（2 组）

[`zimadesign-figma-variables.json`](./variables/zimadesign-figma-variables.json) 与本地插件均生成以下完全一致的 **2 组 Variable Collections**：

1. **`ZimaDesign / Semantic`**（模式：`Light`、`Dark`）— 表面、文字、边框、品牌强调色、语义状态、焦点环、浮层、图表与控件（`COLOR` 变量，插件通过 `setBoundVariableForPaint` 真实绑定至所有填充与描边）。
2. **`ZimaDesign / Geometry`**（模式：`Default`）— 圆角、间距刻度与控件高度（`FLOAT` 变量，插件通过 `setBoundVariable` 绑定至组件圆角）。

## 覆盖的 16 个核心组件

矢量画板（`02-components-light.svg` / `02-components-dark.svg`）与原生 Figma 插件（`02 · Components`，内置亮色源组件与暗色实时变量模式预览画板）均完整覆盖以下 **16 个组件**：

1. `Button`（`variant=primary | secondary | outline | ghost | danger` × `size=sm | md | lg`）
2. `Input`（`state=default | focus | invalid | disabled`）
3. `Badge`（`tone=neutral | info | success | warning | danger`）
4. `Switch`（`checked=false | true`）
5. `Checkbox`（`checked=false | checked=true | indeterminate=true`）
6. `Radio`（`selected=false | true`）
7. `Tabs`（`variant=segmented | underline`）
8. `Card`（`surface=default | elevated | glass-recipe`）
9. `Alert`（`tone=info | success | warning | danger`）
10. `Toast`（`tone=neutral | success | danger`）
11. `Tooltip`（反色深色浮层胶囊）
12. `Dialog`（20px 圆角模态面板，含标题、内容区与底部操作按钮）
13. `Sidebar`（208px ZimaOS 侧边导航栏与选中态胶囊项）
14. `Progress`（`value=35 | value=72 | tone=success`）
15. `Slider`（轨道、品牌填充进度条与 18px 圆形滑块）
16. `Select`（`state=closed | open`，含展开态下拉菜单）

## 用法一：零配置直接拖入离线使用

1. 打开 Figma Desktop（或浏览器版 Figma）新建画布。
2. 直接将 `sheets/01-foundations.svg`、`sheets/02-components-light.svg`、`sheets/02-components-dark.svg`、`sheets/03-icons-sheet.svg` 拖入画布，即可获得分层命名完整的矢量设计稿。
3. 如需导入变量集合，可通过 Tokens Studio 或 Variables Import/Export 插件导入 `variables/zimadesign-figma-variables.json`。

## 用法二：在 Figma Desktop 一键生成原生组件化 `.fig` 离线文件

由于 `.fig` 为 Figma 私有 Kiwi 二进制格式，由 Figma 自身保存可确保跨版本 100% 兼容且永不损坏。本仓库内置了零网络依赖的本地组件库构建插件：

1. 在 **Figma Desktop** 中新建空白 Design 文件。
2. 菜单栏选择 **Plugins → Development → Import plugin from manifest...**，选中 `docs/figma/plugin/manifest.json`。
3. 运行 **Tile UI ZimaDesign Kit Generator** 插件，将自动构建 4 个原生页面：
    - `00 · Cover`（封面与版本信息）
    - `01 · Foundations`（明暗双模式色卡画板，真实绑定原生 `ZimaDesign / Semantic` 与 `ZimaDesign / Geometry` Variables 及 Text/Effect Styles）
    - `02 · Components`（覆盖全部 16 个组件的原生 `ComponentSetNode` / `ComponentNode`，支持亮色/暗色 Variable Mode 一键切换）
    - `03 · Icons (72)`（全部 72 枚原生 `24×24` `ComponentNode` 图标组件）
4. 在 Figma 菜单点击 **File → Save local copy...**，保存为 `docs/figma/tile-ui-zimadesign.fig` 即可离线分发。
