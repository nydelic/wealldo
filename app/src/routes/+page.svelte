<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import Spinner from '$lib/components/Spinner.svelte';
	import { getLoggedInUser } from '$lib/queries/user.remote';
	import { getActiveStores } from './activeStores.remote';
	import { createStore } from './createStore.remote';

	// The original used import { resolve } from '$app/paths';
	// We'll provide a fallback in case resolve is used.
	import { resolve } from '$app/paths';
</script>

<svelte:boundary>
	{@const user = await getLoggedInUser()}
	{#snippet pending()}
		<div class="center-content">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<p class="error-msg">Error loading logged in user</p>
	{/snippet}
	{#if user}
		<div class="dashboard">
			<header class="dashboard-header">
				<h1>Welcome, <span class="username">{user.username}</span>!</h1>
				<p class="subtitle">Select a project below to manage your chores and tasks.</p>
			</header>

			<svelte:boundary>
				{@const activeStores = await getActiveStores()}
				{#if activeStores.length}
					<div class="projects-grid">
						{#each activeStores as store (store.storeId)}
							<a
								class="project-card"
								href={resolve
									? resolve('/[store_id]', { store_id: store.storeId })
									: resolveRoute('/[store_id]', { store_id: store.storeId })}
							>
								<div class="project-icon">
									<svg
										xmlns="http://www.w3.org/2000/svg"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
										<polyline points="9 22 9 12 15 12 15 22"></polyline>
									</svg>
								</div>
								<div class="project-info">
									<h3>{store.name || store.storeId}</h3>
									<span class="project-type">{store.storeTypeId}</span>
								</div>
								<div class="project-arrow">&rarr;</div>
							</a>
						{/each}
					</div>

					<div class="create-section">
						<h3>Start a new project</h3>
						<form {...createStore} class="create-form">
							<input
								type="text"
								name="name"
								placeholder="Project Name"
								required
								class="input-field"
							/>
							<button type="submit" class="create-btn">Create</button>
						</form>
					</div>
				{:else}
					<div class="empty-state">
						<p>No active projects found.</p>
						<form {...createStore} class="create-form center-form">
							<input
								type="text"
								name="name"
								placeholder="Project Name"
								required
								class="input-field"
							/>
							<button type="submit" class="create-btn">Create New Project</button>
						</form>
					</div>
				{/if}
				{#snippet pending()}
					<div class="center-content"><Spinner /></div>
				{/snippet}
				{#snippet failed()}
					<p class="error-msg">Error loading active projects</p>
				{/snippet}
			</svelte:boundary>
		</div>
	{:else}
		<div class="landing">
			<div class="landing-content">
				<h1>Nydelic</h1>
				<p>Your ultimate chore and project management solution.</p>
				<div class="actions">
					<a href={resolve ? resolve('/login') : resolveRoute('/login')} class="btn primary"
						>Login</a
					>
					<a href={resolve ? resolve('/register') : resolveRoute('/register')} class="btn secondary"
						>Register</a
					>
				</div>
			</div>
		</div>
	{/if}
</svelte:boundary>

<style>
	:global(body) {
		background-color: #0f172a;
		color: #f8fafc;
		font-family:
			'Inter',
			system-ui,
			-apple-system,
			sans-serif;
		margin: 0;
	}

	.center-content {
		display: flex;
		justify-content: center;
		padding: 3rem;
	}

	.error-msg {
		color: #ef4444;
		text-align: center;
		padding: 2rem;
	}

	/* Dashboard */
	.dashboard {
		max-width: 1200px;
		margin: 0 auto;
		padding: 2rem 1rem;
	}

	.dashboard-header {
		margin-bottom: 3rem;
		text-align: center;
	}

	.dashboard-header h1 {
		font-size: 2.5rem;
		margin-bottom: 0.5rem;
		color: #f8fafc;
	}

	.username {
		background: linear-gradient(135deg, #38bdf8, #818cf8);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}

	.subtitle {
		color: #94a3b8;
		font-size: 1.1rem;
	}

	/* Projects Grid */
	.projects-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1.5rem;
	}

	.project-card {
		display: flex;
		align-items: center;
		background: rgba(30, 41, 59, 0.7);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 1rem;
		padding: 1.5rem;
		text-decoration: none;
		color: inherit;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		backdrop-filter: blur(10px);
	}

	.project-card:hover {
		transform: translateY(-4px);
		background: rgba(30, 41, 59, 0.9);
		border-color: rgba(56, 189, 248, 0.5);
		box-shadow:
			0 10px 25px -5px rgba(0, 0, 0, 0.5),
			0 8px 10px -6px rgba(0, 0, 0, 0.1);
	}

	.project-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3rem;
		height: 3rem;
		background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(129, 140, 248, 0.2));
		border-radius: 0.75rem;
		color: #38bdf8;
		margin-right: 1.25rem;
	}

	.project-icon svg {
		width: 1.5rem;
		height: 1.5rem;
	}

	.project-info {
		flex: 1;
	}

	.project-info h3 {
		margin: 0 0 0.25rem 0;
		font-size: 1.2rem;
		color: #f1f5f9;
	}

	.project-type {
		font-size: 0.85rem;
		color: #94a3b8;
		background: rgba(15, 23, 42, 0.5);
		padding: 0.2rem 0.5rem;
		border-radius: 1rem;
	}

	.project-arrow {
		opacity: 0;
		transform: translateX(-10px);
		transition: all 0.3s ease;
		color: #38bdf8;
		font-size: 1.5rem;
	}

	.project-card:hover .project-arrow {
		opacity: 1;
		transform: translateX(0);
	}

	.create-section {
		margin-top: 3rem;
		padding-top: 2rem;
		border-top: 1px solid rgba(255, 255, 255, 0.1);
	}

	.create-section h3 {
		margin-bottom: 1rem;
		color: #f1f5f9;
	}

	.create-form {
		display: flex;
		gap: 1rem;
		max-width: 500px;
	}

	.center-form {
		margin: 1.5rem auto 0;
	}

	.input-field {
		flex: 1;
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;
		border: 1px solid rgba(255, 255, 255, 0.2);
		background: rgba(15, 23, 42, 0.6);
		color: #f8fafc;
		font-size: 1rem;
		outline: none;
		transition: border-color 0.2s;
	}

	.input-field:focus {
		border-color: #38bdf8;
	}

	.empty-state {
		text-align: center;
		padding: 4rem 2rem;
		background: rgba(30, 41, 59, 0.4);
		border-radius: 1rem;
		border: 1px dashed rgba(255, 255, 255, 0.2);
	}

	.create-btn {
		margin-top: 1rem;
		background: linear-gradient(135deg, #38bdf8, #818cf8);
		color: white;
		border: none;
		padding: 0.75rem 1.5rem;
		border-radius: 0.5rem;
		font-weight: 600;
		cursor: pointer;
		transition: opacity 0.2s;
	}

	.create-btn:hover {
		opacity: 0.9;
	}

	/* Landing */
	.landing {
		height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		text-align: center;
		background: radial-gradient(circle at center, #1e293b 0%, #0f172a 100%);
	}

	.landing-content {
		z-index: 10;
	}

	.landing h1 {
		font-size: 4rem;
		margin-bottom: 1rem;
		background: linear-gradient(135deg, #38bdf8, #818cf8, #c084fc);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}

	.landing p {
		font-size: 1.2rem;
		color: #94a3b8;
		margin-bottom: 3rem;
		max-width: 600px;
	}

	.actions {
		display: flex;
		gap: 1rem;
		justify-content: center;
	}

	.btn {
		padding: 0.875rem 2rem;
		border-radius: 0.5rem;
		font-weight: 600;
		text-decoration: none;
		transition: all 0.2s;
	}

	.btn.primary {
		background: #38bdf8;
		color: #0f172a;
	}

	.btn.primary:hover {
		background: #7dd3fc;
		transform: translateY(-2px);
	}

	.btn.secondary {
		background: rgba(255, 255, 255, 0.1);
		color: #f8fafc;
	}

	.btn.secondary:hover {
		background: rgba(255, 255, 255, 0.2);
		transform: translateY(-2px);
	}
</style>
