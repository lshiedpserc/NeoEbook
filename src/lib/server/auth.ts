import { db } from './db';
import { sessions, users } from './db/schema';
import { eq } from 'drizzle-orm';

const SESSION_EXPIRY = 1000 * 60 * 60 * 24 * 30; // 30 days

export function generateSessionToken() {
	return crypto.randomUUID();
}

export async function createSession(token: string, userId: string) {
	const sessionId = token;
	const session = {
		id: sessionId,
		userId,
		expiresAt: Date.now() + SESSION_EXPIRY
	};
	await db.insert(sessions).values(session);
	return session;
}

export async function validateSessionToken(token: string) {
	const sessionId = token;
	const result = await db
		.select({ user: users, session: sessions })
		.from(sessions)
		.innerJoin(users, eq(sessions.userId, users.id))
		.where(eq(sessions.id, sessionId));

	if (result.length < 1) {
		return { session: null, user: null };
	}

	const { user, session } = result[0];

	if (Date.now() >= session.expiresAt) {
		await db.delete(sessions).where(eq(sessions.id, session.id));
		return { session: null, user: null };
	}

	if (Date.now() >= session.expiresAt - SESSION_EXPIRY / 2) {
		session.expiresAt = Date.now() + SESSION_EXPIRY;
		await db
			.update(sessions)
			.set({ expiresAt: session.expiresAt })
			.where(eq(sessions.id, session.id));
	}

	return { session, user };
}

export async function invalidateSession(sessionId: string) {
	await db.delete(sessions).where(eq(sessions.id, sessionId));
}
