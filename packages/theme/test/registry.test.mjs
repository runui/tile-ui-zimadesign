import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import * as sass from 'sass';
import { createRegistryArtifacts } from '../scripts/build-registry.mjs';

test('shadcn registry artifact is file-only, collision-free, and compiles cleanly in an isolated consumer', () => {
	const artifacts = createRegistryArtifacts();
	const item = JSON.parse(artifacts['theme-zimadesign.json']);
	const registry = JSON.parse(artifacts['registry.json']);

	assert.equal(item.name, 'theme-zimadesign');
	assert.equal(item.type, 'registry:theme');
	assert.deepEqual(item.registryDependencies, ['@tile-ui/styles']);
	for (const forbidden of ['cssVars', 'css', 'tailwind', 'extends', 'theme', 'style', 'baseColor']) {
		assert.equal(forbidden in item, false, `Registry item must not define ${forbidden}`);
	}

	// Ensure partials are scoped under styles/themes/zimadesign/ to prevent collisions with theme-kumo
	assert.deepEqual(
		item.files.map((file) => file.target),
		[
			'styles/themes/zimadesign.scss',
			'styles/themes/zimadesign/_shared.scss',
			'styles/themes/zimadesign/_light.scss',
			'styles/themes/zimadesign/_dark.scss',
			'styles/themes/zimadesign/LICENSE',
		],
	);

	assert.equal(registry.items.length, 1);
	assert.equal(registry.items[0].name, 'theme-zimadesign');

	const tempConsumer = fs.mkdtempSync(path.join(os.tmpdir(), 'tile-zimadesign-registry-'));
	try {
		for (const file of item.files) {
			const dest = path.join(tempConsumer, file.target);
			fs.mkdirSync(path.dirname(dest), { recursive: true });
			fs.writeFileSync(dest, file.content);
		}
		const compiled = sass.compile(path.join(tempConsumer, 'styles/themes/zimadesign.scss')).css;
		assert.match(compiled, /--background:\s*var\(--tile-canvas\)/);
		assert.match(compiled, /--tile-brand:\s*#0057ff/);
		assert.match(compiled, /--tile-brand:\s*#3378ff/);
		assert.match(compiled, /\.light/);
		assert.match(compiled, /\.dark/);
		assert.match(compiled, /\[data-theme=['"]?light['"]?\]/);
		assert.match(compiled, /\[data-theme=['"]?dark['"]?\]/);
		assert.doesNotMatch(compiled, /@(?:import|font-face)|box-sizing\s*:|(?:^|[;{])\s*margin\s*:/);
	} finally {
		fs.rmSync(tempConsumer, { recursive: true, force: true });
	}
});
