import { z } from 'zod';
import { UserRoleSchema } from './common';

export const UserSchema = z.object({
	id: z.string().min(1),
	email: z.email(),
	password: z.string().min(1),
	name: z.string().min(1),
	role: UserRoleSchema
});

export const UsersSchema = z.array(UserSchema);
export type User = z.infer<typeof UserSchema>;

export const SessionUserSchema = UserSchema.omit({ password: true });
export type SessionUser = z.infer<typeof SessionUserSchema>;

export const LoginSchema = z.object({
	email: z.email({ error: 'Invalid email' }),
	password: z.string().min(1, { error: 'Password is required' })
});
export type LoginInput = z.infer<typeof LoginSchema>;
