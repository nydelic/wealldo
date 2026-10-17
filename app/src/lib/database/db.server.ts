import { DATABASE_URL } from '$app/env/private';
import { createDb } from '$shared/database/createDb';

export const db = createDb(DATABASE_URL);
