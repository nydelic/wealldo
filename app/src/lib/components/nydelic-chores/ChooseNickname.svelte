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
	<Card.Root
		class="w-full max-w-[400px] bg-white/90 shadow-[0_10px_30px_rgba(0,0,0,0.1)] border-none"
	>
		<Card.Header class="text-center pb-4">
			<Card.Title class="text-[#2f2419] text-2xl mt-0">Welcome to the Project!</Card.Title>
			<Card.Description class="text-[#423627]/80 text-base mb-6">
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
					class="p-3 text-base"
				/>
				<Button
					type="submit"
					data-testid="nickname-submit"
					class="bg-[#2f2419] hover:bg-[#4a3b2b] text-white font-bold p-3 text-base h-auto"
				>
					Join Project
				</Button>
			</form>
		</Card.Content>
	</Card.Root>
</div>
