<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';

	let { href }: { href: string } = $props();

	onMount(() => {
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(href);
	});
</script>

<div class="flex justify-center items-center p-12 min-h-screen">
	<Spinner />
</div>
