<script lang="ts">
	import {
		PUBLIC_LEGAL_EMAIL,
		PUBLIC_LEGAL_ENTITY,
		PUBLIC_UMAMI_SCRIPT_URL,
		PUBLIC_UMAMI_WEBSITE_ID
	} from '$app/env/public';

	const legalEntity = PUBLIC_LEGAL_ENTITY.trim();
	const legalEmail = PUBLIC_LEGAL_EMAIL.trim();
	const umamiEnabled =
		PUBLIC_UMAMI_SCRIPT_URL.trim().length > 0 && PUBLIC_UMAMI_WEBSITE_ID.trim().length > 0;
</script>

<svelte:head>
	<title>Privacy Policy | Wealldo</title>
</svelte:head>

<div class="container mx-auto px-4 py-12 max-w-3xl">
	<h1 class="text-4xl font-extrabold mb-8">Privacy Policy</h1>
	<p class="text-sm text-muted-foreground mb-8">Last updated: September 2026</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">1. General Information</h2>
	<p class="text-muted-foreground mb-4">
		{legalEntity || 'The operator of this Wealldo instance'} takes the protection of your personal data
		very seriously. This Privacy Policy informs you about how personal data is handled when you use this
		Wealldo website and services.
	</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">2. Data Collection and Processing</h2>
	<p class="text-muted-foreground mb-4">
		When you use Wealldo, the following data necessary for the functionality of the services is
		collected:
	</p>
	<ul class="list-disc pl-6 text-muted-foreground mb-4 space-y-2">
		<li>Account information (e.g., email address, username).</li>
		<li>Data you input into the app (chores, expenses, etc.) to synchronize across devices.</li>
		<li>
			Technical usage data (IP address, browser type, cookies) for service stability and session
			security.
		</li>
	</ul>

	<h2 class="text-2xl font-bold mt-8 mb-4">3. Use of Data</h2>
	<p class="text-muted-foreground mb-4">
		Your data is used strictly to provide the Wealldo service to you. Personal data is not sold to
		third parties and is processed in accordance with applicable data protection regulations.
	</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">4. Third-Party Services</h2>
	<p class="text-muted-foreground mb-4">
		{#if umamiEnabled}
			This Wealldo instance uses Umami Analytics to understand website traffic. Umami processes data
			anonymously and is configured to prioritize user privacy.
		{:else}
			No third-party analytics services are enabled on this Wealldo instance.
		{/if}
	</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">5. Your Rights</h2>
	<p class="text-muted-foreground mb-4">
		You have the right to request access to, correction, or deletion of your personal data at any
		time.
		{#if legalEmail}
			To exercise these rights, please contact <a
				href={`mailto:${legalEmail}`}
				class="text-primary hover:underline"
			>
				{legalEmail}
			</a>.
		{:else}
			To exercise these rights, please contact the operator of this Wealldo instance.
		{/if}
	</p>
</div>
