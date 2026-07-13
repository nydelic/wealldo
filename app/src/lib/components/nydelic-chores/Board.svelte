<script lang="ts">
	import ChoreBoard from './ChoreBoard.svelte';
	import ChooseNickname from './ChooseNickname.svelte';
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import * as Card from '$lib/components/ui/card';
	import { buttonVariants } from '$lib/components/ui/button';
	import { cn } from '$lib/utils';

	const storeCtx = getStoreCtx();

	let userPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);
</script>

{#if !userPlayerId}
	<ChooseNickname />
{:else}
	<div class="space-y-6">
		<ChoreBoard />

		{#if Object.keys(storeCtx.obfuscatedState().player).length === 1}
			<Card.Root>
				<Card.Header>
					<Card.SectionTitle>Invite</Card.SectionTitle>
					<Card.Title>Invite your flatmates</Card.Title>
					<Card.Description>
						It's more fun together! Head to the settings page to generate and share an invite link.
					</Card.Description>
				</Card.Header>
				<Card.Content>
					<a
						class={cn(buttonVariants({ variant: 'default', size: 'default' }))}
						href={resolve('/(authed)/[store_id]/settings', {
							store_id: page.params.store_id as string
						})}
						data-testid="go-to-settings"
					>
						Go to Settings
					</a>
				</Card.Content>
			</Card.Root>
		{/if}
	</div>
{/if}
