import { z } from 'zod';
import { ItemChannelSchema, ItemStatusSchema } from './common';

export const ItemSchema = z.object({
	id: z.string().min(1),
	name: z.string().min(1),
	status: ItemStatusSchema,
	channel: ItemChannelSchema,
	owner: z.object({
		id: z.string(),
		name: z.string()
	}),
	budget: z.number().nonnegative(),
	spent: z.number().nonnegative(),
	impressions: z.number().int().nonnegative(),
	clicks: z.number().int().nonnegative(),
	ctr: z.number().min(0).max(1),
	startDate: z.string(),
	endDate: z.string(),
	updatedAt: z.string(),
	tags: z.array(z.string())
});

export const ItemsSchema = z.array(ItemSchema);
export type Item = z.infer<typeof ItemSchema>;

export const UpdateItemStatusSchema = z.object({
	id: z.string().min(1),
	status: ItemStatusSchema,
	forceFail: z
		.union([z.literal('1'), z.literal('true'), z.literal('on'), z.boolean()])
		.optional()
		.transform((v) => v === true || v === '1' || v === 'true' || v === 'on')
});
