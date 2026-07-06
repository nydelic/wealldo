<script lang="ts">
	import { resolve } from '$app/paths';
	import { login } from './login.remote';

	const redirectLink = resolve('/');
</script>

{#if login.result?.success}
	<h1>Logged in</h1>
	<p>Successfully logged in!</p>
	<p>
		<a href={redirectLink}>Go to home</a>
	</p>
{:else}
	<form {...login} style="padding: 2rem;">
		<div>
			<div>
				<label for="usernameEmail">Username or email</label>
				<input id="usernameEmail" {...login.fields.usernameEmail.as('text')} />
				{#each login.fields.usernameEmail.issues() as issue, idx (idx)}
					<p>{issue.message}</p>
				{/each}
			</div>
			<div>
				<label for="password">Password</label>
				<input id="password" {...login.fields.password.as('password')} />
				{#each login.fields.password.issues() as issue, idx (idx)}
					<p>{issue.message}</p>
				{/each}
			</div>
		</div>
		<button type="submit">Login</button>
		{#if import.meta.env.DEV}
			{@const dummyUsers = [
				{ username: 'playwright_user_1', password: '4%P&3wvcN9@b&#Mq' },
				{ username: 'playwright_user_2', password: 'zPGPC!Zm$tV&wx2#' },
				{ username: 'playwright_user_3', password: '6pEks!EW$9alSQ8o' },
				{ username: 'playwright_user_4', password: 'sM9L*mZ8LVMXoh7I' }
			]}
			<p>Dummy users for testing:</p>
			<ul>
				{#each dummyUsers as user (user.username)}
					<li>
						<button
							onclick={() => {
								login.fields.usernameEmail.set(user.username);
								login.fields.password.set(user.password);
								// submit
								const form = document.querySelector('form');
								form?.requestSubmit();
							}}
						>
							{user.username}
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</form>
	<a href={resolve('/register')}>register</a>
{/if}
