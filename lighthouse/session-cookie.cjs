const { createHmac } = require('node:crypto');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');

const COOKIE_NAME = 'demo_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/** Keep LHCI cookie signing aligned with `$env/dynamic/private` from `.env`. */
function loadSessionSecretFromEnvFile() {
	const envPath = join(__dirname, '../.env');
	if (!existsSync(envPath)) return;
	const text = readFileSync(envPath, 'utf8');
	for (const line of text.split('\n')) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const eq = trimmed.indexOf('=');
		if (eq === -1) continue;
		const key = trimmed.slice(0, eq);
		if (key !== 'SESSION_SECRET') continue;
		let value = trimmed.slice(eq + 1).trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		if (!process.env.SESSION_SECRET) process.env.SESSION_SECRET = value;
	}
}

loadSessionSecretFromEnvFile();

function secret() {
	return process.env.SESSION_SECRET || 'dev-only-session-secret-change-me';
}

function createSessionToken(user) {
	const payload = {
		sub: user.id,
		email: user.email,
		name: user.name,
		role: user.role,
		exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS
	};
	const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
	const sig = createHmac('sha256', secret()).update(body).digest('base64url');
	return `${body}.${sig}`;
}

function editorCookieHeader() {
	const users = JSON.parse(
		readFileSync(join(__dirname, '../src/lib/server/data/users.json'), 'utf8')
	);
	const editor = users.find((u) => u.email === 'editor@demo.test');
	if (!editor) throw new Error('editor@demo.test missing from users.json');
	return `${COOKIE_NAME}=${createSessionToken(editor)}`;
}

module.exports = { editorCookieHeader, COOKIE_NAME };
