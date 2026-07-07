<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { getLeaderboard } from '$shared/store/nydelic-chores/aggregators/getLeaderboard';

	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import * as Avatar from '$lib/components/ui/avatar';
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

<div data-testid="leaderboard" class="flex flex-col gap-3">
	{#each entries as entry, index (entry.playerId)}
		<Card.Root class={index === 0 ? 'border-primary' : ''}>
			<Card.Content class="flex items-center gap-4">
				<Avatar.Root>
					<Avatar.Fallback class={index === 0 ? 'bg-primary text-primary-foreground' : ''}>
						#{index + 1}
					</Avatar.Fallback>
				</Avatar.Root>
				<div class="flex-1 flex items-center gap-2">
					<p class="font-semibold">{entry.player.displayName}</p>
					{#if !loading && !notifiableUsers.includes(entry.player.user)}
						<div title="Notifications disabled">
							<BellOff class="w-3 h-3 text-muted-foreground" />
						</div>
					{/if}
				</div>
				<Badge variant="secondary" data-testid={`points-${entry.playerId}`}>
					{entry.player.points} pts
				</Badge>
			</Card.Content>
		</Card.Root>
	{/each}
</div>
