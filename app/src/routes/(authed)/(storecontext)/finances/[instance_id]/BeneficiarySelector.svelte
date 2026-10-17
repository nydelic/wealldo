<script lang="ts">
	import { Label } from '#lib/components/ui/label/index.js';
	import { getPlayerDisplayName } from '$shared/store/wealldo-project/aggregators/getPlayerDisplayName';
	import type { StoreState } from '$shared/store/wealldo-project/types/store-state';

	interface Props {
		allPlayerIds: string[];
		storeState: StoreState;
		userPlayerId: string | null;
		selectedBeneficiaries: string[];
	}

	let {
		allPlayerIds,
		storeState,
		userPlayerId,
		selectedBeneficiaries = $bindable()
	}: Props = $props();
</script>

<div class="grid gap-2">
	<Label>Split between</Label>
	<div class="flex flex-wrap gap-2 mt-1">
		{#each allPlayerIds as pId (pId)}
			{@const isSelected = selectedBeneficiaries.includes(pId)}
			{@const isMe = pId === userPlayerId}
			<button
				type="button"
				onclick={() => {
					if (isSelected) {
						selectedBeneficiaries = selectedBeneficiaries.filter((id) => id !== pId);
					} else {
						selectedBeneficiaries = [...selectedBeneficiaries, pId];
					}
				}}
				class="px-3 py-1.5 rounded-full border text-sm font-medium transition-colors cursor-pointer {isSelected
					? 'bg-primary text-primary-foreground border-primary hover:bg-primary/90'
					: 'bg-background text-foreground border-input hover:bg-primary/10 hover:text-primary hover:border-primary/50'}"
			>
				{getPlayerDisplayName(pId, storeState)}
				{isMe ? '(You)' : ''}
			</button>
		{/each}
	</div>
	{#if userPlayerId && !selectedBeneficiaries.includes(userPlayerId)}
		<p class="text-sm text-amber-600 dark:text-amber-500 mt-1">
			Note: You are not included in this split.
		</p>
	{/if}
</div>
