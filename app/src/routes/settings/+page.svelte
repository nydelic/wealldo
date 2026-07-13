<script lang="ts">
	import { getLoggedInUser } from '$lib/queries/user.remote';
	import { getSessions, revokeSession } from './activeSessions.remote';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import Spinner from '$lib/components/ui/spinner/spinner.svelte';
	import { LogOut, Laptop, Smartphone, Trash2 } from '@lucide/svelte';
	import { logout } from '../logout.remote';

	// The component logic
</script>

<svelte:boundary>
	{@const user = await getLoggedInUser()}
	{#snippet pending()}
		<div class="flex justify-center p-12 min-h-screen items-center">
			<Spinner />
		</div>
	{/snippet}
	{#snippet failed()}
		<p class="text-destructive text-center p-8">Error loading logged in user</p>
	{/snippet}

	{#if user}
		<div class="container max-w-4xl mx-auto py-10 px-4 min-h-screen">
			<header class="mb-10">
				<div class="flex items-center gap-4 mb-4">
					<Button variant="ghost" onclick={() => goto(resolve('/'))}>&larr; Back to Home</Button>
				</div>
				<h1 class="text-3xl font-bold mb-2">Global Settings</h1>
				<p class="text-muted-foreground">
					Manage your account and active sessions across all devices.
				</p>
			</header>

			<div class="grid gap-8">
				<!-- Profile Section -->
				<Card.Root>
					<Card.Header>
						<Card.Title>Profile</Card.Title>
						<Card.Description>Your account details.</Card.Description>
					</Card.Header>
					<Card.Content>
						<div class="space-y-4">
							<div>
								<p class="text-sm font-medium text-muted-foreground">Username</p>
								<p class="text-lg">{user.username}</p>
							</div>
							<div>
								<p class="text-sm font-medium text-muted-foreground">Email</p>
								<p class="text-lg">{user.email}</p>
							</div>
						</div>
					</Card.Content>
					<Card.Footer>
						<form {...logout} class="w-full">
							<Button type="submit" variant="destructive">
								<LogOut class="size-4 mr-2" /> Logout
							</Button>
						</form>
					</Card.Footer>
				</Card.Root>

				<!-- Active Sessions Section -->
				<Card.Root>
					<Card.Header>
						<Card.Title>Active Sessions</Card.Title>
						<Card.Description>
							These devices are currently logged in to your account. Revoke any sessions you don't
							recognize.
						</Card.Description>
					</Card.Header>
					<Card.Content>
						<svelte:boundary>
							{@const sessions = await getSessions()}
							{#snippet pending()}
								<div class="flex justify-center p-4">
									<Spinner />
								</div>
							{/snippet}
							{#snippet failed(error)}
								{$inspect(error)}
								<p class="text-destructive">Failed to load active sessions.</p>
							{/snippet}

							{#if sessions.length === 0}
								<p class="text-muted-foreground text-sm">No active sessions tracked.</p>
							{:else}
								<div class="space-y-4">
									{#each sessions as session (session.id)}
										<Card.Root>
											<Card.Content class="flex items-center justify-between gap-4">
												<div class="flex items-center gap-4 shrink">
													<div class="bg-muted p-2 rounded-full">
														{#if session.device_info
															?.toLowerCase()
															.includes('mobile') || session.device_info
																?.toLowerCase()
																.includes('android') || session.device_info
																?.toLowerCase()
																.includes('iphone')}
															<Smartphone class="w-5 h-5 text-muted-foreground" />
														{:else}
															<Laptop class="w-5 h-5 text-muted-foreground" />
														{/if}
													</div>
													<div>
														<p class="font-medium">
															{session.device_info || 'Unknown Device'}
														</p>
														<p class="text-xs text-muted-foreground">
															Started: {new Date(session.created_at).toLocaleDateString()}
															&bull; Expires: {new Date(session.expires_at).toLocaleDateString()}
														</p>
													</div>
												</div>
												<form {...revokeSession.for(session.id)} class="shrink-0">
													<input type="hidden" name="sessionId" value={session.id} />
													<Button variant="destructive" size="sm" type="submit">
														<Trash2 class="w-4 h-4 mr-2" />
														Revoke
													</Button>
												</form>
											</Card.Content>
										</Card.Root>
									{/each}
								</div>
							{/if}
						</svelte:boundary>
					</Card.Content>
				</Card.Root>
			</div>
		</div>
	{:else}
		<div class="flex flex-col items-center justify-center min-h-[50vh]">
			<p class="text-lg text-muted-foreground mb-4">You are not logged in.</p>
			<Button onclick={() => goto(resolve('/login'))}>Go to Login</Button>
		</div>
	{/if}
</svelte:boundary>
