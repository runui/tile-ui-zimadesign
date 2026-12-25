import { createRequire } from 'node:module';

const require = createRequire(new URL('../package.json', import.meta.url));
const sass = require('sass');

export const zimaCss = sass.compile(new URL('../scss/theme.scss', import.meta.url).pathname).css;

export const zimaModes = Object.fromEntries(
	['light', 'dark'].map((mode) => {
		const block = [...zimaCss.matchAll(/([^{}]+)\{([^{}]+)\}/g)].find(([, selector]) => selector.includes(`.${mode}`));
		if (!block) throw new Error(`Missing ZimaDesign ${mode} rule`);
		return [mode, Object.fromEntries([...block[2].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]))];
	}),
);
