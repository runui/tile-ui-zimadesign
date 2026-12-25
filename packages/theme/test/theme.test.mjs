import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import * as sass from 'sass';
import { zimaCss, zimaModes } from './theme-css.mjs';

const packageDir = new URL('../', import.meta.url);
const require = createRequire(new URL('../package.json', import.meta.url));

test('standalone Sass has only relative internal dependencies and ships clean CSS + license', () => {
	const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'tile-zimadesign-sass-'));
	try {
		fs.cpSync(new URL('scss', packageDir), temporary, { recursive: true });
		assert.equal(sass.compile(path.join(temporary, 'theme.scss')).css, zimaCss);
		assert.doesNotMatch(zimaCss, /@(?:import|font-face)|box-sizing\s*:|(?:^|[;{])\s*margin\s*:/);
		assert.match(fs.readFileSync(new URL('LICENSE', packageDir), 'utf8'), /MIT License/);
		const manifest = JSON.parse(fs.readFileSync(new URL('package.json', packageDir), 'utf8'));
		assert.equal(manifest.name, '@tile-ui/theme-zimadesign');
		assert.equal(manifest.exports['./theme.css'], './dist/theme.css');
		assert.equal(manifest.exports['./theme.scss'], './scss/theme.scss');
	} finally {
		fs.rmSync(temporary, { recursive: true, force: true });
	}
});

test('both modes provide symmetric, nonempty, and acyclic variable graphs', () => {
	assert.deepEqual(Object.keys(zimaModes.light).sort(), Object.keys(zimaModes.dark).sort());
	for (const [mode, values] of Object.entries(zimaModes)) {
		assert.equal(values['tile-color-mode'], mode);
		const complete = new Set();
		function visit(name, ancestors = []) {
			assert.ok(!ancestors.includes(name), `Circular alias (${mode}): ${[...ancestors, name].join(' -> ')}`);
			assert.ok(name in values, `Missing alias (${mode}): --${name} referenced by ${ancestors.at(-1)}`);
			assert.ok(values[name].trim(), `Empty value (${mode}): --${name}`);
			if (complete.has(name)) return;
			for (const [, dependency, separator] of values[name].matchAll(/var\(--([\w-]+)\s*([,)])/g)) {
				if (separator === ',' && !(dependency in values)) continue;
				visit(dependency, [...ancestors, name]);
			}
			complete.add(name);
		}
		for (const name of Object.keys(values)) visit(name);
	}
	assert.match(zimaCss, /:root,/);
	for (const mode of ['light', 'dark']) {
		assert.match(zimaCss, new RegExp(`color-scheme:\\s*${mode}`));
		assert.ok(zimaCss.includes(`[data-theme=${mode}]`) || zimaCss.includes(`[data-theme="${mode}"]`));
	}
});

test('retains Figma ZimaOS 2.0 / Zima Design System 3.0 tokens and WCAG AA corrections', () => {
	assert.equal(zimaModes.light['tile-canvas'], '#f5f5f5');
	assert.equal(zimaModes.dark['tile-canvas'], '#191919');
	assert.equal(zimaModes.light['tile-surface-base'], '#ffffff');
	assert.equal(zimaModes.dark['tile-surface-base'], '#20201e');
	assert.equal(zimaModes.light['tile-sidebar-surface'], '#ebebeb');
	assert.equal(zimaModes.dark['tile-sidebar-surface'], '#0e0e0e');
	assert.equal(zimaModes.light['tile-brand'], '#0057ff');
	assert.equal(zimaModes.dark['tile-brand'], '#3378ff');
	assert.equal(zimaModes.dark['tile-brand-fill'], '#2468f2');
	assert.equal(zimaModes.light['tile-danger-fill'], '#d14322');
	assert.equal(zimaModes.dark['tile-danger-foreground'], '#121211');
	assert.equal(zimaModes.light['tile-button-radius'], '9999px');
	assert.equal(zimaModes.light['tile-card-radius'], '1rem');
	assert.equal(zimaModes.light['tile-dialog-radius'], '1.25rem');
	assert.deepEqual(
		['xs', 'sm', '', 'lg'].map((size) => zimaModes.light[`tile-button-${size ? `${size}-` : ''}height`]),
		['1.5rem', '2rem', '2.25rem', '2.5rem'],
	);
	assert.deepEqual(
		['xs', 'sm', '', 'lg'].map((size) => zimaModes.light[`tile-input-${size ? `${size}-` : ''}height`]),
		['1.5rem', '2rem', '2.25rem', '2.5rem'],
	);
	assert.equal(zimaModes.light['tile-tabs-indicator-display'], 'block');
});

