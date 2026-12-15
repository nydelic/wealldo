<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import * as Card from '#lib/components/ui/card/index.js';
	import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';

	const storeCtx = getStoreCtx();

	let storeState = $derived(storeCtx.obfuscatedState());
	let settlements = $derived(
		[...(storeState.finances?.settlements || [])].sort((a, b) => b.date - a.date)
	);

	function formatMoney(cents: number) {
		return (cents / 100).toLocaleString(undefined, { style: 'currency', currency: 'USD' });
	}
</script>

<div class="mb-6">
	<h1 class="text-3xl font-bold tracking-tight">Past Settlements</h1>
</div>

{#if settlements.length === 0}
	<Card.Root class="border-dashed">
		<Card.Content
			class="flex flex-col items-center justify-center p-12 text-center text-muted-foreground"
		>
			<ArrowLeftRight class="w-12 h-12 mb-4 opacity-50" />
			<h3 class="text-lg font-medium text-foreground">No past settlements</h3>
			<p class="text-sm">When you settle up your expenses, the records will appear here.</p>
		</Card.Content>
	</Card.Root>
{:else}
	<div class="grid gap-4">
		{#each settlements as settlement (settlement.id)}
			<Card.Root>
				<Card.Header>
					<Card.Title class="text-lg flex justify-between items-center">
						<span>Settlement on {new Date(settlement.date).toLocaleDateString()}</span>
					</Card.Title>
				</Card.Header>
				<Card.Content>
					{#if settlement.transactions.length === 0}
						<p class="text-muted-foreground text-sm">No debts were owed at this time.</p>
					{:else}
						<div class="grid gap-3">
							{#each settlement.transactions as tx (tx.fromPlayerId + tx.toPlayerId)}
								<div class="flex items-center justify-between p-3 bg-muted/30 rounded-md">
									<div class="flex items-center gap-2">
										<span class="font-medium">
											{getPlayerDisplayName(tx.fromPlayerId, storeState)}
										</span>
										<ArrowLeftRight class="w-4 h-4 text-muted-foreground" />
										<span class="font-medium">
											{getPlayerDisplayName(tx.toPlayerId, storeState)}
										</span>
									</div>
									<span class="font-bold text-green-600">{formatMoney(tx.amount)}</span>
								</div>
							{/each}
						</div>
					{/if}
				</Card.Content>
			</Card.Root>
		{/each}
	</div>
{/if}
