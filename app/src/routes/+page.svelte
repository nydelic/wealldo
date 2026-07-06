<script lang="ts">
	import { resolve } from '$app/paths';
	import Spinner from '$lib/components/Spinner.svelte';
	import { getLoggedInUser } from '$lib/queries/user.remote';
	import { getActiveStores } from './activeStores.remote';
</script>

<svelte:boundary>
	{@const user = await getLoggedInUser()}
	{#snippet pending()}
		<Spinner />
	{/snippet}
	{#snippet failed()}
		<p>Error loading logged in user</p>
	{/snippet}
	{#if user}
		<h1>Welcome {user.username}</h1>
		<ul>
			<li>
				<a href={resolve('/nydelic-chores')}>Chores</a>
			</li>
		</ul>
		<svelte:boundary>
			{@const activeStores = await getActiveStores()}
			{#if activeStores.length}
				<h2>Active stores</h2>
				<ul>
					{#each activeStores as store (store.storeId)}
						<li>
							<a href={resolve(`/${store.storeTypeId}/[store_id]`, { store_id: store.storeId })}
								>{store.storeTypeId}:{store.storeId}</a
							>
						</li>
					{/each}
				</ul>
			{:else}
				<p>No active stores</p>
			{/if}
			{#snippet pending()}
				<Spinner />
			{/snippet}
			{#snippet failed()}
				<p>Error loading active stores</p>
			{/snippet}
		</svelte:boundary>
	{:else}
		<h1>Home</h1>
		<a href={resolve('/login')}>Login</a> or <a href={resolve('/register')}>register</a> please :)
	{/if}
</svelte:boundary>
