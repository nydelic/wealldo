<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { emitChoreMove } from './chores';
	import * as Card from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';

	const storeCtx = getStoreCtx();
	let nickname = $state('');

	function joinProject(event: SubmitEvent) {
		event.preventDefault();
		if (!nickname.trim()) return;

		emitChoreMove(storeCtx, {
			id: 'join-project',
			data: { nickname: nickname.trim() }
		});
	}
</script>

<div class="flex items-center justify-center h-full p-8">
	<Card.Root class="w-full">
		<Card.Header>
			<Card.Title>Welcome to the Project!</Card.Title>
			<Card.Description>
				Before you can view or manage chores, please choose a nickname.
			</Card.Description>
		</Card.Header>
		<Card.Content>
			<form onsubmit={joinProject} class="flex flex-col gap-4">
				<Input
					type="text"
					bind:value={nickname}
					placeholder="Enter your nickname"
					required
					data-testid="nickname-input"
				/>
				<Button type="submit" data-testid="nickname-submit">Join Project</Button>
			</form>
		</Card.Content>
	</Card.Root>
</div>
