import { describe, expect, it } from 'vitest';
import { parseSearchParams, searchPosts, serializeSearchParams } from './search';
import { PostsSchema } from '$lib/schemas/post';

const posts = PostsSchema.parse([
	{
		id: '1',
		slug: 'alpha',
		translations: {
			en: { title: 'Alpha Performance', excerpt: 'fast', body: 'body' },
			de: { title: 'Alpha Leistung', excerpt: 'schnell', body: 'body' }
		},
		tags: ['performance'],
		author: { id: 'a', name: 'Ann', avatarColor: '#000' },
		publishedAt: '2026-01-02T00:00:00Z',
		readingTimeMinutes: 3,
		coverColor: '#111'
	},
	{
		id: '2',
		slug: 'beta',
		translations: {
			en: { title: 'Beta Accessibility', excerpt: 'a11y', body: 'body' },
			de: { title: 'Beta Barrierefreiheit', excerpt: 'a11y', body: 'body' }
		},
		tags: ['accessibility'],
		author: { id: 'b', name: 'Bob', avatarColor: '#000' },
		publishedAt: '2026-02-02T00:00:00Z',
		readingTimeMinutes: 4,
		coverColor: '#222'
	}
]);

describe('search URL codec', () => {
	it('round-trips query state', () => {
		const state = { q: 'perf', tag: 'performance', sort: 'title' as const };
		const qs = serializeSearchParams(state);
		const parsed = parseSearchParams(new URL(`https://example.com/search${qs}`));
		expect(parsed).toEqual(state);
	});
});

describe('searchPosts', () => {
	it('filters by query and tag', () => {
		const results = searchPosts(posts, 'en', {
			q: 'alpha',
			tag: 'performance',
			sort: 'newest'
		});
		expect(results).toHaveLength(1);
		expect(results[0].slug).toBe('alpha');
	});

	it('sorts by title', () => {
		const results = searchPosts(posts, 'en', { q: '', tag: '', sort: 'title' });
		expect(results.map((p) => p.slug)).toEqual(['alpha', 'beta']);
	});
});
