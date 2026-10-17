<script lang="ts">
	import { adminLogin } from './login.remote';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
</script>

<div class="flex items-center justify-center min-h-screen p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>Admin Login</Card.Title>
			<Card.Description>Enter the admin password.</Card.Description>
		</Card.Header>
		<form {...adminLogin}>
			<Field.Group>
				<Card.Content class="space-y-4">
					<Field.Field>
						<Field.Label for="password">Password</Field.Label>
						<Input
							id="password"
							{...adminLogin.fields.password.as('password')}
							autocomplete="current-password"
						/>
						{#each adminLogin.fields.password.issues() as issue, idx (idx)}
							<Field.Description class="text-xs text-destructive">
								{issue.message}
							</Field.Description>
						{/each}
					</Field.Field>
				</Card.Content>
				<Card.Footer>
					<Field.Field class="w-full">
						<Button type="submit" class="w-full">Login</Button>
					</Field.Field>
				</Card.Footer>
			</Field.Group>
		</form>
	</Card.Root>
</div>
