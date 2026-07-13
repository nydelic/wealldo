<script lang="ts">
	import History from '$lib/components/nydelic-chores/History.svelte';
	import * as Card from '$lib/components/ui/card';
</script>

<Card.Root>
	<Card.Header>
		<Card.SectionTitle>History</Card.SectionTitle>
		<Card.Title>Recent completions</Card.Title>
		<Card.Description>Review what changed recently and who earned the points.</Card.Description>
	</Card.Header>
	<Card.Content>
		<History />
	</Card.Content>
</Card.Root>
