import { z } from 'zod';
import jwt from 'jsonwebtoken';
import type { DBClient } from '$shared/database/createDb';

const decodedUserSchema = z.object({
	username: z.string(),
	email: z.email(),
	id: z.uuid()
});

export async function validateToken(
	token: unknown,
	secret: string,
	dbClient: DBClient,
	onError?: (error: unknown) => void
) {
	const cleanToken = typeof token === 'string' ? token.replace('Bearer ', '') : '';

	try {
		const decoded = jwt.verify(cleanToken, secret);
		const parsed = decodedUserSchema.parse(decoded);
		await dbClient
			.selectFrom('user')
			.where('id', '=', parsed.id)
			.select('id')
			.executeTakeFirstOrThrow();
		return parsed;
	} catch (error) {
		onError?.(error);
		return false;
	}
}

export type ValidatedUser = z.infer<typeof decodedUserSchema> | false;
