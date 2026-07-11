<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import getPlayerIdFromUser from '$shared/store/nydelic-chores/aggregators/getPlayerIdFromUser';
	import { Button } from '$lib/components/ui/button';
	import { Textarea } from '$lib/components/ui/textarea';
	import * as Card from '$lib/components/ui/card';
	import { Label } from '$lib/components/ui/label';
	import { Separator } from '$lib/components/ui/separator';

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
		storeCtx.socket().send(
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

				storeCtx.impersonateUser({
					userId
				});

				storeCtx.updateObfuscatedState(ackResult.impersonatedObfuscatedState);
			}
		);
	}
</script>

<div
	class="fixed top-4 right-4 z-[1000] opacity-25 hover:opacity-100 transition-opacity flex flex-col items-end gap-2"
>
	<Button variant="outline" class="w-[240px] justify-start" onclick={toggle}>
		Dev Tools {visible ? '^' : 'v'}
	</Button>
	{#if visible}
		<Card.Root class="w-[240px] text-left">
			<Card.Content class="p-4 flex flex-col gap-4">
				<div>
					<p class="text-xs uppercase tracking-wider text-muted-foreground mb-1">Identity</p>
					<p class="text-sm leading-tight m-0">
						User: <strong>{storeCtx.meta().userId}</strong>
						<br />
						Player: <strong>{currentUserPlayerId}</strong>
					</p>
				</div>
				<div>
					<p class="text-xs uppercase tracking-wider text-muted-foreground mb-2">
						Impersonate player/user
					</p>
					<div class="flex flex-wrap gap-2">
						{#each availableUserIds as userId (userId)}
							{@const playerId = getPlayerIdFromUser(userId, storeCtx.obfuscatedState())}
							<Button
								variant={userId === storeCtx.meta().userId ? 'default' : 'outline'}
								size="sm"
								onclick={() => impersonateUser(userId)}
								title={`${userId} (${playerId})`}
							>
								{playerId}
							</Button>
						{/each}
					</div>
				</div>

				<Separator />

				<div class="flex flex-col gap-2">
					<Label for="store-command">Run Store Command</Label>
					<Textarea
						id="store-command"
						wrap="soft"
						rows={5}
						class="font-mono text-xs"
						bind:value={storeCommand}
					/>
					<Button
						disabled={!storeCommandIsValid}
						onclick={() => {
							runResult = null;
							storeCtx.socket().send('command', JSON.parse(storeCommand), (ackResult) => {
								runResult = JSON.stringify(ackResult, null, 2);
							});
						}}
					>
						Run
					</Button>
				</div>

				{#if runResult}
					<div class="flex flex-col gap-2">
						<Label for="run-results">Run Results</Label>
						<Textarea
							id="run-results"
							wrap="soft"
							rows={5}
							readonly
							class="font-mono text-xs"
							value={runResult}
						/>
					</div>
				{/if}

				<div class="flex flex-col gap-2">
					<Label for="store-state">Store State</Label>
					<Textarea
						id="store-state"
						wrap="soft"
						rows={5}
						readonly
						class="font-mono text-xs"
						value={JSON.stringify(storeCtx.obfuscatedState(), null, 2)}
					/>
				</div>
			</Card.Content>
		</Card.Root>
	{/if}
</div>
