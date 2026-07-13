import { getLoggedInUser } from '$lib/queries/getLoggedInUser.remote.js';
import { redirect } from '@sveltejs/kit';

export async function load() {
	const user = await getLoggedInUser().catch((error) => {
		if (import.meta.env.DEV) {
			console.error('Error checking login status:', error);
		}
		return false;
	});

	if (user) {
		throw redirect(302, '/app');
	}
}
