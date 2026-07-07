<script lang="ts">
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import type { ComponentProps } from 'svelte';
	import ProjectSwitcher from './project-switcher.svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	let {
		ref = $bindable(null),
		navItems,
		currentStoreId,
		...restProps
	}: ComponentProps<typeof Sidebar.Root> & {
		navItems: Array<{ path: string; label: string; icon: any }>;
		currentStoreId: string;
	} = $props();

	function isActive(href: string) {
		return page.url.pathname === href;
	}
</script>

<Sidebar.Root {...restProps} bind:ref>
	<Sidebar.Header>
		<ProjectSwitcher {currentStoreId} />
	</Sidebar.Header>
	<Sidebar.Content>
		<Sidebar.Group>
			<Sidebar.GroupLabel>Navigation</Sidebar.GroupLabel>
			<Sidebar.GroupContent>
				<Sidebar.Menu>
					{#each navItems as item (item.path)}
						{@const href = resolve(item.path as any, { store_id: currentStoreId })}
						<Sidebar.MenuItem>
							<Sidebar.MenuButton isActive={isActive(href)}>
								{#snippet child({ props })}
									<a {href} {...props}>
										<item.icon class="w-5 h-5" />
										<span>{item.label}</span>
									</a>
								{/snippet}
							</Sidebar.MenuButton>
						</Sidebar.MenuItem>
					{/each}
				</Sidebar.Menu>
			</Sidebar.GroupContent>
		</Sidebar.Group>
	</Sidebar.Content>
	<Sidebar.Rail />
</Sidebar.Root>
