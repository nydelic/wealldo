<script lang="ts">
	import { processInvite } from './processInvite.remote';
	import Spinner from '#lib/components/ui/spinner/spinner.svelte';
	import { cn } from '#lib/utils.js';
	import { buttonVariants } from '#lib/components/ui/button/index.js';
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	let { params }: PageProps = $props();
</script>

<svelte:boundary>
	{const errResult = await processInvite({ token: params.token })}
	<div class="flex flex-col h-screen items-center justify-center gap-4">
		{#if errResult?.error}
			<p>{errResult.error}</p>
		{/if}
		<a class={cn(buttonVariants({ variant: 'default', size: 'sm' }))} href={resolve('/')}>
			Return to Homepage
		</a>
	</div>

	{#snippet pending()}
		<div class="flex h-screen items-center justify-center">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<div class="flex h-screen items-center justify-center">
			<p>Failed to process invite. Please try again.</p>
		</div>
	{/snippet}
</svelte:boundary>
