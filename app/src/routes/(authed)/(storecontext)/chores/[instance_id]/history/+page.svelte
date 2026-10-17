<script lang="ts">
	import History from '#lib/components/wealldo-project/History.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
</script>

<Card.Root>
	<Card.Header>
		<Card.SectionTitle>History</Card.SectionTitle>
		<Card.Title>Recent activity</Card.Title>
		<Card.Description>Review what happened recently.</Card.Description>
	</Card.Header>
	<Card.Content>
		<History />
	</Card.Content>
</Card.Root>
