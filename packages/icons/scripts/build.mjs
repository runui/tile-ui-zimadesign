import fs from 'node:fs';
import path from 'node:path';

const packageDir = path.resolve(import.meta.dirname, '..');
const svgRoot = path.join(packageDir, 'svg');
const distDir = path.join(packageDir, 'dist');

const ALLOWED_TAGS = new Set(['path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse']);

function toPascalCase(name) {
	return name
		.split('-')
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join('');
}

function parseSvgFile(filePath) {
	const raw = fs.readFileSync(filePath, 'utf8');
	if (!raw.includes('viewBox="0 0 24 24"')) {
		throw new Error(`${filePath}: must declare viewBox="0 0 24 24"`);
	}
	if (/<script\b|\bon[a-z]+\s*=|#[0-9a-fA-F]{3,8}/i.test(raw)) {
		throw new Error(`${filePath}: forbidden script, event handler, or hardcoded hex color`);
	}

	const innerMatch = raw.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
	if (!innerMatch) throw new Error(`${filePath}: invalid SVG root`);

	const nodes = [];
	const tagRegex = /<([a-z]+)\s+([^>]*?)\/>/g;
	for (const match of innerMatch[1].matchAll(tagRegex)) {
		const [, tag, attrString] = match;
		if (!ALLOWED_TAGS.has(tag)) {
			throw new Error(`${filePath}: unsupported SVG tag <${tag}>`);
		}
		const attrs = {};
		for (const attrMatch of attrString.matchAll(/([a-zA-Z0-9:-]+)="([^"]*)"/g)) {
			attrs[attrMatch[1]] = attrMatch[2];
		}
		nodes.push([tag, attrs]);
	}
	if (nodes.length === 0) throw new Error(`${filePath}: no vector primitives found`);
	return { raw, inner: innerMatch[1].trim(), nodes };
}

const categories = ['ui', 'system'];
const icons = [];

for (const category of categories) {
	const dir = path.join(svgRoot, category);
	if (!fs.existsSync(dir)) continue;
	for (const filename of fs
		.readdirSync(dir)
		.filter((f) => f.endsWith('.svg'))
		.sort()) {
		const name = filename.replace(/\.svg$/, '');
		const pascalName = `${toPascalCase(name)}Icon`;
		const parsed = parseSvgFile(path.join(dir, filename));
		icons.push({
			name,
			pascalName,
			category,
			tags: [category, ...name.split('-')],
			inner: parsed.inner,
			nodes: parsed.nodes,
		});
	}
}

icons.sort((a, b) => a.name.localeCompare(b.name));

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(path.join(distDir, 'react'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'vue'), { recursive: true });
fs.mkdirSync(path.join(distDir, 'solid'), { recursive: true });

