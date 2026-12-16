<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Users from '@lucide/svelte/icons/users';

	interface PlayerOption {
		id: string;
		displayName: string;
	}

	interface Props {
		players: PlayerOption[];
		userPlayerId: string | null;
		assigneePool: string[] | null;
		currentAssigneeId?: string | null;
	}

	let {
		players,
		userPlayerId,
		assigneePool = $bindable(),
		currentAssigneeId = null
	}: Props = $props();

	const isSpecific = $derived(assigneePool !== null);
	const validSelectedPlayers = $derived(
		assigneePool === null ? [] : players.filter((p) => assigneePool?.includes(p.id))
	);
	const selectedCount = $derived(validSelectedPlayers.length);

	const singleSelectedName = $derived(
		validSelectedPlayers.length === 1 ? validSelectedPlayers[0].displayName : null
	);

	const currentAssigneeName = $derived(
		currentAssigneeId
			? (players.find((p) => p.id === currentAssigneeId)?.displayName ?? 'the current assignee')
			: null
	);

	const willReassignCurrentAssignee = $derived(
		Boolean(
			currentAssigneeId &&
			assigneePool !== null &&
			validSelectedPlayers.length > 0 &&
			!validSelectedPlayers.some((p) => p.id === currentAssigneeId)
		)
	);

	function selectEveryone() {
		assigneePool = null;
	}

	function selectSpecific() {
		if (assigneePool === null) {
			assigneePool = [];
		}
	}

	function togglePlayer(playerId: string) {
		const current = assigneePool ?? [];
		if (current.includes(playerId)) {
			assigneePool = current.filter((id) => id !== playerId);
		} else {
			assigneePool = [...current, playerId];
		}
	}

	function selectAll() {
		assigneePool = players.map((p) => p.id);
	}

	function clearAll() {
		assigneePool = [];
	}
</script>

<div class="space-y-2.5">
	<div class="grid grid-cols-2 rounded-lg border bg-muted/40 p-1 gap-1">
		<button
			type="button"
			aria-pressed={!isSpecific}
			data-testid="pool-mode-everyone"
			onclick={selectEveryone}
			class="inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer {!isSpecific
				? 'bg-background text-foreground shadow-sm'
				: 'text-muted-foreground hover:text-foreground'}"
		>
			<Users class="w-3.5 h-3.5" />
			Everyone ({players.length})
		</button>
		<button
			type="button"
			aria-pressed={isSpecific}
			data-testid="pool-mode-specific"
			onclick={selectSpecific}
			class="inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer {isSpecific
				? 'bg-background text-foreground shadow-sm'
				: 'text-muted-foreground hover:text-foreground'}"
		>
			Specific members
		</button>
	</div>

	{#if !isSpecific}
		<p class="text-xs text-muted-foreground">
			All current and future household members rotate on this chore.
		</p>
	{:else}
		<div class="space-y-2 rounded-lg border bg-muted/20 p-3">
			<div class="flex items-center justify-between text-xs text-muted-foreground">
				<span>{selectedCount} selected</span>
				{#if players.length > 2}
					<div class="flex items-center gap-2">
						<button
							type="button"
							data-testid="pool-select-all"
							onclick={selectAll}
							class="hover:text-foreground underline-offset-2 hover:underline cursor-pointer"
						>
							Select all
						</button>
						<span>&middot;</span>
						<button
							type="button"
							data-testid="pool-clear"
							onclick={clearAll}
							class="hover:text-foreground underline-offset-2 hover:underline cursor-pointer"
						>
							Clear
						</button>
					</div>
				{/if}
			</div>

			<div class="flex flex-wrap gap-2">
				{#each players as p (p.id)}
					{@const isSelected = assigneePool?.includes(p.id) ?? false}
					{@const isMe = p.id === userPlayerId}
					<button
						type="button"
						aria-pressed={isSelected}
						data-testid={`pool-player-${p.id}`}
						onclick={() => togglePlayer(p.id)}
						class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors cursor-pointer {isSelected
							? 'bg-primary text-primary-foreground border-primary hover:bg-primary/90'
							: 'bg-background text-foreground border-input hover:bg-primary/10 hover:text-primary hover:border-primary/50'}"
					>
						{#if isSelected}
							<Check class="w-3.5 h-3.5" />
						{/if}
						{p.displayName}{isMe ? ' (You)' : ''}
					</button>
				{/each}
			</div>

			{#if selectedCount === 0}
				<p class="text-xs text-destructive" data-testid="pool-error">
					Select at least one member, or switch back to Everyone.
				</p>
			{:else if selectedCount === 1}
				<p class="text-xs text-muted-foreground">
					Only 1 member selected — this chore will always be assigned to {singleSelectedName}.
				</p>
			{:else if selectedCount === players.length}
				<p class="text-xs text-muted-foreground">
					All current members are selected.
					<button
						type="button"
						onclick={selectEveryone}
						class="underline underline-offset-2 hover:text-foreground cursor-pointer"
					>
						Switch to Everyone
					</button>
					to automatically include future flatmates.
				</p>
			{/if}

			{#if willReassignCurrentAssignee}
				<p class="text-xs text-amber-600 dark:text-amber-400">
					Currently assigned to {currentAssigneeName} — saving will automatically reassign this chore
					within the new pool.
				</p>
			{/if}
		</div>
	{/if}
</div>
