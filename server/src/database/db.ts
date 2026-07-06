import { createDb } from '$shared/database/createDb';

export const db = createDb(import.meta.env.VITE_DATABASE_URL);
