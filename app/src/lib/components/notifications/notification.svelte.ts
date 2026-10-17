import { urlBase64ToUint8Array } from '#lib/utils/urlBase64ToUint8Array.js';

export const ssr = false;

let status = $state(typeof Notification !== 'undefined' ? Notification.permission : 'default');
let isSubscribed = $state(false);
let subscriptionObj = $state<PushSubscription | null>(null);
let registration: ServiceWorkerRegistration | null = null;

export function useNotifications() {
	async function init() {
		if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
		registration = await navigator.serviceWorker.ready;
		const sub = await registration.pushManager.getSubscription();
		subscriptionObj = sub;
		isSubscribed = !!sub;
	}

	async function subscribe(publicVapidKey: string): Promise<PushSubscription | null> {
		if (!registration) return null;
		try {
			const permission = await Notification.requestPermission();
			status = permission;
			if (permission !== 'granted') return null;

			const sub = await registration.pushManager.subscribe({
				userVisibleOnly: true,
				applicationServerKey: urlBase64ToUint8Array(publicVapidKey)
			});

			// We set the runtime tracking state locally
			subscriptionObj = sub;
			isSubscribed = true;

			// Return the raw push token payload back up to the caller
			return sub;
		} catch (err) {
			console.error('Failed native push token generation:', err);
			return null;
		}
	}

	async function unsubscribe(): Promise<string | null> {
		if (!registration) return null;
		try {
			// 1. Fetch the active browser push token configuration
			const subscription = await registration.pushManager.getSubscription();

			if (!subscription) return null;

			const endpointUrl = subscription.endpoint;

			// 2. Instruct the OS browser engine to void the native push listener
			const successfulUnsubscribe = await subscription.unsubscribe();

			if (successfulUnsubscribe) {
				subscriptionObj = null;
				isSubscribed = false;
				// Return the endpoint string so the UI form knows exactly which DB row to delete
				return endpointUrl;
			}

			return null;
		} catch (err) {
			console.error('Failed native push unsubscribe routine:', err);
			return null;
		}
	}

	return {
		get status() {
			return status;
		},
		get isSubscribed() {
			return isSubscribed;
		},
		get subscription() {
			return subscriptionObj;
		},
		init,
		subscribe,
		unsubscribe
	};
}
