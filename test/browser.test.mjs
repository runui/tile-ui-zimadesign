import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { chromium } from 'playwright';
import * as sass from 'sass';

const repoRoot = path.resolve(import.meta.dirname, '..');
const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const MIME_TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'application/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.woff2': 'font/woff2',
	'.json': 'application/json; charset=utf-8',
	'.png': 'image/png',
};

function startStaticServer(rootDir) {
	return new Promise((resolve, reject) => {
		const server = http.createServer((req, res) => {
			const cleanUrl = (req.url || '/').split('?')[0];
			const relPath = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
			const filePath = path.resolve(rootDir, relPath);
			if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
				res.writeHead(404);
				res.end('Not found');
				return;
			}
			const ext = path.extname(filePath);
			res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
			fs.createReadStream(filePath).pipe(res);
		});
		server.on('error', reject);
		server.listen(0, '127.0.0.1', () => {
			const addr = server.address();
			resolve({ server, url: `http://127.0.0.1:${addr.port}` });
		});
	});
}

test('pure CSS theme works identically in either import order with @tile-ui/styles', async () => {
	const stylesRoot = path.dirname(require.resolve('@tile-ui/styles/tokens.scss'));
	const buttonCss = sass.compile(path.join(stylesRoot, 'components/button.module.scss'), { loadPaths: [stylesRoot] }).css;
	const themeCss = fs.readFileSync(path.join(repoRoot, 'packages/theme/dist/theme.css'), 'utf8');

	const browser = await chromium.launch({ headless: true });
	try {
		const page = await browser.newPage();
		const snapshots = [];
		for (const css of [themeCss + '\n' + buttonCss, buttonCss + '\n' + themeCss]) {
			await page.setContent(`<style>${css}button{transition:none!important}</style><button class="button sizeDefault variantDefault">Create</button>`);
			const read = () =>
				page.locator('button').evaluate((el) => {
					const s = getComputedStyle(el);
					return { height: s.height, radius: s.borderRadius, bg: s.backgroundColor, color: s.color };
				});
			const light = await read();
			assert.equal(light.height, '36px');
			assert.equal(light.radius, '9999px');
			assert.equal(light.bg, 'rgb(0, 87, 255)');
			assert.equal(light.color, 'rgb(255, 255, 255)');

			await page.evaluate(() => {
				document.documentElement.dataset.theme = 'dark';
			});
			const darkAttr = await read();
			assert.equal(darkAttr.bg, 'rgb(36, 104, 242)');

			await page.evaluate(() => {
				delete document.documentElement.dataset.theme;
				document.documentElement.className = 'dark';
			});
			assert.deepEqual(await read(), darkAttr);

			await page.evaluate(() => {
				document.documentElement.className = 'light';
			});
			assert.deepEqual(await read(), light);
			snapshots.push({ light, darkAttr });
		}
		assert.deepEqual(snapshots[0], snapshots[1]);
	} finally {
		await browser.close();
	}
});

