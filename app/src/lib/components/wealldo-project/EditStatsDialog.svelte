<script lang="ts">
	import { untrack } from 'svelte';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { emitChoreMove } from './chores';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { getPlayerOverdueStats } from '$shared/store/wealldo-project/aggregators/getOverdueStats';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';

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

	interface OverdueEdit {
		totalOverdueDays: number;
		totalChores: number;
		lateCount: number;
	}

	type EditsType = Record<
		string,
		{
			points: number;
			choreCompletions: Record<string, number>;
			overdueStats: OverdueEdit;
		}
	>;

	// Local state for edits and initial snapshot (to only patch changed fields)
	let edits = $state<EditsType>({});
	let initialEdits = $state<EditsType>({});
	// Guard against a new player joining live via WebSocket while untracked edits are open
	const editablePlayers = $derived(players.filter((p) => Boolean(edits[p.playerId])));

	function toNonNegativeInt(value: unknown): number {
		const num = typeof value === 'number' ? value : Number(value);
		if (!Number.isFinite(num)) return 0;
		return Math.max(0, Math.round(num));
	}

	function sanitizeOverdueEdit(edit: OverdueEdit): OverdueEdit {
		const totalChores = toNonNegativeInt(edit.totalChores);
		const totalOverdueDays = totalChores === 0 ? 0 : toNonNegativeInt(edit.totalOverdueDays);
		const lateCount =
			totalOverdueDays === 0
				? 0
				: Math.max(1, Math.min(totalChores, totalOverdueDays, toNonNegativeInt(edit.lateCount)));
		return { totalOverdueDays, totalChores, lateCount };
	}

	// Initialize edits only when dialog opens (untracked so live sync updates do not wipe edits)
	$effect(() => {
		if (!open) return;

		untrack(() => {
			const overdueByPlayer = getPlayerOverdueStats(storeData, Date.now());
			const newEdits: EditsType = {};
			const snapshot: EditsType = {};
			for (const p of players) {
				const overdue = overdueByPlayer[p.playerId];
				const overdueStats: OverdueEdit = {
					totalOverdueDays: overdue?.completedOverdueDays ?? 0,
					totalChores: overdue?.completedChores ?? 0,
					lateCount: overdue?.completedLateCount ?? 0
				};
				const choreCompletions: Record<string, number> = {};
				for (const c of chores) {
					choreCompletions[c.id] = c.completionsByAssignee[p.playerId] || 0;
				}
				newEdits[p.playerId] = {
					points: p.points,
					choreCompletions: { ...choreCompletions },
					overdueStats: { ...overdueStats }
				};
				snapshot[p.playerId] = {
					points: p.points,
					choreCompletions: { ...choreCompletions },
					overdueStats: { ...overdueStats }
				};
			}
			edits = newEdits;
			initialEdits = snapshot;
			if (players.length > 0 && (!selectedPlayerId || !newEdits[selectedPlayerId])) {
				selectedPlayerId = players[0].playerId;
			}
		});
	});

	function formatPreviewMean(edit: OverdueEdit): string {
		const sanitized = sanitizeOverdueEdit(edit);
		if (sanitized.totalChores <= 0) return 'No completed chores tracked';
		const mean = sanitized.totalOverdueDays / sanitized.totalChores;
		if (mean === 0) return 'Completed avg: On time';
		if (mean < 0.1) return 'Completed avg: <0.1d late';
		const rounded = Math.round(mean * 10) / 10;
		const label = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
		return `Completed avg: ${label}d late`;
	}

	function resetPlayerOverdue(playerId: string) {
		if (!edits[playerId]) return;
		edits[playerId].overdueStats = {
			totalOverdueDays: 0,
			totalChores: 0,
			lateCount: 0
		};
	}

	function saveStats() {
		for (const [playerId, edit] of Object.entries(edits)) {
			const orig = initialEdits[playerId];
			if (!orig) continue;

			const patch: {
				points?: number;
				choreCompletions?: Record<string, number>;
				overdueStats?: OverdueEdit;
			} = {};

			let hasChanges = false;

			const sanitizedPoints = toNonNegativeInt(edit.points);
			if (sanitizedPoints !== orig.points) {
				patch.points = sanitizedPoints;
				hasChanges = true;
			}

			const changedCompletions: Record<string, number> = {};
			for (const [choreId, count] of Object.entries(edit.choreCompletions)) {
				const sanitizedCount = toNonNegativeInt(count);
				if (sanitizedCount !== orig.choreCompletions[choreId]) {
					changedCompletions[choreId] = sanitizedCount;
				}
			}
			if (Object.keys(changedCompletions).length > 0) {
				patch.choreCompletions = changedCompletions;
				hasChanges = true;
			}

			const sanitizedOverdue = sanitizeOverdueEdit(edit.overdueStats);
			if (
				sanitizedOverdue.totalOverdueDays !== orig.overdueStats.totalOverdueDays ||
				sanitizedOverdue.totalChores !== orig.overdueStats.totalChores ||
				sanitizedOverdue.lateCount !== orig.overdueStats.lateCount
			) {
				patch.overdueStats = sanitizedOverdue;
				hasChanges = true;
			}

			if (hasChanges) {
				emitChoreMove(storeCtx, {
					id: 'update-player-stats',
					data: {
						playerId,
						patch
					}
				});
			}
		}
		open = false;
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="max-w-2xl max-h-[80vh] flex flex-col">
		<Dialog.Header>
			<Dialog.Title>Edit Player Stats</Dialog.Title>
			<Dialog.Description>
				Manually adjust points, overdue stats, and chore completion counts for each user.
			</Dialog.Description>
		</Dialog.Header>

		<div class="flex-1 overflow-hidden flex flex-col min-h-0">
			{#if editablePlayers.length > 0 && edits[selectedPlayerId]}
				<Tabs.Root bind:value={selectedPlayerId} class="w-full flex flex-col min-h-0">
					<Tabs.List class="w-full flex-wrap h-auto">
						{#each editablePlayers as p (p.playerId)}
							<Tabs.Trigger value={p.playerId}>{p.displayName}</Tabs.Trigger>
						{/each}
					</Tabs.List>
					{#each editablePlayers as p (p.playerId)}
						<Tabs.Content value={p.playerId} class="flex-1 overflow-y-auto pr-2 mt-4 space-y-4">
							<div class="space-y-2">
								<h3 class="font-semibold text-sm">Leaderboard Points</h3>
								<div class="flex items-center gap-2">
									<Input type="number" bind:value={edits[p.playerId].points} class="w-32" min="0" />
									<span class="text-sm text-muted-foreground">pts</span>
								</div>
							</div>

							<div class="space-y-2">
								<div class="flex items-center justify-between gap-2">
									<h3 class="font-semibold text-sm">Overdue Stats</h3>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										class="h-7 px-2 text-xs text-muted-foreground"
										data-testid={`reset-player-overdue-${p.playerId}`}
										onclick={() => resetPlayerOverdue(p.playerId)}
									>
										<RotateCcw class="w-3 h-3 mr-1" />
										Reset to 0
									</Button>
								</div>
								<div class="grid grid-cols-3 items-end gap-2">
									<div class="space-y-1">
										<Label for={`overdue-days-${p.playerId}`} class="text-xs text-muted-foreground">
											Overdue days
										</Label>
										<Input
											id={`overdue-days-${p.playerId}`}
											data-testid={`edit-overdue-days-${p.playerId}`}
											type="number"
											bind:value={edits[p.playerId].overdueStats.totalOverdueDays}
											class="h-8"
											min="0"
										/>
									</div>
									<div class="space-y-1">
										<Label
											for={`overdue-chores-${p.playerId}`}
											class="text-xs text-muted-foreground"
										>
											Tracked chores
										</Label>
										<Input
											id={`overdue-chores-${p.playerId}`}
											data-testid={`edit-overdue-chores-${p.playerId}`}
											type="number"
											bind:value={edits[p.playerId].overdueStats.totalChores}
											class="h-8"
											min="0"
										/>
									</div>
									<div class="space-y-1">
										<Label for={`overdue-late-${p.playerId}`} class="text-xs text-muted-foreground">
											Late chores
										</Label>
										<Input
											id={`overdue-late-${p.playerId}`}
											data-testid={`edit-overdue-late-${p.playerId}`}
											type="number"
											bind:value={edits[p.playerId].overdueStats.lateCount}
											class="h-8"
											min="0"
											max={edits[p.playerId].overdueStats.totalChores}
										/>
									</div>
								</div>
								<p class="text-xs text-muted-foreground">
									{formatPreviewMean(edits[p.playerId].overdueStats)} &middot; Live open overdue chores
									are still included automatically.
								</p>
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
