<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import {
		getEligiblePlayerIds,
		hasRestrictedAssigneePool
	} from '$shared/store/wealldo-project/aggregators/getEligiblePlayerIds';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import type { ChoreDefinition } from '$shared/store/wealldo-project/types/chore-definition';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import Users from '@lucide/svelte/icons/users';

	interface Props {
		chore: ChoreDefinition;
		testId: string;
	}

	let { chore, testId }: Props = $props();

	const storeCtx = getStoreCtx();
	const state = $derived(storeCtx.obfuscatedState());
	const isRestricted = $derived(hasRestrictedAssigneePool(state, chore));
	const eligibleIds = $derived(
		chore.kind === 'scheduled' && isRestricted
			? getEligiblePlayerIds(state, chore.assigneePool)
			: []
	);
	const totalPlayers = $derived(Object.keys(state.player).length);
	const poolNames = $derived(eligibleIds.map((id) => getPlayerDisplayName(id, state)).join(', '));
</script>

{#if isRestricted}
	<Popover.Root>
		<Popover.Trigger
			type="button"
			class="inline-flex shrink-0 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			data-testid={testId}
			aria-label="Rotation members: {poolNames}"
			title="Rotation: {poolNames}"
		>
			<Badge
				variant="outline"
				class="gap-1 text-muted-foreground hover:bg-muted hover:text-foreground"
			>
				<Users class="w-3 h-3" />
				{eligibleIds.length}/{totalPlayers}
			</Badge>
		</Popover.Trigger>
		<Popover.Content class="w-56">
			<p class="text-xs font-medium text-muted-foreground mb-2">
				Rotation ({eligibleIds.length} of {totalPlayers})
			</p>
			<div class="flex flex-wrap gap-1.5">
				{#each eligibleIds as id (id)}
					<Badge variant="secondary">{getPlayerDisplayName(id, state)}</Badge>
				{/each}
			</div>
		</Popover.Content>
	</Popover.Root>
{/if}
