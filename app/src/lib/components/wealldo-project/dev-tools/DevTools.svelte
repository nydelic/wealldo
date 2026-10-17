<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import getPlayerIdFromUser from '$shared/store/wealldo-project/aggregators/getPlayerIdFromUser';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';

	const storeCtx = getStoreCtx();

	let visible = $state(false);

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
	class={{
		'fixed top-4 right-4 z-1000 hover:opacity-100 transition-opacity flex flex-col items-end gap-2': true,
		'opacity-25': !visible
	}}
>
	<Button
		variant="outline"
		class={{
			'w-60 justify-start hover:translate-x-0': true,
			'translate-x-11/12': !visible
		}}
		onclick={toggle}
	>
		Dev Tools {visible ? '^' : 'v'}
	</Button>
	{#if visible}
		<Card.Root class="w-60 text-left">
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
			</Card.Content>
		</Card.Root>
	{/if}
</div>
