import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { zimaModes } from '../packages/theme/test/theme-css.mjs';

const repoRoot = path.resolve(import.meta.dirname, '..');

const EXPECTED_COMPONENTS = [
	'Button',
	'Input',
	'Badge',
	'Switch',
	'Checkbox',
	'Radio',
	'Tabs',
	'Card',
	'Alert',
	'Toast',
	'Tooltip',
	'Dialog',
	'Sidebar',
	'Progress',
	'Slider',
	'Select',
];

test('W3C tokens and Figma variables stay 100% synchronized with compiled @tile-ui/theme-zimadesign CSS', () => {
	const w3c = JSON.parse(fs.readFileSync(path.join(repoRoot, 'docs/tokens/zimadesign.tokens.json'), 'utf8'));
	const figmaVars = JSON.parse(fs.readFileSync(path.join(repoRoot, 'docs/figma/variables/zimadesign-figma-variables.json'), 'utf8'));

	assert.equal(w3c.$metadata.name, '@tile-ui/theme-zimadesign');
	assert.equal(figmaVars.collections.length, 2);
	assert.equal(figmaVars.collections[0].name, 'ZimaDesign / Semantic');
	assert.equal(figmaVars.collections[1].name, 'ZimaDesign / Geometry');

	const semanticCollection = figmaVars.collections[0];
	assert.deepEqual(semanticCollection.modes, ['Light', 'Dark']);
	assert.ok(semanticCollection.variables.length >= 40);

	for (const variable of semanticCollection.variables) {
		const cssKey = variable.cssVariable.replace(/^--/, '');
		assert.ok(cssKey in zimaModes.light, `Missing light CSS var --${cssKey}`);
		assert.ok(cssKey in zimaModes.dark, `Missing dark CSS var --${cssKey}`);
		const resolve = (mode) => {
			let val = zimaModes[mode][cssKey];
			const ref = val.match(/^var\(--([\w-]+)\)$/);
			if (ref && ref[1] in zimaModes[mode]) val = zimaModes[mode][ref[1]];
			return val;
		};
		assert.equal(variable.valuesByMode.Light, resolve('light'), `Light drift on ${variable.name}`);
		assert.equal(variable.valuesByMode.Dark, resolve('dark'), `Dark drift on ${variable.name}`);
	}
});

test('offline Figma SVG sheets are valid layered vector files covering all 72 icons and all 16 core components', () => {
	const expectedSheets = ['01-foundations.svg', '02-components-light.svg', '02-components-dark.svg', '03-icons-sheet.svg'];
	for (const file of expectedSheets) {
		const content = fs.readFileSync(path.join(repoRoot, 'docs/figma/sheets', file), 'utf8');
		assert.match(content, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
		assert.match(content, /<\/svg>\s*$/);
		assert.doesNotMatch(content, /<script\b/i);
	}

	for (const sheetFile of ['02-components-light.svg', '02-components-dark.svg']) {
		const content = fs.readFileSync(path.join(repoRoot, 'docs/figma/sheets', sheetFile), 'utf8');
		for (const marker of [
			'id="ComponentSet/Button"',
			'id="ComponentSet/Badge"',
			'id="Input/state=default"',
			'id="Switch/state=checked"',
			'id="Checkbox/state=checked"',
			'id="Radio/state=checked"',
			'id="Tabs/variant=segmented"',
			'id="Card/default"',
			'id="Alert/variant=default"',
			'id="Toast/variant=success"',
			'id="Tooltip/default"',
			'id="Dialog/default"',
			'id="Sidebar/default"',
			'id="Progress/default"',
			'id="ComponentSet/Slider"',
			'id="ComponentSet/Select"',
		]) {
			assert.ok(content.includes(marker), `${sheetFile} missing ${marker}`);
		}
	}

	const iconsManifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'packages/icons/dist/manifest.json'), 'utf8'));
	const iconsSheet = fs.readFileSync(path.join(repoRoot, 'docs/figma/sheets/03-icons-sheet.svg'), 'utf8');
	for (const icon of iconsManifest.icons) {
		assert.ok(iconsSheet.includes(`id="icon/${icon.category}/${icon.name}"`), `Icons sheet missing ${icon.name}`);
	}
});

