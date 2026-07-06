<script lang="ts">
	import { resolveRoute } from '$app/paths';
	import { getLoggedInUser } from '$lib/queries/user.remote';
	import { getActiveStores } from './activeStores.remote';
	import { createStore } from './createStore.remote';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import * as Card from '$lib/components/ui/card';
	import { Layers, ChevronRight, PlusCircle, LayoutDashboard } from '@lucide/svelte';

	// The original used import { resolve } from '$app/paths';
	// We'll provide a fallback in case resolve is used.
	import { resolve } from '$app/paths';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
</script>

<svelte:boundary>
	{@const user = await getLoggedInUser()}
	{#snippet pending()}
		<div class="flex justify-center p-12">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<p class="text-destructive text-center p-8 font-medium">Error loading logged in user</p>
	{/snippet}

	{#if user}
		<div class="container max-w-6xl mx-auto py-10 px-4 md:px-6">
			<header class="text-center mb-12">
				<h1 class="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
					Welcome, <span
						class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500"
						>{user.username}</span
					>!
				</h1>
				<p class="text-muted-foreground text-lg max-w-2xl mx-auto">
					Select a project below to manage your chores and tasks.
				</p>
			</header>

			<svelte:boundary>
				{@const activeStores = await getActiveStores()}
				{#if activeStores.length}
					<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
						{#each activeStores as store (store.storeId)}
							<a
								href={resolve
									? resolve('/[store_id]', { store_id: store.storeId })
									: resolveRoute('/[store_id]', { store_id: store.storeId })}
								class="block group outline-none"
							>
								<Card.Root
									class="h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-primary/50 group-focus-visible:ring-2 ring-primary"
								>
									<Card.Content class="p-6 flex items-center">
										<div
											class="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mr-4"
										>
											<LayoutDashboard class="w-6 h-6" />
										</div>
										<div class="flex-1 min-w-0">
											<h3 class="text-lg font-semibold truncate text-foreground mb-1">
												{store.name || store.storeId}
											</h3>
											<span
												class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground"
											>
												{store.storeTypeId}
											</span>
										</div>
										<ChevronRight
											class="w-5 h-5 text-muted-foreground opacity-0 -translate-x-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0"
										/>
									</Card.Content>
								</Card.Root>
							</a>
						{/each}
					</div>

					<div class="mt-12 pt-8 border-t">
						<h3 class="text-xl font-semibold mb-6 flex items-center">
							<PlusCircle class="w-5 h-5 mr-2 text-muted-foreground" />
							Start a new project
						</h3>
						<form {...createStore} class="flex max-w-md gap-3">
							<Input type="text" name="name" placeholder="Project Name" required class="flex-1" />
							<Button type="submit">Create</Button>
						</form>
					</div>
				{:else}
					<div
						class="text-center py-16 px-6 border border-dashed rounded-xl bg-muted/30 max-w-2xl mx-auto"
					>
						<Layers class="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
						<p class="text-lg font-medium mb-6">No active projects found.</p>
						<form
							{...createStore}
							class="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto"
						>
							<Input type="text" name="name" placeholder="Project Name" required class="flex-1" />
							<Button type="submit">Create New Project</Button>
						</form>
					</div>
				{/if}
				{#snippet pending()}
					<div class="flex justify-center p-12"><Spinner /></div>
				{/snippet}
				{#snippet failed()}
					<p class="text-destructive text-center font-medium p-8">Error loading active projects</p>
				{/snippet}
			</svelte:boundary>
		</div>
	{:else}
		<div
			class="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-background via-background to-muted/50"
		>
			<div class="max-w-3xl z-10 space-y-8">
				<h1
					class="text-6xl md:text-7xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-primary via-primary to-purple-600 drop-shadow-sm pb-2"
				>
					Just Chores
				</h1>
				<p class="text-xl md:text-2xl text-muted-foreground max-w-[600px] mx-auto leading-relaxed">
					Your ultimate chore and project management solution. Organize your household gracefully.
				</p>
				<div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
					<Button
						href={resolve ? resolve('/login') : resolveRoute('/login')}
						size="lg"
						class="w-full sm:w-auto text-lg px-8"
					>
						Login
					</Button>
					<Button
						href={resolve ? resolve('/register') : resolveRoute('/register')}
						variant="outline"
						size="lg"
						class="w-full sm:w-auto text-lg px-8"
					>
						Register
					</Button>
				</div>
			</div>

			<div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
				<div
					class="absolute -top-[25%] -right-[10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-3xl"
				></div>
				<div
					class="absolute top-[60%] -left-[10%] w-[50%] h-[50%] rounded-full bg-purple-500/5 blur-3xl"
				></div>
			</div>
		</div>
	{/if}
</svelte:boundary>
