<script lang="ts">
	import { getStoreCtx } from '#lib/context/wealldo-project/storeContext.js';
	import { emitChoreMove } from './chores';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';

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
			<form onsubmit={joinProject}>
				<Field.Group>
					<Field.Field>
						<Field.Label for="nickname-input">Nickname</Field.Label>
						<Input
							id="nickname-input"
							type="text"
							bind:value={nickname}
							placeholder="Enter your nickname"
							required
							data-testid="nickname-input"
						/>
					</Field.Field>
					<Field.Field>
						<Button type="submit" data-testid="nickname-submit">Join Project</Button>
					</Field.Field>
				</Field.Group>
			</form>
		</Card.Content>
	</Card.Root>
</div>
