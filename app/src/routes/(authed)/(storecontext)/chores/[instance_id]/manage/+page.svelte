<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.js';
	import ChoreForm from '#lib/components/wealldo-project/ChoreForm.svelte';
	import ChoreLists from '#lib/components/wealldo-project/ChoreLists.svelte';
	import Separator from '#lib/components/ui/separator/separator.svelte';
</script>

<Card.Root>
	<Card.Header>
		<Card.SectionTitle>Manage</Card.SectionTitle>
		<Card.Title>Add a chore</Card.Title>
		<Card.Description>Create a new task for the household.</Card.Description>
	</Card.Header>
	<ChoreForm />
	<Separator class="my-4" />
	<Card.Header>
		<Card.Title>Setup Lists</Card.Title>
		<Card.Description>Manage the categories for your chores.</Card.Description>
	</Card.Header>
	<Card.Content class="space-y-4">
		<ChoreLists />
	</Card.Content>
</Card.Root>
