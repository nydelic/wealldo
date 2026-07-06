<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getLeaderboard } from '$shared/store/nydelic-chores/aggregators/getLeaderboard';

	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { BellOff } from '@lucide/svelte';
	import { getNotifiableUsers } from './notifications/getNotifiableUsers.remote';
	import { onMount } from 'svelte';
	import { page } from '$app/state';

	const storeCtx = getStoreCtx();
	const entries = $derived(getLeaderboard(storeCtx.obfuscatedState()));
	
	let notifiableUsers: string[] = $state([]);
	let loading = $state(true);

	onMount(async () => {
		try {
			if (page.params.store_id) {
				notifiableUsers = await getNotifiableUsers({ storeId: page.params.store_id });
			}
		} catch (e) {
			console.error('Failed to fetch notifiable users', e);
		}
		loading = false;
	});
</script>

<div class="space-y-4">
	<div data-testid="leaderboard" class="space-y-3">
		{#each entries as entry, index (entry.playerId)}
			<Card.Root class={index === 0 ? 'border-primary/50 shadow-sm ring-1 ring-primary/20' : ''}>
				<Card.Content class="flex items-center gap-4">
					<div
						class="flex items-center justify-center w-9 h-9 rounded-full bg-primary/10 text-primary font-bold text-sm shrink-0 border border-primary/75"
					>
						#{index + 1}
					</div>
					<div class="flex-1 min-w-0 flex items-center gap-2">
						<p class="font-bold truncate text-[1.05rem]">{entry.player.displayName}</p>
						{#if !loading && !notifiableUsers.includes(entry.player.user)}
							<div title="Notifications disabled">
								<BellOff class="w-4 h-4 text-muted-foreground/50" />
							</div>
						{/if}
					</div>
					<Badge
						variant="secondary"
						class="shrink-0 font-bold px-3 py-1 text-sm"
						data-testid={`points-${entry.playerId}`}
					>
						{entry.player.points} pts
					</Badge>
				</Card.Content>
			</Card.Root>
		{/each}
	</div>
</div>
