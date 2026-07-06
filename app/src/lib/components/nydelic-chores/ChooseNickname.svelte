<script lang="ts">
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { emitChoreMove } from './chores';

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

<div class="choose-nickname-container">
	<div class="card">
		<h2>Welcome to the Project!</h2>
		<p>Before you can view or manage chores, please choose a nickname.</p>
		<form onsubmit={joinProject}>
			<input
				type="text"
				bind:value={nickname}
				placeholder="Enter your nickname"
				required
				data-testid="nickname-input"
			/>
			<button type="submit" data-testid="nickname-submit">Join Project</button>
		</form>
	</div>
</div>

<style>
	.choose-nickname-container {
		display: flex;
		justify-content: center;
		align-items: center;
		height: 100%;
		padding: 2rem;
	}
	.card {
		background: rgba(255, 255, 255, 0.9);
		border-radius: 1rem;
		padding: 2rem;
		box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
		max-width: 400px;
		width: 100%;
		text-align: center;
	}
	h2 {
		margin-top: 0;
		color: #2f2419;
	}
	p {
		color: rgba(66, 54, 39, 0.8);
		margin-bottom: 1.5rem;
	}
	form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	input {
		padding: 0.75rem;
		border: 1px solid #ccc;
		border-radius: 0.5rem;
		font-size: 1rem;
	}
	button {
		padding: 0.75rem;
		border: none;
		border-radius: 0.5rem;
		background: #2f2419;
		color: white;
		font-size: 1rem;
		font-weight: bold;
		cursor: pointer;
		transition: background 0.2s;
	}
	button:hover {
		background: #4a3b2b;
	}
</style>
