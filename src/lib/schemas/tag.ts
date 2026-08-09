import { z } from 'zod';
import { LocaleSchema } from './common';

export const TagSchema = z.object({
	slug: z.string().min(1),
	label: z.record(LocaleSchema, z.string())
});

export const TagsSchema = z.array(TagSchema);
export type Tag = z.infer<typeof TagSchema>;
