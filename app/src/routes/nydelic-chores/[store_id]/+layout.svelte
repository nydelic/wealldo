<script lang="ts">
	import { PUBLIC_NUFS_SOCKET_URL, PUBLIC_VAPID_KEY } from '$env/static/public';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { setupSocket, setupStore } from '@nufs/client-svelte';
	import Spinner from '$lib/components/Spinner.svelte';
	import DevTools from '$lib/components/nydelic-chores/dev-tools/DevTools.svelte';
	import { getStoreCtx, initStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getShortLivedToken } from '$lib/utils/token.remote';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { getPlayerDisplayName } from '$shared/store/nydelic-chores/aggregators/getPlayerDisplayName';
	import type { LayoutProps } from './$types';

	let { children, params }: LayoutProps = $props();

	initStoreCtx();
	const storeCtx = getStoreCtx();

	let connected = $state(false);
	let errorMessage = $state<string | null>(null);
	let isTestUser = $state(false);

	let basePath = $derived(resolve('/nydelic-chores/[store_id]', { store_id: params.store_id }));
	const authPromise = getShortLivedToken();

	onMount(async () => {
		try {
			const { token, user } = await authPromise;
			setupSocket(PUBLIC_NUFS_SOCKET_URL, 'nydelic-chores', token, storeCtx);
			setupStore('nydelic-chores', user.id, params.store_id, storeCtx, () => {
				connected = true;
			});
			isTestUser = localStorage.getItem('test_user') === '1';
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'Failed to start chores app';
		}
	});

	let roughTimeOfDay = $derived.by(() => {
		const hour = new Date().getHours();
		if (hour < 12) return 'morning';
		if (hour < 18) return 'afternoon';
		return 'evening';
	});

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);

	let userPlayerName = $derived(getPlayerDisplayName(userPlayerId, storeCtx.obfuscatedState()));

	const navItems = [
		{ path: '/nydelic-chores/[store_id]' as const, label: 'Chores' },
		{ path: '/nydelic-chores/[store_id]/leaderboard' as const, label: 'Leaderboard' },
		{ path: '/nydelic-chores/[store_id]/history' as const, label: 'History' },
		{ path: '/nydelic-chores/[store_id]/settings' as const, label: 'Settings' }
	];

	function isActive(href: string) {
		return page.url.pathname === href;
	}
</script>

<svelte:head>
	<title>Rune Rising Chores</title>
</svelte:head>

{#if errorMessage}
	<div class="shell state-card">
		<h1>Unable to open chores</h1>
		<p>{errorMessage}</p>
	</div>
{:else if !connected}
	<div class="shell state-card loading">
		<Spinner />
		<p>Joining household...</p>
	</div>
{:else}
	<div class="shell">
		<header class="hero">
			<p class="eyebrow">Good {roughTimeOfDay}, {userPlayerName}!</p>
			<h1>Chores</h1>
			<p>One hand-sized view for the main chores, leaderboard, history, and settings.</p>
		</header>

		<nav class="tabs" aria-label="Chores pages">
			{#each navItems as item (item.path)}
				<a
					class:active={isActive(resolve(item.path, { store_id: params.store_id }))}
					href={resolve(item.path, { store_id: params.store_id })}>{item.label}</a
				>
			{/each}
		</nav>

		<main class="content">
			{@render children()}
		</main>

		{#if PUBLIC_VAPID_KEY !== 'disabled'}
			<div class="status-bar">
				<span>{page.url.pathname === basePath ? 'Main chores' : 'Quick settings'}</span>
				<span
					>{isTestUser || import.meta.env.DEV ? 'Dev tools enabled' : 'Notifications ready'}</span
				>
			</div>
		{/if}

		{#if isTestUser || import.meta.env.DEV}
			<DevTools />
		{/if}
	</div>
{/if}

<style>
	.shell {
		min-height: 100vh;
		padding: 1rem;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		background:
			radial-gradient(circle at top left, rgba(231, 206, 166, 0.35), transparent 30%),
			linear-gradient(180deg, #f6f1e8 0%, #efe7da 100%);
	}
	.state-card {
		justify-content: center;
		align-items: center;
		text-align: center;
	}
	.loading {
		gap: 0.75rem;
	}
	.hero {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.4rem 0.1rem 0;
	}
	.hero h1 {
		margin: 0;
		font-size: 1.8rem;
		line-height: 1;
	}
	.hero p {
		margin: 0;
		color: rgba(66, 54, 39, 0.72);
		font-size: 0.95rem;
		line-height: 1.45;
		max-width: 34rem;
	}
	.eyebrow {
		margin: 0;
		text-transform: uppercase;
		letter-spacing: 0.14em;
		font-size: 0.7rem;
		font-weight: 700;
		color: rgba(130, 95, 49, 0.9);
	}
	.tabs {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		padding: 0.35rem;
		border-radius: 1rem;
		background: rgba(255, 255, 255, 0.65);
		border: 1px solid rgba(66, 54, 39, 0.1);
		backdrop-filter: blur(12px);
	}
	.tabs a {
		display: inline-flex;
		justify-content: center;
		align-items: center;
		padding: 0.75rem 0.8rem;
		border-radius: 0.85rem;
		text-decoration: none;
		font-weight: 700;
		color: rgba(66, 54, 39, 0.8);
		background: transparent;
		transition:
			background 0.16s ease,
			color 0.16s ease,
			transform 0.16s ease;
	}
	.tabs a.active {
		background: #2f2419;
		color: #fff;
		transform: translateY(-1px);
	}
	.content {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}
	.status-bar {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		font-size: 0.78rem;
		color: rgba(66, 54, 39, 0.64);
		padding: 0.15rem 0.1rem 0.4rem;
	}

	@media (min-width: 48rem) {
		.shell {
			padding: 1.25rem;
		}
		.tabs {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.hero h1 {
			font-size: 2.1rem;
		}
	}
</style>
