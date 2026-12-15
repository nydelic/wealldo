<script lang="ts">
	import { resolve } from '$app/paths';
	import { register } from './register.remote';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
</script>

<div class="flex items-center justify-center min-h-screen p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>Register</Card.Title>
			<Card.Description>Create an account to join the household.</Card.Description>
		</Card.Header>
		<form {...register}>
			<Field.Group>
				<Card.Content class="space-y-4">
					<Field.Field>
						<Field.Label for="username">Username</Field.Label>
						<Input id="username" {...register.fields.username.as('text')} autocomplete="username" />
						{#each register.fields.username.issues() as issue, idx (idx)}
							<Field.Description class="text-xs text-destructive">
								{issue.message}
							</Field.Description>
						{/each}
					</Field.Field>
					<Field.Field>
						<Field.Label for="email">Email</Field.Label>
						<Input id="email" {...register.fields.email.as('email')} autocomplete="email" />
						{#each register.fields.email.issues() as issue, idx (idx)}
							<Field.Description class="text-xs text-destructive">
								{issue.message}
							</Field.Description>
						{/each}
					</Field.Field>
					<Field.Field>
						<Field.Label for="password">Password</Field.Label>
						<Input
							id="password"
							{...register.fields.password.as('password')}
							autocomplete="new-password"
						/>
						{#each register.fields.password.issues() as issue, idx (idx)}
							<Field.Description class="text-xs text-destructive">
								{issue.message}
							</Field.Description>
						{/each}
					</Field.Field>
				</Card.Content>
				<Card.Footer class="flex flex-col gap-4 pt-4">
					<Field.Field class="w-full">
						<Button type="submit" class="w-full">Register</Button>
					</Field.Field>
					<div class="text-sm text-center text-muted-foreground">
						Already have an account? <a
							class="text-primary underline-offset-4 hover:underline"
							href={resolve('login')}
						>
							Login
						</a>
					</div>
				</Card.Footer>
			</Field.Group>
		</form>
	</Card.Root>
</div>
