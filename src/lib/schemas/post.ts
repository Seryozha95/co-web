import { z } from 'zod';
import { LocaleSchema } from './common';

export const PostTranslationSchema = z.object({
	title: z.string().min(1),
	excerpt: z.string().min(1),
	body: z.string().min(1)
});

export const PostSchema = z.object({
	id: z.string().min(1),
	slug: z.string().min(1),
	translations: z.record(LocaleSchema, PostTranslationSchema),
	tags: z.array(z.string()),
	author: z.object({
		id: z.string(),
		name: z.string(),
		avatarColor: z.string()
	}),
	publishedAt: z.string().min(1),
	readingTimeMinutes: z.number().positive(),
	coverColor: z.string()
});

export const PostsSchema = z.array(PostSchema);
export type Post = z.infer<typeof PostSchema>;
