import fs from 'node:fs';
import path from 'node:path';

const packageDir = path.resolve(import.meta.dirname, '..');
const registryDir = path.join(packageDir, 'registry');

const sourceFiles = [
	{ source: 'scss/theme.scss', target: 'styles/themes/zimadesign.scss' },
	{ source: 'scss/zimadesign/_shared.scss', target: 'styles/themes/zimadesign/_shared.scss' },
	{ source: 'scss/zimadesign/_light.scss', target: 'styles/themes/zimadesign/_light.scss' },
	{ source: 'scss/zimadesign/_dark.scss', target: 'styles/themes/zimadesign/_dark.scss' },
	{ source: 'LICENSE', target: 'styles/themes/zimadesign/LICENSE' },
];

export function createRegistryArtifacts() {
	const files = sourceFiles.map(({ source, target }) => ({
		path: `packages/theme/${source}`,
		type: 'registry:file',
		target,
		content: fs.readFileSync(path.join(packageDir, source), 'utf8'),
	}));

	const item = {
		$schema: 'https://ui.shadcn.com/schema/registry-item.json',
		name: 'theme-zimadesign',
		type: 'registry:theme',
		title: 'ZimaDesign 2.0 Theme',
		description: 'Optional ZimaDesign 2.0 light and dark theme for Tile UI. Import styles/themes/zimadesign.scss explicitly to opt in.',
		registryDependencies: ['@tile-ui/styles'],
		files,
	};

	const manifest = {
		$schema: 'https://ui.shadcn.com/schema/registry.json',
		name: 'tile-ui-zimadesign',
		homepage: 'https://github.com/runui/tile-ui-zimadesign',
		items: [
			{
				name: item.name,
				type: item.type,
				title: item.title,
				description: item.description,
				registryDependencies: item.registryDependencies,
				files: files.map(({ path: filePath, type, target }) => ({ path: filePath, type, target })),
			},
		],
	};

	return {
		'theme-zimadesign.json': `${JSON.stringify(item, null, 2)}\n`,
		'registry.json': `${JSON.stringify(manifest, null, 2)}\n`,
	};
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const artifacts = createRegistryArtifacts();
	fs.mkdirSync(registryDir, { recursive: true });
	for (const [filename, content] of Object.entries(artifacts)) {
		fs.writeFileSync(path.join(registryDir, filename), content);
	}
}
