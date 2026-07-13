import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { books } from '$lib/server/db/schema';
import fs from 'fs/promises';
import path from 'path';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, locals }) => {
	const user = locals.user;
	if (!user) return json({ error: 'Unauthorized' }, { status: 401 });

	const data = await request.formData();
	const epubFile = data.get('epub') as File;
	const title = data.get('title') as string;
	const author = data.get('author') as string;

	if (!epubFile) {
		return json({ error: 'No file provided' }, { status: 400 });
	}

	// In a real app, save to S3 or dedicated storage.
    // Here we save to a local uploads directory.
	const uploadsDir = path.join(process.cwd(), 'uploads');
	await fs.mkdir(uploadsDir, { recursive: true });

	const fileName = `${crypto.randomUUID()}-${epubFile.name}`;
	const filePath = path.join(uploadsDir, fileName);

	const arrayBuffer = await epubFile.arrayBuffer();
	const buffer = Buffer.from(arrayBuffer);
	await fs.writeFile(filePath, buffer);

	const [newBook] = await db.insert(books).values({
		userId: user.id,
		title,
		author,
		epubPath: fileName, // store relative path
		isPublic: false
	}).returning();

	return json(newBook);
};
