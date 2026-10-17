<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { confirmReset } from './confirmReset.remote';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Card from '#lib/components/ui/card/index.js';

	const token = $derived(page.url.searchParams.get('token'));
	const isSuccess = $derived(page.url.searchParams.get('success') === 'true');

	$effect(() => {
		if (token) {
			confirmReset.fields.token.set(token);
		}
	});
</script>

<div class="flex items-center justify-center min-h-screen p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>Choose New Password</Card.Title>
			<Card.Description>Enter your new password below.</Card.Description>
		</Card.Header>
		{#if !token && !isSuccess}
			<Card.Content>
				<p class="text-sm text-destructive text-center">
					Invalid or missing reset token. Please request a new password reset link.
				</p>
			</Card.Content>
			<Card.Footer>
				<a class="w-full flex items-center justify-center" href={resolve('reset-password')}
					><Button variant="outline" class="w-full">Request Reset Link</Button></a
				>
			</Card.Footer>
		{:else if isSuccess}
			<Card.Content>
				<p class="text-sm text-muted-foreground text-center">
					Your password has been successfully reset.
				</p>
			</Card.Content>
			<Card.Footer>
				<a class="w-full flex items-center justify-center" href={resolve('login')}
					><Button variant="default" class="w-full">Login Now</Button></a
				>
			</Card.Footer>
		{:else}
			<form {...confirmReset}>
				<input type="hidden" {...confirmReset.fields.token.as('text')} />
				<Field.Group>
					<Card.Content class="space-y-4">
						<Field.Field>
							<Field.Label for="newPassword">New Password</Field.Label>
							<Input
								id="newPassword"
								{...confirmReset.fields.newPassword.as('password')}
								required
								minlength={8}
							/>
							{#each confirmReset.fields.newPassword.issues() as issue, idx (idx)}
								<Field.Description class="text-xs text-destructive">
									{issue.message}
								</Field.Description>
							{/each}
						</Field.Field>
						{#each confirmReset.fields.token.issues() as issue, idx (idx)}
							<p class="text-xs text-destructive">{issue.message}</p>
						{/each}
					</Card.Content>
					<Card.Footer class="flex flex-col gap-4 pt-4">
						<Field.Field class="w-full">
							<Button type="submit" class="w-full">Reset Password</Button>
						</Field.Field>
					</Card.Footer>
				</Field.Group>
			</form>
		{/if}
	</Card.Root>
</div>
