import { fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { createSession, generateSessionToken } from '$lib/server/auth';
import type { Actions } from './$types';

export const actions: Actions = {
	default: async (event) => {
		const formData = await event.request.formData();
		const username = formData.get('username');
		const password = formData.get('password');

		if (typeof username !== 'string' || typeof password !== 'string' || username.length < 3 || password.length < 6) {
			return fail(400, { message: 'Invalid input. Username > 3 chars, Password > 6 chars.' });
		}

		const [existingUser] = await db.select().from(users).where(eq(users.username, username));
		if (existingUser) {
			return fail(400, { message: 'Username already taken' });
		}

		const passwordHash = await bcrypt.hash(password, 10);

        // SQLite will auto generate ID
		const [newUser] = await db.insert(users).values({
			username,
			passwordHash
		}).returning();

		const token = generateSessionToken();
		await createSession(token, newUser.id);

		event.cookies.set('session', token, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			maxAge: 60 * 60 * 24 * 30
		});

		redirect(302, '/');
	}
};
