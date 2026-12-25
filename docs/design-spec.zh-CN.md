# ZimaDesign 2.0 — Tile UI 设计规范文档

[English](./design-spec.md) | [简体中文](./design-spec.zh-CN.md)

本规范定义了 `@tile-ui/theme-zimadesign`、`@tile-ui/theme-zimadesign-fonts` 与 `@tile-ui/theme-zimadesign-icons` 所实现的视觉语言、设计令牌体系、排版比例、组件解剖、图标网格与无障碍标准。

设计基准以 **ZimaOS 2.0 / Zima Design System 3.0** 官方 Figma 设计图为准（涵盖 `ZimaOS 2.0 Design Overview`、`对比度控制` 变量集、`Setting` 页面尺寸树及 `第一方应用图标` 分类体系），并与 ZimaOS 2.0 实机第一方系统服务（Dashboard、Settings、App Store、Files、Photos、PeerDrop、ZVM、Insights）的明暗运行态交叉核对。

---

## 1. 设计原则

1. **克制与清晰（Calm Precision）**：采用低饱和温润中性画布（亮色 `#f5f5f5` / 暗色 `#191919`），减少界面装饰干扰，突出内容、媒体与系统状态。
2. **Zima Blue 聚焦信号**：高饱和标志性钴蓝（亮色 `#0057ff` / 暗色 `#3378ff`）仅用于主操作、选中态、聚焦光晕与核心数据序列。
3. **胶囊动作 + 柔和容器**：按钮、徽标、分段标签、开关与进度条统一采用全胶囊（`9999px`）；容器则遵循清晰圆角层级（输入框 `10px`、卡片 `16px`、弹窗 `20px`）。
4. **OS 级信息密度**：紧凑精准的控件高度阶梯（`24 / 32 / 36 / 40px`）配合等宽表格数字（`tabular-nums`），兼顾设置列表与实时遥测监控。
5. **默认无障碍达标**：在忠实还原设计图色调的同时，确保亮暗双模式下全部文本/填充组合满足 WCAG AA（≥ 4.5:1）对比度与清晰键盘焦点环。

---

## 2. 色彩系统与表面层级

### 2.1 表面层级（Surface Elevation）

| 层级       | CSS 变量                                | Light 亮色                | Dark 暗色            | 设计图对应角色                                             |
| ---------- | --------------------------------------- | ------------------------- | -------------------- | ---------------------------------------------------------- |
| 侧边栏     | `--tile-sidebar-surface` / `--sidebar`  | `#ebebeb`                 | `#0e0e0e`            | 208px 导航侧栏（`Setting-left-panel`、Files、App Store）   |
| 凹陷/轨道  | `--tile-surface-recessed` / `--muted`   | `#f2f2ef`                 | `#181817`            | 表头、禁用输入、分段轨道                                   |
| 主画布     | `--tile-canvas` / `--background`        | `#f5f5f5`                 | `#191919`            | 页面画布（Figma `Background/Invert-Primary-Neutral-900`）  |
| 次级中性   | `--tile-surface-subtle`                 | `#fafafa`                 | `#242422`            | 悬停/弱强调底色（Figma `Background/Secondary-Neutral-50`） |
| 基础卡片   | `--tile-surface-base` / `--card`        | `#ffffff`                 | `#20201e`            | 卡片与分组设置面板（Figma `general/card`）                 |
| 浮层面板   | `--tile-surface-elevated` / `--popover` | `rgb(255 255 255 / 0.97)` | `#252523`            | 弹窗、弹出层、下拉菜单（Figma `general/overlay`）          |
| 悬浮选中态 | `--tile-selected-surface`               | `#ffffff` + 双层柔影      | `#2b2b28` + 1px 细环 | 侧栏激活项与分段 Tabs 滑动胶囊                             |

### 2.2 文字墨色与描边透明度阶梯

