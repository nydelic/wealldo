<script lang="ts">
	import { browser } from '$app/environment';
	import type { LayoutProps } from './$types';
	import SubscriptionsContext from '$lib/context/SubscriptionsContext.svelte';
	import SupportDialog from '$lib/components/SupportDialog.svelte';

	let { children, data }: LayoutProps = $props();

	// Register the service worker for push notifications if we're in the browser and service workers are supported.
	$effect(() => {
		if (browser && 'serviceWorker' in navigator) {
			navigator.serviceWorker.register('/notificationssw.js', { scope: '/' });
		}
	});
</script>

<SubscriptionsContext hasPushEnabledForSession={data.hasPushEnabledForSession}>
	{@render children()}
	<SupportDialog />
</SubscriptionsContext>
