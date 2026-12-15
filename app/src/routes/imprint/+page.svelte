<script lang="ts">
	import { PUBLIC_LEGAL_ADDRESS, PUBLIC_LEGAL_EMAIL, PUBLIC_LEGAL_ENTITY } from '$app/env/public';
	import { hasImprintConfig, parseAddressLines } from '#lib/utils/publicConfig.js';

	const legalEntity = PUBLIC_LEGAL_ENTITY.trim();
	const addressLines = parseAddressLines(PUBLIC_LEGAL_ADDRESS);
	const legalEmail = PUBLIC_LEGAL_EMAIL.trim();
	const isConfigured = hasImprintConfig({
		entity: legalEntity,
		address: PUBLIC_LEGAL_ADDRESS,
		email: legalEmail
	});
</script>

<svelte:head>
	<title>Imprint | Wealldo</title>
</svelte:head>

<div class="container mx-auto px-4 py-12 max-w-3xl">
	<h1 class="text-4xl font-extrabold mb-8">Imprint</h1>

	{#if isConfigured}
		{#if legalEntity || addressLines.length > 0}
			<h2 class="text-2xl font-bold mt-8 mb-4">Responsible for Content</h2>
			<p class="text-muted-foreground mb-4">
				{#if legalEntity}
					<strong>{legalEntity}</strong>{#if addressLines.length > 0}<br />{/if}
				{/if}
				{#each addressLines as line, idx (idx)}
					{line}{#if idx < addressLines.length - 1}<br />{/if}
				{/each}
			</p>
		{/if}

		{#if legalEmail}
			<h2 class="text-2xl font-bold mt-8 mb-4">Contact</h2>
			<p class="text-muted-foreground mb-4">
				Email: <a href={`mailto:${legalEmail}`} class="text-primary hover:underline">
					{legalEmail}
				</a>
			</p>
		{/if}

		<h2 class="text-2xl font-bold mt-8 mb-4">Disclaimer</h2>
		<p class="text-muted-foreground mb-4">
			The operator reserves the right not to be responsible for the topicality, correctness,
			completeness or quality of the information provided. Liability claims regarding damage caused
			by the use of any information provided, including any kind of information which is incomplete
			or incorrect, will therefore be rejected.
		</p>
	{:else}
		<p class="text-muted-foreground mb-4">
			This Wealldo instance is self-hosted. No operator imprint details have been configured.
		</p>
	{/if}
</div>