// 1. manifest.json
const manifest = {
	name: '@tile-ui/theme-zimadesign-icons',
	count: icons.length,
	viewBox: '0 0 24 24',
	defaultStrokeWidth: 1.75,
	categories: Object.fromEntries(categories.map((cat) => [cat, icons.filter((i) => i.category === cat).length])),
	icons: icons.map(({ name, pascalName, category, tags, nodes }) => ({ name, pascalName, category, tags, nodes })),
};
fs.writeFileSync(path.join(distDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

// 2. sprite.svg
const spriteSymbols = icons
	.map(
		({ name, inner }) =>
			`\t<symbol id="zima-icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${inner}</symbol>`,
	)
	.join('\n');
fs.writeFileSync(path.join(distDir, 'sprite.svg'), `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${spriteSymbols}\n</svg>\n`);

// 3. Framework-agnostic Core (dist/index.js + dist/index.d.ts)
const coreCatalogJson = JSON.stringify(manifest.icons);
const coreJs = `export const iconCatalog = ${coreCatalogJson};

export const iconNames = iconCatalog.map((icon) => icon.name);

export const iconsByName = Object.fromEntries(iconCatalog.map((icon) => [icon.name, icon]));

function escapeXml(value) {
	return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderIconSvg(name, options = {}) {
	const entry = iconsByName[name];
	if (!entry) throw new Error(\`Unknown ZimaDesign icon: \${name}\`);
	const { size = 20, strokeWidth = 1.75, color = 'currentColor', className = '', title = '' } = options;
	const aria = title ? \`role="img" aria-label="\${escapeXml(title)}"\` : 'aria-hidden="true"';
	const cls = className ? \` class="\${escapeXml(className)}"\` : '';
	const titleNode = title ? \`<title>\${escapeXml(title)}</title>\` : '';
	const body = entry.nodes
		.map(([tag, attrs]) => \`<\${tag} \${Object.entries(attrs).map(([k, v]) => \`\${k}="\${escapeXml(v)}"\`).join(' ')} />\`)
		.join('');
	return \`<svg xmlns="http://www.w3.org/2000/svg" width="\${escapeXml(size)}" height="\${escapeXml(size)}" viewBox="0 0 24 24" fill="none" stroke="\${escapeXml(color)}" stroke-width="\${escapeXml(strokeWidth)}" stroke-linecap="round" stroke-linejoin="round"\${cls} \${aria}>\${titleNode}\${body}</svg>\`;
}
`;
fs.writeFileSync(path.join(distDir, 'index.js'), coreJs);

const unionType = icons.map((i) => `'${i.name}'`).join(' | ');
const coreDts = `export type IconName = ${unionType};
export type IconCategory = 'ui' | 'system';
export type IconNode = [tag: string, attrs: Record<string, string>];

export interface IconMetadata {
	name: IconName;
	pascalName: string;
	category: IconCategory;
	tags: string[];
	nodes: IconNode[];
}

export interface RenderIconOptions {
	size?: number | string;
	strokeWidth?: number | string;
	color?: string;
	className?: string;
	title?: string;
}

export declare const iconCatalog: readonly IconMetadata[];
export declare const iconNames: readonly IconName[];
export declare const iconsByName: Record<IconName, IconMetadata>;
export declare function renderIconSvg(name: IconName, options?: RenderIconOptions): string;
`;
fs.writeFileSync(path.join(distDir, 'index.d.ts'), coreDts);

// 4. React Entry (dist/react/index.js + dist/react/index.d.ts)
const reactExports = icons.map((i) => `export const ${i.pascalName} = /*#__PURE__*/ createReactIcon('${i.name}', '${i.pascalName}', ${JSON.stringify(i.nodes)});`).join('\n');

const reactJs = `import { createElement, forwardRef } from 'react';
import { iconsByName } from '../index.js';

function createReactIcon(name, displayName, nodes) {
	const Component = forwardRef(function ZimaSvgIcon(
		{ size = 20, strokeWidth = 1.75, color = 'currentColor', title, className, ...rest },
		ref,
	) {
		const children = [];
		if (title) children.push(createElement('title', { key: 'title' }, title));
		nodes.forEach(([tag, attrs], index) => {
			children.push(createElement(tag, { key: index, ...attrs }));
		});
		return createElement(
			'svg',
			{
				ref,
				xmlns: 'http://www.w3.org/2000/svg',
				width: size,
				height: size,
				viewBox: '0 0 24 24',
				fill: 'none',
				stroke: color,
				strokeWidth,
				strokeLinecap: 'round',
				strokeLinejoin: 'round',
				className,
				'data-zima-icon': name,
				...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true }),
				...rest,
			},
			...children,
		);
	});
	Component.displayName = displayName;
	return Component;
}

${reactExports}

export const ZimaIcon = forwardRef(function ZimaIcon({ name, ...props }, ref) {
	const entry = iconsByName[name];
	if (!entry) return null;
	const DynamicIcon = createReactIcon(entry.name, entry.pascalName, entry.nodes);
	return createElement(DynamicIcon, { ...props, ref });
});
ZimaIcon.displayName = 'ZimaIcon';

export { iconCatalog, iconNames } from '../index.js';
`;
fs.writeFileSync(path.join(distDir, 'react/index.js'), reactJs);

const reactDtsExports = icons.map((i) => `export declare const ${i.pascalName}: ZimaIconComponent;`).join('\n');
const reactDts = `import type { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';
import type { IconMetadata, IconName } from '../index.js';

export interface ZimaIconProps extends Omit<SVGProps<SVGSVGElement>, 'color'> {
	size?: number | string;
	strokeWidth?: number | string;
	color?: string;
	title?: string;
}

export type ZimaIconComponent = ForwardRefExoticComponent<ZimaIconProps & RefAttributes<SVGSVGElement>>;

${reactDtsExports}

export declare const ZimaIcon: ForwardRefExoticComponent<({ name: IconName } & ZimaIconProps) & RefAttributes<SVGSVGElement>>;
export declare const iconCatalog: readonly IconMetadata[];
export declare const iconNames: readonly IconName[];
export type { IconCategory, IconMetadata, IconName } from '../index.js';
`;
fs.writeFileSync(path.join(distDir, 'react/index.d.ts'), reactDts);

// 5. Vue 3 Entry (dist/vue/index.js + dist/vue/index.d.ts)
const vueExports = icons.map((i) => `export const ${i.pascalName} = /*#__PURE__*/ createVueIcon('${i.name}', '${i.pascalName}', ${JSON.stringify(i.nodes)});`).join('\n');

const vueJs = `import { defineComponent, h } from 'vue';
import { iconsByName } from '../index.js';

function createVueIcon(name, displayName, nodes) {
	return defineComponent({
		name: displayName,
		props: {
			size: { type: [Number, String], default: 20 },
			strokeWidth: { type: [Number, String], default: 1.75 },
			color: { type: String, default: 'currentColor' },
			title: { type: String, default: undefined },
		},
		setup(props, { attrs }) {
			return () => {
				const children = [];
				if (props.title) children.push(h('title', props.title));
				for (const [tag, nodeAttrs] of nodes) {
					children.push(h(tag, nodeAttrs));
				}
				return h(
					'svg',
					{
						xmlns: 'http://www.w3.org/2000/svg',
						width: props.size,
						height: props.size,
						viewBox: '0 0 24 24',
						fill: 'none',
						stroke: props.color,
						'stroke-width': props.strokeWidth,
						'stroke-linecap': 'round',
						'stroke-linejoin': 'round',
						'data-zima-icon': name,
						...(props.title ? { role: 'img', 'aria-label': props.title } : { 'aria-hidden': 'true' }),
						...attrs,
					},
					children,
				);
			};
		},
	});
}

${vueExports}

export const ZimaIcon = defineComponent({
	name: 'ZimaIcon',
	props: {
		name: { type: String, required: true },
		size: { type: [Number, String], default: 20 },
		strokeWidth: { type: [Number, String], default: 1.75 },
		color: { type: String, default: 'currentColor' },
		title: { type: String, default: undefined },
	},
	setup(props, { attrs }) {
		return () => {
			const entry = iconsByName[props.name];
			if (!entry) return null;
			const children = [];
			if (props.title) children.push(h('title', props.title));
			for (const [tag, nodeAttrs] of entry.nodes) children.push(h(tag, nodeAttrs));
			return h(
				'svg',
				{
					xmlns: 'http://www.w3.org/2000/svg',
					width: props.size,
					height: props.size,
					viewBox: '0 0 24 24',
					fill: 'none',
					stroke: props.color,
					'stroke-width': props.strokeWidth,
					'stroke-linecap': 'round',
					'stroke-linejoin': 'round',
					'data-zima-icon': entry.name,
					...(props.title ? { role: 'img', 'aria-label': props.title } : { 'aria-hidden': 'true' }),
					...attrs,
				},
				children,
			);
		};
	},
});

export { iconCatalog, iconNames } from '../index.js';
`;
fs.writeFileSync(path.join(distDir, 'vue/index.js'), vueJs);

const vueDtsExports = icons.map((i) => `export declare const ${i.pascalName}: DefineComponent<ZimaIconProps>;`).join('\n');
const vueDts = `import type { DefineComponent } from 'vue';
import type { IconMetadata, IconName } from '../index.js';

export interface ZimaIconProps {
	size?: number | string;
	strokeWidth?: number | string;
	color?: string;
	title?: string;
}

${vueDtsExports}

export declare const ZimaIcon: DefineComponent<{ name: IconName } & ZimaIconProps>;
export declare const iconCatalog: readonly IconMetadata[];
export declare const iconNames: readonly IconName[];
export type { IconCategory, IconMetadata, IconName } from '../index.js';
`;
fs.writeFileSync(path.join(distDir, 'vue/index.d.ts'), vueDts);

// 6. SolidJS Entry (dist/solid/index.jsx for Solid compilers + dist/solid/index.js using solid-js/h + dist/solid/index.d.ts)
const solidJsxExports = icons.map((i) => `export const ${i.pascalName} = /*#__PURE__*/ createSolidIcon('${i.name}', ${JSON.stringify(i.nodes)});`).join('\n');

const solidJsx = `import { splitProps } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { iconsByName } from '../index.js';

function createSolidIcon(name, nodes) {
	return function ZimaSolidIcon(props) {
		const [local, rest] = splitProps(props, ['size', 'strokeWidth', 'color', 'title']);
		const size = () => local.size ?? 20;
		const strokeWidth = () => local.strokeWidth ?? 1.75;
		const color = () => local.color ?? 'currentColor';
		return (
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width={size()}
				height={size()}
				viewBox="0 0 24 24"
				fill="none"
				stroke={color()}
				stroke-width={strokeWidth()}
				stroke-linecap="round"
				stroke-linejoin="round"
				data-zima-icon={name}
				role={local.title ? 'img' : undefined}
				aria-label={local.title || undefined}
				aria-hidden={local.title ? undefined : 'true'}
				{...rest}>
				{local.title ? <title>{local.title}</title> : null}
				{nodes.map(([tag, attrs]) => (
					<Dynamic component={tag} {...attrs} />
				))}
			</svg>
		);
	};
}

${solidJsxExports}

export function ZimaIcon(props) {
	const [local, rest] = splitProps(props, ['name']);
	const entry = () => iconsByName[local.name];
	return () => {
		const current = entry();
		if (!current) return null;
		const Icon = createSolidIcon(current.name, current.nodes);
		return <Icon {...rest} />;
	};
}

export { iconCatalog, iconNames } from '../index.js';
`;
fs.writeFileSync(path.join(distDir, 'solid/index.jsx'), solidJsx);

const solidHJs = `import { splitProps } from 'solid-js';
import h from 'solid-js/h';
import { iconsByName } from '../index.js';

function createSolidIcon(name, nodes) {
	return function ZimaSolidIcon(props) {
		const [local, rest] = splitProps(props, ['size', 'strokeWidth', 'color', 'title']);
		return h(
			'svg',
			{
				xmlns: 'http://www.w3.org/2000/svg',
				width: () => local.size ?? 20,
				height: () => local.size ?? 20,
				viewBox: '0 0 24 24',
				fill: 'none',
				stroke: () => local.color ?? 'currentColor',
				'stroke-width': () => local.strokeWidth ?? 1.75,
				'stroke-linecap': 'round',
				'stroke-linejoin': 'round',
				'data-zima-icon': name,
				role: () => (local.title ? 'img' : undefined),
				'aria-label': () => local.title || undefined,
				'aria-hidden': () => (local.title ? undefined : 'true'),
				...rest,
			},
			...(local.title ? [h('title', local.title)] : []),
			...nodes.map(([tag, attrs]) => h(tag, attrs)),
		);
	};
}

${solidJsxExports}

export function ZimaIcon(props) {
	const [local, rest] = splitProps(props, ['name']);
	const entry = iconsByName[local.name];
	if (!entry) return null;
	return createSolidIcon(entry.name, entry.nodes)(rest);
}

export { iconCatalog, iconNames } from '../index.js';
`;
fs.writeFileSync(path.join(distDir, 'solid/index.js'), solidHJs);

const solidDtsExports = icons.map((i) => `export declare const ${i.pascalName}: Component<ZimaIconProps>;`).join('\n');
const solidDts = `import type { Component, JSX } from 'solid-js';
import type { IconMetadata, IconName } from '../index.js';

export interface ZimaIconProps extends Omit<JSX.SvgSVGAttributes<SVGSVGElement>, 'color'> {
	size?: number | string;
	strokeWidth?: number | string;
	color?: string;
	title?: string;
}

${solidDtsExports}

export declare const ZimaIcon: Component<{ name: IconName } & ZimaIconProps>;
export declare const iconCatalog: readonly IconMetadata[];
export declare const iconNames: readonly IconName[];
export type { IconCategory, IconMetadata, IconName } from '../index.js';
`;
fs.writeFileSync(path.join(distDir, 'solid/index.d.ts'), solidDts);

console.log(`Built @tile-ui/theme-zimadesign-icons (${icons.length} icons: ${manifest.categories.ui} UI, ${manifest.categories.system} system).`);
