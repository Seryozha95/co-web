import type { Locale } from '$lib/schemas/common';
import type { Post } from '$lib/schemas/post';

export type SearchSort = 'newest' | 'oldest' | 'title';

export type SearchState = {
	q: string;
	tag: string;
	sort: SearchSort;
};

export function parseSearchParams(url: URL): SearchState {
	const q = url.searchParams.get('q') ?? '';
	const tag = url.searchParams.get('tag') ?? '';
	const sortRaw = url.searchParams.get('sort') ?? 'newest';
	const sort: SearchSort =
		sortRaw === 'oldest' || sortRaw === 'title' || sortRaw === 'newest' ? sortRaw : 'newest';
	return { q, tag, sort };
}

export function serializeSearchParams(state: SearchState): string {
	const params = new URLSearchParams();
	if (state.q) params.set('q', state.q);
	if (state.tag) params.set('tag', state.tag);
	if (state.sort && state.sort !== 'newest') params.set('sort', state.sort);
	const s = params.toString();
	return s ? `?${s}` : '';
}

export function searchPosts(posts: Post[], locale: Locale, state: SearchState): Post[] {
	const q = state.q.trim().toLowerCase();
	let results = posts.slice();

	if (state.tag) {
		results = results.filter((p) => p.tags.includes(state.tag));
	}
	if (q) {
		results = results.filter((p) => {
			const tr = p.translations[locale] ?? p.translations.en;
			return (
				tr.title.toLowerCase().includes(q) ||
				tr.excerpt.toLowerCase().includes(q) ||
				p.tags.some((t) => t.toLowerCase().includes(q)) ||
				p.author.name.toLowerCase().includes(q)
			);
		});
	}

	results.sort((a, b) => {
		if (state.sort === 'title') {
			const at = (a.translations[locale] ?? a.translations.en).title;
			const bt = (b.translations[locale] ?? b.translations.en).title;
			return at.localeCompare(bt);
		}
		const ad = new Date(a.publishedAt).getTime();
		const bd = new Date(b.publishedAt).getTime();
		return state.sort === 'oldest' ? ad - bd : bd - ad;
	});

	return results;
}
