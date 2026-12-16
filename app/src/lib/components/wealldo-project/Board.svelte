<script lang="ts">
	import ChoreBoard from './ChoreBoard.svelte';
	import ChooseNickname from './ChooseNickname.svelte';
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
	import { resolve } from '$app/paths';
	import * as Card from '#lib/components/ui/card/index.js';
	import { buttonVariants } from '#lib/components/ui/button/index.js';
	import { cn } from '#lib/utils.js';
	import ListTodo from '@lucide/svelte/icons/list-todo';

	const storeCtx = getStoreCtx();

	let { storeId }: { storeId: string } = $props();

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
						href={resolve('/(authed)/(storecontext)/chores/[instance_id]/settings', {
							instance_id: storeId
						})}
						data-testid="go-to-settings"
					>
						Go to Settings
					</a>
				</Card.Content>
			</Card.Root>
		{/if}

		<div class="flex justify-center pt-4">
			<a
				class={cn(buttonVariants({ variant: 'outline', size: 'default' }), 'w-full gap-2')}
				href={resolve('/(authed)/(storecontext)/chores/[instance_id]/manage', {
					instance_id: storeId
				})}
			>
				<ListTodo class="w-4 h-4" /> Manage Chores
			</a>
		</div>
	</div>
{/if}
