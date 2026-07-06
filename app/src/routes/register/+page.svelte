<script lang="ts">
	import { resolve } from '$app/paths';
	import { register } from './register.remote';
</script>

<form {...register} style="padding: 2rem;">
	<label for="username">Username</label>
	<input id="username" {...register.fields.username.as('text')} />
	{#each register.fields.username.issues() as issue, idx (idx)}
		<p>{issue.message}</p>
	{/each}
	<label for="email">Email</label>
	<input id="email" {...register.fields.email.as('email')} />
	{#each register.fields.email.issues() as issue, idx (idx)}
		<p>{issue.message}</p>
	{/each}
	<label for="password">Password</label>
	<input id="password" {...register.fields.password.as('password')} />
	{#each register.fields.password.issues() as issue, idx (idx)}
		<p>{issue.message}</p>
	{/each}
	<button type="submit">Register</button>
</form>

<a href={resolve('/login')}>login</a>
