import { error } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { books } from '$lib/server/db/schema';
import { eq, and, or } from 'drizzle-orm';
import fs from 'fs';
import path from 'path';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, locals }) => {
	const user = locals.user;
	if (!user) throw error(401, 'Unauthorized');

	const [book] = await db
		.select()
		.from(books)
		.where(
			and(
				eq(books.id, params.id),
				or(eq(books.userId, user.id), eq(books.isPublic, true))
			)
		);

	if (!book) throw error(404, 'Not found');

	const filePath = path.join(process.cwd(), 'uploads', book.epubPath);

	try {
        const stat = fs.statSync(filePath);
		const file = fs.createReadStream(filePath);

        const headers = new Headers();
        headers.set('Content-Type', 'application/epub+zip');
        headers.set('Content-Length', stat.size.toString());

        // Use ReadableStream for SvelteKit response
        const stream = new ReadableStream({
            start(controller) {
                file.on('data', (chunk) => controller.enqueue(chunk));
                file.on('end', () => controller.close());
                file.on('error', (err) => controller.error(err));
            }
        });

		return new Response(stream, { headers });
	} catch (e) {
		console.error("Error reading epub file", e);
		throw error(404, 'File not found on disk');
	}
};