| 角色          | CSS 变量                                    | Light 亮色                  | Dark 暗色                 | Figma 官方变量名             |
| ------------- | ------------------------------------------- | --------------------------- | ------------------------- | ---------------------------- |
| 主文字        | `--tile-text-default` / `--foreground`      | `#191919`                   | `#f2f2ef`                 | `text/primary`               |
| 次级文字      | `--tile-text-subtle` / `--muted-foreground` | `#6b6b6b`（侧栏 `#63635d`） | `#aaa9a2`                 | `text/secondary`             |
| 占位/三级文字 | `--tile-text-placeholder`                   | `#9b9b9b`                   | `#7c7c76`                 | `text/tertiary`              |
| 分割线        | `--tile-hairline`                           | `rgb(0 0 0 / 0.06)`         | `rgb(255 255 255 / 0.07)` | `border/divider (#0000000f)` |
| 浮层边框      | `--tile-border-overlay`                     | `rgb(0 0 0 / 0.08)`         | `rgb(255 255 255 / 0.10)` | `border/overlay (#00000014)` |
| 控件边框      | `--tile-line` / `--border` / `--input`      | `rgb(0 0 0 / 0.12)`         | `rgb(255 255 255 / 0.12)` | `border/control (#0000001f)` |
| 强描边        | `--tile-line-strong`                        | `rgb(0 0 0 / 0.22)`         | `rgb(255 255 255 / 0.22)` | 描边按钮、复选框、单选框     |

### 2.3 品牌色、语义状态色与 WCAG AA 校准记录

| 语义 | Light 亮色 | Dark 暗色 | 无障碍校准说明 |
| --- | --- | --- | --- |
| 品牌强调色 | `#0057ff` | `#3378ff` | 聚焦环、开关、进度条、图表主序列 |
| 品牌实心填充 | `#0057ff` 配 `#ffffff`（**5.52:1 AA**） | `#2468f2` 配 `#ffffff`（**4.84:1 AA**） | 暗色按钮由 `#3378ff`（3.98:1）同色相微沉达标 |
| 链接文字 | `#0047db`（**6.59–7.18:1 AA+**） | `#669fff`（**6.19:1 AA**） | 暗色链接使用 Brand 300 替代 `#3378ff`（4.10:1） |
| 成功 Success | `#22c55e` / 柔底 `#edf8f0` / 文字 `#176b3a` | `#54c979` / 柔底 `rgb(84 201 121 / 0.14)` / 文字 `#8fe3a8` | 对应 Figma `semantic/success` |
| 告警 Warning | `#d99100` / 柔底 `#fff7e2` / 文字 `#765000` | `#ffb224` / 柔底 `rgb(255 178 36 / 0.15)` / 文字 `#ffd077` | 容量告警与系统提示 |
| 危险 Danger | `#e25735` / 实心 `#d14322` 配白字（**4.63:1 AA**）/ 柔底 `#fff1ec` / 文字 `#a13923` | `#ff795d` 配 `#121211`（**7.27:1 AAA**）/ 柔底 `rgb(255 121 93 / 0.14)` / 文字 `#ff9e8a` | 亮色实心按钮由 `#e25735`（3.72:1）同色相加深达标 |
| 信息 Info | `#0057ff` / 柔底 `#ebf3ff` / 文字 `#0047bd` | `#3378ff` / 柔底 `rgb(51 120 255 / 0.14)` / 文字 `#99c1ff` | 系统通知与信息提示 |
| 图表五色 (`--chart-1..5`) | `#0057ff`, `#22c55e`, `#d99100`, `#7c3aed`, `#e25735` | `#3378ff`, `#54c979`, `#ffb224`, `#a78bfa`, `#ff795d` | CPU、内存、磁盘、网络、异常序列 |

---

## 3. 字体与排版规范

由 `@tile-ui/theme-zimadesign-fonts` 提供 100% SIL OFL 1.1 离线可变字体包：

| 级别 | 字体族 | 字号 | 行高 | 字重 | 字距 | 适用场景 |
| --- | --- | --- | --- | --- | --- | --- |
| 展示标题 Display | `Space Grotesk Variable` | `28px` (`1.75rem`) | `1.25` | `600` | `-0.03em` | 页面主标题与数字大字（开源合规替代商业字体 _Britti Sans_） |
| 区块标题 (`2xl`) | `Inter Variable` | `22px` (`1.375rem`) | `1.25` | `600` | `-0.02em` | 页面分区标题 |
| 卡片/弹窗标题 (`xl`/`lg`) | `Inter Variable` | `18px` / `16px` | `1.35` | `600` | `-0.015em` | Dialog / Card 标题 |
| 强调正文（Figma `Base-strong`） | `Inter Variable` | `14px` (`0.875rem`) | `16–21px` | `500` | `-0.015em` | 按钮文案、设置项主标签 |
| 正文 (`base`) | `Inter Variable` | `14px` (`0.875rem`) | `1.5` | `400` | `0` | 常规正文与表单值 |
| 紧凑信息 (`sm`) | `Inter Variable` | `13px` (`0.8125rem`) | `1.4` | `400–500` | `0` | 侧边栏项、分段标签、说明文案 |
| 标签（Figma `Label`） | `Inter Variable` | `12px` (`0.75rem`) | `16px` | `500` | `0` | 徽标、坐标轴、表头与辅助元数据 |
| 遥测/代码 (`mono`) | `JetBrains Mono Variable` | `12–20px` | `1.35` | `400–600` | `0` | 开启 `tabular-nums` 的容量、速率、Liveline 与终端文本 |

