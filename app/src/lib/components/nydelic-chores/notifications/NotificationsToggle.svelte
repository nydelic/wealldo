<script lang="ts">
	import { useNotifications } from '$lib/components/nydelic-chores/notifications/notification.svelte.js';
	import { PUBLIC_VAPID_KEY } from '$env/static/public';
	import { savePushSubscription, clearAllPushSubscriptions } from './saveSubscription.remote';

	const push = useNotifications();

	$effect(() => {
		push.init();
	});

	async function handleNotificationActivation() {
		// 1. Fire the native device permission window and await token generation
		const dynamicSub = await push.subscribe(PUBLIC_VAPID_KEY);
		const raw = dynamicSub?.toJSON();

		if (raw) {
			const endpoint = raw.endpoint || '';
			const key = raw.keys?.p256dh || '';
			const auth = raw.keys?.auth || '';
			await savePushSubscription({ endpoint, p256dh: key, auth });
		} else {
			alert('Failed to subscribe to notifications. Please check your browser settings.');
		}
	}
</script>

<div class="card">
	{#if push.status === 'denied'}
		<p class="err">Notifications blocked in settings!</p>
	{:else}
		<svelte:boundary>
			{@const isActive = push.isSubscribed}

			<button
				type="button"
				onclick={async () => {
					push.unsubscribe();
					try {
						const res = await clearAllPushSubscriptions();
						if (!res.success) {
							alert('Failed to disable notifications.');
						}
					} catch (err) {
						console.error('Failed to clear push subscriptions:', err);
					}
				}}
			>
				Unsubscribe from all notifications
			</button>

			<button type="button" disabled={isActive} onclick={handleNotificationActivation}>
				{isActive ? 'Reminders Active ✅' : 'Enable Native Notifications'}
			</button>
		</svelte:boundary>
	{/if}
</div>

<style>
	.card {
		padding: 1rem;
	}
	.err {
		color: red;
	}
</style>
