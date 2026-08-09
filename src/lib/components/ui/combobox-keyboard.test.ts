import { describe, expect, it } from 'vitest';

/** Pure helper mirroring Combobox arrow navigation. */
function nextIndex(current: number, len: number, delta: 1 | -1): number {
	if (len <= 0) return -1;
	if (current < 0) return delta === 1 ? 0 : len - 1;
	return (current + delta + len) % len;
}

describe('combobox keyboard navigation', () => {
	it('wraps at edges', () => {
		expect(nextIndex(2, 3, 1)).toBe(0);
		expect(nextIndex(0, 3, -1)).toBe(2);
		expect(nextIndex(-1, 3, 1)).toBe(0);
	});
});
