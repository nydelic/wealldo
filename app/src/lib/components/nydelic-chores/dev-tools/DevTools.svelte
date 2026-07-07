<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { Button } from '$lib/components/ui/button';
	import { Textarea } from '$lib/components/ui/textarea';

	const storeCtx = getStoreCtx();

	let runResult: string | null = $state(null);

	let storeCommand = $derived(
		JSON.stringify(
			{
				id: 'complete-chore',
				data: { choreId: '' }
			},
			null,
			2
		)
	);

	let { showByDefault = false } = $props();
	let visible = $derived(showByDefault);

	function checkStoreCommand(storeCommand: string) {
		try {
			const command = JSON.parse(storeCommand);
			if (typeof command.id === 'string') {
				return true;
			}
		} catch (e) {
			console.error(e);
		}

		return false;
	}

	let storeCommandIsValid = $derived(checkStoreCommand(storeCommand));
	let currentUserPlayerId = $derived(
		getPlayerIdFromUser(storeCtx.meta().userId, storeCtx.obfuscatedState())
	);
	let availableUserIds = $derived(
		Object.entries(storeCtx.obfuscatedState().player).map(([, player]) => player.user)
	);

	function toggle() {
		visible = !visible;
	}

	async function impersonateUser(userId: string) {
		storeCtx.socket().emit(
			'impersonateUser',
			{
				username: 'IMPERSONATED',
				id: userId
			},
			(ackResult) => {
				if (!ackResult.success) {
					alert(`Impersonation failed: ${ackResult.message}`);
					return;
				}

				storeCtx.impersonateUser(userId);

				storeCtx.updateObfuscatedState(ackResult.impersonatedObfuscatedState);
			}
		);
	}
</script>

<div
	class="fixed top-4 right-4 z-[1000] text-white rounded overflow-hidden opacity-25 hover:opacity-100"
>
	<button class="bg-[#2c2c2c] border-none py-2 px-4 w-[200px] text-left" onclick={toggle}
		>Dev Tools v</button
	>
	{#if visible}
		<div class="w-[240px] text-left bg-[#4d4d4d] py-2 px-4">
			<p class="text-xs m-0 mb-1 uppercase tracking-wider opacity-75">Identity</p>
			<p class="text-[0.8rem] leading-tight m-0 mb-3">
				User: <strong>{storeCtx.meta().userId}</strong>
				<br />
				Player: <strong>{currentUserPlayerId}</strong>
			</p>
			<div class="mb-3">
				<p class="text-xs m-0 mb-1 uppercase tracking-wider opacity-75">Impersonate player/user</p>
				<div class="flex flex-wrap gap-1.5 mt-1.5 mb-2">
					{#each availableUserIds as userId (userId)}
						{@const playerId = getPlayerIdFromUser(userId, storeCtx.obfuscatedState())}
						<button
							class="bg-[#2c2c2c] border border-white rounded text-white py-1.5 px-2 text-xs {userId ===
							storeCtx.meta().userId
								? 'bg-[#5d3f6e]'
								: ''}"
							onclick={() => impersonateUser(userId)}
							title={`${userId} (${playerId})`}
						>
							{playerId}
						</button>
					{/each}
				</div>
			</div>
			<hr class="my-2" />
			<label for="store-command" class="text-sm">Run Store Command</label>
			<Textarea
				id="store-command"
				wrap="soft"
				rows={5}
				class="w-full border-2 border-[#a4a4a4] rounded text-black p-1"
				bind:value={storeCommand}
			/>
			<Button
				class="mt-2 rounded bg-[#2c2c2c] border border-white text-white hover:bg-[#3d3d3d] disabled:opacity-50"
				disabled={!storeCommandIsValid}
				onclick={() => {
					runResult = null;
					storeCtx.socket().emit('command', JSON.parse(storeCommand), (ackResult) => {
						runResult = JSON.stringify(ackResult, null, 2);
					});
				}}>Run</Button
			>
			{#if runResult}
				<label for="run-results" class="block mt-2 text-sm">Run Results</label>
				<Textarea
					id="run-results"
					wrap="soft"
					rows={5}
					readonly
					class="w-full border-2 border-[#a4a4a4] rounded text-black text-[x-small] p-1"
					value={runResult}
				/>
			{/if}
			<br />
			<br />
			<label for="store-state" class="block text-sm">Store State</label>
			<Textarea
				id="store-state"
				wrap="soft"
				rows={5}
				readonly
				class="w-full border-2 border-[#a4a4a4] rounded text-black text-[x-small] p-1"
				value={JSON.stringify(storeCtx.obfuscatedState(), null, 2)}
			/>
		</div>
	{/if}
</div>
