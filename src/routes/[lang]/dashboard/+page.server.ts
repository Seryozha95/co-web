import type { PageServerLoad } from './$types';
import { buildPageMeta } from '$lib/utils/seo';
import { t } from '$lib/i18n';

export const load: PageServerLoad = async ({ parent, url }) => {
	const { lang } = await parent();
	return {
		meta: buildPageMeta({
			origin: url.origin,
			locale: lang,
			pathWithoutLocale: '/dashboard',
			title: t(lang, 'dashboard.title'),
			description: t(lang, 'dashboard.overview.body')
		})
	};
};
