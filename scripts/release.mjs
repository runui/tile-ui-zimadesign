#!/usr/bin/env node
/**
 * 发布编排脚本：主包入口，支持两种发布模式（参考 tile-ui）。
 *
 * 模式一：全部包（主包发布）
 *   无参数或首参为 bump（patch/minor/major/版本号）时，发布所有可发布包。
 *   各包版本更新后统一只产生一个 commit + 各自的 git tag，提示手动 push。
 *   用法：
 *     pnpm release                  # 全部包 patch
 *     pnpm release minor            # 全部包 minor
 *     pnpm release --dry-run        # 演练
 *
 * 模式二：单包（按包自己的流程走）
 *   首参为包标识（theme/fonts/icons）时，直接调用该包的 release script（release-it 完整流程：
 *   独立 commit + tag + push，配置见各包 .release-it.json）。
 *   用法：
 *     pnpm release theme            # 仅 @tile-ui/theme-zimadesign，patch（含 commit/tag/push）
 *     pnpm release fonts minor      # 仅 @tile-ui/theme-zimadesign-fonts，minor
 *     pnpm release icons 0.2.0      # 仅 @tile-ui/theme-zimadesign-icons，指定版本
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

const PUBLISHABLE = [
	{ name: 'theme', dir: 'packages/theme', pkgName: '@tile-ui/theme-zimadesign' },
	{ name: 'fonts', dir: 'packages/fonts', pkgName: '@tile-ui/theme-zimadesign-fonts' },
	{ name: 'icons', dir: 'packages/icons', pkgName: '@tile-ui/theme-zimadesign-icons' },
];

const BUMP_DEFAULT = 'patch';

function fail(message) {
	console.error(`\x1b[31m错误：${message}\x1b[0m`);
	process.exit(1);
}

function main() {
	const args = process.argv.slice(2);
	const dryRun = args.includes('--dry-run');
	const ci = args.includes('--ci');
	const extraFlags = [...(dryRun ? ['--dry-run'] : []), ...(ci ? ['--ci'] : [])];
	const rest = args.filter((arg) => arg !== '--dry-run' && arg !== '--ci');

	// 模式二：单包发布，直接走该包自己的 release script（release-it 完整 git 流程）
	const target = rest.length > 0 ? PUBLISHABLE.find((pkg) => pkg.name === rest[0] || pkg.pkgName === rest[0]) : undefined;
	if (target) {
		const bump = rest[1] || BUMP_DEFAULT;
		console.log(`\x1b[36m单包发布 ${target.pkgName}（${bump}）\x1b[0m`);
		execFileSync('pnpm', ['--filter', target.pkgName, 'release', bump, ...extraFlags], { cwd: root, stdio: 'inherit' });
		return;
	}

	// 模式一：全部包发布
	const bump = rest.length > 0 ? rest[0] : BUMP_DEFAULT;

	const released = [];
	for (const pkg of PUBLISHABLE) {
		const pkgDir = path.join(root, pkg.dir);
		console.log(`\n\x1b[36m发布 ${pkg.pkgName}（${bump}）\x1b[0m`);
		execFileSync('pnpm', ['exec', 'release-it', bump, '--no-git', ...extraFlags], { cwd: pkgDir, stdio: 'inherit' });
		const version = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8')).version;
		released.push({ ...pkg, version });
	}

	const message = `chore: release ${released.map((r) => `${r.name} v${r.version}`).join(', ')}`;

	if (dryRun) {
		console.log(`\n\x1b[33m[dry-run] 将提交：${message}\x1b[0m`);
		console.log(`\x1b[33m[dry-run] 将打 tag：${released.map((r) => `${r.name}/v${r.version}`).join('、')}\x1b[0m`);
		return;
	}

	for (const { name, version } of released) {
		const tag = `${name}/v${version}`;
		try {
			execFileSync('git', ['rev-parse', '--verify', tag], { cwd: root, stdio: 'ignore' });
			fail(`git tag "${tag}" 已存在`);
		} catch {
			// tag 不存在，继续
		}
	}

	execFileSync('git', ['add', ...released.map((r) => path.join(r.dir, 'package.json'))], { cwd: root, stdio: 'inherit' });
	execFileSync('git', ['commit', '-m', message], { cwd: root, stdio: 'inherit' });
	for (const { name, version } of released) {
		execFileSync('git', ['tag', `${name}/v${version}`], { cwd: root, stdio: 'inherit' });
	}

	console.log(`\n\x1b[32m✓ 已提交：${message}\x1b[0m`);
	console.log(`\x1b[32m✓ 已打 tag：${released.map((r) => `${r.name}/v${r.version}`).join('、')}\x1b[0m`);
	// GitHub 限制：一次 push 超过 3 个 tag 不产生 push 事件（CI 不触发），必须分批
	const tags = released.map((r) => `${r.name}/v${r.version}`);
	const batches = [];
	for (let i = 0; i < tags.length; i += 3) batches.push(tags.slice(i, i + 3));
	console.log('\n下一步（GitHub 限制一次最多推 3 个 tag，推送后将自动触发 CI 发布）：');
	console.log('  git push origin main');
	for (const batch of batches) console.log(`  git push origin ${batch.join(' ')}`);
}

main();
