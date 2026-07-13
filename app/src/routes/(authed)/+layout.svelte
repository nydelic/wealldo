<script lang="ts">
	import { browser } from '$app/environment';
	import type { LayoutProps } from './$types';
	import { getLoggedInUser } from '$lib/queries/getLoggedInUser.remote';
	import AuthUserContext from '$lib/context/AuthUserContext.svelte';

	let { children }: LayoutProps = $props();

	// Register the service worker for push notifications if we're in the browser and service workers are supported.
	$effect(() => {
		if (browser && 'serviceWorker' in navigator) {
			navigator.serviceWorker.register('/notificationssw.js', { scope: '/' });
		}
	});
</script>

<svelte:boundary>
	{@const user = await getLoggedInUser()}
	{#snippet failed()}
		<p>Error loading logged in user</p>
	{/snippet}
	{#if user}
		<AuthUserContext {user}>
			{@render children()}
		</AuthUserContext>
		<div class="hidden" data-testid="user-id">{user.id}</div>
	{/if}
</svelte:boundary>
