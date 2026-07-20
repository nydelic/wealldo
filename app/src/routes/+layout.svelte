<script lang="ts">
	import './styles.css';
	import type { LayoutProps } from './$types';
	import { ModeWatcher } from 'mode-watcher';
	import AuthUserContext from '$lib/context/AuthUserContext.svelte';

	let { children, data }: LayoutProps = $props();
</script>

<ModeWatcher defaultMode="system" />

<svelte:head>
	<title>Wealldo</title>
	<link rel="manifest" href="/manifest.json" />
	<meta property="og:image" itemprop="image" content="/icon-192-black-border.png" />
	<meta name="description" content="Wealldo - Manage chores, expenses, and more" />
	<script
		defer
		src="https://umami.ploy.josias.me/script.js"
		data-website-id="51eabbe6-0dc6-4146-afab-dd988cf95d28"
	></script>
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
