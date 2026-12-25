import fs from 'node:fs';
import path from 'node:path';
import * as sass from 'sass';

const packageDir = path.resolve(import.meta.dirname, '..');
const entry = path.join(packageDir, 'scss/theme.scss');
const outDir = path.join(packageDir, 'dist');
const outFile = path.join(outDir, 'theme.css');

const result = sass.compile(entry, { style: 'compressed' });
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, `${result.css}\n`);
