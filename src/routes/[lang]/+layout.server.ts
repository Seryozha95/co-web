import { error } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { isLocale } from '$lib/i18n';

export const load: LayoutServerLoad = async ({ params, locals, url }) => {
	if (!isLocale(params.lang)) {
		error(404, { message: 'Unknown locale' });
	}

	const pathWithoutLocale = url.pathname.replace(new RegExp(`^/${params.lang}`), '') || '/';

	return {
		lang: params.lang,
		user: locals.user,
		pathWithoutLocale,
		origin: url.origin
	};
};
