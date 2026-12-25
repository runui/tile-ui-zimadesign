import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const packageDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(packageDir, 'dist');
const filesDir = path.join(distDir, 'files');
const scssDir = path.join(packageDir, 'scss');

const fontSpecs = [
	{
		id: 'inter',
		pkg: '@fontsource-variable/inter',
		cssFile: 'index.css',
		subsets: ['latin-wght-normal', 'latin-ext-wght-normal'],
		title: 'Inter Variable (SIL OFL 1.1)',
	},
	{
		id: 'space-grotesk',
		pkg: '@fontsource-variable/space-grotesk',
		cssFile: 'index.css',
		subsets: ['latin-wght-normal', 'latin-ext-wght-normal'],
		title: 'Space Grotesk Variable (SIL OFL 1.1)',
	},
	{
		id: 'jetbrains-mono',
		pkg: '@fontsource-variable/jetbrains-mono',
		cssFile: 'index.css',
		subsets: ['latin-wght-normal', 'latin-ext-wght-normal'],
		title: 'JetBrains Mono Variable (SIL OFL 1.1)',
	},
];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(filesDir, { recursive: true });
fs.mkdirSync(scssDir, { recursive: true });

const combinedCssBlocks = [];
const combinedScssBlocks = [];
const licenseSections = [];

for (const spec of fontSpecs) {
	const pkgJsonPath = require.resolve(`${spec.pkg}/package.json`);
	const pkgDir = path.dirname(pkgJsonPath);
	const rawCss = fs.readFileSync(path.join(pkgDir, spec.cssFile), 'utf8');

	// Extract only matching subset @font-face blocks to keep offline bundle lean and fast.
	const faceBlocks = [...rawCss.matchAll(/\/\*[^*]*\*\/\s*@font-face\s*\{[^}]+\}|@font-face\s*\{[^}]+\}/g)]
		.map((match) => match[0])
		.filter((block) => spec.subsets.some((subset) => block.includes(`${subset}.woff2`)));

	if (faceBlocks.length === 0) {
		throw new Error(`No matching variable font-face blocks found in ${spec.pkg}`);
	}

	const normalizedBlocks = faceBlocks.map((block) =>
		block.replace(/url\(\.\/files\/([^)]+\.woff2)\)/g, (_, filename) => {
			const src = path.join(pkgDir, 'files', filename);
			const dest = path.join(filesDir, filename);
			fs.copyFileSync(src, dest);
			return `url(./files/${filename})`;
		}),
	);

	const individualCss = `/* ${spec.title} - Self-hosted offline build */\n${normalizedBlocks.join('\n\n')}\n`;
	fs.writeFileSync(path.join(distDir, `${spec.id}.css`), individualCss);

	combinedCssBlocks.push(individualCss.trim());
	combinedScssBlocks.push(individualCss.replace(/url\(\.\/files\//g, 'url(../dist/files/').trim());

	const upstreamLicensePath = path.join(pkgDir, 'LICENSE');
	if (fs.existsSync(upstreamLicensePath)) {
		const upstreamText = fs.readFileSync(upstreamLicensePath, 'utf8').trim();
		licenseSections.push(
			`========================================================================\n${spec.title} (${spec.pkg})\n========================================================================\n\n${upstreamText}`,
		);
	}
}

const tokenBindings = `:where(:root) {
	--font-sans: 'Inter Variable', 'Inter', 'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, system-ui, sans-serif;
	--font-display: 'Space Grotesk Variable', 'Space Grotesk', var(--font-sans);
	--font-mono: 'JetBrains Mono Variable', 'JetBrains Mono', ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace;
	--tile-font-sans: var(--font-sans);
	--tile-font-mono: var(--font-mono);
}
`;

fs.writeFileSync(path.join(distDir, 'fonts.css'), `${combinedCssBlocks.join('\n\n')}\n\n${tokenBindings}`);
fs.writeFileSync(path.join(scssDir, 'fonts.scss'), `// @tile-ui/theme-zimadesign-fonts (SIL OFL 1.1 variable fonts)\n${combinedScssBlocks.join('\n\n')}\n\n${tokenBindings}`);
fs.writeFileSync(path.join(packageDir, 'OFL-1.1.txt'), `SIL Open Font License 1.1 Notices for @tile-ui/theme-zimadesign-fonts\n\n${licenseSections.join('\n\n')}\n`);

console.log(`Built @tile-ui/theme-zimadesign-fonts (${fs.readdirSync(filesDir).length} .woff2 files).`);
