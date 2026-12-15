<script lang="ts">
	import { PUBLIC_LEGAL_ENTITY, PUBLIC_LEGAL_JURISDICTION } from '$app/env/public';

	const legalEntity = PUBLIC_LEGAL_ENTITY.trim();
	const legalJurisdiction = PUBLIC_LEGAL_JURISDICTION.trim();
</script>

<svelte:head>
	<title>Terms of Service | Wealldo</title>
</svelte:head>

<div class="container mx-auto px-4 py-12 max-w-3xl">
	<h1 class="text-4xl font-extrabold mb-8">Terms of Service</h1>
	<p class="text-sm text-muted-foreground mb-8">Last updated: September 2026</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">1. Acceptance of Terms</h2>
	<p class="text-muted-foreground mb-4">
		By accessing and using Wealldo, you accept and agree to be bound by the terms and provision of
		this agreement. If you do not agree to abide by these terms, please do not use this service.
	</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">2. Description of Service</h2>
	<p class="text-muted-foreground mb-4">
		Wealldo is a service{legalEntity ? ` provided by ${legalEntity}` : ''} that helps users manage chores,
		expenses, and related group activities. The service is provided "as is" and "as available", without
		any warranties of any kind.
	</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">3. User Responsibilities</h2>
	<p class="text-muted-foreground mb-4">
		You are responsible for maintaining the confidentiality of your account and password. You agree
		to accept responsibility for all activities that occur under your account. You must not use the
		service for any illegal or unauthorized purpose.
	</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">4. Limitation of Liability</h2>
	<p class="text-muted-foreground mb-4">
		{legalEntity || 'The operator of this Wealldo instance'} shall not be liable for any direct, indirect,
		incidental, special, or consequential damages resulting from the use or inability to use the service,
		including data loss or service interruptions.
	</p>

	<h2 class="text-2xl font-bold mt-8 mb-4">5. Modifications to Service</h2>
	<p class="text-muted-foreground mb-4">
		The right is reserved to modify or discontinue, temporarily or permanently, the service with or
		without notice.
	</p>

	{#if legalJurisdiction}
		<h2 class="text-2xl font-bold mt-8 mb-4">6. Governing Law</h2>
		<p class="text-muted-foreground mb-4">
			These terms shall be governed and construed in accordance with the laws of {legalJurisdiction},
			without regard to its conflict of law provisions.
		</p>
	{/if}
</div>
