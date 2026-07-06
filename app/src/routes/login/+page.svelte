<script lang="ts">
	import { resolve } from '$app/paths';
	import { login } from './login.remote';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Card from '$lib/components/ui/card';

	const redirectLink = resolve('/');
</script>

<div class="flex items-center justify-center min-h-screen p-4 bg-muted/40">
	{#if login.result?.success}
		<Card.Root class="w-full max-w-sm text-center">
			<Card.Header>
				<Card.Title role="heading">Logged in</Card.Title>
				<Card.Description>Successfully logged in!</Card.Description>
			</Card.Header>
			<Card.Content>
				<Button href={redirectLink} class="w-full">Go to home</Button>
			</Card.Content>
		</Card.Root>
	{:else}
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
				<Card.Footer class="flex flex-col gap-4">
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
											form?.requestSubmit();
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
	{/if}
</div>
