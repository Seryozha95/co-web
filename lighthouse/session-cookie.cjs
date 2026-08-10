const { createHmac } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const COOKIE_NAME = 'demo_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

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
