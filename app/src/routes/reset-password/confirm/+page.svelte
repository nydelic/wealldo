<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import * as Field from '$lib/components/ui/field';
	import * as Card from '$lib/components/ui/card';

	let newPassword = $state('');
	let status = $state<'idle' | 'loading' | 'success' | 'error'>('idle');
	let errorMessage = $state('');

	const token = $derived(page.url.searchParams.get('token'));

	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		if (!newPassword || !token) return;

		status = 'loading';
		try {
			const res = await fetch('/api/auth/reset-password', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ token, newPassword })
			});
			if (res.ok) {
				status = 'success';
			} else {
				const data = await res.json().catch(() => ({}));
				errorMessage = data.message || 'Failed to reset password';
				status = 'error';
			}
		} catch {
			errorMessage = 'Network error';
			status = 'error';
		}
	}
</script>

<div class="flex items-center justify-center min-h-screen p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>Choose New Password</Card.Title>
			<Card.Description>Enter your new password below.</Card.Description>
		</Card.Header>
		{#if !token}
			<Card.Content>
				<p class="text-sm text-destructive text-center">
					Invalid or missing reset token. Please request a new password reset link.
				</p>
			</Card.Content>
			<Card.Footer>
				<a class="w-full flex items-center justify-center" href={resolve('/reset-password')}>
					<Button variant="outline" class="w-full">Request Reset Link</Button>
				</a>
			</Card.Footer>
		{:else if status === 'success'}
			<Card.Content>
				<p class="text-sm text-muted-foreground text-center">
					Your password has been successfully reset.
				</p>
			</Card.Content>
			<Card.Footer>
				<a class="w-full flex items-center justify-center" href={resolve('/login')}>
					<Button variant="default" class="w-full">Login Now</Button>
				</a>
			</Card.Footer>
		{:else}
			<form onsubmit={handleSubmit}>
				<Field.Group>
					<Card.Content class="space-y-4">
						<Field.Field>
							<Field.Label for="password">New Password</Field.Label>
							<Input
								id="password"
								type="password"
								bind:value={newPassword}
								required
								minlength={8}
							/>
						</Field.Field>
						{#if status === 'error'}
							<p class="text-xs text-destructive">{errorMessage}</p>
						{/if}
					</Card.Content>
					<Card.Footer class="flex flex-col gap-4 pt-4">
						<Button type="submit" class="w-full" disabled={status === 'loading'}>
							{status === 'loading' ? 'Resetting...' : 'Reset Password'}
						</Button>
					</Card.Footer>
				</Field.Group>
			</form>
		{/if}
	</Card.Root>
</div>
