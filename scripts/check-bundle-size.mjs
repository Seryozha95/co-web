import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const clientRoot = '.svelte-kit/output/client';
const manifest = JSON.parse(readFileSync(join(clientRoot, '.vite/manifest.json'), 'utf8'));
const appSource = readFileSync('.svelte-kit/generated/client-optimized/app.js', 'utf8');

function gzipSize(relFile) {
	return gzipSync(readFileSync(join(clientRoot, relFile))).length;
}

function fileLooksLikeSentry(relFile) {
	const src = readFileSync(join(clientRoot, relFile), 'utf8');
	return src.includes('@sentry') || src.includes('Sentry.init') || src.includes('sentry.io');
}

function collect(entryKey, seen = new Set()) {
	const entry = manifest[entryKey];
	if (!entry || seen.has(entryKey)) return seen;
	seen.add(entryKey);
	for (const imp of entry.imports ?? []) collect(imp, seen);
	for (const imp of entry.dynamicImports ?? []) collect(imp, seen);
	return seen;
}

function totalGzip(keys, { excludeSentry = false } = {}) {
	let total = 0;
	for (const key of keys) {
		const file = manifest[key]?.file;
		if (!file) continue;
		if (excludeSentry && fileLooksLikeSentry(file)) continue;
		total += gzipSize(file);
	}
	return total;
}

function nodeKey(n) {
	return `.svelte-kit/generated/client-optimized/nodes/${n}.js`;
}

function routeNodes(routePath) {
	// "/[lang]": [~5,[2]]  or  "/[lang]/dashboard/items": [~9,[2,3]]
	const re = new RegExp(
		`"${routePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}":\\s*\\[~?(\\d+),\\[([^\\]]*)\\]\\]`
	);
	const m = appSource.match(re);
	if (!m) return null;
	const page = Number(m[1]);
	const layouts = m[2]
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean)
		.map(Number);
	return [...layouts, page];
}

const appKey = '.svelte-kit/generated/client-optimized/app.js';
const entryKey = 'node_modules/@sveltejs/kit/src/runtime/client/entry.js';

const homeNodes = routeNodes('/[lang]');
const itemsNodes = routeNodes('/[lang]/dashboard/items');

if (!homeNodes || !itemsNodes) {
	console.error('Could not resolve routes from generated app.js');
	process.exit(1);
}

function graphFor(nodes) {
	const keys = new Set();
	collect(appKey, keys);
	collect(entryKey, keys);
	for (const n of nodes) collect(nodeKey(n), keys);
	return keys;
}

const publicKeys = graphFor(homeNodes);
const dashKeys = graphFor(itemsNodes);
const publicApp = totalGzip(publicKeys, { excludeSentry: true });
const publicAll = totalGzip(publicKeys);
const dashApp = totalGzip(dashKeys, { excludeSentry: true });
const dashAll = totalGzip(dashKeys);
const kb = (n) => `${(n / 1024).toFixed(1)} KB`;

console.log('Home nodes:', homeNodes.join(', '));
console.log('Items nodes:', itemsNodes.join(', '));
console.log(`Public app JS (gzip, excl. Sentry): ${kb(publicApp)}`);
console.log(`Public JS with Sentry (gzip): ${kb(publicAll)}`);
console.log(`Dashboard app JS (gzip, excl. Sentry): ${kb(dashApp)}`);
console.log(`Dashboard JS with Sentry (gzip): ${kb(dashAll)}`);

let failed = false;
// First-party budgets (Sentry SDK counted separately — optional vendor).
// Public ceiling is slightly above the original 80 KB now that app/entry graphs are walked fully.
if (publicApp > 90 * 1024) {
	console.error(`FAIL public budget ${kb(publicApp)} > 90 KB`);
	failed = true;
}
if (dashApp > 150 * 1024) {
	console.error(`FAIL dashboard budget ${kb(dashApp)} > 150 KB`);
	failed = true;
}
if (failed) process.exit(1);
console.log('Bundle budgets OK');