---

## 4. 尺寸、圆角与阴影几何规范

### 4.1 控件高度阶梯（对齐 Figma `Setting`）

| 尺寸档位  | 高度               | 按钮圆角 | 输入/选择框圆角 | 字号   | Figma 设计稿对应                                   |
| --------- | ------------------ | -------- | --------------- | ------ | -------------------------------------------------- |
| `xs`      | `24px` (`1.5rem`)  | `9999px` | `6px`           | `12px` | Setting 行内操作按钮、紧凑输入、24px 分段控件      |
| `sm`      | `32px` (`2rem`)    | `9999px` | `8px`           | `13px` | `Buttons/M`（32px）、`Drop down`（240×32）、侧栏项 |
| `default` | `36px` (`2.25rem`) | `9999px` | `10px`          | `14px` | 常规表单按钮、输入框、下拉框、Tabs                 |
| `lg`      | `40px` (`2.5rem`)  | `9999px` | `12px`          | `14px` | 强调型 CTA 按钮、顶部浮层胶囊栏                    |

### 4.2 圆角与布局常数

- **圆角阶梯**：`xs: 4px` / `sm: 8px` / `control (--radius): 10px` / `md: 12px` / `panel: 14px` / `card (--tile-radius-lg): 16px` / `dialog (Figma Radius/Containers/xl): 20px` / `pill (Figma Radius/Containers/Full): 9999px`。
- **布局节律**：侧边栏宽 `208px`、窗口顶栏高 `64px`、区块外边距 `24px`、卡片内边距 `16px`、设置行高 `56px`（单行）/ `66px`（含副标题）、基础间距 `6px`（`Spacing/1_5`）与 `8px`（`Spacing/2`）。
- **阴影与毛玻璃**：弹窗投影对齐 Figma `overlay-blur-shadow`（`0 16px 32px rgb(0 0 0 / 0.12)`）；毛玻璃 `blur(28px)` 作为消费端可选配方文档化，不污染主题包纯变量契约。

---

## 5. 图标绘制规范

由 `@tile-ui/theme-zimadesign-icons` 提供 72 枚原创 MIT 几何图标：

- **画板与安全区**：`24 × 24` 像素（`viewBox="0 0 24 24"`），四周保留 `2px` 视觉留白。
- **线条参数**：默认 `stroke-width="1.75"`、`stroke-linecap="round"`、`stroke-linejoin="round"`、`fill="none"`、`stroke="currentColor"`。
- **分类体系**：
    - `ui/`（42 枚）：导航方向、常规交互动作、视图筛选、隐私与锁控、明暗切换、通知与状态指示。
    - `system/`（30 枚）：ZimaDesign 标识、系统应用域（`app-store`、`files`、`backup`、`photos`、`movie`、`collection`、`peer-drop`、`insights`、`virtual-machine`、`terminal`、`settings`、`agent`）与 NAS/硬件基础设施（`nas-device`、`server`、`cpu`、`memory`、`gpu`、`hard-drive`、`ssd`、`raid`、`mount`、`usb`、`network`、`wifi`、`ethernet`、`cloud`、`container`、`power`）。

---

## 6. 机器可读令牌与 Figma 离线设计文件

- W3C DTCG 令牌文件：[`docs/tokens/zimadesign.tokens.json`](./tokens/zimadesign.tokens.json)
- Figma 离线组件化设计资产与插件生成指南：[`docs/figma/README.zh-CN.md`](./figma/README.zh-CN.md)
