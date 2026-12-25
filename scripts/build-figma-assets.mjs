import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as sass from 'sass';

const repoRoot = path.resolve(import.meta.dirname, '..');
const themeEntry = path.join(repoRoot, 'packages/theme/scss/theme.scss');
const iconsManifestPath = path.join(repoRoot, 'packages/icons/dist/manifest.json');
const checkMode = process.argv.includes('--check');

function compileThemeModes() {
	const css = sass.compile(themeEntry).css;
	const modes = Object.fromEntries(
		['light', 'dark'].map((mode) => {
			const block = [...css.matchAll(/([^{}]+)\{([^{}]+)\}/g)].find(([, selector]) => selector.includes(`.${mode}`));
			if (!block) throw new Error(`Missing ${mode} mode block in compiled theme.scss`);
			return [mode, Object.fromEntries([...block[2].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]))];
		}),
	);
	return modes;
}

function resolveVar(modeMap, name, depth = 0) {
	if (depth > 10) return modeMap[name] ?? '';
	const raw = modeMap[name];
	if (!raw) return '';
	const simpleRef = raw.match(/^var\(--([\w-]+)\)$/);
	if (simpleRef && simpleRef[1] in modeMap) {
		return resolveVar(modeMap, simpleRef[1], depth + 1);
	}
	return raw;
}

function parseColorToRgba(colorStr) {
	const hex = colorStr.trim().match(/^#([0-9a-f]{6})$/i);
	if (hex) {
		const n = Number.parseInt(hex[1], 16);
		return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255, a: 1 };
	}
	const rgb = colorStr.trim().match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+))?\s*\)$/i);
	if (rgb) {
		return {
			r: Number(rgb[1]) / 255,
			g: Number(rgb[2]) / 255,
			b: Number(rgb[3]) / 255,
			a: rgb[4] !== undefined ? Number(rgb[4]) : 1,
		};
	}
	return { r: 0, g: 0, b: 0, a: 1 };
}

