<script lang="ts">
	import { page } from '$app/state';
	import { processInvite } from './processInvite.remote';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
</script>

<svelte:boundary>
	<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
	{@const _ = await processInvite({ token: page.params.token as string })}
	{#snippet pending()}
		<div class="flex h-screen items-center justify-center">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<div class="flex h-screen items-center justify-center">
			<p class="text-destructive font-medium">Failed to process invite. Please try again.</p>
		</div>
	{/snippet}
</svelte:boundary>
