# @tile-ui/theme-zimadesign-icons

[English](./README.md) | [简体中文](./README.zh-CN.md) | [Live Playground](https://runui.github.io/tile-ui-zimadesign/#icons)

72 clean-room MIT geometric SVG icons crafted for `@tile-ui/theme-zimadesign`, spanning everyday UI controls and OS / NAS / hardware / storage / telemetry concepts.

## Geometry Contract

- Grid: `24 × 24` (`viewBox="0 0 24 24"`)
- Live optical area: `20 × 20` (`2px` padding)
- Stroke: `1.75px`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `stroke="currentColor"`

## Install

```bash
pnpm add @tile-ui/theme-zimadesign-icons
```

## Usage

### React

```tsx
import { SettingsIcon, HardDriveIcon, ZimaIcon } from '@tile-ui/theme-zimadesign-icons/react';

export function Example() {
	return (
		<>
			<SettingsIcon size={20} />
			<HardDriveIcon size={20} strokeWidth={1.75} />
			<ZimaIcon name="nas-device" size={20} title="NAS Storage" />
		</>
	);
}
```

### Vue 3

```tsx
import { SettingsIcon, ZimaIcon } from '@tile-ui/theme-zimadesign-icons/vue';
```

### SolidJS

```tsx
import { SettingsIcon, ZimaIcon } from '@tile-ui/theme-zimadesign-icons/solid';
```

### Framework-Agnostic Core / SVG Sprite

```ts
import { renderIconSvg, iconNames } from '@tile-ui/theme-zimadesign-icons';

const svg = renderIconSvg('settings', { size: 20 });
```

Or reference `@tile-ui/theme-zimadesign-icons/sprite.svg` with `<svg><use href="sprite.svg#zima-icon-settings" /></svg>`.

## License

MIT. See [LICENSE](./LICENSE).
