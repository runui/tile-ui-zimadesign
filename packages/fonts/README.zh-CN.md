# @tile-ui/theme-zimadesign-fonts

[English](./README.md) | [简体中文](./README.zh-CN.md) | [在线示例](https://runui.github.io/tile-ui-zimadesign/#fonts)

面向 `@tile-ui/theme-zimadesign` 的离线自托管 SIL OFL 1.1 开源可变字体包。零外部 CDN 请求，原生适配局域网 NAS、离线控制面板与桌面 Web 应用。

## 包含字体

| 角色           | 字体族                              | 绑定 CSS 变量                     | 许可        |
| -------------- | ----------------------------------- | --------------------------------- | ----------- |
| UI 正文无衬线  | `Inter Variable` (100–900)          | `--font-sans`, `--tile-font-sans` | SIL OFL 1.1 |
| 几何展示标题   | `Space Grotesk Variable` (300–700)  | `--font-display`                  | SIL OFL 1.1 |
| 遥测与代码等宽 | `JetBrains Mono Variable` (100–800) | `--font-mono`, `--tile-font-mono` | SIL OFL 1.1 |

> **关于商业字体的合规说明**：ZimaOS 2.0 品牌 KV 使用了商业字体 _Britti Sans_。为保证本开源包 100% 可合法自由分发，本包采用同样出现在 ZimaOS 界面中的 SIL OFL 1.1 几何字体 `Space Grotesk Variable` 作为展示字体；如商业项目已购买 _Britti Sans_ 授权，可直接覆盖 `--font-display`。

## 安装与引入

```bash
pnpm add @tile-ui/theme-zimadesign-fonts
```

全量引入：

```ts
import '@tile-ui/theme-zimadesign/theme.css';
import '@tile-ui/theme-zimadesign-fonts/fonts.css';
```

或按需引入单个字体：

```ts
import '@tile-ui/theme-zimadesign-fonts/inter.css';
import '@tile-ui/theme-zimadesign-fonts/jetbrains-mono.css';
```

所有变量绑定均写在 `:where(:root)`（0 选择器权重）中，应用层在 `:root` 覆写无需 `!important`。

## 许可

构建脚本与 CSS 遵循 MIT；打包的 `.woff2` 字体文件遵循 SIL Open Font License 1.1（详见 [OFL-1.1.txt](./OFL-1.1.txt)）。
