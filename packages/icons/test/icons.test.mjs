import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createSSRApp, h } from 'vue';
import { renderToString } from '@vue/server-renderer';

const packageDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(packageDir, 'dist');

test('manifest, SVG source set, and sprite are complete and compliant', async () => {
	const manifest = JSON.parse(fs.readFileSync(path.join(distDir, 'manifest.json'), 'utf8'));
	assert.equal(manifest.count, 72);
	assert.equal(manifest.categories.ui, 42);
	assert.equal(manifest.categories.system, 30);

	const sprite = fs.readFileSync(path.join(distDir, 'sprite.svg'), 'utf8');
	for (const icon of manifest.icons) {
		assert.ok(sprite.includes(`id="zima-icon-${icon.name}"`), `Sprite missing symbol ${icon.name}`);
		const svgPath = path.join(packageDir, 'svg', icon.category, `${icon.name}.svg`);
		assert.ok(fs.existsSync(svgPath), `Missing SVG source ${svgPath}`);
	}

	const core = await import(new URL('../dist/index.js', import.meta.url));
	assert.equal(core.iconNames.length, 72);
	const raw = core.renderIconSvg('zima-mark', { size: 24, title: 'ZimaOS' });
	assert.match(raw, /width="24"/);
	assert.match(raw, /role="img" aria-label="ZimaOS"/);
	assert.match(raw, /<title>ZimaOS<\/title>/);

	const decorative = core.renderIconSvg('settings');
	assert.match(decorative, /aria-hidden="true"/);
});

test('React icons render valid accessible SVG markup', async () => {
	const icons = await import(new URL('../dist/react/index.js', import.meta.url));
	const markup = renderToStaticMarkup(React.createElement(icons.SettingsIcon, { size: 18, strokeWidth: 2 }));
	assert.match(markup, /data-zima-icon="settings"/);
	assert.match(markup, /width="18"/);
	assert.match(markup, /stroke-width="2"/);
	assert.match(markup, /aria-hidden="true"/);

	const labeled = renderToStaticMarkup(React.createElement(icons.ZimaIcon, { name: 'nas-device', title: 'NAS' }));
	assert.match(labeled, /data-zima-icon="nas-device"/);
	assert.match(labeled, /role="img"/);
	assert.match(labeled, /<title>NAS<\/title>/);
});

test('Vue 3 icons render valid accessible SVG markup via SSR', async () => {
	const icons = await import(new URL('../dist/vue/index.js', import.meta.url));
	const app = createSSRApp({
		render() {
			return h('div', [h(icons.HardDriveIcon, { size: 22 }), h(icons.ZimaIcon, { name: 'peer-drop', title: 'PeerDrop' })]);
		},
	});
	const html = await renderToString(app);
	assert.match(html, /data-zima-icon="hard-drive"/);
	assert.match(html, /width="22"/);
	assert.match(html, /data-zima-icon="peer-drop"/);
	assert.match(html, /aria-label="PeerDrop"/);
});

test('SolidJS entry artifacts exist and export all icon symbols', () => {
	const solidJsx = fs.readFileSync(path.join(distDir, 'solid/index.jsx'), 'utf8');
	const solidJs = fs.readFileSync(path.join(distDir, 'solid/index.js'), 'utf8');
	const solidDts = fs.readFileSync(path.join(distDir, 'solid/index.d.ts'), 'utf8');
	for (const content of [solidJsx, solidJs, solidDts]) {
		assert.match(content, /ZimaMarkIcon/);
		assert.match(content, /SettingsIcon/);
		assert.match(content, /HardDriveIcon/);
		assert.match(content, /ZimaIcon/);
	}
});

test('framework declaration files re-export IconCategory, IconMetadata, and IconName', () => {
	for (const entry of ['react/index.d.ts', 'vue/index.d.ts', 'solid/index.d.ts']) {
		const dts = fs.readFileSync(path.join(distDir, entry), 'utf8');
		assert.match(dts, /export type \{[^}]*\bIconCategory\b[^}]*\}/, `${entry} should re-export IconCategory`);
		assert.match(dts, /export type \{[^}]*\bIconMetadata\b[^}]*\}/, `${entry} should re-export IconMetadata`);
		assert.match(dts, /export type \{[^}]*\bIconName\b[^}]*\}/, `${entry} should re-export IconName`);
	}
});
