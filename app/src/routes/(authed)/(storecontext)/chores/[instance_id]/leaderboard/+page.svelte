<script lang="ts">
	import Leaderboard from '#lib/components/wealldo-project/Leaderboard.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
</script>

<Card.Root>
	<Card.Header>
		<Card.SectionTitle>Leaderboard</Card.SectionTitle>
		<Card.Title>Household standings</Card.Title>
		<Card.Description
			>See who is carrying the week and where the points are landing.</Card.Description
		>
	</Card.Header>
	<Card.Content>
		<Leaderboard />
	</Card.Content>
</Card.Root>
