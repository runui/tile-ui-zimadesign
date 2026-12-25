import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import * as sass from 'sass';

const packageDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(packageDir, 'dist');

test('all offline font CSS entries exist, contain zero external URLs, and resolve local .woff2 binaries', () => {
	const cssFiles = ['fonts.css', 'inter.css', 'space-grotesk.css', 'jetbrains-mono.css'];
	for (const file of cssFiles) {
		const content = fs.readFileSync(path.join(distDir, file), 'utf8');
		assert.doesNotMatch(content, /https?:\/\//i, `${file} must not reference remote font CDNs`);
		const refs = [...content.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => m[1].replace(/['"]/g, ''));
		assert.ok(refs.length >= 2, `${file} should declare local .woff2 font faces`);
		for (const ref of refs) {
			const resolved = path.resolve(distDir, ref);
			assert.ok(fs.existsSync(resolved), `${file}: missing font asset ${ref}`);
			assert.ok(fs.statSync(resolved).size > 1000, `${file}: font asset ${ref} looks unexpectedly small`);
		}
	}
});

test('fonts.css binds zero-specificity :where(:root) font tokens and scss/fonts.scss compiles cleanly', () => {
	const fontsCss = fs.readFileSync(path.join(distDir, 'fonts.css'), 'utf8');
	assert.match(fontsCss, /:where\(:root\)/);
	for (const token of ['--font-sans', '--font-display', '--font-mono', '--tile-font-sans', '--tile-font-mono']) {
		assert.ok(fontsCss.includes(token), `fonts.css missing ${token}`);
	}
	assert.match(fontsCss, /Inter Variable/);
	assert.match(fontsCss, /Space Grotesk Variable/);
	assert.match(fontsCss, /JetBrains Mono Variable/);

	const compiledScss = sass.compile(path.join(packageDir, 'scss/fonts.scss')).css;
	assert.match(compiledScss, /--tile-font-sans/);
	assert.doesNotMatch(compiledScss, /https?:\/\//i);
});

test('ships SIL OFL 1.1 notices for all bundled fonts', () => {
	const ofl = fs.readFileSync(path.join(packageDir, 'OFL-1.1.txt'), 'utf8');
	assert.match(ofl, /SIL OPEN FONT LICENSE/i);
	assert.match(ofl, /Inter Variable/);
	assert.match(ofl, /Space Grotesk Variable/);
	assert.match(ofl, /JetBrains Mono Variable/);
});
