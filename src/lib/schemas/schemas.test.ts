import { describe, expect, it } from 'vitest';
import { PostsSchema } from './post';
import { ItemsSchema } from './item';
import { UsersSchema } from './user';
import { TagsSchema } from './tag';
import posts from '$lib/server/data/posts.json';
import items from '$lib/server/data/items.json';
import users from '$lib/server/data/users.json';
import tags from '$lib/server/data/tags.json';

describe('mock schemas', () => {
	it('parses posts, items, users, and tags', () => {
		expect(PostsSchema.parse(posts)).toHaveLength(20);
		expect(ItemsSchema.parse(items)).toHaveLength(220);
		expect(UsersSchema.parse(users)).toHaveLength(3);
		expect(TagsSchema.parse(tags).length).toBeGreaterThan(0);
	});
});
