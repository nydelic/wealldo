import { redirect } from '@sveltejs/kit';

export async function load({ parent }) {
	const parentData = await parent();
	if (!parentData.user) {
		throw redirect(302, '/login');
	}
}
