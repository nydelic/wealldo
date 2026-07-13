<script lang="ts">
	import './styles.css';
	import type { LayoutProps } from './$types';
	import { ModeWatcher } from 'mode-watcher';

	let { children }: LayoutProps = $props();
</script>

<ModeWatcher defaultMode="system" />

<svelte:head>
	<title>Nydelic Chores</title>
	<link rel="manifest" href="/manifest.json" />
</svelte:head>

<div class="min-h-screen flex flex-col">
	{@render children()}
</div>
