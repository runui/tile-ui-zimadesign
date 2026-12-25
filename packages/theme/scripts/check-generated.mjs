import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as sass from 'sass';
import { createRegistryArtifacts } from './build-registry.mjs';

const packageDir = path.resolve(import.meta.dirname, '..');

const expectedCss = `${sass.compile(path.join(packageDir, 'scss/theme.scss'), { style: 'compressed' }).css}\n`;
const actualCss = fs.readFileSync(path.join(packageDir, 'dist/theme.css'), 'utf8');
assert.equal(actualCss, expectedCss, 'packages/theme/dist/theme.css is out of date. Run `pnpm --filter @tile-ui/theme-zimadesign build`.');

const expectedRegistry = createRegistryArtifacts();
for (const [filename, expected] of Object.entries(expectedRegistry)) {
	const actual = fs.readFileSync(path.join(packageDir, 'registry', filename), 'utf8');
	assert.equal(actual, expected, `packages/theme/registry/${filename} is out of date. Run \`pnpm --filter @tile-ui/theme-zimadesign registry:build\`.`);
}

console.log('packages/theme generated artifacts are up to date.');
