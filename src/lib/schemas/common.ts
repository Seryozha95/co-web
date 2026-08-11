import { z } from 'zod';

export const locales = ['en', 'de'] as const;
export const LocaleSchema = z.enum(locales);
export type Locale = z.infer<typeof LocaleSchema>;

export const itemStatuses = [
	'draft',
	'scheduled',
	'active',
	'paused',
	'completed',
	'archived'
] as const;
export const ItemStatusSchema = z.enum(itemStatuses);
export type ItemStatus = z.infer<typeof ItemStatusSchema>;

export const itemChannels = ['email', 'sms', 'web', 'social', 'push'] as const;
export const ItemChannelSchema = z.enum(itemChannels);
export type ItemChannel = z.infer<typeof ItemChannelSchema>;

/** Named role values (prefer these over string literals). */
export const USER_ROLE = {
	Admin: 'admin',
	Editor: 'editor',
	Viewer: 'viewer'
} as const;

export const userRoles = [USER_ROLE.Admin, USER_ROLE.Editor, USER_ROLE.Viewer] as const;
export const UserRoleSchema = z.enum(userRoles);
export type UserRole = (typeof userRoles)[number];
