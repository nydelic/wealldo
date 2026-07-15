<script lang="ts">
	import { buttonVariants } from '$lib/components/ui/button';
	import { resolve } from '$app/paths';
	import { cn } from '$lib/utils';
</script>

<div
	class="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-background via-background to-muted/50"
>
	<div class="max-w-3xl z-10 space-y-8">
		<h1
			class="text-6xl md:text-7xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-linear-to-br from-primary via-primary to-purple-600 drop-shadow-sm pb-2"
		>
			Wealldo
		</h1>
		<p class="text-xl md:text-2xl text-muted-foreground max-w-150 mx-auto leading-relaxed">
			Your ultimate chore and expense management app. Organize, track, and simplify your household
			tasks with ease.
		</p>
		<div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8">
			<a class={cn(buttonVariants({ variant: 'default', size: 'lg' }))} href={resolve('/login')}>
				Login
			</a>
			<a class={cn(buttonVariants({ variant: 'outline', size: 'lg' }))} href={resolve('/register')}>
				Register
			</a>
		</div>
	</div>

	<div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
		<div
			class="absolute top-[-25%] right-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-3xl"
		></div>
		<div
			class="absolute top-[60%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/5 blur-3xl"
		></div>
	</div>
</div>