function escapeXml(value) {
	return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const SEMANTIC_KEYS = [
	['surface/canvas', 'tile-canvas', 'Primary workspace canvas'],
	['surface/sidebar', 'tile-sidebar-surface', '208px navigation sidebar rail'],
	['surface/recessed', 'tile-surface-recessed', 'Muted / recessed track surface'],
	['surface/subtle', 'tile-surface-subtle', 'Subtle secondary neutral hover surface'],
	['surface/card', 'tile-surface-base', 'Base card and grouped settings surface'],
	['surface/overlay', 'tile-surface-elevated', 'Floating popover, menu, and dialog surface'],
	['surface/selected', 'tile-selected-surface', 'Active sidebar item and sliding tab capsule'],
	['text/primary', 'tile-text-default', 'Primary UI ink'],
	['text/strong', 'tile-text-strong', 'High-emphasis heading ink'],
	['text/secondary', 'tile-text-subtle', 'Secondary metadata ink'],
	['text/sidebar-label', 'tile-text-sidebar-label', 'Sidebar section label (AA calibrated on sidebar)'],
	['text/tertiary', 'tile-text-placeholder', 'Placeholder and tertiary ink'],
	['border/divider', 'tile-hairline', 'Hairline card border and row divider'],
	['border/overlay', 'tile-border-overlay', 'Floating overlay panel border'],
	['border/control', 'tile-line', 'Default input and control border'],
	['border/strong', 'tile-line-strong', 'Strong outlined control border'],
	['brand/accent', 'tile-brand', 'Signature Zima Blue emphasis'],
	['brand/fill', 'tile-brand-fill', 'Filled primary button / badge background (AA calibrated)'],
	['brand/foreground', 'tile-badge-default-color', 'Primary filled button and badge label ink'],
	['brand/hover', 'tile-brand-hover', 'Primary hover fill'],
	['brand/active', 'tile-brand-active', 'Primary pressed fill'],
	['brand/tint', 'tile-brand-tint', 'Soft brand surface tint'],
	['brand/link', 'tile-text-link', 'Accessible link text'],
	['brand/focus-ring', 'tile-focus', '3px translucent focus ring halo'],
	['status/success', 'tile-success', 'Success indicator'],
	['status/success-border', 'tile-success-border', 'Success tinted surface border'],
	['status/success-tint', 'tile-success-tint', 'Success soft surface'],
	['status/success-text', 'tile-text-success', 'Success accessible text'],
	['status/warning', 'tile-warning', 'Warning indicator'],
	['status/warning-border', 'tile-warning-border', 'Warning tinted surface border'],
	['status/warning-tint', 'tile-warning-tint', 'Warning soft surface'],
	['status/warning-text', 'tile-text-warning', 'Warning accessible text'],
	['status/danger', 'tile-danger', 'Danger border / chart indicator'],
	['status/danger-border', 'tile-danger-border', 'Danger tinted surface border'],
	['status/danger-fill', 'tile-danger-fill', 'Filled destructive button / badge background'],
	['status/danger-foreground', 'tile-danger-foreground', 'Destructive button label ink'],
	['status/danger-tint', 'tile-danger-tint', 'Danger soft surface'],
	['status/danger-text', 'tile-text-danger', 'Danger accessible text'],
	['status/info', 'tile-info', 'Info indicator'],
	['status/info-border', 'tile-info-border', 'Info tinted surface border'],
	['status/info-tint', 'tile-info-tint', 'Info soft surface'],
	['status/info-text', 'tile-text-info', 'Info accessible text'],
	['chart/series-1', 'chart-1', 'Primary telemetry series (Zima Blue)'],
	['chart/series-2', 'chart-2', 'Secondary telemetry series (Emerald)'],
	['chart/series-3', 'chart-3', 'Tertiary telemetry series (Amber)'],
	['chart/series-4', 'chart-4', 'Quaternary telemetry series (Violet)'],
	['chart/series-5', 'chart-5', 'Alert telemetry series (Coral)'],
	['overlay/scrim', 'tile-overlay', 'Modal backdrop scrim'],
	['overlay/tooltip-bg', 'tile-tooltip-background', 'Floating inverted tooltip background'],
	['overlay/tooltip-fg', 'tile-tooltip-color', 'Floating tooltip foreground ink'],
	['control/secondary-bg', 'tile-button-secondary-background', 'Secondary button and neutral badge fill'],
	['control/switch-track', 'tile-switch-background', 'Unchecked switch track background'],
	['control/switch-thumb', 'tile-switch-thumb-background', 'Switch and slider thumb surface'],
	['control/tabs-track', 'tile-tabs-list-background', 'Segmented tabs pill track background'],
	['control/track', 'tile-fill', 'Progress and slider recessed track fill'],
	['control/tint', 'tile-tint', 'Interactive hover and active menu item highlight'],
];

const RADIUS_SPECS = [
	['xs', 4, 'Kbd and micro chips'],
	['sm', 8, 'Sidebar items, menu items, tooltips, sm inputs'],
	['control', 10, 'Default inputs, textareas, select triggers (--radius)'],
	['md', 12, 'Attachments, items, large inputs'],
	['panel', 14, 'Popovers, dropdown menus, alerts, toasts'],
	['card', 16, 'Cards, empty states, floating sidebars'],
	['dialog', 20, 'Dialogs and alert dialogs (Figma Radius/Containers/xl)'],
	['pill', 9999, 'Buttons, badges, switches, progress, segmented tabs (Figma Radius/Containers/Full)'],
];

const SPACING_SPECS = [
	['1', 4, 'Tight gap'],
	['1_5', 6, 'Figma Spacing/1_5'],
	['2', 8, 'Figma Spacing/2'],
	['3', 12, 'Control inline padding'],
	['4', 16, 'Card inner padding'],
	['6', 24, 'Section padding & dialog padding'],
	['14', 56, 'Figma Settings single-line row height'],
	['16', 64, 'Figma Window header height'],
	['52', 208, 'Figma Settings sidebar width'],
];

const CONTROL_HEIGHTS = [
	['xs', 24, 'Figma compact inline button / input / segmented control'],
	['sm', 32, 'Figma Buttons/M, Drop down, sidebar item'],
	['default', 36, 'Standard form button / input / select'],
	['lg', 40, 'Prominent CTA / floating capsule button'],
];

function buildW3cTokens(modes) {
	const colorLight = {};
	const colorDark = {};
	for (const [tokenPath, cssName, description] of SEMANTIC_KEYS) {
		const [group, leaf] = tokenPath.split('/');
		colorLight[group] ??= {};
		colorDark[group] ??= {};
		colorLight[group][leaf] = { $type: 'color', $value: resolveVar(modes.light, cssName), $description: description };
		colorDark[group][leaf] = { $type: 'color', $value: resolveVar(modes.dark, cssName), $description: description };
	}

	return {
		$schema: 'https://tr.designtokens.org/format/',
		$metadata: {
			name: '@tile-ui/theme-zimadesign',
			version: '0.1.0',
			source: 'packages/theme/scss/theme.scss',
			reference: 'ZimaOS 2.0 / Zima Design System 3.0',
		},
		color: { light: colorLight, dark: colorDark },
		radius: Object.fromEntries(RADIUS_SPECS.map(([k, v, d]) => [k, { $type: 'dimension', $value: `${v}px`, $description: d }])),
		spacing: Object.fromEntries(SPACING_SPECS.map(([k, v, d]) => [k, { $type: 'dimension', $value: `${v}px`, $description: d }])),
		controlHeight: Object.fromEntries(CONTROL_HEIGHTS.map(([k, v, d]) => [k, { $type: 'dimension', $value: `${v}px`, $description: d }])),
		typography: {
			fontFamily: {
				sans: { $type: 'fontFamily', $value: resolveVar(modes.light, 'tile-font-sans') },
				display: { $type: 'fontFamily', $value: "'Space Grotesk Variable', 'Space Grotesk', 'Inter Variable', sans-serif" },
				mono: { $type: 'fontFamily', $value: resolveVar(modes.light, 'tile-font-mono') },
			},
			fontSize: {
				xs: { $type: 'dimension', $value: '12px', $description: 'Figma Label' },
				sm: { $type: 'dimension', $value: '13px' },
				base: { $type: 'dimension', $value: '14px', $description: 'Figma Base-strong' },
				lg: { $type: 'dimension', $value: '16px' },
				xl: { $type: 'dimension', $value: '18px' },
				'2xl': { $type: 'dimension', $value: '22px' },
				'3xl': { $type: 'dimension', $value: '28px' },
			},
		},
		shadow: {
			light: {
				xs: { $type: 'shadow', $value: resolveVar(modes.light, 'tile-shadow-xs') },
				sm: { $type: 'shadow', $value: resolveVar(modes.light, 'tile-shadow-sm') },
				md: { $type: 'shadow', $value: resolveVar(modes.light, 'tile-shadow-md') },
				lg: { $type: 'shadow', $value: resolveVar(modes.light, 'tile-shadow-lg') },
			},
			dark: {
				xs: { $type: 'shadow', $value: resolveVar(modes.dark, 'tile-shadow-xs') },
				sm: { $type: 'shadow', $value: resolveVar(modes.dark, 'tile-shadow-sm') },
				md: { $type: 'shadow', $value: resolveVar(modes.dark, 'tile-shadow-md') },
				lg: { $type: 'shadow', $value: resolveVar(modes.dark, 'tile-shadow-lg') },
			},
		},
	};
}

function buildFigmaVariables(modes) {
	return {
		version: '1.0',
		generator: '@tile-ui/theme-zimadesign',
		collections: [
			{
				name: 'ZimaDesign / Semantic',
				modes: ['Light', 'Dark'],
				variables: SEMANTIC_KEYS.map(([tokenPath, cssName, description]) => {
					const lightValue = resolveVar(modes.light, cssName);
					const darkValue = resolveVar(modes.dark, cssName);
					return {
						name: tokenPath,
						type: 'COLOR',
						cssVariable: `--${cssName}`,
						description,
						valuesByMode: {
							Light: lightValue,
							Dark: darkValue,
						},
						rgbaByMode: {
							Light: parseColorToRgba(lightValue),
							Dark: parseColorToRgba(darkValue),
						},
					};
				}),
			},
			{
				name: 'ZimaDesign / Geometry',
				modes: ['Default'],
				variables: [
					...RADIUS_SPECS.map(([k, v, d]) => ({ name: `radius/${k}`, type: 'FLOAT', description: d, valuesByMode: { Default: v } })),
					...SPACING_SPECS.map(([k, v, d]) => ({ name: `spacing/${k}`, type: 'FLOAT', description: d, valuesByMode: { Default: v } })),
					...CONTROL_HEIGHTS.map(([k, v, d]) => ({ name: `height/${k}`, type: 'FLOAT', description: d, valuesByMode: { Default: v } })),
				],
			},
		],
	};
}

function buildFoundationsSvg(modes) {
	const width = 1440;
	const height = 1120;
	const swatchKeys = [
		['Canvas', 'tile-canvas'],
		['Sidebar', 'tile-sidebar-surface'],
		['Card', 'tile-surface-base'],
		['Recessed', 'tile-surface-recessed'],
		['Brand', 'tile-brand'],
		['Brand Fill', 'tile-brand-fill'],
		['Success', 'tile-success'],
		['Warning', 'tile-warning'],
		['Danger', 'tile-danger-fill'],
		['Text Primary', 'tile-text-default'],
		['Text Subtle', 'tile-text-subtle'],
		['Chart Violet', 'chart-4'],
	];

	const renderPaletteRow = (modeName, yOffset) => {
		const isDark = modeName === 'dark';
		const panelBg = isDark ? '#191919' : '#f5f5f5';
		const panelText = isDark ? '#f2f2ef' : '#191919';
		const subText = isDark ? '#aaa9a2' : '#6b6b6b';
		const stroke = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)';
		const cards = swatchKeys
			.map(([label, cssName], index) => {
				const col = index % 6;
				const row = Math.floor(index / 6);
				const x = 40 + col * 224;
				const y = yOffset + 64 + row * 124;
				const val = resolveVar(modes[modeName], cssName);
				return `<g id="swatch/${modeName}/${cssName}">
					<rect x="${x}" y="${y}" width="204" height="104" rx="14" fill="${isDark ? '#20201e' : '#ffffff'}" stroke="${stroke}" />
					<rect x="${x + 12}" y="${y + 12}" width="180" height="44" rx="10" fill="${escapeXml(val)}" stroke="${stroke}" />
					<text x="${x + 12}" y="${y + 74}" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="${panelText}">${escapeXml(label)}</text>
					<text x="${x + 12}" y="${y + 92}" font-family="JetBrains Mono, monospace" font-size="11" fill="${subText}">${escapeXml(val)}</text>
				</g>`;
			})
			.join('\n');
		return `<g id="Foundations/${modeName}-palette">
			<rect x="20" y="${yOffset}" width="1400" height="328" rx="20" fill="${panelBg}" stroke="${stroke}" />
			<text x="40" y="${yOffset + 38}" font-family="Space Grotesk, Inter, sans-serif" font-size="18" font-weight="600" fill="${panelText}">Color System — ${modeName === 'light' ? 'Light Mode' : 'Dark Mode'}</text>
			${cards}
		</g>`;
	};

	const radiusCards = RADIUS_SPECS.map(([name, px], i) => {
		const x = 40 + i * 168;
		const r = Math.min(px, 28);
		return `<g id="radius/${name}">
			<rect x="${x}" y="828" width="152" height="92" rx="14" fill="#ffffff" stroke="rgba(0,0,0,0.08)" />
			<rect x="${x + 48}" y="844" width="56" height="40" rx="${r}" fill="#ebf3ff" stroke="#0057ff" stroke-width="1.5" />
			<text x="${x + 76}" y="906" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="#191919">${name} (${px}px)</text>
		</g>`;
	}).join('\n');

	const typeRows = [
		['Display / 28px · Space Grotesk 600', 'Space Grotesk, Inter, sans-serif', 28, 600, 995],
		['Heading 2XL / 22px · Inter 600', 'Inter, sans-serif', 22, 600, 1028],
		['Base Strong / 14px · Inter 500 (Figma Base-strong)', 'Inter, sans-serif', 14, 500, 1054],
		['Label / 12px · Inter 500 (Figma Label)  ·  Telemetry: 43.5% · 221.5 KB/s · 1.4 TB', 'JetBrains Mono, monospace', 12, 500, 1078],
	]
		.map(([text, fam, sz, fw, y]) => `<text x="40" y="${y}" font-family="${fam}" font-size="${sz}" font-weight="${fw}" fill="#191919">${escapeXml(text)}</text>`)
		.join('\n');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
	<rect width="${width}" height="${height}" fill="#ffffff" />
	<g id="Header">
		<text x="24" y="42" font-family="Space Grotesk, Inter, sans-serif" font-size="24" font-weight="600" fill="#191919">@tile-ui/theme-zimadesign — 01 Foundations</text>
		<text x="24" y="64" font-family="Inter, sans-serif" font-size="13" fill="#6b6b6b">ZimaOS 2.0 / Zima Design System 3.0 · Offline Componentized Foundations Sheet</text>
	</g>
	${renderPaletteRow('light', 84)}
	${renderPaletteRow('dark', 432)}
	<g id="Foundations/radius-and-typography">
		<rect x="20" y="780" width="1400" height="320" rx="20" fill="#f5f5f5" stroke="rgba(0,0,0,0.08)" />
		<text x="40" y="812" font-family="Space Grotesk, Inter, sans-serif" font-size="18" font-weight="600" fill="#191919">Radius Scale &amp; Typography Hierarchy</text>
		${radiusCards}
		<rect x="32" y="948" width="1376" height="140" rx="14" fill="#ffffff" stroke="rgba(0,0,0,0.08)" />
		${typeRows}
	</g>
</svg>
`;
}

function buildComponentsSvg(modes, modeName) {
	const m = modes[modeName];
	const c = (k) => resolveVar(m, k);
	const bg = c('tile-canvas');
	const card = c('tile-surface-base');
	const sidebar = c('tile-sidebar-surface');
	const elevated = c('tile-surface-elevated');
	const recessed = c('tile-surface-recessed');
	const selected = c('tile-selected-surface');
	const ink = c('tile-text-default');
	const subtle = c('tile-text-subtle');
	const placeholder = c('tile-text-placeholder');
	const line = c('tile-line');
	const hairline = c('tile-hairline');
	const brand = c('tile-brand-fill');
	const brandAccent = c('tile-brand');
	const dangerFill = c('tile-danger-fill');
	const dangerFg = c('tile-danger-foreground');
	const secBg = c('tile-button-secondary-background');
	const infoTint = c('tile-info-tint');
	const infoText = c('tile-text-info');
	const infoBorder = c('tile-info-border');
	const dangerTint = c('tile-danger-tint');
	const dangerText = c('tile-text-danger');
	const dangerBorder = c('tile-danger-border');
	const successTint = c('tile-success-tint');
	const successText = c('tile-text-success');
	const tipBg = c('tile-tooltip-background');
	const tipFg = c('tile-tooltip-color');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1240" viewBox="0 0 1440 1240">
	<rect width="1440" height="1240" fill="${escapeXml(bg)}" />
	<g id="Header">
		<text x="32" y="46" font-family="Space Grotesk, Inter, sans-serif" font-size="24" font-weight="600" fill="${escapeXml(ink)}">@tile-ui/theme-zimadesign — 02 Components (${modeName === 'light' ? 'Light' : 'Dark'})</text>
		<text x="32" y="68" font-family="Inter, sans-serif" font-size="13" fill="${escapeXml(subtle)}">All 16 Core Components · Capsule Buttons (9999px) · 10px Inputs &amp; Select · Slider · 16px Cards · 20px Dialogs · 208px Sidebar</text>
	</g>

	<!-- Button Set -->
	<g id="ComponentSet/Button">
		<rect x="32" y="92" width="668" height="220" rx="16" fill="${escapeXml(card)}" stroke="${escapeXml(hairline)}" />
		<text x="52" y="122" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="${escapeXml(ink)}">Button (Variants &amp; Sizes: 24 / 32 / 36 / 40px) &amp; Badge</text>
		<g id="Button/variant=default,size=default">
			<rect x="52" y="144" width="104" height="36" rx="18" fill="${escapeXml(brand)}" />
			<text x="104" y="167" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="#ffffff">Primary</text>
		</g>
		<g id="Button/variant=secondary,size=default">
			<rect x="168" y="144" width="112" height="36" rx="18" fill="${escapeXml(secBg)}" stroke="${escapeXml(hairline)}" />
			<text x="224" y="167" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="${escapeXml(ink)}">Secondary</text>
		</g>
		<g id="Button/variant=outline,size=default">
			<rect x="292" y="144" width="98" height="36" rx="18" fill="${escapeXml(card)}" stroke="${escapeXml(line)}" />
			<text x="341" y="167" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="${escapeXml(ink)}">Outline</text>
		</g>
		<g id="Button/variant=destructive,size=default">
			<rect x="402" y="144" width="118" height="36" rx="18" fill="${escapeXml(dangerFill)}" />
			<text x="461" y="167" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="${escapeXml(dangerFg)}">Destructive</text>
		</g>
		<g id="Button/variant=ghost,size=default">
			<rect x="532" y="144" width="80" height="36" rx="18" fill="none" />
			<text x="572" y="167" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="${escapeXml(ink)}">Ghost</text>
		</g>
		<!-- Size Scale -->
		<g id="Button/size=xs"><rect x="52" y="206" width="66" height="24" rx="12" fill="${escapeXml(brand)}" /><text x="85" y="222" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="#ffffff">XS 24</text></g>
		<g id="Button/size=sm"><rect x="130" y="202" width="84" height="32" rx="16" fill="${escapeXml(brand)}" /><text x="172" y="222" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="#ffffff">SM 32</text></g>
		<g id="Button/size=default"><rect x="226" y="200" width="102" height="36" rx="18" fill="${escapeXml(brand)}" /><text x="277" y="223" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="#ffffff">Default 36</text></g>
		<g id="Button/size=lg"><rect x="340" y="198" width="114" height="40" rx="20" fill="${escapeXml(brand)}" /><text x="397" y="223" text-anchor="middle" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="#ffffff">Large 40</text></g>
		<!-- Badges -->
		<g id="ComponentSet/Badge">
			<rect x="52" y="264" width="76" height="24" rx="12" fill="${escapeXml(brand)}" /><text x="90" y="280" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="#ffffff">Active</text>
			<rect x="138" y="264" width="82" height="24" rx="12" fill="${escapeXml(secBg)}" /><text x="179" y="280" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="${escapeXml(ink)}">4 items</text>
			<rect x="230" y="264" width="82" height="24" rx="12" fill="${escapeXml(card)}" stroke="${escapeXml(line)}" /><text x="271" y="280" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="${escapeXml(ink)}">Outline</text>
			<rect x="322" y="264" width="84" height="24" rx="12" fill="${escapeXml(dangerFill)}" /><text x="364" y="280" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="${escapeXml(dangerFg)}">Critical</text>
		</g>
	</g>

	<!-- Form Controls Set -->
	<g id="ComponentSet/FormControls">
		<rect x="724" y="92" width="684" height="220" rx="16" fill="${escapeXml(card)}" stroke="${escapeXml(hairline)}" />
		<text x="744" y="122" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="${escapeXml(ink)}">Inputs, Switch, Checkbox, Radio &amp; Progress</text>
		<g id="Input/state=default">
			<rect x="744" y="142" width="290" height="36" rx="10" fill="${escapeXml(card)}" stroke="${escapeXml(line)}" />
			<text x="756" y="165" font-family="Inter, sans-serif" font-size="14" fill="${escapeXml(placeholder)}">zima-cube.local</text>
		</g>
		<g id="Input/state=focus">
			<rect x="1050" y="139" width="338" height="42" rx="13" fill="none" stroke="${escapeXml(c('tile-focus'))}" stroke-width="3" />
			<rect x="1052" y="142" width="334" height="36" rx="10" fill="${escapeXml(card)}" stroke="${escapeXml(brandAccent)}" stroke-width="1.5" />
			<text x="1064" y="165" font-family="Inter, sans-serif" font-size="14" fill="${escapeXml(ink)}">Main-Storage (Focused)</text>
		</g>
		<!-- Switch Checked & Unchecked -->
		<g id="Switch/state=checked">
			<rect x="744" y="204" width="40" height="22" rx="11" fill="${escapeXml(brandAccent)}" />
			<circle cx="773" cy="215" r="9" fill="#ffffff" />
		</g>
		<g id="Switch/state=unchecked">
			<rect x="798" y="204" width="40" height="22" rx="11" fill="${escapeXml(c('tile-switch-background'))}" />
			<circle cx="809" cy="215" r="9" fill="${escapeXml(c('tile-switch-thumb-background'))}" />
		</g>
		<!-- Checkbox -->
		<g id="Checkbox/state=checked">
			<rect x="862" y="206" width="18" height="18" rx="6" fill="${escapeXml(brand)}" />
			<path d="M866.5 215l3 3 6-6" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
		</g>
		<g id="Checkbox/state=unchecked">
			<rect x="892" y="206" width="18" height="18" rx="6" fill="${escapeXml(card)}" stroke="${escapeXml(c('tile-line-strong'))}" />
		</g>
		<!-- Radio -->
		<g id="Radio/state=checked">
			<circle cx="936" cy="215" r="9" fill="${escapeXml(brand)}" />
			<circle cx="936" cy="215" r="3.5" fill="#ffffff" />
		</g>
		<g id="Radio/state=unchecked">
			<circle cx="964" cy="215" r="9" fill="${escapeXml(card)}" stroke="${escapeXml(c('tile-line-strong'))}" />
		</g>
		<!-- Progress -->
		<g id="Progress/default">
			<rect x="744" y="256" width="642" height="8" rx="4" fill="${escapeXml(c('tile-fill'))}" />
			<rect x="744" y="256" width="418" height="8" rx="4" fill="${escapeXml(brandAccent)}" />
		</g>
		<text x="744" y="288" font-family="JetBrains Mono, monospace" font-size="12" fill="${escapeXml(subtle)}">Storage Pool Usage: 65.1% · 1.4 TB Available</text>
	</g>

	<!-- Tabs & Sidebar -->
	<g id="ComponentSet/Navigation">
		<rect x="32" y="336" width="668" height="288" rx="16" fill="${escapeXml(card)}" stroke="${escapeXml(hairline)}" />
		<text x="52" y="366" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="${escapeXml(ink)}">Segmented Tabs &amp; 208px ZimaOS Sidebar</text>
		<!-- Segmented Tabs -->
		<g id="Tabs/variant=segmented">
			<rect x="52" y="384" width="380" height="36" rx="18" fill="${escapeXml(c('tile-tabs-list-background'))}" />
			<rect x="55" y="387" width="116" height="30" rx="15" fill="${escapeXml(selected)}" stroke="${escapeXml(hairline)}" />
			<text x="113" y="407" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="${escapeXml(ink)}">Overview</text>
			<text x="238" y="407" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="${escapeXml(subtle)}">Live Monitor</text>
			<text x="364" y="407" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="${escapeXml(subtle)}">Storage</text>
		</g>
		<!-- Sidebar Preview -->
		<g id="Sidebar/default">
			<rect x="52" y="438" width="208" height="166" rx="14" fill="${escapeXml(sidebar)}" stroke="${escapeXml(hairline)}" />
			<text x="68" y="464" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="${escapeXml(c('tile-text-sidebar-label'))}">System</text>
			<rect x="62" y="476" width="188" height="32" rx="8" fill="${escapeXml(selected)}" stroke="${escapeXml(hairline)}" />
			<text x="76" y="497" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="${escapeXml(ink)}">General</text>
			<text x="76" y="531" font-family="Inter, sans-serif" font-size="13" fill="${escapeXml(ink)}">Storage</text>
			<text x="76" y="563" font-family="Inter, sans-serif" font-size="13" fill="${escapeXml(ink)}">Network &amp; Security</text>
		</g>
		<!-- Tooltip + Alert -->
		<g id="Tooltip/default">
			<rect x="284" y="438" width="196" height="30" rx="8" fill="${escapeXml(tipBg)}" stroke="${escapeXml(hairline)}" />
			<text x="382" y="458" text-anchor="middle" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="${escapeXml(tipFg)}">Keyboard shortcut: Cmd+K</text>
		</g>
		<g id="Alert/variant=default">
			<rect x="284" y="484" width="392" height="54" rx="14" fill="${escapeXml(infoTint)}" stroke="${escapeXml(infoBorder)}" />
			<text x="300" y="507" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="${escapeXml(infoText)}">ZimaOS 2.0 Ready</text>
			<text x="300" y="526" font-family="Inter, sans-serif" font-size="12" fill="${escapeXml(infoText)}">All storage pools and system services are healthy.</text>
		</g>
		<g id="Alert/variant=destructive">
			<rect x="284" y="550" width="392" height="54" rx="14" fill="${escapeXml(dangerTint)}" stroke="${escapeXml(dangerBorder)}" />
			<text x="300" y="573" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="${escapeXml(dangerText)}">Drive Temperature Warning</text>
			<text x="300" y="592" font-family="Inter, sans-serif" font-size="12" fill="${escapeXml(dangerText)}">Bay 2 NVMe reached 68 C; inspect cooling fan speed.</text>
		</g>
	</g>

	<!-- Dialog & Toast & Settings Card -->
	<g id="ComponentSet/Overlays">
		<rect x="724" y="336" width="684" height="288" rx="16" fill="${escapeXml(recessed)}" stroke="${escapeXml(hairline)}" />
		<text x="744" y="366" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="${escapeXml(ink)}">Dialog (20px Radius) &amp; Status Toast</text>
		<g id="Dialog/default">
			<rect x="744" y="384" width="380" height="220" rx="20" fill="${escapeXml(elevated)}" stroke="${escapeXml(c('tile-border-overlay'))}" />
			<text x="768" y="418" font-family="Inter, sans-serif" font-size="18" font-weight="600" fill="${escapeXml(ink)}">Create Virtual Machine</text>
			<text x="768" y="442" font-family="Inter, sans-serif" font-size="13" fill="${escapeXml(subtle)}">Allocate CPU cores, memory, and storage pool volume.</text>
			<rect x="768" y="462" width="332" height="36" rx="10" fill="${escapeXml(card)}" stroke="${escapeXml(line)}" />
			<text x="780" y="485" font-family="Inter, sans-serif" font-size="14" fill="${escapeXml(ink)}">ubuntu-24.04-server</text>
			<rect x="928" y="544" width="76" height="36" rx="18" fill="${escapeXml(secBg)}" /><text x="966" y="567" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="${escapeXml(ink)}">Cancel</text>
			<rect x="1014" y="544" width="86" height="36" rx="18" fill="${escapeXml(brand)}" /><text x="1057" y="567" text-anchor="middle" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="#ffffff">Create</text>
		</g>
		<g id="Toast/variant=success">
			<rect x="1144" y="384" width="244" height="68" rx="14" fill="${escapeXml(successTint)}" stroke="${escapeXml(c('tile-success-border'))}" />
			<text x="1160" y="410" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="${escapeXml(successText)}">Backup Completed</text>
			<text x="1160" y="432" font-family="Inter, sans-serif" font-size="12" fill="${escapeXml(successText)}">Synced 14.2 GB to NAS-Vault</text>
		</g>
		<g id="Toast/variant=default">
			<rect x="1144" y="468" width="244" height="68" rx="14" fill="${escapeXml(elevated)}" stroke="${escapeXml(c('tile-border-overlay'))}" />
			<text x="1160" y="494" font-family="Inter, sans-serif" font-size="13" font-weight="600" fill="${escapeXml(ink)}">Theme Switched</text>
			<text x="1160" y="516" font-family="Inter, sans-serif" font-size="12" fill="${escapeXml(subtle)}">Active mode: ${modeName}</text>
		</g>
	</g>

	<!-- Slider Set -->
	<g id="ComponentSet/Slider">
		<rect x="32" y="648" width="668" height="248" rx="16" fill="${escapeXml(card)}" stroke="${escapeXml(hairline)}" />
		<text x="52" y="678" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="${escapeXml(ink)}">Slider (6px Track, Brand Fill &amp; 18px Circular Thumb)</text>
		<g id="Slider/default">
			<text x="52" y="714" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="${escapeXml(ink)}">Cooling Fan Curve</text>
			<text x="676" y="714" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="12" fill="${escapeXml(subtle)}">68%</text>
			<rect x="52" y="732" width="624" height="6" rx="3" fill="${escapeXml(c('tile-fill'))}" />
			<rect x="52" y="732" width="424" height="6" rx="3" fill="${escapeXml(brandAccent)}" />
			<circle cx="476" cy="735" r="9" fill="#ffffff" stroke="${escapeXml(brandAccent)}" stroke-width="2" />
		</g>
		<g id="Slider/focus">
			<text x="52" y="792" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="${escapeXml(ink)}">Storage Pool Quota (Focused)</text>
			<text x="676" y="792" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="12" fill="${escapeXml(subtle)}">40% · 1.6 TB</text>
			<rect x="52" y="810" width="624" height="6" rx="3" fill="${escapeXml(c('tile-fill'))}" />
			<rect x="52" y="810" width="250" height="6" rx="3" fill="${escapeXml(brandAccent)}" />
			<circle cx="302" cy="813" r="13" fill="none" stroke="${escapeXml(c('tile-focus'))}" stroke-width="3" />
			<circle cx="302" cy="813" r="9" fill="#ffffff" stroke="${escapeXml(brandAccent)}" stroke-width="2" />
		</g>
		<text x="52" y="868" font-family="Inter, sans-serif" font-size="12" fill="${escapeXml(subtle)}">Continuous range input · pill track radius · 2px brand ring thumb · 4px focus halo</text>
	</g>

	<!-- Select Set -->
	<g id="ComponentSet/Select">
		<rect x="724" y="648" width="684" height="248" rx="16" fill="${escapeXml(card)}" stroke="${escapeXml(hairline)}" />
		<text x="744" y="678" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="${escapeXml(ink)}">Select (Closed Trigger &amp; Open Dropdown Menu)</text>
		<g id="Select/state=closed">
			<text x="744" y="708" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="${escapeXml(subtle)}">Closed (Default)</text>
			<rect x="744" y="718" width="292" height="36" rx="10" fill="${escapeXml(card)}" stroke="${escapeXml(line)}" />
			<text x="756" y="741" font-family="Inter, sans-serif" font-size="14" fill="${escapeXml(ink)}">RAID-5 (Balanced)</text>
			<path d="M1014 734l4 4 4-4" fill="none" stroke="${escapeXml(subtle)}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
			<text x="744" y="778" font-family="Inter, sans-serif" font-size="12" fill="${escapeXml(subtle)}">10px radius · 36px height · chevron indicator</text>
		</g>
		<g id="Select/state=open">
			<text x="1060" y="708" font-family="Inter, sans-serif" font-size="12" font-weight="500" fill="${escapeXml(subtle)}">Open (Focused + Menu)</text>
			<rect x="1058" y="716" width="332" height="40" rx="12" fill="none" stroke="${escapeXml(c('tile-focus'))}" stroke-width="3" />
			<rect x="1060" y="718" width="328" height="36" rx="10" fill="${escapeXml(card)}" stroke="${escapeXml(brandAccent)}" stroke-width="1.5" />
			<text x="1072" y="741" font-family="Inter, sans-serif" font-size="14" fill="${escapeXml(ink)}">RAID-5 (Balanced)</text>
			<path d="M1366 738l4-4 4 4" fill="none" stroke="${escapeXml(brandAccent)}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
			<rect x="1060" y="762" width="328" height="114" rx="14" fill="${escapeXml(elevated)}" stroke="${escapeXml(c('tile-border-overlay'))}" />
			<rect x="1066" y="768" width="316" height="32" rx="8" fill="${escapeXml(c('tile-tint'))}" />
			<text x="1078" y="789" font-family="Inter, sans-serif" font-size="13" font-weight="500" fill="${escapeXml(ink)}">RAID-5 (Balanced)</text>
			<path d="M1364 784l3 3 6-6" fill="none" stroke="${escapeXml(brandAccent)}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" />
			<text x="1078" y="822" font-family="Inter, sans-serif" font-size="13" fill="${escapeXml(ink)}">RAID-1 (Mirrored)</text>
			<text x="1078" y="854" font-family="Inter, sans-serif" font-size="13" fill="${escapeXml(subtle)}">JBOD (Single Pool)</text>
		</g>
	</g>

	<!-- Grouped Settings Card + Telemetry Chart Row -->
	<g id="ComponentSet/SettingsAndTelemetry">
		<rect x="32" y="920" width="1376" height="288" rx="16" fill="${escapeXml(card)}" stroke="${escapeXml(hairline)}" />
		<text x="52" y="952" font-family="Inter, sans-serif" font-size="15" font-weight="600" fill="${escapeXml(ink)}">Card, ZimaOS Grouped Settings Row (56px) &amp; 5-Series Telemetry Palette</text>
		<g id="Card/default">
			<rect x="52" y="972" width="640" height="56" rx="12" fill="${escapeXml(card)}" stroke="${escapeXml(hairline)}" />
			<text x="68" y="1005" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="${escapeXml(ink)}">Time Zone</text>
			<rect x="444" y="982" width="232" height="36" rx="10" fill="${escapeXml(card)}" stroke="${escapeXml(line)}" />
			<text x="456" y="1005" font-family="Inter, sans-serif" font-size="13" fill="${escapeXml(ink)}">(GMT+8) Asia / Shanghai</text>
			<rect x="52" y="1040" width="640" height="56" rx="12" fill="${escapeXml(card)}" stroke="${escapeXml(hairline)}" />
			<text x="68" y="1073" font-family="Inter, sans-serif" font-size="14" font-weight="500" fill="${escapeXml(ink)}">Background Blur</text>
			<rect x="636" y="1057" width="40" height="22" rx="11" fill="${escapeXml(brandAccent)}" />
			<circle cx="665" cy="1068" r="9" fill="#ffffff" />
		</g>
		<!-- Chart Bars / Trend Preview -->
		<rect x="724" y="972" width="664" height="216" rx="14" fill="${escapeXml(bg)}" stroke="${escapeXml(hairline)}" />
		<text x="744" y="1000" font-family="JetBrains Mono, monospace" font-size="13" font-weight="600" fill="${escapeXml(ink)}">CPU 43.5% · MEM 67.1% · NET 221.5 KB/s</text>
		<polyline points="748,1148 820,1110 892,1124 964,1066 1036,1080 1108,1034 1180,1050 1252,1012 1360,1026" fill="none" stroke="${escapeXml(c('chart-1'))}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
		<polyline points="748,1163 820,1136 892,1130 964,1113 1036,1106 1108,1090 1180,1098 1252,1080 1360,1073" fill="none" stroke="${escapeXml(c('chart-2'))}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
		<polyline points="748,1172 820,1166 892,1152 964,1158 1036,1140 1108,1132 1180,1144 1252,1126 1360,1116" fill="none" stroke="${escapeXml(c('chart-3'))}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
	</g>
</svg>
`;
}

