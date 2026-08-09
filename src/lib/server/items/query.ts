import type { Item } from '$lib/schemas/item';
import type { ItemChannel, ItemStatus } from '$lib/schemas/common';
import { items } from '$lib/server/data';

export type SortField =
	'name' | 'status' | 'channel' | 'owner' | 'budget' | 'spent' | 'ctr' | 'updatedAt';

export type SortDir = 'asc' | 'desc';

export type ItemsQuery = {
	page?: number;
	pageSize?: number;
	status?: ItemStatus[];
	channel?: ItemChannel[];
	owner?: string[];
	tags?: string[];
	q?: string;
	sort?: SortField;
	dir?: SortDir;
};

export type ItemsQueryResult = {
	rows: Item[];
	total: number;
	page: number;
	pageSize: number;
	pageCount: number;
	facets: {
		status: { value: ItemStatus; count: number }[];
		channel: { value: ItemChannel; count: number }[];
		owner: { value: string; label: string; count: number }[];
	};
};

const DEFAULT_PAGE_SIZE = 20;

function compare(a: Item, b: Item, sort: SortField, dir: SortDir): number {
	const mul = dir === 'asc' ? 1 : -1;
	let av: string | number;
	let bv: string | number;
	switch (sort) {
		case 'owner':
			av = a.owner.name.toLowerCase();
			bv = b.owner.name.toLowerCase();
			break;
		case 'name':
		case 'status':
		case 'channel':
		case 'updatedAt':
			av = String(a[sort]).toLowerCase();
			bv = String(b[sort]).toLowerCase();
			break;
		default:
			av = a[sort];
			bv = b[sort];
	}
	if (av < bv) return -1 * mul;
	if (av > bv) return 1 * mul;
	return 0;
}

export function parseCsvParam(value: string | null): string[] {
	if (!value) return [];
	return value
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
}

export function queryItems(input: ItemsQuery = {}): ItemsQueryResult {
	const pageSize = Math.min(Math.max(input.pageSize ?? DEFAULT_PAGE_SIZE, 1), 100);
	const page = Math.max(input.page ?? 1, 1);
	const sort = input.sort ?? 'updatedAt';
	const dir = input.dir ?? 'desc';

	let filtered = items.slice();

	if (input.status?.length) {
		const set = new Set(input.status);
		filtered = filtered.filter((i) => set.has(i.status));
	}
	if (input.channel?.length) {
		const set = new Set(input.channel);
		filtered = filtered.filter((i) => set.has(i.channel));
	}
	if (input.owner?.length) {
		const set = new Set(input.owner);
		filtered = filtered.filter((i) => set.has(i.owner.id));
	}
	if (input.tags?.length) {
		const set = new Set(input.tags);
		filtered = filtered.filter((i) => i.tags.some((t) => set.has(t)));
	}
	if (input.q?.trim()) {
		const q = input.q.trim().toLowerCase();
		filtered = filtered.filter(
			(i) =>
				i.name.toLowerCase().includes(q) ||
				i.owner.name.toLowerCase().includes(q) ||
				i.tags.some((t) => t.toLowerCase().includes(q))
		);
	}

	filtered.sort((a, b) => compare(a, b, sort, dir));

	const total = filtered.length;
	const pageCount = Math.max(1, Math.ceil(total / pageSize));
	const safePage = Math.min(page, pageCount);
	const start = (safePage - 1) * pageSize;
	const rows = filtered.slice(start, start + pageSize);

	const statusCounts = new Map<ItemStatus, number>();
	const channelCounts = new Map<ItemChannel, number>();
	const ownerCounts = new Map<string, { label: string; count: number }>();

	for (const item of items) {
		statusCounts.set(item.status, (statusCounts.get(item.status) ?? 0) + 1);
		channelCounts.set(item.channel, (channelCounts.get(item.channel) ?? 0) + 1);
		const prev = ownerCounts.get(item.owner.id);
		ownerCounts.set(item.owner.id, {
			label: item.owner.name,
			count: (prev?.count ?? 0) + 1
		});
	}

	return {
		rows,
		total,
		page: safePage,
		pageSize,
		pageCount,
		facets: {
			status: [...statusCounts.entries()]
				.map(([value, count]) => ({ value, count }))
				.sort((a, b) => a.value.localeCompare(b.value)),
			channel: [...channelCounts.entries()]
				.map(([value, count]) => ({ value, count }))
				.sort((a, b) => a.value.localeCompare(b.value)),
			owner: [...ownerCounts.entries()]
				.map(([value, { label, count }]) => ({ value, label, count }))
				.sort((a, b) => a.label.localeCompare(b.label))
		}
	};
}

export function parseItemsQueryFromUrl(url: URL): ItemsQuery {
	const status = parseCsvParam(url.searchParams.get('status')) as ItemStatus[];
	const channel = parseCsvParam(url.searchParams.get('channel')) as ItemChannel[];
	const owner = parseCsvParam(url.searchParams.get('owner'));
	const tags = parseCsvParam(url.searchParams.get('tags'));
	const sortRaw = url.searchParams.get('sort') ?? 'updatedAt:desc';
	const [sortField, sortDir] = sortRaw.split(':');
	const page = Number(url.searchParams.get('page') ?? '1');

	return {
		page: Number.isFinite(page) ? page : 1,
		pageSize: 20,
		status: status.length ? status : undefined,
		channel: channel.length ? channel : undefined,
		owner: owner.length ? owner : undefined,
		tags: tags.length ? tags : undefined,
		q: url.searchParams.get('q') ?? undefined,
		sort: (sortField as SortField) || 'updatedAt',
		dir: sortDir === 'asc' ? 'asc' : 'desc'
	};
}
