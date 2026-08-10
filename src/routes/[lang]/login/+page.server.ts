import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { LoginSchema } from '$lib/schemas/user';
import { authenticate, setSessionCookie } from '$lib/server/auth';
import { ensureServerSentry } from '$lib/server/sentry-init';
import { buildPageMeta } from '$lib/utils/seo';
import { t } from '$lib/i18n';

export const prerender = false;
export const config = { runtime: 'nodejs22.x' };

ensureServerSentry();

export const load: PageServerLoad = async ({ locals, params, url, parent }) => {
	const { lang } = await parent();
	if (locals.user) {
		redirect(303, `/${params.lang}/dashboard`);
	}
	return {
		meta: buildPageMeta({
			origin: url.origin,
			locale: lang,
			pathWithoutLocale: '/login',
			title: t(lang, 'login.title'),
			description: t(lang, 'login.hint')
		})
	};
};

export const actions: Actions = {
	default: async ({ request, cookies, params }) => {
		const form = Object.fromEntries(await request.formData());
		const parsed = LoginSchema.safeParse(form);
		if (!parsed.success) {
			return fail(400, {
				error: 'validation' as const,
				email: String(form.email ?? ''),
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		const user = authenticate(parsed.data.email, parsed.data.password);
		if (!user) {
			return fail(401, {
				error: 'invalid' as const,
				email: parsed.data.email,
				fieldErrors: undefined
			});
		}

		await setSessionCookie(cookies, user);
		redirect(303, `/${params.lang}/dashboard`);
	}
};
