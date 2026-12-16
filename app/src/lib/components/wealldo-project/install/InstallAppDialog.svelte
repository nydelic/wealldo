<script lang="ts">
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { onMount } from 'svelte';
	import Apple from '@lucide/svelte/icons/apple';
	import Bot from '@lucide/svelte/icons/bot';
	import Grid2x2 from '@lucide/svelte/icons/grid-2x2';
	import Smartphone from '@lucide/svelte/icons/smartphone';
	import Share from '@lucide/svelte/icons/share';
	import SquarePlus from '@lucide/svelte/icons/square-plus';
	import Button from '#lib/components/ui/button/button.svelte';

	let { open = $bindable(false), onDismiss }: { open: boolean; onDismiss: () => void } = $props();

	let detectedOS = $state<'ios' | 'android' | 'mac' | 'windows'>('ios');

	onMount(() => {
		const userAgent = window.navigator.userAgent.toLowerCase();
		if (/iphone|ipad|ipod/.test(userAgent)) {
			detectedOS = 'ios';
		} else if (/android/.test(userAgent)) {
			detectedOS = 'android';
		} else if (/macintosh|mac os x/.test(userAgent)) {
			detectedOS = 'mac';
		} else if (/windows/.test(userAgent)) {
			detectedOS = 'windows';
		}
	});
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="sm:max-w-106.25">
		<Dialog.Header>
			<Dialog.Title>Install App</Dialog.Title>
			<Dialog.Description>
				Add Wealldo to your homescreen for a better, native experience!
			</Dialog.Description>
		</Dialog.Header>

		<Tabs.Root
			value={detectedOS}
			onValueChange={(v) => (detectedOS = v as typeof detectedOS)}
			class="w-full"
		>
			<Tabs.List class="grid w-full grid-cols-4">
				<Tabs.Trigger value="ios" title="iOS">
					<Smartphone class="w-4 h-4 mr-1" />
					<span class="sr-only">iOS</span>
				</Tabs.Trigger>
				<Tabs.Trigger value="android" title="Android">
					<Bot class="w-4 h-4 mr-1" />
					<span class="sr-only">Android</span>
				</Tabs.Trigger>
				<Tabs.Trigger value="mac" title="macOS">
					<Apple class="w-4 h-4 mr-1" />
					<span class="sr-only">macOS</span>
				</Tabs.Trigger>
				<Tabs.Trigger value="windows" title="Windows">
					<Grid2x2 class="w-4 h-4 mr-1" />
					<span class="sr-only">Windows</span>
				</Tabs.Trigger>
			</Tabs.List>

			<Tabs.Content value="ios" class="space-y-4 pt-4">
				<h3 class="font-medium text-sm">Install on iPhone or iPad</h3>
				<ol class="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
					<li>
						Tap the <Share class="inline w-4 h-4 mx-1" /> <strong>Share</strong> button at the bottom
						of Safari.
					</li>
					<li>
						Scroll down and tap <SquarePlus class="inline w-4 h-4 mx-1" />
						<strong>Add to Home Screen</strong>.
					</li>
					<li>Tap <strong>Add</strong> in the top right corner.</li>
				</ol>
			</Tabs.Content>

			<Tabs.Content value="android" class="space-y-4 pt-4">
				<h3 class="font-medium text-sm">Install on Android</h3>
				<ol class="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
					<li>Tap the <strong>Menu</strong> icon (3 dots) in the top right of Chrome.</li>
					<li>
						Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.
					</li>
					<li>Follow the on-screen instructions to add it to your homescreen.</li>
				</ol>
			</Tabs.Content>

			<Tabs.Content value="mac" class="space-y-4 pt-4">
				<h3 class="font-medium text-sm">Install on macOS (Safari / Chrome)</h3>
				<ol class="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
					<li>
						<strong>Safari:</strong> Click <strong>File</strong> in the top menu bar, then select
						<strong>Add to Dock</strong>.
					</li>
					<li>
						<strong>Chrome:</strong> Click the install icon (a screen with a down arrow) on the
						right side of the address bar, or click the 3-dot menu and select
						<strong>Install Wealldo</strong>.
					</li>
				</ol>
			</Tabs.Content>

			<Tabs.Content value="windows" class="space-y-4 pt-4">
				<h3 class="font-medium text-sm">Install on Windows (Chrome / Edge)</h3>
				<ol class="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
					<li>Look at the right side of your browser's address bar.</li>
					<li>
						Click the <strong>Install app</strong> icon (it looks like a screen with a down arrow).
					</li>
					<li>
						Alternatively, open the browser menu (3 dots) and select <strong>
							Install Wealldo
						</strong>.
					</li>
				</ol>
			</Tabs.Content>
		</Tabs.Root>
		<Dialog.Footer>
			<Button
				variant="destructive"
				onclick={() => {
					const confirm = window.confirm(
						'The instrunctions will not be shown again. Do you want to hide them?'
					);
					if (confirm) {
						onDismiss();
					}
				}}
				class="block"
			>
				Hide install instructions
			</Button>
			<Button variant="default" onclick={() => (open = false)} class="block">Close</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
