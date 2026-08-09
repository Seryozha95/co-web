import { describe, expect, it } from 'vitest';
import { parseCsvParam, queryItems } from './query';
import { items } from '$lib/server/data';

describe('queryItems', () => {
	it('paginates deterministically', () => {
		const page1 = queryItems({ page: 1, pageSize: 10, sort: 'name', dir: 'asc' });
		const page2 = queryItems({ page: 2, pageSize: 10, sort: 'name', dir: 'asc' });
		expect(page1.rows).toHaveLength(10);
		expect(page2.rows).toHaveLength(10);
		expect(page1.rows[0].id).not.toBe(page2.rows[0].id);
		expect(page1.total).toBe(items.length);
	});

	it('filters by status and channel', () => {
		const result = queryItems({
			status: ['active'],
			channel: ['email'],
			pageSize: 100
		});
		expect(result.rows.length).toBeGreaterThan(0);
		expect(result.rows.every((r) => r.status === 'active' && r.channel === 'email')).toBe(true);
	});

	it('sorts by budget descending', () => {
		const result = queryItems({ sort: 'budget', dir: 'desc', pageSize: 5 });
		const budgets = result.rows.map((r) => r.budget);
		expect(budgets).toEqual([...budgets].sort((a, b) => b - a));
	});
});

describe('parseCsvParam', () => {
	it('parses comma-separated values', () => {
		expect(parseCsvParam('a,b, c')).toEqual(['a', 'b', 'c']);
		expect(parseCsvParam(null)).toEqual([]);
	});
});
