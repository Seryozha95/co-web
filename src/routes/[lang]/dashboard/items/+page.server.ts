import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { UpdateItemStatusSchema } from '$lib/schemas/item';
import { canEditItems } from '$lib/server/auth';
import { getItemById } from '$lib/server/data';
import { parseItemsQueryFromUrl, queryItems } from '$lib/server/items/query';
import { buildPageMeta } from '$lib/utils/seo';
import { t } from '$lib/i18n';

export const prerender = false;
export const config = { runtime: 'nodejs22.x' };

function delay(ms: number) {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

export const load: PageServerLoad = async ({ url, parent, locals }) => {
	const { lang } = await parent();
	const query = parseItemsQueryFromUrl(url);
	const metaResult = queryItems(query);

	const items = delay(120).then(() => {
		// Re-query so streamed payload reflects latest in-memory edits.
		return queryItems(query);
	});

	return {
		canEdit: canEditItems(locals.user),
		query,
		facets: metaResult.facets,
		total: metaResult.total,
		page: metaResult.page,
		pageCount: metaResult.pageCount,
		pageSize: metaResult.pageSize,
		items,
		meta: buildPageMeta({
			origin: url.origin,
			locale: lang,
			pathWithoutLocale: '/dashboard/items',
			title: t(lang, 'dashboard.items.title'),
			description: t(lang, 'dashboard.overview.body')
		})
	};
};

export const actions: Actions = {
	updateStatus: async ({ request, locals }) => {
		if (!locals.user) {
			return fail(401, { code: 'unauthorized', message: 'unauthorized' });
		}
		if (!canEditItems(locals.user)) {
			return fail(403, { code: 'forbidden', message: 'forbidden' });
		}

		const form = Object.fromEntries(await request.formData());
		const parsed = UpdateItemStatusSchema.safeParse(form);
		if (!parsed.success) {
			return fail(400, { code: 'validation', message: 'validation' });
		}

		if (parsed.data.forceFail) {
			await delay(80);
			return fail(500, { code: 'forced', message: 'forced failure', id: parsed.data.id });
		}

		const item = getItemById(parsed.data.id);
		if (!item) {
			return fail(404, { code: 'not_found', message: 'not found' });
		}

		item.status = parsed.data.status;
		item.updatedAt = new Date().toISOString();
		return { ok: true, id: item.id, status: item.status };
	}
};
