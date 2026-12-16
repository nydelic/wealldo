<script lang="ts">
	import { getSessions, revokeSession } from './activeSessions.remote';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import Spinner from '#lib/components/ui/spinner/spinner.svelte';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Laptop from '@lucide/svelte/icons/laptop';
	import Smartphone from '@lucide/svelte/icons/smartphone';
	import Trash2 from '@lucide/svelte/icons/trash';
	import { logout } from '../../logout.remote';
	import { getUserCtx } from '#lib/context/userContext.js';
	import NotificationsToggle from '#lib/components/notifications/NotificationsToggle.svelte';
	import BuyMeACoffeeButton from '#lib/components/BuyMeACoffeeButton.svelte';

	let user = getUserCtx();
</script>

<div class="container max-w-4xl mx-auto py-10 px-4 min-h-screen">
	<header class="mb-10">
		<div class="flex items-center gap-4 mb-4">
			<Button variant="ghost" onclick={() => goto(resolve('/'))}>&larr; Back to Home</Button>
		</div>
		<h1 class="text-3xl font-bold mb-2">Global Settings</h1>
		<p class="text-muted-foreground">Manage your account and active sessions across all devices.</p>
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

		<!-- Notifications Section -->
		<Card.Root>
			<Card.Header>
				<Card.Title>Notifications</Card.Title>
				<Card.Description>Manage push notifications for this device.</Card.Description>
			</Card.Header>
			<Card.Content>
				<NotificationsToggle />
			</Card.Content>
		</Card.Root>

		<!-- Support Section -->
		<Card.Root>
			<Card.Header>
				<Card.Title>Support the Project</Card.Title>
				<Card.Description>
					If you like Wealldo, consider buying me a coffee to support the development!
				</Card.Description>
			</Card.Header>
			<Card.Content>
				<div class="flex">
					<BuyMeACoffeeButton />
				</div>
			</Card.Content>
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
					{#snippet failed()}
						<p class="text-destructive">Failed to load active sessions.</p>
					{/snippet}

					{#if sessions.length === 0}
						<p class="text-muted-foreground text-sm">No active sessions tracked.</p>
					{:else}
						<div class="space-y-4">
							{#each sessions as session (session.id)}
								<Card.Root class={session.isCurrent ? 'border-green-500/30 bg-green-500/5' : ''}>
									<Card.Content class="flex items-center justify-between gap-4 p-4">
										<div class="flex items-center gap-4 shrink">
											<div
												class="p-2 rounded-full {session.isCurrent
													? 'bg-green-500/20 text-green-600'
													: 'bg-muted text-muted-foreground'}"
											>
												{#if session.device_info
													?.toLowerCase()
													.includes('mobile') || session.device_info
														?.toLowerCase()
														.includes('android') || session.device_info
														?.toLowerCase()
														.includes('iphone')}
													<Smartphone class="w-5 h-5" />
												{:else}
													<Laptop class="w-5 h-5" />
												{/if}
											</div>
											<div>
												<p class="font-medium flex items-center gap-2">
													{session.device_info || 'Unknown Device'}
													{#if session.isCurrent}
														<span
															class="text-[10px] uppercase font-bold tracking-wider bg-green-500/20 text-green-600 px-2 py-0.5 rounded-full"
														>
															Current
														</span>
													{/if}
												</p>
												<p class="text-xs text-muted-foreground">
													Started: {new Date(session.created_at).toLocaleDateString()}
													&bull; Expires: {new Date(session.expires_at).toLocaleDateString()}
												</p>
											</div>
										</div>
										{#if !session.isCurrent}
											{@const sessionForm = revokeSession.for(session.id)}
											<form {...sessionForm} class="shrink-0">
												<input {...sessionForm.fields.sessionId.as('hidden', session.id)} />
												<Button variant="destructive" size="sm" type="submit">
													<Trash2 class="w-4 h-4 mr-2" />
													Revoke
												</Button>
											</form>
										{/if}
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
