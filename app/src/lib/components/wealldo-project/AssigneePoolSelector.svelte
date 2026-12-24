<script lang="ts">
	import Check from '@lucide/svelte/icons/check';

	interface PlayerOption {
		id: string;
		displayName: string;
	}

	interface Props {
		players: PlayerOption[];
		userPlayerId: string | null;
		assigneePool: string[] | null;
		currentAssigneeId?: string | null;
		initialAssigneePool?: string[] | null;
	}

	let {
		players,
		userPlayerId,
		assigneePool = $bindable(),
		currentAssigneeId = null,
		initialAssigneePool = null
	}: Props = $props();

	function normalizeLocal(pool: string[] | null): string[] | null {
		if (pool === null || pool.length === 0) return null;
		const poolSet = new Set(pool);
		const ordered = players.map((p) => p.id).filter((id) => poolSet.has(id));
		return ordered.length === 0 || ordered.length >= players.length ? null : ordered;
	}

	const validSelectedIds = $derived(
		assigneePool === null
			? players.map((p) => p.id)
			: players.map((p) => p.id).filter((id) => assigneePool?.includes(id) ?? false)
	);
	const selectedCount = $derived(validSelectedIds.length);
	const isEveryone = $derived(assigneePool === null);

	const singleSelectedName = $derived(
		selectedCount === 1
			? (players.find((p) => p.id === validSelectedIds[0])?.displayName ?? null)
			: null
	);

	const currentAssigneeName = $derived(
		currentAssigneeId
			? (players.find((p) => p.id === currentAssigneeId)?.displayName ?? 'the current assignee')
			: null
	);

	const poolChanged = $derived.by(() => {
		const next = normalizeLocal(assigneePool);
		const initial = normalizeLocal(initialAssigneePool);
		return (
			next?.length !== initial?.length || Boolean(next?.some((id, idx) => id !== initial?.[idx]))
		);
	});

	const willReassignCurrentAssignee = $derived(
		Boolean(
			currentAssigneeId &&
			poolChanged &&
			assigneePool !== null &&
			validSelectedIds.length > 0 &&
			validSelectedIds.length < players.length &&
			!validSelectedIds.includes(currentAssigneeId)
		)
	);

	function selectEveryone() {
		assigneePool = null;
	}

	function clearAll() {
		assigneePool = [];
	}

	function togglePlayer(playerId: string) {
		const current = new Set(validSelectedIds);
		if (current.has(playerId)) {
			current.delete(playerId);
		} else {
			current.add(playerId);
		}
		const ordered = players.map((p) => p.id).filter((id) => current.has(id));
		assigneePool = ordered.length >= players.length ? null : ordered;
	}
</script>

<div class="space-y-2 rounded-lg border bg-muted/20 p-3">
	<div class="flex items-center justify-between text-xs text-muted-foreground">
		<span>
			{isEveryone
				? `Everyone (${players.length})`
				: `${selectedCount} of ${players.length} selected`}
		</span>
		<div class="flex items-center gap-2">
			{#if !isEveryone}
				<button
					type="button"
					data-testid="pool-select-everyone"
					onclick={selectEveryone}
					class="hover:text-foreground underline-offset-2 hover:underline cursor-pointer"
				>
					Everyone
				</button>
			{/if}
			{#if players.length > 2 && selectedCount > 0}
				{#if !isEveryone}
					<span>&middot;</span>
				{/if}
				<button
					type="button"
					data-testid="pool-clear"
					onclick={clearAll}
					class="hover:text-foreground underline-offset-2 hover:underline cursor-pointer"
				>
					Clear
				</button>
			{/if}
		</div>
	</div>

	<div class="flex flex-wrap gap-2">
		{#each players as p (p.id)}
			{@const isSelected = validSelectedIds.includes(p.id)}
			{@const isMe = p.id === userPlayerId}
			<button
				type="button"
				aria-pressed={isSelected}
				data-testid={`pool-player-${p.id}`}
				onclick={() => togglePlayer(p.id)}
				class="inline-flex items-center gap-1.5 min-h-9 px-3 py-1.5 rounded-full border text-sm font-medium transition-colors cursor-pointer {isSelected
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
		<p class="text-xs text-destructive" data-testid="pool-error">Select at least one member.</p>
	{:else if selectedCount === 1}
		<p class="text-xs text-muted-foreground">
			Only 1 member selected — always assigned to {singleSelectedName}.
		</p>
	{:else if isEveryone}
		<p class="text-xs text-muted-foreground">
			All current and future household members rotate on this chore.
		</p>
	{/if}

	{#if willReassignCurrentAssignee}
		<p class="text-xs text-amber-600 dark:text-amber-400">
			Currently assigned to {currentAssigneeName} — saving will automatically reassign this chore within
			the new pool.
		</p>
	{/if}
</div>
