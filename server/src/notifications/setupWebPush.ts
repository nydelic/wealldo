import webpush from 'web-push';

export function setupWebPush(
	contactEmail: string | undefined,
	publicKey: string | undefined,
	privateKey: string | undefined
) {
	if (!contactEmail || !publicKey || publicKey === 'disabled' || !privateKey) {
		console.debug(
			'One or more VAPID keys are not set, skipping web push registration. Required: contactEmail, publicKey, privateKey'
		);
		return;
	}

	webpush.setVapidDetails(`mailto:${contactEmail}`, publicKey, privateKey);
}
