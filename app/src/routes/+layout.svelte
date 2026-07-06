<script lang="ts">
	import './styles.css';
	import 'sanitize.css';
	import 'sanitize.css/forms.css';
	import 'sanitize.css/typography.css';
	import type { LayoutProps } from './$types';
	import { logout } from './logout.remote';
	import { getLoggedInUser } from '$lib/queries/user.remote';

	let { children }: LayoutProps = $props();
</script>

{@render children()}

<svelte:boundary>
	{@const user = await getLoggedInUser()}
	{#snippet failed()}
		<p>Error loading logged in user</p>
	{/snippet}
	{#if user}
		{#if import.meta.env.DEV}
			<form {...logout} style="position: fixed; z-index: 20; bottom: 0.5rem; left: 0.5rem;">
				<button
					aria-label="Logout"
					style="border: none; border-radius: 0.25rem; background: lightgray; padding: 0.5rem; font-size: 0.75rem; padding-right: 0.2rem;"
					type="submit">&larr;&#65341;</button
				>
			</form>
		{/if}
		<div style="display: none;" data-testid="user-id">{user.id}</div>
	{/if}
</svelte:boundary>
