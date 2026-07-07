<script lang="ts">
	import { resolve } from '$app/paths';
	import { login } from './login.remote';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Card from '$lib/components/ui/card';
	import { getLoggedInUser } from '$lib/queries/user.remote';
	import { logout } from '../logout.remote';
	import { House, LogOut } from '@lucide/svelte';
</script>

<svelte:boundary>
	{@const user = await getLoggedInUser()}
	{#snippet failed()}
		<p>Error loading logged in user</p>
	{/snippet}
	{#if user}
		<div class="flex items-center justify-center min-h-screen p-4 bg-muted/40">
			<Card.Root class="w-full max-w-sm shadow-lg">
				<Card.Header class="space-y-1">
					<Card.Title class="text-2xl font-bold">Already logged in</Card.Title>
					<Card.Description
						>You are already logged in. Please log out to switch accounts.</Card.Description
					>
				</Card.Header>
				<Card.Footer class="flex flex-row justify-center gap-4">
					<form {...logout}>
						<Button variant="outline" type="submit">
							<LogOut class="w-4 h-4 mr-2" />
							Logout
						</Button>
					</form>
					<Button variant="default" href={resolve('/')}>
						<House class="w-4 h-4 mr-2" />
						Home
					</Button>
				</Card.Footer>
			</Card.Root>
		</div>
	{:else}
		<div class="flex items-center justify-center min-h-screen p-4 bg-muted/40">
			<Card.Root class="w-full max-w-sm shadow-lg">
				<Card.Header class="space-y-1">
					<Card.Title class="text-2xl font-bold">Login</Card.Title>
					<Card.Description>Enter your credentials to access your chores.</Card.Description>
				</Card.Header>
				<form {...login}>
					<Card.Content class="space-y-4">
						<div class="space-y-2">
							<Label for="usernameEmail">Username or email</Label>
							<Input id="usernameEmail" {...login.fields.usernameEmail.as('text')} />
							{#each login.fields.usernameEmail.issues() as issue, idx (idx)}
								<p class="text-[0.8rem] font-medium text-destructive">{issue.message}</p>
							{/each}
						</div>
						<div class="space-y-2">
							<Label for="password">Password</Label>
							<Input id="password" {...login.fields.password.as('password')} />
							{#each login.fields.password.issues() as issue, idx (idx)}
								<p class="text-[0.8rem] font-medium text-destructive">{issue.message}</p>
							{/each}
						</div>
					</Card.Content>
					<Card.Footer class="flex flex-col gap-4 pt-4">
						<Button type="submit" class="w-full">Login</Button>
						<div class="text-sm text-muted-foreground text-center">
							Don't have an account? <a
								href={resolve('/register')}
								class="text-primary hover:underline underline-offset-4">Register</a
							>
						</div>

						{#if import.meta.env.DEV}
							{@const dummyUsers = [
								{ username: 'playwright_user_1', password: '4%P&3wvcN9@b&#Mq' },
								{ username: 'playwright_user_2', password: 'zPGPC!Zm$tV&wx2#' },
								{ username: 'playwright_user_3', password: '6pEks!EW$9alSQ8o' },
								{ username: 'playwright_user_4', password: 'sM9L*mZ8LVMXoh7I' }
							]}
							<div class="mt-4 pt-4 border-t w-full">
								<p class="text-xs font-medium text-muted-foreground mb-3 text-center">
									Dummy users for testing:
								</p>
								<div class="flex flex-col gap-2">
									{#each dummyUsers as user (user.username)}
										<Button
											variant="outline"
											size="sm"
											type="button"
											onclick={() => {
												login.fields.usernameEmail.set(user.username);
												login.fields.password.set(user.password);
												const form = document.querySelector('form');
												setTimeout(() => form?.requestSubmit(), 0);
											}}
										>
											{user.username}
										</Button>
									{/each}
								</div>
							</div>
						{/if}
					</Card.Footer>
				</form>
			</Card.Root>
		</div>
	{/if}
</svelte:boundary>
