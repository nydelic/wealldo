<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import * as Field from '$lib/components/ui/field';
	import * as Card from '$lib/components/ui/card';
	
	let email = $state('');
	let status = $state<'idle' | 'loading' | 'success' | 'error'>('idle');
	let errorMessage = $state('');

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!email) return;

		status = 'loading';
		try {
			const res = await fetch('/api/auth/request-password-reset', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email })
			});
			if (res.ok) {
				status = 'success';
			} else {
				const data = await res.json().catch(() => ({}));
				errorMessage = data.message || 'Failed to request password reset';
				status = 'error';
			}
		} catch (err) {
			errorMessage = 'Network error';
			status = 'error';
		}
	}
</script>

<div class="flex items-center justify-center min-h-screen p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>Reset Password</Card.Title>
			<Card.Description>Enter your email to receive a password reset link.</Card.Description>
		</Card.Header>
		{#if status === 'success'}
			<Card.Content>
				<p class="text-sm text-muted-foreground text-center">
					If an account exists with that email, a password reset link has been sent. Please check your inbox.
				</p>
			</Card.Content>
			<Card.Footer>
				<a class="w-full flex items-center justify-center" href={resolve('/login')}>
					<Button variant="outline" class="w-full">
						Back to Login
					</Button>
				</a>
			</Card.Footer>
		{:else}
			<form onsubmit={handleSubmit}>
				<Field.Group>
					<Card.Content class="space-y-4">
						<Field.Field>
							<Field.Label for="email">Email</Field.Label>
							<Input id="email" type="email" bind:value={email} required />
						</Field.Field>
						{#if status === 'error'}
							<p class="text-xs text-destructive">{errorMessage}</p>
						{/if}
					</Card.Content>
					<Card.Footer class="flex flex-col gap-4 pt-4">
						<Button type="submit" class="w-full" disabled={status === 'loading'}>
							{status === 'loading' ? 'Sending...' : 'Send Reset Link'}
						</Button>
						<div class="text-sm text-muted-foreground text-center">
							Remembered your password? <a
								class="text-primary underline-offset-4 hover:underline"
								href={resolve('/login')}>Login</a
							>
						</div>
					</Card.Footer>
				</Field.Group>
			</form>
		{/if}
	</Card.Root>
</div>
