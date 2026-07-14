<script lang="ts">
	import type { Snippet } from 'svelte';
	import { initSubscriptionsCtx } from './subscriptionsContext';

	let {
		children,
		hasPushEnabledForSession
	}: {
		hasPushEnabledForSession: boolean;
		children: Snippet;
	} = $props();

	initSubscriptionsCtx({
		get hasPushEnabledForSession() {
			return hasPushEnabledForSession;
		}
	});
</script>

{@render children()}
