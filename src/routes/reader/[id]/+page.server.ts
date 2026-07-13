import { error } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { books } from '$lib/server/db/schema';
import { eq, and, or } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	const user = locals.user;
	if (!user) {
		throw error(401, 'Unauthorized');
	}

	const [book] = await db
		.select()
		.from(books)
		.where(
			and(
				eq(books.id, params.id),
				or(eq(books.userId, user.id), eq(books.isPublic, true))
			)
		);

	if (!book) {
		throw error(404, 'Book not found or access denied');
	}

	return {
		book,
		isOwner: book.userId === user.id
	};
};
