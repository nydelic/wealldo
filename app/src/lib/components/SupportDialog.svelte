<script lang="ts">
	import { browser } from '$app/env';
	import { onMount } from 'svelte';
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import BuyMeACoffeeButton from '#lib/components/BuyMeACoffeeButton.svelte';
	import Heart from '@lucide/svelte/icons/heart';

	let open = $state(false);

	const STORAGE_KEY = 'wealldo_support_timestamp';
	const NEVER_SHOW_KEY = 'wealldo_support_never_show';
	const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

	onMount(() => {
		if (!browser) return;

		const neverShow = localStorage.getItem(NEVER_SHOW_KEY) === 'true';
		if (neverShow) return;

		const timestampStr = localStorage.getItem(STORAGE_KEY);

		if (!timestampStr) {
			// First visit for this user device, set the timestamp
			localStorage.setItem(STORAGE_KEY, Date.now().toString());
		} else {
			const timestamp = parseInt(timestampStr, 10);
			if (!isNaN(timestamp) && Date.now() - timestamp >= SEVEN_DAYS_MS) {
				// Wait a few seconds before showing to not interrupt immediately on page load
				setTimeout(() => {
					open = true;
				}, 2000);
			}
		}
	});

	function handleNeverShow() {
		localStorage.setItem(NEVER_SHOW_KEY, 'true');
		open = false;
	}

	function handleRemindLater() {
		localStorage.setItem(STORAGE_KEY, Date.now().toString());
		open = false;
	}

	function handleDonateClick() {
		localStorage.setItem(NEVER_SHOW_KEY, 'true');
		open = false;
	}
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title class="flex items-center gap-2">
				<Heart class="w-5 h-5 text-red-500 fill-red-500" />
				Support Wealldo
			</AlertDialog.Title>
			<AlertDialog.Description>
				You've been using Wealldo for a while now! If this app helps you and your flatmates live in
				harmony, consider buying me a coffee to support its ongoing development.
			</AlertDialog.Description>
		</AlertDialog.Header>

		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->

		<div class="py-6 flex justify-center" onclick={handleDonateClick}><BuyMeACoffeeButton /></div>

		<AlertDialog.Footer class="sm:justify-between flex-col sm:flex-row gap-2">
			<Button
				variant="ghost"
				onclick={handleNeverShow}
				class="sm:order-1 order-3 text-muted-foreground"
			>
				Never show again
			</Button>

			<div class="flex flex-col sm:flex-row gap-2 sm:order-2 order-1 w-full sm:w-auto">
				<Button variant="outline" onclick={handleRemindLater} class="w-full sm:w-auto">
					Remind me later
				</Button>
			</div>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
