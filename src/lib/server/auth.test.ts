import { describe, expect, it } from 'vitest';
import { authenticate, canEditItems, createSessionToken, verifySessionToken } from './auth';

describe('auth', () => {
	it('authenticates demo users server-side', () => {
		const user = authenticate('editor@demo.test', 'demo1234');
		expect(user?.role).toBe('editor');
		expect(authenticate('editor@demo.test', 'wrong')).toBeNull();
	});

	it('round-trips signed session tokens', async () => {
		const user = authenticate('admin@demo.test', 'demo1234');
		expect(user).not.toBeNull();
		const token = await createSessionToken(user!);
		const session = await verifySessionToken(token);
		expect(session?.email).toBe('admin@demo.test');
		expect(await verifySessionToken('tampered.token')).toBeNull();
	});

	it('enforces edit authorization', () => {
		expect(canEditItems({ id: '1', email: 'a', name: 'A', role: 'viewer' })).toBe(false);
		expect(canEditItems({ id: '1', email: 'a', name: 'A', role: 'editor' })).toBe(true);
		expect(canEditItems(null)).toBe(false);
	});
});
