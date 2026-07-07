<script lang="ts">
	import { resolve } from '$app/paths';
	import { register } from './register.remote';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import * as Card from '$lib/components/ui/card';
</script>

<div class="flex items-center justify-center min-h-screen p-4 bg-muted/40">
	<Card.Root class="w-full max-w-sm shadow-lg">
		<Card.Header class="space-y-1">
			<Card.Title class="text-2xl font-bold">Register</Card.Title>
			<Card.Description>Create an account to join the household.</Card.Description>
		</Card.Header>
		<form {...register}>
			<Card.Content class="space-y-4">
				<div class="space-y-2">
					<Label for="username">Username</Label>
					<Input id="username" {...register.fields.username.as('text')} />
					{#each register.fields.username.issues() as issue, idx (idx)}
						<p class="text-[0.8rem] font-medium text-destructive">{issue.message}</p>
					{/each}
				</div>
				<div class="space-y-2">
					<Label for="email">Email</Label>
					<Input id="email" {...register.fields.email.as('email')} />
					{#each register.fields.email.issues() as issue, idx (idx)}
						<p class="text-[0.8rem] font-medium text-destructive">{issue.message}</p>
					{/each}
				</div>
				<div class="space-y-2">
					<Label for="password">Password</Label>
					<Input id="password" {...register.fields.password.as('password')} />
					{#each register.fields.password.issues() as issue, idx (idx)}
						<p class="text-[0.8rem] font-medium text-destructive">{issue.message}</p>
					{/each}
				</div>
			</Card.Content>
			<Card.Footer class="flex flex-col gap-4 pt-4">
				<Button type="submit" class="w-full">Register</Button>
				<div class="text-sm text-muted-foreground text-center">
					Already have an account? <a
						href={resolve('/login')}
						class="text-primary hover:underline underline-offset-4">Login</a
					>
				</div>
			</Card.Footer>
		</form>
	</Card.Root>
</div>
