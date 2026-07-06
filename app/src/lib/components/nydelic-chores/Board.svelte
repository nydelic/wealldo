<script lang="ts">
	import ChoreBoard from './ChoreBoard.svelte';
	import ChooseNickname from './ChooseNickname.svelte';
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import * as Card from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';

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
					<div class="text-xs font-bold uppercase tracking-wider text-primary mb-1">Invite</div>
					<Card.Title>Invite your flatmates</Card.Title>
					<Card.Description>
						It's more fun together! Head to the settings page to generate and share an invite link.
					</Card.Description>
				</Card.Header>
				<Card.Content>
					<Button
						href={resolve('/[store_id]/settings', { store_id: page.params.store_id as string })}
					>
						Go to Settings
					</Button>
				</Card.Content>
			</Card.Root>
		{/if}
	</div>
{/if}