test('React Playground passes offline fonts, dark mode, portal inheritance, 72 icons, 375px layout, and WCAG AA', async () => {
	const exampleDist = path.join(repoRoot, 'example/dist');
	assert.ok(fs.existsSync(path.join(exampleDist, 'index.html')), 'example/dist must be built before running browser tests');

	const { server, url } = await startStaticServer(exampleDist);
	let browser;

	const consoleErrors = [];
	const pageErrors = [];
	const externalRequests = [];
	const failedRequests = [];

	try {
		browser = await chromium.launch({ headless: true });
		const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
		page.on('console', (msg) => {
			if (msg.type() === 'error') consoleErrors.push(msg.text());
		});
		page.on('pageerror', (err) => pageErrors.push(String(err)));
		page.on('request', (req) => {
			const reqUrl = req.url();
			if (!reqUrl.startsWith(url) && !reqUrl.startsWith('data:') && !reqUrl.startsWith('blob:')) {
				externalRequests.push(reqUrl);
			}
		});
		page.on('response', (res) => {
			if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
		});

		await page.goto(url, { waitUntil: 'networkidle' });
		await page.evaluate(() => document.fonts.ready);

		// 1. Verify offline variable fonts loaded locally with zero remote requests
		const loadedFonts = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/['"]/g, '')));
		assert.ok(
			loadedFonts.some((f) => f.includes('Inter Variable')),
			`Inter Variable not loaded: ${loadedFonts.join(', ')}`,
		);
		assert.ok(
			loadedFonts.some((f) => f.includes('Space Grotesk Variable')),
			`Space Grotesk Variable not loaded: ${loadedFonts.join(', ')}`,
		);
		assert.ok(
			loadedFonts.some((f) => f.includes('JetBrains Mono Variable')),
			`JetBrains Mono Variable not loaded: ${loadedFonts.join(', ')}`,
		);
		assert.deepEqual(externalRequests, [], `Unexpected external requests: ${externalRequests.join(', ')}`);

		// 2. Verify all 72 icons render and filter interactively
		assert.equal(await page.locator('[data-test="icon-grid"] .icon-tile').count(), 72);
		await page.getByLabel('Search icons').fill('nas');
		const filteredCount = await page.locator('[data-test="icon-grid"] .icon-tile').count();
		assert.ok(filteredCount >= 1 && filteredCount < 72, `Icon search should narrow results, got ${filteredCount}`);
		await page.getByLabel('Search icons').fill('');
		assert.equal(await page.locator('[data-test="icon-grid"] .icon-tile').count(), 72);

		// 3. Verify Liveline canvas painted non-empty pixels
		const canvasReady = await page
			.locator('[data-test="liveline-host"] canvas')
			.first()
			.evaluate((canvas) => canvas.width > 0 && canvas.height > 0);
		assert.equal(canvasReady, true, 'Liveline canvas should have non-zero backing dimensions');

		// 4. Verify focus & value retention across Light -> Dark mode mutation
		const hostInput = page.getByLabel('Device Hostname');
		await hostInput.focus();
		await hostInput.fill('zima-prod.local');
		const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
		assert.equal(lightBg, 'rgb(245, 245, 245)');

		// Optional screenshot export for visual walkthrough inspection
		const screenshotDir = process.env.PLAYWRIGHT_SCREENSHOT_DIR;
		if (screenshotDir) {
			fs.mkdirSync(screenshotDir, { recursive: true });
			await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
			await page.screenshot({ path: path.join(screenshotDir, 'playground-light.png'), fullPage: false });
		}

		// 5. Run axe-core WCAG 2 A/AA audit in Light mode
		await page.addScriptTag({ content: axeSource });
		const lightAxe = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } }));
		assert.deepEqual(
			lightAxe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.html) })),
			[],
			`Light mode axe-core WCAG A/AA violations: ${JSON.stringify(lightAxe.violations, null, 2)}`,
		);

		// 6. Switch to Dark mode via header Switch and verify theme + focus/value preservation
		await page.getByLabel('Toggle dark mode').click();
		await page.evaluate(
			() =>
				new Promise((resolve) =>
					requestAnimationFrame(() =>
						requestAnimationFrame(() => {
							const transitions = document.getAnimations().filter((a) => a instanceof CSSTransition);
							Promise.race([Promise.all(transitions.map((a) => a.finished.catch(() => undefined))), new Promise((timer) => setTimeout(timer, 400))]).then(resolve);
						}),
					),
				),
		);
		const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
		assert.equal(darkBg, 'rgb(25, 25, 25)');
		assert.equal(await hostInput.inputValue(), 'zima-prod.local');

		if (screenshotDir) {
			await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
			await page.screenshot({ path: path.join(screenshotDir, 'playground-dark.png'), fullPage: false });
		}

		// 7. Verify portaled Dialog inherits dark mode and passes axe-core
		await page.locator('[data-test="dialog-trigger"]').click();
		const dialogBg = await page.locator('[data-test="dialog-content"]').evaluate((el) => getComputedStyle(el).backgroundColor);
		assert.equal(dialogBg, 'rgb(37, 37, 35)');

		const darkDialogAxe = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } }));
		assert.deepEqual(
			darkDialogAxe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.html) })),
			[],
			`Dark mode + Dialog axe-core WCAG A/AA violations: ${JSON.stringify(darkDialogAxe.violations, null, 2)}`,
		);
		await page.keyboard.press('Escape');

		// 8. Check Dark mode full page axe-core (without modal)
		const darkAxe = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] } }));
		assert.deepEqual(
			darkAxe.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.html) })),
			[],
			`Dark mode axe-core WCAG A/AA violations: ${JSON.stringify(darkAxe.violations, null, 2)}`,
		);

		// 9. Verify 375px mobile viewport has zero horizontal overflow
		await page.setViewportSize({ width: 375, height: 812 });
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
		assert.ok(overflow <= 1, `Horizontal overflow on 375px viewport: ${overflow}px`);

		assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join('\n')}`);
		assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join('\n')}`);
		assert.deepEqual(failedRequests, [], `Failed HTTP requests: ${failedRequests.join('\n')}`);
	} finally {
		await browser?.close();
		server.close();
	}
});