function buildIconsSheetSvg(iconsManifest) {
	const cols = 12;
	const cellW = 112;
	const cellH = 96;
	const padX = 48;
	const padY = 96;
	const rows = Math.ceil(iconsManifest.icons.length / cols);
	const width = padX * 2 + cols * cellW;
	const height = padY + rows * cellH + 48;

	const cells = iconsManifest.icons
		.map((icon, index) => {
			const col = index % cols;
			const row = Math.floor(index / cols);
			const x = padX + col * cellW;
			const y = padY + row * cellH;
			const inner = icon.nodes
				.map(
					([tag, attrs]) =>
						`<${tag} ${Object.entries(attrs)
							.map(([k, v]) => `${k}="${escapeXml(v)}"`)
							.join(' ')} />`,
				)
				.join('');
			return `<g id="icon/${icon.category}/${icon.name}">
		<rect x="${x}" y="${y}" width="96" height="80" rx="12" fill="#ffffff" stroke="rgba(0,0,0,0.08)" />
		<g transform="translate(${x + 36}, ${y + 18})" fill="none" stroke="#191919" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${inner}</g>
		<text x="${x + 48}" y="${y + 66}" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" fill="#6b6b6b">${escapeXml(icon.name)}</text>
	</g>`;
		})
		.join('\n');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
	<rect width="${width}" height="${height}" fill="#f5f5f5" />
	<g id="Header">
		<text x="48" y="44" font-family="Space Grotesk, Inter, sans-serif" font-size="22" font-weight="600" fill="#191919">@tile-ui/theme-zimadesign-icons — 03 Icons (${iconsManifest.count} Components)</text>
		<text x="48" y="66" font-family="Inter, sans-serif" font-size="13" fill="#6b6b6b">24x24 Grid · 1.75px Rounded Stroke · ${iconsManifest.categories.ui} UI + ${iconsManifest.categories.system} System &amp; Hardware</text>
	</g>
	${cells}
</svg>
`;
}

function buildFigmaPluginManifest() {
	return {
		name: 'Tile UI ZimaDesign Kit Generator',
		id: 'tile-ui-zimadesign-offline-kit',
		api: '1.0.0',
		main: 'code.js',
		capabilities: [],
		enableProposedApi: false,
		editorType: ['figma'],
		networkAccess: {
			allowedDomains: ['none'],
		},
	};
}

function buildFigmaPluginCode(figmaVariables, iconsManifest) {
	const embeddedVariables = JSON.stringify(figmaVariables);
	const embeddedIcons = JSON.stringify(
		iconsManifest.icons.map((icon) => ({
			name: icon.name,
			category: icon.category,
			svg: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#191919" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icon.nodes
				.map(
					([tag, attrs]) =>
						`<${tag} ${Object.entries(attrs)
							.map(([k, v]) => `${k}="${v}"`)
							.join(' ')} />`,
				)
				.join('')}</svg>`,
		})),
	);

	return `// Generated by scripts/build-figma-assets.mjs from @tile-ui/theme-zimadesign & @tile-ui/theme-zimadesign-icons.
// Zero-dependency offline Figma Plugin: creates native VariableCollections (Light/Dark Semantic + Geometry),
// real Figma Variable bindings via setBoundVariableForPaint & setBoundVariable, TextStyles, EffectStyles,
// all 16 native ComponentSet / Component primitives (with live Light & Dark Variable Mode frames),
// and all 72 native 24x24 icon ComponentNodes inside Figma Desktop.

const ZIMA_VARIABLES = ${embeddedVariables};
const ZIMA_ICONS = ${embeddedIcons};

function boundSolidPaint(tokenName, variableMap, fallbackRgba) {
	const entry = tokenName && variableMap[tokenName] ? variableMap[tokenName] : null;
	const rgba = entry ? entry.rgba.Light : fallbackRgba || { r: 0, g: 0, b: 0, a: 1 };
	const paint = {
		type: 'SOLID',
		color: { r: rgba.r, g: rgba.g, b: rgba.b },
		opacity: rgba.a === undefined ? 1 : rgba.a,
	};
	if (entry && entry.variable && figma.variables && typeof figma.variables.setBoundVariableForPaint === 'function') {
		return [figma.variables.setBoundVariableForPaint(paint, 'color', entry.variable)];
	}
	return [paint];
}

function bindFill(node, tokenName, variableMap, fallbackRgba) {
	node.fills = boundSolidPaint(tokenName, variableMap, fallbackRgba);
}

function bindStroke(node, tokenName, variableMap, weight) {
	node.strokes = boundSolidPaint(tokenName, variableMap);
	node.strokeWeight = weight === undefined ? 1 : weight;
}

function bindRadius(node, radiusKey, geometryMap, fallbackPx) {
	const entry = geometryMap && geometryMap['radius/' + radiusKey] ? geometryMap['radius/' + radiusKey] : null;
	node.cornerRadius = entry ? entry.value : fallbackPx;
	if (entry && entry.variable && typeof node.setBoundVariable === 'function') {
		try {
			node.setBoundVariable('cornerRadius', entry.variable);
		} catch (_err) {
			const corners = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'];
			for (let i = 0; i < corners.length; i += 1) {
				try {
					node.setBoundVariable(corners[i], entry.variable);
				} catch (_inner) {}
			}
		}
	}
}

function setVariableMode(node, collection, modeId) {
	if (node && collection && modeId && typeof node.setExplicitVariableModeForCollection === 'function') {
		try {
			node.setExplicitVariableModeForCollection(collection, modeId);
		} catch (_err) {}
	}
}

async function loadBestFont() {
	const candidates = [
		{ family: 'Inter', style: 'Regular' },
		{ family: 'Inter', style: 'Medium' },
		{ family: 'Inter', style: 'Semi Bold' },
	];
	const loaded = {};
	for (const font of candidates) {
		try {
			await figma.loadFontAsync(font);
			loaded[font.style] = font;
		} catch (_err) {
			const fallback = { family: 'Roboto', style: font.style === 'Semi Bold' ? 'Bold' : font.style };
			try {
				await figma.loadFontAsync(fallback);
				loaded[font.style] = fallback;
			} catch (_err2) {
				const basic = { family: 'Inter', style: 'Regular' };
				await figma.loadFontAsync(basic);
				loaded[font.style] = basic;
			}
		}
	}
	return loaded;
}

function createVariableCollections() {
	const semanticSpec = ZIMA_VARIABLES.collections[0];
	const semanticCollection = figma.variables.createVariableCollection(semanticSpec.name);
	const lightModeId = semanticCollection.modes[0].modeId;
	semanticCollection.renameMode(lightModeId, 'Light');
	const darkModeId = semanticCollection.addMode('Dark');

	const variableMap = {};
	for (const def of semanticSpec.variables) {
		const variable = figma.variables.createVariable(def.name, semanticCollection, 'COLOR');
		variable.description = def.description;
		variable.setValueForMode(lightModeId, def.rgbaByMode.Light);
		variable.setValueForMode(darkModeId, def.rgbaByMode.Dark);
		variableMap[def.name] = { variable, rgba: def.rgbaByMode, description: def.description };
	}

	const geometrySpec = ZIMA_VARIABLES.collections[1];
	const geometryCollection = figma.variables.createVariableCollection(geometrySpec.name);
	const defaultModeId = geometryCollection.modes[0].modeId;
	geometryCollection.renameMode(defaultModeId, 'Default');

	const geometryMap = {};
	for (const def of geometrySpec.variables) {
		const variable = figma.variables.createVariable(def.name, geometryCollection, 'FLOAT');
		variable.description = def.description;
		variable.setValueForMode(defaultModeId, def.valuesByMode.Default);
		geometryMap[def.name] = { variable, value: def.valuesByMode.Default, description: def.description };
	}

	return { semanticCollection, geometryCollection, lightModeId, darkModeId, defaultModeId, variableMap, geometryMap };
}

function createStyles(fonts) {
	const textStyles = [
		['ZimaDesign / Display', 28, 35, 'Semi Bold'],
		['ZimaDesign / Heading 2XL', 22, 28, 'Semi Bold'],
		['ZimaDesign / Heading XL', 18, 24, 'Semi Bold'],
		['ZimaDesign / Heading LG', 16, 22, 'Semi Bold'],
		['ZimaDesign / Base-strong', 14, 16, 'Medium'],
		['ZimaDesign / Body', 14, 21, 'Regular'],
		['ZimaDesign / Body SM', 13, 18, 'Regular'],
		['ZimaDesign / Label', 12, 16, 'Medium'],
	];
	for (const [name, size, lineHeight, styleKey] of textStyles) {
		const style = figma.createTextStyle();
		style.name = name;
		style.fontName = fonts[styleKey] || fonts.Regular;
		style.fontSize = size;
		style.lineHeight = { unit: 'PIXELS', value: lineHeight };
	}

	const shadows = [
		['ZimaDesign / Shadow XS', 0, 1, 2, 0.055],
		['ZimaDesign / Shadow SM', 0, 2, 8, 0.07],
		['ZimaDesign / Shadow MD', 0, 8, 24, 0.1],
		['ZimaDesign / Overlay Shadow LG', 0, 16, 32, 0.12],
	];
	for (const [name, x, y, radius, opacity] of shadows) {
		const effect = figma.createEffectStyle();
		effect.name = name;
		effect.effects = [
			{
				type: 'DROP_SHADOW',
				color: { r: 0, g: 0, b: 0, a: opacity },
				offset: { x, y },
				radius,
				spread: 0,
				visible: true,
				blendMode: 'NORMAL',
			},
		];
	}
}

function makeBoundText(content, size, font, tokenName, variableMap, fallbackRgba) {
	const text = figma.createText();
	text.fontName = font;
	text.fontSize = size;
	text.characters = content;
	bindFill(text, tokenName, variableMap, fallbackRgba);
	return text;
}

function makeRect(w, h, x, y) {
	const node = typeof figma.createRectangle === 'function' ? figma.createRectangle() : figma.createFrame();
	node.resize(w, h);
	node.x = x;
	node.y = y;
	return node;
}

function buildFoundationsPage(page, fonts, ctx) {
	const { semanticCollection, lightModeId, darkModeId, variableMap, geometryMap } = ctx;
	const entries = Object.entries(variableMap);
	const cols = 6;
	const rows = Math.ceil(entries.length / cols);
	const panelW = 40 + cols * 208 + 24;
	const panelH = 88 + rows * 108 + 24;

	const modePanels = [
		['Semantic Tokens · Light Mode', lightModeId, 40],
		['Semantic Tokens · Dark Mode', darkModeId, 40 + panelH + 40],
	];

	for (const [panelTitle, modeId, panelY] of modePanels) {
		const panel = figma.createFrame();
		panel.name = panelTitle;
		panel.resize(panelW, panelH);
		panel.x = 40;
		panel.y = panelY;
		bindFill(panel, 'surface/canvas', variableMap);
		bindStroke(panel, 'border/divider', variableMap, 1);
		bindRadius(panel, 'dialog', geometryMap, 20);
		setVariableMode(panel, semanticCollection, modeId);

		const heading = makeBoundText(panelTitle, 20, fonts['Semi Bold'] || fonts.Medium, 'text/primary', variableMap);
		heading.x = 32;
		heading.y = 28;
		panel.appendChild(heading);

		entries.forEach(([name], idx) => {
			const col = idx % cols;
			const row = Math.floor(idx / cols);
			const card = figma.createFrame();
			card.name = name;
			card.resize(192, 92);
			card.x = 32 + col * 208;
			card.y = 76 + row * 108;
			bindFill(card, 'surface/card', variableMap);
			bindStroke(card, 'border/divider', variableMap, 1);
			bindRadius(card, 'md', geometryMap, 12);

			const chip = makeRect(168, 44, 12, 12);
			chip.name = 'swatch';
			bindFill(chip, name, variableMap);
			bindStroke(chip, 'border/divider', variableMap, 1);
			bindRadius(chip, 'sm', geometryMap, 8);
			card.appendChild(chip);

			const label = makeBoundText(name, 11, fonts.Medium || fonts.Regular, 'text/primary', variableMap);
			label.x = 12;
			label.y = 66;
			card.appendChild(label);

			panel.appendChild(card);
		});

		page.appendChild(panel);
	}
}

function buildComponentLibrary(page, fonts, ctx) {
	const { semanticCollection, lightModeId, darkModeId, variableMap, geometryMap } = ctx;
	const mediumFont = fonts.Medium || fonts.Regular;
	const semiboldFont = fonts['Semi Bold'] || mediumFont;

	const lightCanvas = figma.createFrame();
	lightCanvas.name = '02 · Components (Light Mode — Source)';
	lightCanvas.resize(1620, 1160);
	lightCanvas.x = 40;
	lightCanvas.y = 40;
	bindFill(lightCanvas, 'surface/canvas', variableMap);
	bindStroke(lightCanvas, 'border/divider', variableMap, 1);
	bindRadius(lightCanvas, 'dialog', geometryMap, 20);
	setVariableMode(lightCanvas, semanticCollection, lightModeId);
	page.appendChild(lightCanvas);

	const lightTitle = makeBoundText(
		'@tile-ui/theme-zimadesign — 16 Native Variable-Bound Components (Light Mode Source)',
		20,
		semiboldFont,
		'text/primary',
		variableMap,
	);
	lightTitle.x = 40;
	lightTitle.y = 28;
	lightCanvas.appendChild(lightTitle);

	const registeredArtifacts = [];

	// 1. Button (ComponentSet: variants primary, secondary, outline, ghost, danger x sizes sm, md, lg)
	const buttonVariants = [
		['primary', 'brand/fill', 'brand/foreground', null],
		['secondary', 'control/secondary-bg', 'text/primary', 'border/divider'],
		['outline', 'surface/card', 'text/primary', 'border/control'],
		['ghost', null, 'text/primary', null],
		['danger', 'status/danger-fill', 'status/danger-foreground', null],
	];
	const buttonSizes = [
		['sm', 32, 14, 13, 116],
		['md', 36, 16, 14, 128],
		['lg', 40, 20, 14, 142],
	];
	const buttonNodes = [];
	buttonVariants.forEach(([variant, fillToken, textToken, borderToken], rowIdx) => {
		let colX = 0;
		buttonSizes.forEach(([sizeName, height, padX, fontSize, width]) => {
			const comp = figma.createComponent();
			comp.name = \`variant=\${variant}, size=\${sizeName}\`;
			comp.layoutMode = 'HORIZONTAL';
			comp.primaryAxisAlignItems = 'CENTER';
			comp.counterAxisAlignItems = 'CENTER';
			comp.primaryAxisSizingMode = 'AUTO';
			comp.counterAxisSizingMode = 'FIXED';
			comp.resize(width, height);
			comp.paddingLeft = padX;
			comp.paddingRight = padX;
			bindRadius(comp, 'pill', geometryMap, 9999);
			if (fillToken) {
				bindFill(comp, fillToken, variableMap);
			} else {
				comp.fills = [];
			}
			if (borderToken) {
				bindStroke(comp, borderToken, variableMap, 1);
			}
			comp.appendChild(makeBoundText(\`\${variant} \${sizeName}\`, fontSize, mediumFont, textToken, variableMap));
			comp.x = colX;
			comp.y = rowIdx * 52;
			lightCanvas.appendChild(comp);
			buttonNodes.push(comp);
			colX += width + 20;
		});
	});
	const buttonSet = figma.combineAsVariants(buttonNodes, lightCanvas);
	buttonSet.name = 'Button';
	buttonSet.x = 40;
	buttonSet.y = 84;
	registeredArtifacts.push({ kind: 'set', node: buttonSet, x: 40, y: 84 });

	// 2. Input (ComponentSet: states default, focus, invalid, disabled)
	const inputStates = [
		['default', 'surface/card', 'border/control', 1, 'text/tertiary', 'zima-cube.local'],
		['focus', 'surface/card', 'brand/accent', 1.5, 'text/primary', 'Main-Storage'],
		['invalid', 'surface/card', 'status/danger', 1.5, 'text/primary', 'Invalid hostname'],
		['disabled', 'surface/recessed', 'border/divider', 1, 'text/tertiary', 'org_1042'],
	];
	const inputNodes = inputStates.map(([state, bgToken, strokeToken, strokeW, textToken, label], idx) => {
		const comp = figma.createComponent();
		comp.name = \`state=\${state}\`;
		comp.layoutMode = 'HORIZONTAL';
		comp.counterAxisAlignItems = 'CENTER';
		comp.resize(260, 36);
		comp.paddingLeft = 12;
		comp.paddingRight = 12;
		bindRadius(comp, 'control', geometryMap, 10);
		bindFill(comp, bgToken, variableMap);
		bindStroke(comp, strokeToken, variableMap, strokeW);
		comp.appendChild(makeBoundText(label, 14, fonts.Regular, textToken, variableMap));
		comp.x = (idx % 2) * 280;
		comp.y = Math.floor(idx / 2) * 52;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const inputSet = figma.combineAsVariants(inputNodes, lightCanvas);
	inputSet.name = 'Input';
	inputSet.x = 520;
	inputSet.y = 84;
	registeredArtifacts.push({ kind: 'set', node: inputSet, x: 520, y: 84 });

	// 3. Badge (ComponentSet: tones neutral, info, success, warning, danger)
	const badgeTones = [
		['neutral', 'control/secondary-bg', 'border/divider', 'text/primary', 'Neutral'],
		['info', 'status/info-tint', 'status/info-border', 'status/info-text', 'Syncing'],
		['success', 'status/success-tint', 'status/success-border', 'status/success-text', 'Healthy'],
		['warning', 'status/warning-tint', 'status/warning-border', 'status/warning-text', 'Warning'],
		['danger', 'status/danger-tint', 'status/danger-border', 'status/danger-text', 'Critical'],
	];
	const badgeNodes = badgeTones.map(([tone, bgToken, borderToken, textToken, label], idx) => {
		const comp = figma.createComponent();
		comp.name = \`tone=\${tone}\`;
		comp.layoutMode = 'HORIZONTAL';
		comp.primaryAxisAlignItems = 'CENTER';
		comp.counterAxisAlignItems = 'CENTER';
		comp.primaryAxisSizingMode = 'AUTO';
		comp.counterAxisSizingMode = 'FIXED';
		comp.resize(78, 24);
		comp.paddingLeft = 10;
		comp.paddingRight = 10;
		bindRadius(comp, 'pill', geometryMap, 9999);
		bindFill(comp, bgToken, variableMap);
		bindStroke(comp, borderToken, variableMap, 1);
		comp.appendChild(makeBoundText(label, 12, mediumFont, textToken, variableMap));
		comp.x = idx * 96;
		comp.y = 0;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const badgeSet = figma.combineAsVariants(badgeNodes, lightCanvas);
	badgeSet.name = 'Badge';
	badgeSet.x = 520;
	badgeSet.y = 212;
	registeredArtifacts.push({ kind: 'set', node: badgeSet, x: 520, y: 212 });

	// 4. Switch (ComponentSet: checked=false, checked=true)
	const switchNodes = [false, true].map((checked, idx) => {
		const comp = figma.createComponent();
		comp.name = \`checked=\${checked ? 'true' : 'false'}\`;
		comp.resize(40, 22);
		bindRadius(comp, 'pill', geometryMap, 9999);
		bindFill(comp, checked ? 'brand/accent' : 'control/switch-track', variableMap);
		const thumb = figma.createEllipse();
		thumb.name = 'thumb';
		thumb.resize(18, 18);
		thumb.x = checked ? 20 : 2;
		thumb.y = 2;
		bindFill(thumb, 'control/switch-thumb', variableMap);
		comp.appendChild(thumb);
		comp.x = idx * 56;
		comp.y = 0;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const switchSet = figma.combineAsVariants(switchNodes, lightCanvas);
	switchSet.name = 'Switch';
	switchSet.x = 520;
	switchSet.y = 276;
	registeredArtifacts.push({ kind: 'set', node: switchSet, x: 520, y: 276 });

	// 5. Checkbox (ComponentSet: checked=false, checked=true, indeterminate=true)
	const checkboxSpecs = [
		['checked=false', false, false],
		['checked=true', true, false],
		['indeterminate=true', false, true],
	];
	const checkboxNodes = checkboxSpecs.map(([variantName, isChecked, isIndeterminate], idx) => {
		const comp = figma.createComponent();
		comp.name = variantName;
		comp.resize(18, 18);
		bindRadius(comp, 'xs', geometryMap, 6);
		if (isChecked || isIndeterminate) {
			bindFill(comp, 'brand/fill', variableMap);
			bindStroke(comp, 'brand/fill', variableMap, 1);
		} else {
			bindFill(comp, 'surface/card', variableMap);
			bindStroke(comp, 'border/strong', variableMap, 1);
		}
		if (isChecked) {
			const checkSvg = figma.createNodeFromSvg(
				'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6.2L5 8.7L9.5 3.5" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
			);
			checkSvg.x = 3;
			checkSvg.y = 3;
			for (const child of [...checkSvg.children]) {
				bindStroke(child, 'brand/foreground', variableMap, 1.8);
			}
			comp.appendChild(checkSvg);
		} else if (isIndeterminate) {
			const dash = makeRect(10, 2, 4, 8);
			dash.name = 'indeterminate-bar';
			dash.cornerRadius = 1;
			bindFill(dash, 'brand/foreground', variableMap);
			comp.appendChild(dash);
		}
		comp.x = idx * 34;
		comp.y = 0;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const checkboxSet = figma.combineAsVariants(checkboxNodes, lightCanvas);
	checkboxSet.name = 'Checkbox';
	checkboxSet.x = 684;
	checkboxSet.y = 278;
	registeredArtifacts.push({ kind: 'set', node: checkboxSet, x: 684, y: 278 });

	// 6. Radio (ComponentSet: selected=false, selected=true)
	const radioNodes = [false, true].map((selected, idx) => {
		const comp = figma.createComponent();
		comp.name = \`selected=\${selected ? 'true' : 'false'}\`;
		comp.resize(18, 18);
		bindRadius(comp, 'pill', geometryMap, 9999);
		if (selected) {
			bindFill(comp, 'brand/fill', variableMap);
			bindStroke(comp, 'brand/fill', variableMap, 1);
			const dot = figma.createEllipse();
			dot.name = 'dot';
			dot.resize(6, 6);
			dot.x = 6;
			dot.y = 6;
			bindFill(dot, 'brand/foreground', variableMap);
			comp.appendChild(dot);
		} else {
			bindFill(comp, 'surface/card', variableMap);
			bindStroke(comp, 'border/strong', variableMap, 1);
		}
		comp.x = idx * 34;
		comp.y = 0;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const radioSet = figma.combineAsVariants(radioNodes, lightCanvas);
	radioSet.name = 'Radio';
	radioSet.x = 840;
	radioSet.y = 278;
	registeredArtifacts.push({ kind: 'set', node: radioSet, x: 840, y: 278 });

	// 11. Tooltip (Component: dark/inverted floating pill)
	const tooltip = figma.createComponent();
	tooltip.name = 'Tooltip';
	tooltip.layoutMode = 'HORIZONTAL';
	tooltip.primaryAxisAlignItems = 'CENTER';
	tooltip.counterAxisAlignItems = 'CENTER';
	tooltip.primaryAxisSizingMode = 'AUTO';
	tooltip.counterAxisSizingMode = 'FIXED';
	tooltip.resize(196, 30);
	tooltip.paddingLeft = 10;
	tooltip.paddingRight = 10;
	bindRadius(tooltip, 'sm', geometryMap, 8);
	bindFill(tooltip, 'overlay/tooltip-bg', variableMap);
	bindStroke(tooltip, 'border/overlay', variableMap, 1);
	tooltip.appendChild(makeBoundText('Keyboard shortcut: Cmd+K', 12, mediumFont, 'overlay/tooltip-fg', variableMap));
	tooltip.x = 1140;
	tooltip.y = 84;
	lightCanvas.appendChild(tooltip);
	registeredArtifacts.push({ kind: 'component', node: tooltip, x: 1140, y: 84 });

	// 14. Progress (ComponentSet: value=35, value=72, tone=success)
	const progressSpecs = [
		['value=35', 91, 'brand/accent'],
		['value=72', 187, 'brand/accent'],
		['tone=success', 260, 'status/success'],
	];
	const progressNodes = progressSpecs.map(([variantName, fillWidth, fillToken], idx) => {
		const comp = figma.createComponent();
		comp.name = variantName;
		comp.resize(260, 8);
		bindRadius(comp, 'pill', geometryMap, 9999);
		bindFill(comp, 'control/track', variableMap);
		const bar = makeRect(fillWidth, 8, 0, 0);
		bar.name = 'indicator';
		bindRadius(bar, 'pill', geometryMap, 9999);
		bindFill(bar, fillToken, variableMap);
		comp.appendChild(bar);
		comp.x = 0;
		comp.y = idx * 24;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const progressSet = figma.combineAsVariants(progressNodes, lightCanvas);
	progressSet.name = 'Progress';
	progressSet.x = 1140;
	progressSet.y = 152;
	registeredArtifacts.push({ kind: 'set', node: progressSet, x: 1140, y: 152 });

	// 15. Slider (Component: track, filled range, circular thumb)
	const slider = figma.createComponent();
	slider.name = 'Slider';
	slider.resize(260, 20);
	slider.fills = [];
	const sliderTrack = makeRect(260, 6, 0, 7);
	sliderTrack.name = 'track';
	bindRadius(sliderTrack, 'pill', geometryMap, 9999);
	bindFill(sliderTrack, 'control/track', variableMap);
	slider.appendChild(sliderTrack);
	const sliderRange = makeRect(172, 6, 0, 7);
	sliderRange.name = 'range';
	bindRadius(sliderRange, 'pill', geometryMap, 9999);
	bindFill(sliderRange, 'brand/accent', variableMap);
	slider.appendChild(sliderRange);
	const sliderThumb = figma.createEllipse();
	sliderThumb.name = 'thumb';
	sliderThumb.resize(18, 18);
	sliderThumb.x = 163;
	sliderThumb.y = 1;
	bindFill(sliderThumb, 'control/switch-thumb', variableMap);
	bindStroke(sliderThumb, 'brand/accent', variableMap, 2);
	slider.appendChild(sliderThumb);
	slider.x = 1140;
	slider.y = 264;
	lightCanvas.appendChild(slider);
	registeredArtifacts.push({ kind: 'component', node: slider, x: 1140, y: 264 });

	// 7. Tabs (ComponentSet: variant=segmented, variant=underline)
	const segmentedTabs = figma.createComponent();
	segmentedTabs.name = 'variant=segmented';
	segmentedTabs.resize(336, 36);
	bindRadius(segmentedTabs, 'pill', geometryMap, 9999);
	bindFill(segmentedTabs, 'control/tabs-track', variableMap);
	const activePill = figma.createFrame();
	activePill.name = 'active-pill';
	activePill.resize(108, 30);
	activePill.x = 3;
	activePill.y = 3;
	bindRadius(activePill, 'pill', geometryMap, 9999);
	bindFill(activePill, 'surface/selected', variableMap);
	bindStroke(activePill, 'border/divider', variableMap, 1);
	const segLabel1 = makeBoundText('Overview', 13, mediumFont, 'text/primary', variableMap);
	segLabel1.x = 24;
	segLabel1.y = 7;
	activePill.appendChild(segLabel1);
	segmentedTabs.appendChild(activePill);
	const segLabel2 = makeBoundText('Monitor', 13, mediumFont, 'text/secondary', variableMap);
	segLabel2.x = 140;
	segLabel2.y = 10;
	segmentedTabs.appendChild(segLabel2);
	const segLabel3 = makeBoundText('Storage', 13, mediumFont, 'text/secondary', variableMap);
	segLabel3.x = 248;
	segLabel3.y = 10;
	segmentedTabs.appendChild(segLabel3);
	segmentedTabs.x = 0;
	segmentedTabs.y = 0;
	lightCanvas.appendChild(segmentedTabs);

	const underlineTabs = figma.createComponent();
	underlineTabs.name = 'variant=underline';
	underlineTabs.resize(336, 36);
	underlineTabs.fills = [];
	const bottomRule = makeRect(336, 1, 0, 35);
	bottomRule.name = 'divider';
	bindFill(bottomRule, 'border/divider', variableMap);
	underlineTabs.appendChild(bottomRule);
	const activeBar = makeRect(84, 2, 12, 34);
	activeBar.name = 'active-indicator';
	activeBar.cornerRadius = 1;
	bindFill(activeBar, 'brand/accent', variableMap);
	underlineTabs.appendChild(activeBar);
	const undLabel1 = makeBoundText('Overview', 13, mediumFont, 'text/primary', variableMap);
	undLabel1.x = 22;
	undLabel1.y = 8;
	underlineTabs.appendChild(undLabel1);
	const undLabel2 = makeBoundText('Monitor', 13, mediumFont, 'text/secondary', variableMap);
	undLabel2.x = 132;
	undLabel2.y = 8;
	underlineTabs.appendChild(undLabel2);
	const undLabel3 = makeBoundText('Storage', 13, mediumFont, 'text/secondary', variableMap);
	undLabel3.x = 236;
	undLabel3.y = 8;
	underlineTabs.appendChild(undLabel3);
	underlineTabs.x = 0;
	underlineTabs.y = 56;
	lightCanvas.appendChild(underlineTabs);

	const tabsSet = figma.combineAsVariants([segmentedTabs, underlineTabs], lightCanvas);
	tabsSet.name = 'Tabs';
	tabsSet.x = 40;
	tabsSet.y = 404;
	registeredArtifacts.push({ kind: 'set', node: tabsSet, x: 40, y: 404 });

	// 16. Select (ComponentSet: state=closed, state=open with dropdown menu)
	const selectClosed = figma.createComponent();
	selectClosed.name = 'state=closed';
	selectClosed.resize(260, 36);
	bindRadius(selectClosed, 'control', geometryMap, 10);
	bindFill(selectClosed, 'surface/card', variableMap);
	bindStroke(selectClosed, 'border/control', variableMap, 1);
	const selectClosedValue = makeBoundText('RAID-5 (Balanced)', 14, fonts.Regular, 'text/primary', variableMap);
	selectClosedValue.x = 12;
	selectClosedValue.y = 9;
	selectClosed.appendChild(selectClosedValue);
	const selectClosedChevron = makeBoundText('v', 12, mediumFont, 'text/secondary', variableMap);
	selectClosedChevron.x = 238;
	selectClosedChevron.y = 10;
	selectClosed.appendChild(selectClosedChevron);
	selectClosed.x = 0;
	selectClosed.y = 0;
	lightCanvas.appendChild(selectClosed);

	const selectOpen = figma.createComponent();
	selectOpen.name = 'state=open';
	selectOpen.resize(260, 156);
	selectOpen.fills = [];
	const openTrigger = figma.createFrame();
	openTrigger.name = 'trigger';
	openTrigger.resize(260, 36);
	openTrigger.x = 0;
	openTrigger.y = 0;
	bindRadius(openTrigger, 'control', geometryMap, 10);
	bindFill(openTrigger, 'surface/card', variableMap);
	bindStroke(openTrigger, 'brand/accent', variableMap, 1.5);
	const openTriggerValue = makeBoundText('RAID-5 (Balanced)', 14, fonts.Regular, 'text/primary', variableMap);
	openTriggerValue.x = 12;
	openTriggerValue.y = 9;
	openTrigger.appendChild(openTriggerValue);
	const openTriggerChevron = makeBoundText('^', 12, mediumFont, 'brand/accent', variableMap);
	openTriggerChevron.x = 238;
	openTriggerChevron.y = 10;
	openTrigger.appendChild(openTriggerChevron);
	selectOpen.appendChild(openTrigger);

	const menuPanel = figma.createFrame();
	menuPanel.name = 'dropdown-menu';
	menuPanel.resize(260, 112);
	menuPanel.x = 0;
	menuPanel.y = 44;
	bindRadius(menuPanel, 'panel', geometryMap, 14);
	bindFill(menuPanel, 'surface/overlay', variableMap);
	bindStroke(menuPanel, 'border/overlay', variableMap, 1);

	const selectedOption = figma.createFrame();
	selectedOption.name = 'option-selected';
	selectedOption.resize(248, 32);
	selectedOption.x = 6;
	selectedOption.y = 6;
	bindRadius(selectedOption, 'sm', geometryMap, 8);
	bindFill(selectedOption, 'control/tint', variableMap);
	const opt1 = makeBoundText('RAID-5 (Balanced)', 13, mediumFont, 'text/primary', variableMap);
	opt1.x = 10;
	opt1.y = 8;
	selectedOption.appendChild(opt1);
	const optCheck = figma.createEllipse();
	optCheck.name = 'selected-indicator';
	optCheck.resize(6, 6);
	optCheck.x = 230;
	optCheck.y = 13;
	bindFill(optCheck, 'brand/accent', variableMap);
	selectedOption.appendChild(optCheck);
	menuPanel.appendChild(selectedOption);

	const opt2 = makeBoundText('RAID-1 (Mirrored)', 13, fonts.Regular, 'text/primary', variableMap);
	opt2.x = 16;
	opt2.y = 46;
	menuPanel.appendChild(opt2);

	const opt3 = makeBoundText('JBOD (Single Pool)', 13, fonts.Regular, 'text/secondary', variableMap);
	opt3.x = 16;
	opt3.y = 78;
	menuPanel.appendChild(opt3);

	selectOpen.appendChild(menuPanel);
	selectOpen.x = 284;
	selectOpen.y = 0;
	lightCanvas.appendChild(selectOpen);

	const selectSet = figma.combineAsVariants([selectClosed, selectOpen], lightCanvas);
	selectSet.name = 'Select';
	selectSet.x = 420;
	selectSet.y = 404;
	registeredArtifacts.push({ kind: 'set', node: selectSet, x: 420, y: 404 });

	// 13. Sidebar (Component: 208px ZimaOS navigation rail with active item pill)
	const sidebar = figma.createComponent();
	sidebar.name = 'Sidebar';
	sidebar.resize(208, 220);
	bindRadius(sidebar, 'card', geometryMap, 16);
	bindFill(sidebar, 'surface/sidebar', variableMap);
	bindStroke(sidebar, 'border/divider', variableMap, 1);
	const sidebarHeading = makeBoundText('System', 12, mediumFont, 'text/sidebar-label', variableMap);
	sidebarHeading.x = 16;
	sidebarHeading.y = 16;
	sidebar.appendChild(sidebarHeading);
	const activeNav = figma.createFrame();
	activeNav.name = 'active-item';
	activeNav.resize(188, 32);
	activeNav.x = 10;
	activeNav.y = 40;
	bindRadius(activeNav, 'sm', geometryMap, 8);
	bindFill(activeNav, 'surface/selected', variableMap);
	bindStroke(activeNav, 'border/divider', variableMap, 1);
	const navLabel1 = makeBoundText('General', 13, mediumFont, 'text/primary', variableMap);
	navLabel1.x = 12;
	navLabel1.y = 8;
	activeNav.appendChild(navLabel1);
	sidebar.appendChild(activeNav);
	['Storage', 'Network & Security', 'Applications'].forEach((itemLabel, idx) => {
		const navText = makeBoundText(itemLabel, 13, fonts.Regular, 'text/primary', variableMap);
		navText.x = 22;
		navText.y = 86 + idx * 34;
		sidebar.appendChild(navText);
	});
	sidebar.x = 1012;
	sidebar.y = 404;
	lightCanvas.appendChild(sidebar);
	registeredArtifacts.push({ kind: 'component', node: sidebar, x: 1012, y: 404 });

	// 8. Card (ComponentSet: surface=default, surface=elevated, surface=glass-recipe)
	const cardSpecs = [
		['default', 'surface/card', 'border/divider', 'System Storage', '1.4 TB Available · RAID-5 Healthy', false],
		['elevated', 'surface/overlay', 'border/overlay', 'Elevated Panel', 'Floating settings surface with soft shadow', false],
		['glass-recipe', 'surface/overlay', 'border/overlay', 'Glass Surface', 'Translucent backdrop blur (16px) recipe', true],
	];
	const cardNodes = cardSpecs.map(([surfaceName, fillToken, borderToken, heading, body, isGlass], idx) => {
		const comp = figma.createComponent();
		comp.name = \`surface=\${surfaceName}\`;
		comp.resize(320, 132);
		bindRadius(comp, 'card', geometryMap, 16);
		bindFill(comp, fillToken, variableMap);
		bindStroke(comp, borderToken, variableMap, 1);
		if (isGlass) {
			comp.effects = [{ type: 'BACKGROUND_BLUR', radius: 16, visible: true }];
		} else if (surfaceName === 'elevated') {
			comp.effects = [
				{
					type: 'DROP_SHADOW',
					color: { r: 0, g: 0, b: 0, a: 0.1 },
					offset: { x: 0, y: 8 },
					radius: 24,
					spread: 0,
					visible: true,
					blendMode: 'NORMAL',
				},
			];
		}
		const titleNode = makeBoundText(heading, 16, semiboldFont, 'text/primary', variableMap);
		titleNode.x = 16;
		titleNode.y = 16;
		comp.appendChild(titleNode);
		const bodyNode = makeBoundText(body, 13, fonts.Regular, 'text/secondary', variableMap);
		bodyNode.x = 16;
		bodyNode.y = 44;
		comp.appendChild(bodyNode);
		const chip = figma.createFrame();
		chip.name = 'status-chip';
		chip.resize(74, 24);
		chip.x = 16;
		chip.y = 88;
		bindRadius(chip, 'pill', geometryMap, 9999);
		bindFill(chip, 'status/success-tint', variableMap);
		bindStroke(chip, 'status/success-border', variableMap, 1);
		const chipText = makeBoundText('Healthy', 11, mediumFont, 'status/success-text', variableMap);
		chipText.x = 14;
		chipText.y = 5;
		chip.appendChild(chipText);
		comp.appendChild(chip);
		comp.x = idx * 344;
		comp.y = 0;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const cardSet = figma.combineAsVariants(cardNodes, lightCanvas);
	cardSet.name = 'Card';
	cardSet.x = 40;
	cardSet.y = 664;
	registeredArtifacts.push({ kind: 'set', node: cardSet, x: 40, y: 664 });

	// 9. Alert (ComponentSet: tones info, success, warning, danger)
	const alertSpecs = [
		['info', 'status/info-tint', 'status/info-border', 'status/info', 'status/info-text', 'ZimaOS 2.0 Ready', 'All storage pools and system services are healthy.'],
		['success', 'status/success-tint', 'status/success-border', 'status/success', 'status/success-text', 'Snapshot Verified', 'RAID-5 integrity check completed with zero errors.'],
		['warning', 'status/warning-tint', 'status/warning-border', 'status/warning', 'status/warning-text', 'Drive Temperature Warning', 'Bay 2 NVMe reached 68 C; inspect cooling fan curve.'],
		['danger', 'status/danger-tint', 'status/danger-border', 'status/danger', 'status/danger-text', 'Pool Degraded', 'Replace failed drive in Bay 4 to restore redundancy.'],
	];
	const alertNodes = alertSpecs.map(([tone, bgToken, borderToken, dotToken, textToken, titleText, descText], idx) => {
		const comp = figma.createComponent();
		comp.name = \`tone=\${tone}\`;
		comp.resize(360, 68);
		bindRadius(comp, 'panel', geometryMap, 14);
		bindFill(comp, bgToken, variableMap);
		bindStroke(comp, borderToken, variableMap, 1);
		const dot = figma.createEllipse();
		dot.name = 'indicator';
		dot.resize(8, 8);
		dot.x = 16;
		dot.y = 20;
		bindFill(dot, dotToken, variableMap);
		comp.appendChild(dot);
		const t = makeBoundText(titleText, 13, semiboldFont, textToken, variableMap);
		t.x = 34;
		t.y = 14;
		comp.appendChild(t);
		const d = makeBoundText(descText, 12, fonts.Regular, textToken, variableMap);
		d.x = 34;
		d.y = 36;
		comp.appendChild(d);
		comp.x = (idx % 2) * 380;
		comp.y = Math.floor(idx / 2) * 84;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const alertSet = figma.combineAsVariants(alertNodes, lightCanvas);
	alertSet.name = 'Alert';
	alertSet.x = 40;
	alertSet.y = 844;
	registeredArtifacts.push({ kind: 'set', node: alertSet, x: 40, y: 844 });

	// 10. Toast (ComponentSet: tones neutral, success, danger)
	const toastSpecs = [
		['neutral', 'surface/overlay', 'border/overlay', 'text/primary', 'text/secondary', 'Theme Switched', 'Active mode updated live'],
		['success', 'status/success-tint', 'status/success-border', 'status/success-text', 'status/success-text', 'Backup Completed', 'Synced 14.2 GB to NAS-Vault'],
		['danger', 'status/danger-tint', 'status/danger-border', 'status/danger-text', 'status/danger-text', 'Sync Interrupted', 'Check network uplink on eth0'],
	];
	const toastNodes = toastSpecs.map(([tone, bgToken, borderToken, titleToken, bodyToken, titleText, bodyText], idx) => {
		const comp = figma.createComponent();
		comp.name = \`tone=\${tone}\`;
		comp.resize(280, 68);
		bindRadius(comp, 'panel', geometryMap, 14);
		bindFill(comp, bgToken, variableMap);
		bindStroke(comp, borderToken, variableMap, 1);
		const t = makeBoundText(titleText, 13, semiboldFont, titleToken, variableMap);
		t.x = 16;
		t.y = 14;
		comp.appendChild(t);
		const b = makeBoundText(bodyText, 12, fonts.Regular, bodyToken, variableMap);
		b.x = 16;
		b.y = 36;
		comp.appendChild(b);
		comp.x = 0;
		comp.y = idx * 84;
		lightCanvas.appendChild(comp);
		return comp;
	});
	const toastSet = figma.combineAsVariants(toastNodes, lightCanvas);
	toastSet.name = 'Toast';
	toastSet.x = 824;
	toastSet.y = 844;
	registeredArtifacts.push({ kind: 'set', node: toastSet, x: 824, y: 844 });

	// 12. Dialog (Component: 20px modal surface with header, body, footer actions)
	const dialog = figma.createComponent();
	dialog.name = 'Dialog';
	dialog.resize(420, 216);
	bindRadius(dialog, 'dialog', geometryMap, 20);
	bindFill(dialog, 'surface/overlay', variableMap);
	bindStroke(dialog, 'border/overlay', variableMap, 1);
	const dialogTitle = makeBoundText('Create Virtual Machine', 18, semiboldFont, 'text/primary', variableMap);
	dialogTitle.x = 24;
	dialogTitle.y = 24;
	dialog.appendChild(dialogTitle);
	const dialogDesc = makeBoundText('Allocate CPU cores, memory, and storage pool volume.', 13, fonts.Regular, 'text/secondary', variableMap);
	dialogDesc.x = 24;
	dialogDesc.y = 54;
	dialog.appendChild(dialogDesc);
	const dialogField = figma.createFrame();
	dialogField.name = 'dialog-input';
	dialogField.resize(372, 36);
	dialogField.x = 24;
	dialogField.y = 88;
	bindRadius(dialogField, 'control', geometryMap, 10);
	bindFill(dialogField, 'surface/card', variableMap);
	bindStroke(dialogField, 'border/control', variableMap, 1);
	const dialogFieldText = makeBoundText('ubuntu-24.04-server', 14, fonts.Regular, 'text/primary', variableMap);
	dialogFieldText.x = 12;
	dialogFieldText.y = 9;
	dialogField.appendChild(dialogFieldText);
	dialog.appendChild(dialogField);
	const cancelBtn = figma.createFrame();
	cancelBtn.name = 'action-cancel';
	cancelBtn.resize(84, 36);
	cancelBtn.x = 212;
	cancelBtn.y = 156;
	bindRadius(cancelBtn, 'pill', geometryMap, 9999);
	bindFill(cancelBtn, 'control/secondary-bg', variableMap);
	bindStroke(cancelBtn, 'border/divider', variableMap, 1);
	const cancelLabel = makeBoundText('Cancel', 13, mediumFont, 'text/primary', variableMap);
	cancelLabel.x = 20;
	cancelLabel.y = 10;
	cancelBtn.appendChild(cancelLabel);
	dialog.appendChild(cancelBtn);
	const confirmBtn = figma.createFrame();
	confirmBtn.name = 'action-confirm';
	confirmBtn.resize(88, 36);
	confirmBtn.x = 308;
	confirmBtn.y = 156;
	bindRadius(confirmBtn, 'pill', geometryMap, 9999);
	bindFill(confirmBtn, 'brand/fill', variableMap);
	const confirmLabel = makeBoundText('Create', 13, mediumFont, 'brand/foreground', variableMap);
	confirmLabel.x = 22;
	confirmLabel.y = 10;
	confirmBtn.appendChild(confirmLabel);
	dialog.appendChild(confirmBtn);
	dialog.x = 1144;
	dialog.y = 844;
	lightCanvas.appendChild(dialog);
	registeredArtifacts.push({ kind: 'component', node: dialog, x: 1144, y: 844 });

	// Dark Mode Live Variable Showcase Frame (instances of all 16 components switched to Dark Variable Mode)
	const darkCanvas = figma.createFrame();
	darkCanvas.name = '02 · Components (Dark Mode — Live Variable Preview)';
	darkCanvas.resize(1620, 1160);
	darkCanvas.x = 1720;
	darkCanvas.y = 40;
	bindFill(darkCanvas, 'surface/canvas', variableMap);
	bindStroke(darkCanvas, 'border/divider', variableMap, 1);
	bindRadius(darkCanvas, 'dialog', geometryMap, 20);
	setVariableMode(darkCanvas, semanticCollection, darkModeId);
	page.appendChild(darkCanvas);

	const darkTitle = makeBoundText(
		'@tile-ui/theme-zimadesign — Live Dark Mode Instances (ZimaDesign / Semantic = Dark)',
		20,
		semiboldFont,
		'text/primary',
		variableMap,
	);
	darkTitle.x = 40;
	darkTitle.y = 28;
	darkCanvas.appendChild(darkTitle);

	for (const artifact of registeredArtifacts) {
		if (artifact.kind === 'component' && typeof artifact.node.createInstance === 'function') {
			const inst = artifact.node.createInstance();
			inst.x = artifact.x;
			inst.y = artifact.y;
			darkCanvas.appendChild(inst);
		} else if (artifact.kind === 'set' && artifact.node.children) {
			for (const variantComp of artifact.node.children) {
				if (typeof variantComp.createInstance === 'function') {
					const inst = variantComp.createInstance();
					inst.x = artifact.x + variantComp.x;
					inst.y = artifact.y + variantComp.y;
					darkCanvas.appendChild(inst);
				}
			}
		}
	}
}

function buildIconComponents(page) {
	const cols = 12;
	ZIMA_ICONS.forEach((icon, index) => {
		const col = index % cols;
		const row = Math.floor(index / cols);
		const comp = figma.createComponent();
		comp.name = \`\${icon.category}/\${icon.name}\`;
		comp.resize(24, 24);
		comp.x = 40 + col * 64;
		comp.y = 80 + row * 64;
		const imported = figma.createNodeFromSvg(icon.svg);
		for (const child of [...imported.children]) {
			comp.appendChild(child);
		}
		imported.remove();
		page.appendChild(comp);
	});
}

async function run() {
	const fonts = await loadBestFont();
	const ctx = createVariableCollections();
	const { variableMap, geometryMap } = ctx;
	createStyles(fonts);

	const coverPage = figma.currentPage;
	coverPage.name = '00 · Cover';
	const coverFrame = figma.createFrame();
	coverFrame.name = 'Cover';
	coverFrame.resize(1280, 720);
	bindFill(coverFrame, 'surface/canvas', variableMap);
	bindRadius(coverFrame, 'dialog', geometryMap, 20);
	const title = makeBoundText('@tile-ui/theme-zimadesign', 36, fonts['Semi Bold'] || fonts.Medium, 'text/primary', variableMap);
	title.x = 80;
	title.y = 260;
	const subtitle = makeBoundText(
		'ZimaOS 2.0 / Zima Design System 3.0 · Offline Variable-Bound Figma Kit (16 Components + 72 Icons)',
		18,
		fonts.Regular,
		'text/secondary',
		variableMap,
	);
	subtitle.x = 80;
	subtitle.y = 320;
	coverFrame.appendChild(title);
	coverFrame.appendChild(subtitle);
	coverPage.appendChild(coverFrame);

	const foundationsPage = figma.createPage();
	foundationsPage.name = '01 · Foundations';
	buildFoundationsPage(foundationsPage, fonts, ctx);

	const componentsPage = figma.createPage();
	componentsPage.name = '02 · Components';
	buildComponentLibrary(componentsPage, fonts, ctx);

	const iconsPage = figma.createPage();
	iconsPage.name = '03 · Icons (72)';
	buildIconComponents(iconsPage);

	figma.notify('Generated @tile-ui/theme-zimadesign kit (4 pages, Light/Dark Semantic + Geometry Variables, 16 Components, 72 Icons). Use File > Save local copy to export .fig.');
	figma.closePlugin();
}

run().catch((err) => {
	figma.notify(\`ZimaDesign Kit Generator error: \${err && err.message ? err.message : String(err)}\`, { error: true });
	figma.closePlugin();
});
`;
}

