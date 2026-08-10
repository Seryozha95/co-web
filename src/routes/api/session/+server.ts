import type { RequestHandler } from './$types';

export const prerender = false;
export const config = { runtime: 'edge' };

export const GET: RequestHandler = async ({ locals }) => {
	return Response.json(
		{ user: locals.user },
		{
			headers: {
				'cache-control': 'no-store'
			}
		}
	);
};
