<script lang="ts">
	import NotificationsToggle from '$lib/components/nydelic-chores/notifications/NotificationsToggle.svelte';
</script>

<section class="page-card">
	<div class="copy">
		<p class="eyebrow">Settings</p>
		<h2>Notifications</h2>
		<p>Keep the reminders button here so the page stays focused and easy to scan on mobile.</p>
	</div>
	<NotificationsToggle />
</section>

<style>
	.page-card {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
		padding: 1rem;
		border-radius: 1.25rem;
		background: rgba(255, 255, 255, 0.72);
		border: 1px solid rgba(66, 54, 39, 0.1);
		box-shadow: 0 12px 28px rgba(66, 54, 39, 0.08);
	}
	.copy {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.copy h2 {
		margin: 0;
		font-size: 1.15rem;
	}
	.copy p {
		margin: 0;
		color: rgba(66, 54, 39, 0.72);
		font-size: 0.92rem;
		line-height: 1.45;
	}
	.eyebrow {
		text-transform: uppercase;
		letter-spacing: 0.14em;
		font-size: 0.68rem;
		font-weight: 700;
		color: rgba(130, 95, 49, 0.9);
	}
</style>
