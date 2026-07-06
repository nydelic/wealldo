<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';

	const storeCtx = getStoreCtx();

	let visible = $state(true);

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

<div class="dev-tools">
	<button class="header" onclick={toggle}>Dev Tools v</button>
	{#if visible}
		<div class="content">
			<p class="section-label">Identity</p>
			<p class="identity-line">
				User: <strong>{storeCtx.meta().userId}</strong>
				<br />
				Player: <strong>{currentUserPlayerId}</strong>
			</p>
			<div class="impersonation-tools">
				<p class="section-label">Impersonate player/user</p>
				<div class="impersonation-list">
					{#each availableUserIds as userId (userId)}
						{@const playerId = getPlayerIdFromUser(userId, storeCtx.obfuscatedState())}
						<button
							class:active={userId === storeCtx.meta().userId}
							onclick={() => impersonateUser(userId)}
							title={`${userId} (${playerId})`}
						>
							{playerId}
						</button>
					{/each}
				</div>
			</div>
			<hr />
			<label for="store-command">Run Store Command</label>
			<textarea id="store-command" wrap="soft" rows="5" bind:value={storeCommand}></textarea>
			<button
				class="store-command-run"
				disabled={!storeCommandIsValid}
				onclick={() => {
					runResult = null;
					storeCtx.socket().emit('command', JSON.parse(storeCommand), (ackResult) => {
						runResult = JSON.stringify(ackResult, null, 2);
					});
				}}>Run</button
			>
			{#if runResult}
				<label for="run-results">Run Results</label>
				<textarea id="run-results" wrap="soft" rows="5" readonly style="font-size: x-small;"
					>{runResult}</textarea
				>
			{/if}
			<br />
			<br />
			<label for="store-state">Store State</label>
			<textarea id="store-state" wrap="soft" rows="5" readonly style="font-size: x-small;"
				>{JSON.stringify(storeCtx.obfuscatedState(), null, 2)}</textarea
			>
		</div>
	{/if}
</div>

<style>
	.dev-tools {
		position: fixed;
		top: 1rem;
		right: 1rem;
		z-index: 1000;
		color: white;
		border-radius: 0.25rem;
		overflow: hidden;
	}

	.header {
		background: rgb(44, 44, 44);
		border: none;
		padding: 0.5rem 1rem;
		width: 200px;
		text-align: left;
	}

	.content {
		width: 240px;
		text-align: left;
		background: rgb(77, 77, 77);
		padding: 0.5rem 1rem;
	}

	.section-label {
		font-size: 0.75rem;
		margin: 0 0 0.25rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		opacity: 0.75;
	}

	.identity-line {
		font-size: 0.8rem;
		line-height: 1.25;
		margin: 0 0 0.75rem;
	}

	.impersonation-tools {
		margin-bottom: 0.75rem;
	}

	.impersonation-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin: 0.35rem 0 0.5rem;
	}

	.impersonation-list button {
		background-color: rgb(44, 44, 44);
		border: 1px solid white;
		border-radius: 0.25rem;
		color: white;
		padding: 0.35rem 0.5rem;
		font-size: 0.75rem;
	}

	.impersonation-list button.active {
		background-color: rgb(93, 63, 110);
	}

	.content textarea {
		width: 100%;
		border: 2px solid rgb(164, 164, 164);
		border-radius: 0.25rem;
	}

	.store-command-run {
		margin-top: 0.5rem;
		border-radius: 0.25rem;
		background-color: rgb(44, 44, 44);
		border: 1px solid white;
	}
	.store-command-run:disabled {
		opacity: 0.5;
	}
</style>
