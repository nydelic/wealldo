<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
</script>

<div class="flex items-center justify-center min-h-screen p-4 bg-muted/40">
	<Card.Root class="w-full max-w-sm shadow-lg text-center">
		<Card.Header class="space-y-1">
			<Card.Title class="text-4xl font-bold">{page.status}</Card.Title>
			<Card.Description class="text-lg mt-2">
				{page.error?.message || 'Unknown error'}
			</Card.Description>
		</Card.Header>
		<Card.Content>
			<p class="text-sm text-muted-foreground">
				We couldn't find the page you're looking for, or an error occurred.
			</p>
		</Card.Content>
		<Card.Footer class="flex flex-col gap-4">
			<Button href={resolve('/')} class="w-full">Return to Homepage</Button>
			<Button href={resolve('/login')} variant="outline" class="w-full">Go to Login</Button>
		</Card.Footer>
	</Card.Root>
</div>
