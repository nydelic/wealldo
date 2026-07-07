<script lang="ts">
	import { browser } from '$app/environment';
	import './styles.css';
	import type { LayoutProps } from './$types';
	import { getLoggedInUser } from '$lib/queries/user.remote';
	import { ModeWatcher } from 'mode-watcher';

	let { children }: LayoutProps = $props();

	// Register the service worker for push notifications if we're in the browser and service workers are supported.
	$effect(() => {
		if (browser && 'serviceWorker' in navigator) {
			navigator.serviceWorker.register('/notificationssw.js', { scope: '/' });
		}
	});
</script>

<ModeWatcher defaultMode="system" />

<svelte:head>
	<title>Nydelic Chores</title>
	<link rel="manifest" href="/manifest.json" />
</svelte:head>

<div
	class="min-h-screen bg-background text-foreground antialiased selection:bg-primary selection:text-primary-foreground flex flex-col"
>
	{@render children()}

	<svelte:boundary>
		{@const user = await getLoggedInUser()}
		{#snippet failed()}
			<p>Error loading logged in user</p>
		{/snippet}
		{#if user}
			<div class="hidden" data-testid="user-id">{user.id}</div>
		{/if}
	</svelte:boundary>
</div>
