import { DATABASE_URL } from '$env/static/private';
import { createDb } from '$shared/database/createDb';

export const db = createDb(DATABASE_URL);
