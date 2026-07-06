<script lang="ts">
	import { browser } from '$app/environment';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Register the service worker for push notifications if we're in the browser and service workers are supported.
	$effect(() => {
		if (browser && 'serviceWorker' in navigator) {
			navigator.serviceWorker.register('/nydelic-chores/notificationssw.js', { scope: '/' });
		}
	});
</script>

<svelte:head>
	<title>Rune Rising Chores</title>
	<link rel="manifest" href="/nydelic-chores/manifest.json" />
</svelte:head>

{@render children()}
