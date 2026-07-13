import { db } from '$lib/server/db';
import { books, readingSessions } from '$lib/server/db/schema';
import { eq, and, or, desc } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const user = locals.user;

	if (!user) {
		return {
			userBooks: [],
			publicBooks: [],
			sessions: []
		};
	}

	const userBooksPromise = db.select().from(books).where(eq(books.userId, user.id)).orderBy(desc(books.createdAt));
	const publicBooksPromise = db.select().from(books).where(and(eq(books.isPublic, true), or(eq(books.userId, user.id), eq(books.isPublic, true)))).orderBy(desc(books.createdAt));
    const sessionsPromise = db.select().from(readingSessions).where(eq(readingSessions.userId, user.id)).orderBy(desc(readingSessions.date));

    const [userBooks, publicBooks, sessions] = await Promise.all([userBooksPromise, publicBooksPromise, sessionsPromise]);

	return {
		userBooks,
		publicBooks: publicBooks.filter(b => b.userId !== user.id),
		sessions,
        user
	};
};
