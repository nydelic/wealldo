<script lang="ts">
	import type { LayoutProps } from './$types';

	let { children, params }: LayoutProps = $props();
</script>

{@render children()}
