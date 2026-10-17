<script lang="ts">
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import type { ComponentProps, Snippet } from 'svelte';
	import ProjectSwitcher from './project-switcher.svelte';

	let {
		ref = $bindable(null),
		children,
		currentStoreId,
		...restProps
	}: ComponentProps<typeof Sidebar.Root> & {
		children: Snippet;
		currentStoreId: string;
	} = $props();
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
					{@render children()}
				</Sidebar.Menu>
			</Sidebar.GroupContent>
		</Sidebar.Group>
	</Sidebar.Content>
	<Sidebar.Rail />
</Sidebar.Root>
