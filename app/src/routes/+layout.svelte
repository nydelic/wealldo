<script lang="ts">
	import './styles.css';
	import type { LayoutProps } from './$types';
	import { page } from '$app/state';
	import {
		PUBLIC_APP_URL,
		PUBLIC_UMAMI_SCRIPT_URL,
		PUBLIC_UMAMI_WEBSITE_ID
	} from '$app/env/public';
	import { ModeWatcher } from 'mode-watcher';
	import AuthUserContext from '#lib/context/AuthUserContext.svelte';
	import { normalizeBaseUrl } from '#lib/utils/publicConfig.js';

	let { children, data }: LayoutProps = $props();

	const appOrigin = $derived(normalizeBaseUrl(PUBLIC_APP_URL, page.url.origin));
	const umamiScriptUrl = $derived(PUBLIC_UMAMI_SCRIPT_URL.trim());
	const umamiWebsiteId = $derived(PUBLIC_UMAMI_WEBSITE_ID.trim());
</script>

<ModeWatcher defaultMode="system" />

<svelte:head>
	<title>Wealldo</title>
	<meta name="description" content="Wealldo - Manage chores, expenses, and more" />
	<link rel="manifest" href="/manifest.json" />

	<!-- Open Graph / Bluesky / Facebook / WhatsApp -->
	<meta property="og:type" content="website" />
	<meta property="og:url" content={appOrigin} />
	<meta property="og:title" content="Wealldo" />
	<meta property="og:description" content="Wealldo - Manage chores, expenses, and more" />
	<meta property="og:image" itemprop="image" content={`${appOrigin}/og-image.png`} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />

	<!-- Twitter / X -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:url" content={appOrigin} />
	<meta name="twitter:title" content="Wealldo" />
	<meta name="twitter:description" content="Wealldo - Manage chores, expenses, and more" />
	<meta name="twitter:image" content={`${appOrigin}/og-image.png`} />

	{#if umamiScriptUrl && umamiWebsiteId}
		<script defer src={umamiScriptUrl} data-website-id={umamiWebsiteId}></script>
	{/if}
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
