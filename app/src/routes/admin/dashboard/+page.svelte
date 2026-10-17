<script lang="ts">
	import { getAdminStats, adminLogout } from './dashboard.remote';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import Spinner from '#lib/components/ui/spinner/spinner.svelte';
</script>

<svelte:boundary>
	{@const stats = await getAdminStats()}

	{#snippet pending()}
		<div class="flex justify-center p-12 min-h-screen items-center">
			<Spinner />
		</div>
	{/snippet}

	<div class="flex flex-col items-center justify-center min-h-screen p-4">
		<Card.Root class="w-full max-w-sm mb-4">
			<Card.Header>
				<Card.Title>Admin Dashboard</Card.Title>
				<Card.Description>System Statistics</Card.Description>
			</Card.Header>
			<Card.Content class="space-y-4">
				<div class="flex justify-between items-center text-lg">
					<span class="text-muted-foreground">Total Users:</span>
					<span class="font-bold">{stats.users}</span>
				</div>
				<div class="flex justify-between items-center text-lg">
					<span class="text-muted-foreground">Total Projects:</span>
					<span class="font-bold">{stats.stores}</span>
				</div>
			</Card.Content>
			<Card.Footer>
				<form {...adminLogout} class="w-full">
					<Button type="submit" variant="outline" class="w-full">Logout</Button>
				</form>
			</Card.Footer>
		</Card.Root>
	</div>

	{#snippet failed()}
		<div class="flex flex-col items-center justify-center min-h-screen p-4">
			<p class="text-destructive mb-4">You are not authenticated.</p>
			<Button variant="outline" href="/admin/login">Go to Login</Button>
		</div>
	{/snippet}
</svelte:boundary>
