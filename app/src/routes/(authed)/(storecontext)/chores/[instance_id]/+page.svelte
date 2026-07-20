<script lang="ts">
	import Board from '$lib/components/wealldo-chores/Board.svelte';
	import type { PageProps } from './$types';
	let { params }: PageProps = $props();
</script>

<Board storeId={params.instance_id} />
