<script lang="ts">
	import type { Snippet } from 'svelte';
	import { initUserCtx, type UserContext } from './userContext';

	let {
		children,
		user
	}: {
		user: UserContext;
		children: Snippet;
	} = $props();

	// svelte-ignore state_referenced_locally
	initUserCtx(user);
</script>

{@render children()}
