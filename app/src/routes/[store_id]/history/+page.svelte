<script lang="ts">
	import History from '$lib/components/nydelic-chores/History.svelte';
	import * as Card from '$lib/components/ui/card';
</script>

<Card.Root>
	<Card.Header>
		<div class="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-primary/80 mb-1">
			History
		</div>
		<Card.Title class="text-xl font-bold">Recent completions</Card.Title>
		<Card.Description>Review what changed recently and who earned the points.</Card.Description>
	</Card.Header>
	<Card.Content>
		<History />
	</Card.Content>
</Card.Root>
