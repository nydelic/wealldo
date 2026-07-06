import webpush from 'web-push';

export function registerWebPush() {
	if (
		!import.meta.env.VITE_VAPID_CONTACT_EMAIL ||
		!import.meta.env.VITE_VAPID_PUBLIC_KEY ||
		!import.meta.env.VITE_VAPID_PRIVATE_KEY
	) {
		console.debug(
			'One or more VAPID keys are not set, skipping web push registration. Required environment variables: VITE_VAPID_CONTACT_EMAIL, VITE_VAPID_PUBLIC_KEY, VITE_VAPID_PRIVATE_KEY'
		);
		return;
	}

	webpush.setVapidDetails(
		`mailto:${import.meta.env.VITE_VAPID_CONTACT_EMAIL}`,
		import.meta.env.VITE_VAPID_PUBLIC_KEY,
		import.meta.env.VITE_VAPID_PRIVATE_KEY
	);
}
