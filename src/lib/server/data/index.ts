import { PostsSchema, type Post } from '$lib/schemas/post';
import { ItemsSchema, type Item } from '$lib/schemas/item';
import { UsersSchema, type User } from '$lib/schemas/user';
import { TagsSchema, type Tag } from '$lib/schemas/tag';
import postsJson from './posts.json';
import itemsJson from './items.json';
import usersJson from './users.json';
import tagsJson from './tags.json';

export const posts: Post[] = PostsSchema.parse(postsJson);
export const users: User[] = UsersSchema.parse(usersJson);
export const tags: Tag[] = TagsSchema.parse(tagsJson);

/** Mutable in-memory store for demo campaign edits (process lifetime). */
export const items: Item[] = structuredClone(ItemsSchema.parse(itemsJson));

export function getPostBySlug(slug: string): Post | undefined {
	return posts.find((p) => p.slug === slug);
}

export function getUserByEmail(email: string): User | undefined {
	return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getItemById(id: string): Item | undefined {
	return items.find((i) => i.id === id);
}
