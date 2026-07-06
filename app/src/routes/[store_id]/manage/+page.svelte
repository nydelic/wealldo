<script lang="ts">
	import ChoreForm from '$lib/components/nydelic-chores/ChoreForm.svelte';
	import ChoreLists from '$lib/components/nydelic-chores/ChoreLists.svelte';
</script>

<div class="space-y-8">
	<section class="space-y-4">
		<div>
			<h2 class="text-xl font-bold flex items-center gap-2">Add Chore</h2>
			<p class="text-sm text-muted-foreground">Create a new task for the household.</p>
		</div>
		<ChoreForm />
	</section>

	<section class="space-y-4">
		<div>
			<h2 class="text-xl font-bold flex items-center gap-2">Setup Lists</h2>
			<p class="text-sm text-muted-foreground">Manage the categories for your chores.</p>
		</div>
		<div class="grid gap-4 sm:grid-cols-2">
			<ChoreLists />
		</div>
	</section>
</div>