const modes = compileThemeModes();
const iconsManifest = JSON.parse(fs.readFileSync(iconsManifestPath, 'utf8'));
const w3cTokens = buildW3cTokens(modes);
const figmaVariables = buildFigmaVariables(modes);

const outputs = new Map([
	['docs/tokens/zimadesign.tokens.json', `${JSON.stringify(w3cTokens, null, 2)}\n`],
	['docs/figma/variables/zimadesign-figma-variables.json', `${JSON.stringify(figmaVariables, null, 2)}\n`],
	['docs/figma/sheets/01-foundations.svg', buildFoundationsSvg(modes)],
	['docs/figma/sheets/02-components-light.svg', buildComponentsSvg(modes, 'light')],
	['docs/figma/sheets/02-components-dark.svg', buildComponentsSvg(modes, 'dark')],
	['docs/figma/sheets/03-icons-sheet.svg', buildIconsSheetSvg(iconsManifest)],
	['docs/figma/plugin/manifest.json', `${JSON.stringify(buildFigmaPluginManifest(), null, 2)}\n`],
	['docs/figma/plugin/code.js', buildFigmaPluginCode(figmaVariables, iconsManifest)],
]);

if (checkMode) {
	for (const [relPath, expected] of outputs) {
		const abs = path.join(repoRoot, relPath);
		assert.ok(fs.existsSync(abs), `Missing generated docs/Figma asset: ${relPath}`);
		assert.equal(fs.readFileSync(abs, 'utf8'), expected, `${relPath} is out of date. Run \`pnpm docs:build\`.`);
	}
	console.log(`Verified ${outputs.size} generated design token and offline Figma assets.`);
} else {
	for (const [relPath, content] of outputs) {
		const abs = path.join(repoRoot, relPath);
		fs.mkdirSync(path.dirname(abs), { recursive: true });
		fs.writeFileSync(abs, content);
	}
	console.log(`Generated ${outputs.size} design token and offline Figma assets.`);
}
