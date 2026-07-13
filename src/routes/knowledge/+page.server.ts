import { db } from '$lib/server/db';
import { books, highlights, users } from '$lib/server/db/schema';
import { eq, and, or, desc } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user;
	if (!user) return { knowledgeGroups: [] };

	// Get all highlights belonging to user, OR public highlights from public books
	// For simplicity, let's just get the user's highlights for now.
    // To fully implement the "github for books" we'd need a more complex join.
	const userHighlights = await db
		.select({
			highlight: highlights,
			book: books
		})
		.from(highlights)
		.innerJoin(books, eq(highlights.bookId, books.id))
		.where(
            or(
                eq(highlights.userId, user.id),
                and(eq(highlights.isPublic, true), eq(books.isPublic, true))
            )
        )
		.orderBy(desc(highlights.createdAt));

	// Group by book
	const groups = new Map<string, any>();

	for (const row of userHighlights) {
		const bookId = row.book.id;
		if (!groups.has(bookId)) {
			groups.set(bookId, {
				book: row.book,
				highlights: []
			});
		}
		groups.get(bookId).highlights.push(row.highlight);
	}

	return {
		knowledgeGroups: Array.from(groups.values()),
        user
	};
};
