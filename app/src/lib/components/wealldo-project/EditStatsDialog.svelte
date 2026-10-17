<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { emitChoreMove } from './chores';
	import * as Tabs from '#lib/components/ui/tabs/index.js';

	let {
		open = $bindable(false)
	}: {
		open: boolean;
	} = $props();

	const storeCtx = getStoreCtx();
	const storeData = $derived(storeCtx.obfuscatedState());

	let players = $derived(
		Object.entries(storeData.player).map(([playerId, p]) => ({ playerId, ...p }))
	);
	let chores = $derived(Object.values(storeData.choreDefinitions));

	let selectedPlayerId = $state<string>('');

	type EditsType = Record<
		string,
		{
			points: number;
			choreCompletions: Record<string, number>;
		}
	>;
	// Local state for edits
	let edits = $state<EditsType>({});

	// Initialize edits when dialog opens
	$effect(() => {
		if (open) {
			const newEdits: EditsType = {};
			for (const p of players) {
				newEdits[p.playerId] = {
					points: p.points,
					choreCompletions: {}
				};
				for (const c of chores) {
					newEdits[p.playerId].choreCompletions[c.id] = c.completionsByAssignee[p.playerId] || 0;
				}
			}
			edits = newEdits;
			if (players.length > 0 && !selectedPlayerId) {
				selectedPlayerId = players[0].playerId;
			}
		}
	});

	function saveStats() {
		for (const [playerId, patch] of Object.entries(edits)) {
			emitChoreMove(storeCtx, {
				id: 'update-player-stats',
				data: {
					playerId,
					patch
				}
			});
		}
		open = false;
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="max-w-2xl max-h-[80vh] flex flex-col">
		<Dialog.Header>
			<Dialog.Title>Edit Player Stats</Dialog.Title>
			<Dialog.Description>
				Manually adjust points and chore completion counts for each user.
			</Dialog.Description>
		</Dialog.Header>

		<div class="flex-1 overflow-hidden flex flex-col min-h-0">
			{#if players.length > 0 && edits[selectedPlayerId]}
				<Tabs.Root bind:value={selectedPlayerId} class="w-full flex flex-col min-h-0">
					<Tabs.List class="w-full flex-wrap h-auto">
						{#each players as p (p.playerId)}
							<Tabs.Trigger value={p.playerId}>{p.displayName}</Tabs.Trigger>
						{/each}
					</Tabs.List>
					{#each players as p (p.playerId)}
						<Tabs.Content value={p.playerId} class="flex-1 overflow-y-auto pr-2 mt-4 space-y-4">
							<div class="space-y-2">
								<h3 class="font-semibold text-sm">Leaderboard Points</h3>
								<div class="flex items-center gap-2">
									<Input type="number" bind:value={edits[p.playerId].points} class="w-32" min="0" />
									<span class="text-sm text-muted-foreground">pts</span>
								</div>
							</div>

							<div class="space-y-2">
								<h3 class="font-semibold text-sm">Chore Completions</h3>
								<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
									{#each chores as c (c.id)}
										<div class="flex items-center justify-between p-2 rounded-md border text-sm">
											<span class="truncate pr-2" title={c.name}>{c.name}</span>
											<Input
												type="number"
												bind:value={edits[p.playerId].choreCompletions[c.id]}
												class="w-20 h-8"
												min="0"
											/>
										</div>
									{/each}
								</div>
							</div>
						</Tabs.Content>
					{/each}
				</Tabs.Root>
			{/if}
		</div>

		<Dialog.Footer class="pt-4">
			<Button variant="outline" onclick={() => (open = false)}>Cancel</Button>
			<Button onclick={saveStats}>Save Changes</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
