<script lang="ts">
	import './styles.css';
	import type { LayoutProps } from './$types';
	import { ModeWatcher } from 'mode-watcher';
	import AuthUserContext from '#lib/context/AuthUserContext.svelte';

	let { children, data }: LayoutProps = $props();
</script>

<ModeWatcher defaultMode="system" />

<svelte:head>
	<title>Wealldo</title>
	<meta name="description" content="Wealldo - Manage chores, expenses, and more" />
	<link rel="manifest" href="/manifest.json" />

	<!-- Open Graph / Bluesky / Facebook / WhatsApp -->
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://wealldo.app" />
	<meta property="og:title" content="Wealldo" />
	<meta property="og:description" content="Wealldo - Manage chores, expenses, and more" />
	<meta property="og:image" itemprop="image" content="https://wealldo.app/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:url" content="https://wealldo.app" />
	<meta name="twitter:title" content="Wealldo" />
	<meta name="twitter:description" content="Wealldo - Manage chores, expenses, and more" />
	<meta name="twitter:image" content="https://wealldo.app/og-image.png" />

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
