<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { buttonVariants } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { cn } from '#lib/utils.js';
</script>

<div class="flex min-h-screen items-center justify-center p-4">
	<Card.Root class="w-full max-w-sm">
		<Card.Header>
			<Card.Title>{page.status}</Card.Title>
			<Card.Description>
				{page.error?.message || 'Unknown error'}
			</Card.Description>
		</Card.Header>
		<Card.Content>
			<p>We couldn't find the page you're looking for, or an error occurred.</p>
		</Card.Content>
		<Card.Footer class="flex flex-col gap-4">
			<a
				class={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'w-full')}
				href={resolve('/')}
			>
				Return to Homepage
			</a>
			<a
				class={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'w-full')}
				href={resolve('login')}
			>
				Go to Login
			</a>
		</Card.Footer>
	</Card.Root>
</div>
