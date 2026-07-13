<script lang="ts">
	import './styles.css';
	import type { LayoutProps } from './$types';
	import { ModeWatcher } from 'mode-watcher';
	import AuthUserContext from '$lib/context/AuthUserContext.svelte';

	let { children, data }: LayoutProps = $props();
</script>

<ModeWatcher defaultMode="system" />

<svelte:head>
	<title>Nydelic Chores</title>
	<link rel="manifest" href="/manifest.json" />
</svelte:head>

<div class="min-h-screen flex flex-col">
	{#if data.user}
		<AuthUserContext user={data.user}>
			{@render children()}
		</AuthUserContext>
		<div class="hidden" data-testid="user-id">{data.user.id}</div>
	{:else}
		{@render children()}
	{/if}
</div>
