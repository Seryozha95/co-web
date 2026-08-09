import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EntryGenerator, RequestHandler } from './$types';
import satori from 'satori';
import { html as toReactElement } from 'satori-html';
import sharp from 'sharp';
import { getPostBySlug, posts } from '$lib/server/data';

export const prerender = true;
export const config = { runtime: 'nodejs22.x' };

export const entries: EntryGenerator = () => posts.map((p) => ({ slug: p.slug }));

const fontData = readFileSync(join(process.cwd(), 'src/lib/server/fonts/dm-sans-600.ttf'));

export const GET: RequestHandler = async ({ params }) => {
	const post = getPostBySlug(params.slug);
	if (!post) return new Response('Not found', { status: 404 });

	const title = post.translations.en.title;
	const safeTitle = title.replace(/[<>&]/g, '');

	const markup = toReactElement(`
    <div style="display:flex;flex-direction:column;justify-content:space-between;width:1200px;height:630px;padding:64px;background:${post.coverColor};color:#0d1417;font-family:DM Sans;">
      <div style="font-size:28px;font-weight:600;opacity:0.8;">Demo Co.</div>
      <div style="font-size:56px;font-weight:700;line-height:1.15;max-width:1000px;">${safeTitle}</div>
      <div style="font-size:24px;opacity:0.75;">${post.author.name}</div>
    </div>
  `);

	const svg = await satori(markup as never, {
		width: 1200,
		height: 630,
		fonts: [{ name: 'DM Sans', data: fontData, weight: 600, style: 'normal' }]
	});

	const png = await sharp(Buffer.from(svg)).png().toBuffer();
	return new Response(new Uint8Array(png), {
		headers: {
			'content-type': 'image/png',
			'cache-control': 'public, max-age=31536000, immutable'
		}
	});
};
