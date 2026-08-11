import { env } from '$env/dynamic/private';
import type { Cookies } from '@sveltejs/kit';
import { USER_ROLE, type UserRole } from '$lib/schemas/common';
import type { SessionUser, User } from '$lib/schemas/user';
import { getUserByEmail } from '$lib/server/data';

const rolesCanEditItems: ReadonlySet<UserRole> = new Set([USER_ROLE.Admin, USER_ROLE.Editor]);

const COOKIE_NAME = 'demo_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

type SessionPayload = {
	sub: string;
	email: string;
	name: string;
	role: SessionUser['role'];
	exp: number;
};

function secret(): string {
	return env.SESSION_SECRET || 'dev-only-session-secret-change-me';
}

function bytesToBase64Url(bytes: ArrayBuffer | Uint8Array): string {
	const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
	let binary = '';
	for (const b of arr) binary += String.fromCharCode(b);
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
	const pad = input.length % 4 === 0 ? '' : '='.repeat(4 - (input.length % 4));
	const b64 = input.replace(/-/g, '+').replace(/_/g, '/') + pad;
	const binary = atob(b64);
	const out = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
	return out;
}

function textToBytes(value: string): ArrayBuffer {
	return new TextEncoder().encode(value).buffer.slice(0) as ArrayBuffer;
}

async function importKey(): Promise<CryptoKey> {
	return crypto.subtle.importKey(
		'raw',
		textToBytes(secret()),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign', 'verify']
	);
}

async function sign(body: string): Promise<string> {
	const key = await importKey();
	const sig = await crypto.subtle.sign('HMAC', key, textToBytes(body));
	return bytesToBase64Url(sig);
}

function timingSafeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let out = 0;
	for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return out === 0;
}

export async function createSessionToken(user: User): Promise<string> {
	const payload: SessionPayload = {
		sub: user.id,
		email: user.email,
		name: user.name,
		role: user.role,
		exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS
	};
	const body = bytesToBase64Url(textToBytes(JSON.stringify(payload)));
	return `${body}.${await sign(body)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<SessionUser | null> {
	if (!token) return null;
	const [body, sig] = token.split('.');
	if (!body || !sig) return null;
	const expected = await sign(body);
	if (!timingSafeEqual(sig, expected)) return null;

	try {
		const json = new TextDecoder().decode(base64UrlToBytes(body));
		const payload = JSON.parse(json) as SessionPayload;
		if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
		return {
			id: payload.sub,
			email: payload.email,
			name: payload.name,
			role: payload.role
		};
	} catch {
		return null;
	}
}

export async function setSessionCookie(cookies: Cookies, user: User): Promise<void> {
	cookies.set(COOKIE_NAME, await createSessionToken(user), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure: env.NODE_ENV === 'production',
		maxAge: MAX_AGE_SECONDS
	});
}

export function clearSessionCookie(cookies: Cookies): void {
	cookies.delete(COOKIE_NAME, { path: '/' });
}

export async function readSessionCookie(cookies: Cookies): Promise<SessionUser | null> {
	return verifySessionToken(cookies.get(COOKIE_NAME));
}

export function authenticate(email: string, password: string): User | null {
	const user = getUserByEmail(email);
	if (!user) return null;
	if (!timingSafeEqual(user.password, password)) return null;
	return user;
}

export function canEditItems(user: SessionUser | null): boolean {
	return user != null && rolesCanEditItems.has(user.role);
}

export { COOKIE_NAME };
