<script lang="ts">
	import { refreshAll } from '$app/navigation';
	import { useNotifications } from '#lib/components/notifications/notification.svelte.js';
	import { PUBLIC_VAPID_KEY } from '$app/env/public';
	import { savePushSubscription, unsubscribePushSubscription } from './saveSubscription.remote';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import { getSubscriptionsCtx } from '#lib/context/subscriptionsContext.js';

	const push = useNotifications();
	const subsCtx = getSubscriptionsCtx();
	let showUnsubscribeConfirm = $state(false);

	let hasPushEnabledForSession = $derived(subsCtx.hasPushEnabledForSession);

	let isSaving = $state(false);

	$effect(() => {
		push.init();
	});

	async function handleNotificationActivation() {
		isSaving = true;
		try {
			const dynamicSub = await push.subscribe(PUBLIC_VAPID_KEY);
			const raw = dynamicSub?.toJSON();

			if (raw) {
				const endpoint = raw.endpoint || '';
				const key = raw.keys?.p256dh || '';
				const auth = raw.keys?.auth || '';
				const res = await savePushSubscription({ endpoint, p256dh: key, auth });
				if (res.success) {
					await refreshAll(); // Refresh data to update hasPushEnabledForSession
				} else {
					alert('Failed to save push subscription to the server.');
				}
			} else {
				alert('Failed to subscribe to notifications. Please check your browser settings.');
			}
		} finally {
			isSaving = false;
		}
	}
</script>

<Card.Root>
	<Card.Content class="flex flex-col gap-4">
		{#if push.status === 'denied'}
			<p class="text-destructive">Notifications blocked in settings!</p>
		{:else}
			<svelte:boundary>
				{#if hasPushEnabledForSession}
					<Button
						variant="destructive"
						type="button"
						onclick={() => (showUnsubscribeConfirm = true)}
					>
						Disable Notifications
					</Button>
				{:else}
					<Button type="button" disabled={isSaving} onclick={handleNotificationActivation}>
						{isSaving ? 'Enabling...' : 'Enable Notifications'}
					</Button>
				{/if}
			</svelte:boundary>
		{/if}

		{#if import.meta.env.DEV}
			<div
				class="mt-4 p-4 border border-dashed rounded text-sm font-mono text-muted-foreground break-all"
			>
				<p class="font-bold mb-2">DEV INFO:</p>
				<p>Browser Subscribed: {push.isSubscribed}</p>
				<p>DB Subscribed: {hasPushEnabledForSession}</p>
				{#if push.isSubscribed && push.subscription}
					<p class="mt-2 text-xs">Endpoint: {push.subscription.endpoint}</p>
				{/if}
			</div>
		{/if}
	</Card.Content>
</Card.Root>

<AlertDialog.Root bind:open={showUnsubscribeConfirm}>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Disable notifications?</AlertDialog.Title>
			<AlertDialog.Description>
				Are you sure you want to disable notifications on this device? You will no longer receive
				reminders here.
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
			<AlertDialog.Action
				variant="destructive"
				onclick={async () => {
					showUnsubscribeConfirm = false;
					push.unsubscribe();
					try {
						const res = await unsubscribePushSubscription();
						if (!res.success) {
							alert('Failed to disable notifications.');
						} else {
							await refreshAll(); // Refresh data
						}
					} catch (err) {
						console.error('Failed to clear push subscriptions:', err);
					}
				}}
			>
				Disable
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
