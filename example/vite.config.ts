import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const require = createRequire(import.meta.url);

export default defineConfig({
	base: './',
	plugins: [react()],
	server: {
		fs: {
			allow: ['..'],
		},
	},
	resolve: {
		dedupe: ['react', 'react-dom'],
	},
	css: {
		preprocessorOptions: {
			scss: {
				loadPaths: [dirname(require.resolve('@tile-ui/styles/tokens.scss'))],
			},
		},
	},
});
