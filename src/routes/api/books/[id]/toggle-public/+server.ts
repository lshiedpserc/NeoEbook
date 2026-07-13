import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { books } from '$lib/server/db/schema';
import { eq, and } from 'drizzle-orm';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ params, locals }) => {
	const user = locals.user;
	if (!user) return json({ error: 'Unauthorized' }, { status: 401 });

	const [book] = await db
		.select()
		.from(books)
		.where(and(eq(books.id, params.id), eq(books.userId, user.id)));

	if (!book) return json({ error: 'Not found' }, { status: 404 });

	const [updated] = await db
		.update(books)
		.set({ isPublic: !book.isPublic })
		.where(eq(books.id, params.id))
		.returning();

	return json(updated);
};
