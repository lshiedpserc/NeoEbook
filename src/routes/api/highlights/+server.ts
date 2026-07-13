import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { highlights } from '$lib/server/db/schema';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	const user = locals.user;
	if (!user) return json({ error: 'Unauthorized' }, { status: 401 });

	const data = await request.json();
	const { bookId, cfiRange, text, note } = data;

	if (!bookId || !cfiRange || !text) {
		return json({ error: 'Missing required fields' }, { status: 400 });
	}

	const [highlight] = await db.insert(highlights).values({
		userId: user.id,
		bookId,
		cfiRange,
		text,
		note,
		isPublic: false
	}).returning();

	return json(highlight);
};
