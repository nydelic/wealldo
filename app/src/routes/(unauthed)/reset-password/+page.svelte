<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { requestReset } from './requestReset.remote';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Card from '#lib/components/ui/card/index.js';

	const isSuccess = $derived(page.url.searchParams.get('success') === 'true');
</script>

<div class="flex items-center justify-center min-h-screen p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>Reset Password</Card.Title>
			<Card.Description>Enter your email to receive a password reset link.</Card.Description>
		</Card.Header>
		{#if isSuccess}
			<Card.Content>
				<p class="text-sm text-muted-foreground text-center">
					If an account exists with that email, a password reset link has been sent. Please check
					your inbox.
				</p>
			</Card.Content>
			<Card.Footer>
				<a class="w-full flex items-center justify-center" href={resolve('login')}>
					<Button variant="outline" class="w-full">Back to Login</Button>
				</a>
			</Card.Footer>
		{:else}
			<form {...requestReset}>
				<Field.Group>
					<Card.Content class="space-y-4">
						<Field.Field>
							<Field.Label for="email">Email</Field.Label>
							<Input id="email" {...requestReset.fields.email.as('email')} required />
							{#each requestReset.fields.email.issues() as issue, idx (idx)}
								<Field.Description class="text-xs text-destructive">
									{issue.message}
								</Field.Description>
							{/each}
						</Field.Field>
					</Card.Content>
					<Card.Footer class="flex flex-col gap-4 pt-4">
						<Field.Field class="w-full">
							<Button type="submit" class="w-full">Send Reset Link</Button>
						</Field.Field>
						<div class="text-sm text-muted-foreground text-center">
							Remembered your password? <a
								class="text-primary underline-offset-4 hover:underline"
								href={resolve('login')}
							>
								Login
							</a>
						</div>
					</Card.Footer>
				</Field.Group>
			</form>
		{/if}
	</Card.Root>
</div>