test('all component-level --tile-* overrides are consumed by @tile-ui/styles', () => {
	const stylesRoot = path.dirname(require.resolve('@tile-ui/styles/tokens.scss'));
	const componentsDir = path.join(stylesRoot, 'components');
	const componentFiles = fs.readdirSync(componentsDir).filter((file) => file.endsWith('.module.scss'));
	const consumed = new Set();
	const componentPrefixes = new Set();

	for (const file of componentFiles) {
		const componentName = file.replace('.module.scss', '');
		componentPrefixes.add(`tile-${componentName === 'sonner' ? 'toast' : componentName}-`);
		const source = fs.readFileSync(path.join(componentsDir, file), 'utf8');
		for (const [, token] of source.matchAll(/var\(--([\w-]+)/g)) {
			consumed.add(token);
		}
	}
	const colorsBridge = fs.readFileSync(path.join(stylesRoot, 'variables/_colors.scss'), 'utf8');
	for (const [, token] of colorsBridge.matchAll(/var\(--([\w-]+)/g)) {
		consumed.add(token);
	}
	// Shared menu / radio / navigation / button prefixes used across multiple component files
	for (const aliasPrefix of ['tile-menu-', 'tile-radio-', 'tile-navigation-', 'tile-toast-']) {
		componentPrefixes.add(aliasPrefix);
	}

	// Internal theme palette tokens that are consumed via var() inside the theme itself
	const internalReferenced = new Set();
	for (const value of Object.values(zimaModes.light)) {
		for (const [, dep] of value.matchAll(/var\(--([\w-]+)/g)) internalReferenced.add(dep);
	}

	// Check every component-prefixed variable defined by the theme
	const allowedInternal = new Set(['tile-sidebar-surface']);
	for (const token of Object.keys(zimaModes.light)) {
		if (allowedInternal.has(token)) continue;
		const isComponentToken = [...componentPrefixes].some((prefix) => token.startsWith(prefix));
		if (isComponentToken) {
			assert.ok(consumed.has(token) || internalReferenced.has(token), `Unconsumed component override in @tile-ui/styles: --${token}`);
		}
	}

	// Also verify @tile-ui/styles component modules don't reference undefined required --tile-* vars
	const baseDefaults = ['tokens.scss', 'theme.scss', 'variables/_colors.scss'].map((name) => fs.readFileSync(path.join(stylesRoot, name), 'utf8')).join('\n');
	const defaultNames = new Set([...baseDefaults.matchAll(/--([\w-]+)/g)].map((m) => m[1]));
	for (const file of componentFiles) {
		const source = fs.readFileSync(path.join(componentsDir, file), 'utf8');
		const localNames = new Set([...source.matchAll(/--([\w-]+)\s*:/g)].map((m) => m[1]));
		for (const [, token] of source.matchAll(/var\(--(tile-[\w-]+)\s*\)/g)) {
			if (token.startsWith('tile-tabs-indicator-') || token === 'tile-aspect-ratio-padding') continue;
			assert.ok(defaultNames.has(token) || token in zimaModes.light || localNames.has(token), `${file}: missing --${token}`);
		}
	}
});
