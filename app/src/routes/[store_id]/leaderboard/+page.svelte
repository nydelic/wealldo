<script lang="ts">
	import Leaderboard from '$lib/components/nydelic-chores/Leaderboard.svelte';
	import * as Card from '$lib/components/ui/card';
</script>

<Card.Root>
	<Card.Header>
		<div class="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-primary/80 mb-1">
			Leaderboard
		</div>
		<Card.Title class="text-xl font-bold">Household standings</Card.Title>
		<Card.Description
			>See who is carrying the week and where the points are landing.</Card.Description
		>
	</Card.Header>
	<Card.Content>
		<Leaderboard />
	</Card.Content>
</Card.Root>
