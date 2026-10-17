<script lang="ts">
	import { resolve } from '$app/paths';
	import { login } from './login.remote';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Separator } from '#lib/components/ui/separator/index.js';
	import { onMount } from 'svelte';
	import { useNotifications } from '#lib/components/notifications/notification.svelte.js';
	import { TEST_USERS } from '$shared/testing/mockUsers';

	const push = useNotifications();

	let pushEndpoint = $state('');
	let pushP256dh = $state('');
	let pushAuth = $state('');

	onMount(async () => {
		await push.init();
		if (push.isSubscribed && push.subscription) {
			const raw = push.subscription.toJSON();
			if (raw) {
				pushEndpoint = raw.endpoint || '';
				pushP256dh = raw.keys?.p256dh || '';
				pushAuth = raw.keys?.auth || '';
			}
		}
	});
</script>

<div class="flex items-center justify-center min-h-screen p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>Login</Card.Title>
			<Card.Description>Enter your credentials to access your chores.</Card.Description>
		</Card.Header>
		<form {...login}>
			<input type="hidden" name="pushEndpoint" value={pushEndpoint} />
			<input type="hidden" name="pushP256dh" value={pushP256dh} />
			<input type="hidden" name="pushAuth" value={pushAuth} />
			<Field.Group>
				<Card.Content class="space-y-4">
					<Field.Field>
						<Field.Label for="usernameEmail">Username or email</Field.Label>
						<Input
							id="usernameEmail"
							{...login.fields.usernameEmail.as('text')}
							autocomplete="username"
						/>
						{#each login.fields.usernameEmail.issues() as issue, idx (idx)}
							<Field.Description class="text-xs text-destructive">{issue.message}</Field.Description
							>
						{/each}
					</Field.Field>
					<Field.Field>
						<div class="flex items-center">
							<Field.Label for="password">Password</Field.Label>
							<a
								href={resolve('reset-password')}
								class="text-primary ml-auto underline-offset-4 hover:underline"
							>
								Forgot your password?
							</a>
						</div>
						<Input
							id="password"
							{...login.fields.password.as('password')}
							autocomplete="current-password"
						/>
						{#each login.fields.password.issues() as issue, idx (idx)}
							<Field.Description class="text-xs text-destructive">{issue.message}</Field.Description
							>
						{/each}
					</Field.Field>
				</Card.Content>
				<Card.Footer class="flex flex-col gap-4 pt-4">
					<Field.Field class="w-full">
						<Button type="submit" class="w-full">Login</Button>
					</Field.Field>
					<div class="text-sm text-muted-foreground text-center">
						Don't have an account? <a
							class="text-primary underline-offset-4 hover:underline"
							href={resolve('register')}>Register</a
						>
					</div>

					{#if import.meta.env.DEV}
						<Separator class="my-4" />
						<div class="w-full">
							<p class="text-xs text-muted-foreground mb-3 text-center">Dummy users for testing:</p>
							<div class="flex flex-col gap-2">
								{#each Object.values(TEST_USERS) as user (user.id)}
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
			</Field.Group>
		</form>
	</Card.Root>
</div>