test('offline Figma local plugin executes cleanly with real Variable bindings, all 16 components, and 72 icons', async () => {
	const manifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'docs/figma/plugin/manifest.json'), 'utf8'));
	assert.equal(manifest.main, 'code.js');
	assert.deepEqual(manifest.networkAccess.allowedDomains, ['none']);

	const pluginCode = fs.readFileSync(path.join(repoRoot, 'docs/figma/plugin/code.js'), 'utf8');
	const iconsManifest = JSON.parse(fs.readFileSync(path.join(repoRoot, 'packages/icons/dist/manifest.json'), 'utf8'));

	const created = {
		collections: [],
		variables: [],
		textStyles: [],
		effectStyles: [],
		pages: [],
		components: [],
		componentSets: [],
		instances: [],
		boundPaints: [],
		boundNodeVars: [],
		explicitModes: [],
		notifications: [],
		closed: false,
	};

	let nextVarId = 1;

	function makeNode(type) {
		const node = {
			type,
			name: '',
			children: [],
			x: 0,
			y: 0,
			fills: [],
			strokes: [],
			boundVariables: {},
			resize(w, h) {
				this.width = w;
				this.height = h;
			},
			appendChild(child) {
				this.children.push(child);
			},
			setBoundVariable(field, variable) {
				assert.ok(variable && variable.id, `Expected Figma Variable when binding ${field}`);
				this.boundVariables[field] = { type: 'VARIABLE_ALIAS', id: variable.id };
				created.boundNodeVars.push({ nodeType: this.type, field, variable: variable.name });
			},
			setExplicitVariableModeForCollection(collection, modeId) {
				assert.ok(collection && collection.name, 'Expected VariableCollection for explicit mode binding');
				assert.ok(typeof modeId === 'string' && modeId.length > 0, 'Expected modeId string');
				created.explicitModes.push({ nodeName: this.name, collection: collection.name, modeId });
			},
			remove() {},
		};
		if (type === 'COMPONENT') {
			node.createInstance = () => {
				const inst = makeNode('INSTANCE');
				inst.name = node.name;
				inst.mainComponent = node;
				created.instances.push(inst);
				return inst;
			};
		}
		return node;
	}

	const initialPage = makeNode('PAGE');
	created.pages.push(initialPage);

	const mockFigma = {
		currentPage: initialPage,
		loadFontAsync: async () => {},
		variables: {
			createVariableCollection(name) {
				const collection = {
					id: `col_${created.collections.length + 1}`,
					name,
					modes: [{ modeId: 'm0', name: 'Mode 1' }],
					renameMode(id, newName) {
						const m = this.modes.find((x) => x.modeId === id);
						if (m) m.name = newName;
					},
					addMode(modeName) {
						const id = `m${this.modes.length}`;
						this.modes.push({ modeId: id, name: modeName });
						return id;
					},
				};
				created.collections.push(collection);
				return collection;
			},
			createVariable(name, collection, type) {
				const variable = {
					id: `var_${nextVarId++}`,
					name,
					collection: collection.name,
					type,
					values: {},
					setValueForMode(modeId, val) {
						this.values[modeId] = val;
					},
				};
				created.variables.push(variable);
				return variable;
			},
			setBoundVariableForPaint(paint, field, variable) {
				assert.equal(paint.type, 'SOLID');
				assert.equal(field, 'color');
				assert.ok(variable && variable.id, 'Expected valid Variable in setBoundVariableForPaint');
				created.boundPaints.push({ field, variable: variable.name });
				return {
					...paint,
					boundVariables: {
						...paint.boundVariables,
						[field]: { type: 'VARIABLE_ALIAS', id: variable.id },
					},
				};
			},
		},
		createTextStyle() {
			const s = {};
			created.textStyles.push(s);
			return s;
		},
		createEffectStyle() {
			const s = {};
			created.effectStyles.push(s);
			return s;
		},
		createPage() {
			const p = makeNode('PAGE');
			created.pages.push(p);
			return p;
		},
		createFrame: () => makeNode('FRAME'),
		createRectangle: () => makeNode('RECTANGLE'),
		createText: () => makeNode('TEXT'),
		createEllipse: () => makeNode('ELLIPSE'),
		createComponent() {
			const c = makeNode('COMPONENT');
			created.components.push(c);
			return c;
		},
		createNodeFromSvg(svg) {
			assert.match(svg, /^<svg /);
			const group = makeNode('FRAME');
			group.children.push(makeNode('VECTOR'));
			return group;
		},
		combineAsVariants(nodes, parent) {
			const set = makeNode('COMPONENT_SET');
			set.children = [...nodes];
			parent.appendChild(set);
			created.componentSets.push(set);
			return set;
		},
		notify(msg, opts) {
			created.notifications.push({ msg, opts });
		},
		closePlugin() {
			created.closed = true;
		},
	};

	const context = vm.createContext({ figma: mockFigma, console });
	vm.runInContext(pluginCode, context);
	await new Promise((resolve) => setTimeout(resolve, 30));

	assert.equal(created.closed, true, 'Plugin should call figma.closePlugin() on completion');
	assert.equal(
		created.notifications.some((n) => n.opts?.error),
		false,
		`Plugin reported error: ${JSON.stringify(created.notifications)}`,
	);

	// 1. Verify both Variable Collections and their modes
	assert.equal(created.collections.length, 2);
	assert.equal(created.collections[0].name, 'ZimaDesign / Semantic');
	assert.deepEqual(
		created.collections[0].modes.map((m) => m.name),
		['Light', 'Dark'],
	);
	assert.equal(created.collections[1].name, 'ZimaDesign / Geometry');
	assert.deepEqual(
		created.collections[1].modes.map((m) => m.name),
		['Default'],
	);

	// 2. Verify real Figma Variable bindings were invoked
	assert.ok(created.boundPaints.length > 20, `Expected > 20 paint variable bindings, got ${created.boundPaints.length}`);
	assert.ok(created.boundNodeVars.length > 10, `Expected > 10 geometry/radius variable bindings, got ${created.boundNodeVars.length}`);
	assert.ok(created.explicitModes.length >= 4, 'Expected Light & Dark explicit variable mode frames on Foundations and Components pages');

	// 3. Verify Styles & Pages
	assert.equal(created.pages.length, 4);
	assert.ok(created.textStyles.length >= 8);
	assert.ok(created.effectStyles.length >= 4);

	// 4. Verify all 16 documented components are created as native ComponentSets / Components
	const createdNames = new Set([...created.componentSets.map((s) => s.name), ...created.components.map((c) => c.name)]);
	for (const name of EXPECTED_COMPONENTS) {
		assert.ok(createdNames.has(name), `Missing component or component set: ${name}`);
	}

	// Verify Button has all 15 variant x size combinations
	const buttonSet = created.componentSets.find((s) => s.name === 'Button');
	assert.ok(buttonSet, 'Button ComponentSet should exist');
	assert.equal(buttonSet.children.length, 15, 'Button ComponentSet should contain 5 variants x 3 sizes');

	// 5. Verify all 72 icon components on `03 · Icons (72)`
	const iconsPage = created.pages.find((p) => p.name === '03 · Icons (72)');
	assert.ok(iconsPage, 'Page "03 · Icons (72)" should exist');
	const iconComponents = iconsPage.children.filter((node) => node.type === 'COMPONENT');
	assert.equal(iconComponents.length, 72, `Expected 72 icon components on 03 · Icons (72), got ${iconComponents.length}`);
	const iconNames = new Set(iconComponents.map((c) => c.name));
	for (const icon of iconsManifest.icons) {
		assert.ok(iconNames.has(`${icon.category}/${icon.name}`), `Missing icon component ${icon.category}/${icon.name}`);
	}
});
