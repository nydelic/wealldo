<script lang="ts">
	import { buttonVariants } from '$lib/components/ui/button';
	import { resolve } from '$app/paths';
	import { cn } from '$lib/utils';
	import { CheckCircle2, Home, CreditCard, ArrowRight, NotebookPen } from '@lucide/svelte';
</script>

<svelte:head>
	<script
		data-name="BMC-Widget"
		data-cfasync="false"
		src="https://cdnjs.buymeacoffee.com/1.0.0/widget.prod.min.js"
		data-id="josias_r"
		data-description="Support me on Buy me a coffee!"
		data-message=""
		data-color="#FFDD00"
		data-position="Right"
		data-x_margin="18"
		data-y_margin="18"
	></script>
</svelte:head>

<div class="min-h-screen bg-background text-foreground flex flex-col font-sans">
	<!-- Navbar -->
	<header
		class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-sm supports-backdrop-filter:bg-background/60"
	>
		<div class="container mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
			<div class="flex items-center gap-2">
				<img src="/icon-512.png" alt="Wealldo Icon" class="w-8 h-8 rounded-md" />
				<span
					class="text-2xl font-bold bg-clip-text text-transparent bg-linear-to-r from-primary to-purple-600"
					>Wealldo</span
				>
			</div>
			<nav class="hidden md:flex items-center gap-6 text-sm font-medium">
				<a href="#features" class="transition-colors hover:text-primary">Features</a>
				<!-- svelte-ignore a11y_invalid_attribute -->
				<a href="#" class="transition-colors hover:text-primary">About</a>
			</nav>
			<div class="flex items-center gap-4">
				<a href={resolve('/login')} class="text-sm font-medium hover:text-primary transition-colors"
					>Login</a
				>
				<a
					href={resolve('/register')}
					class={cn(buttonVariants({ variant: 'default', size: 'sm' }), 'rounded-full px-6')}
				>
					Get Started
				</a>
			</div>
		</div>
	</header>

	<main class="flex-1">
		<!-- Hero Section -->
		<section class="relative pt-20 pb-32 overflow-hidden">
			<div class="absolute inset-0 z-0 pointer-events-none">
				<div
					class="absolute top-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px]"
				></div>
				<div
					class="absolute top-[40%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 blur-[120px]"
				></div>
			</div>

			<div class="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
				<h1
					class="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight"
				>
					Simplify organizing your home and live together in <span
						class="text-transparent bg-clip-text bg-linear-to-r from-primary to-purple-500"
						>harmony.</span
					>
				</h1>
				<p class="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
					Your ultimate chore and expense management app. Organize, track, and simplify your
					household tasks with ease.
				</p>
				<div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
					<a
						class={cn(
							buttonVariants({ variant: 'default', size: 'lg' }),
							'rounded-full px-8 h-14 text-lg shadow-lg shadow-primary/25'
						)}
						href={resolve('/register')}
					>
						Start for free <ArrowRight class="ml-2 h-5 w-5" />
					</a>
				</div>

				<!-- Hero App Showcase -->
				<div class="mt-20 mx-auto max-w-[320px] relative group">
					<div
						class="absolute -inset-4 bg-linear-to-r from-primary to-purple-600 rounded-[3.5rem] blur-2xl opacity-30 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"
					></div>
					<div
						class="relative bg-background border-12 border-zinc-900 rounded-[3rem] shadow-2xl overflow-hidden"
					>
						<img
							src="/images/showcase/chores-showcase-light.png"
							alt="Wealldo App Interface"
							class="w-full h-auto dark:hidden block"
						/>
						<img
							src="/images/showcase/chores-showcase-dark.png"
							alt="Wealldo App Interface"
							class="w-full h-auto hidden dark:block"
						/>

						<!-- Fade out bottom for effect -->
						<div
							class="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-background via-background/80 to-transparent"
						></div>
					</div>
				</div>
			</div>
		</section>

		<!-- Features Section -->
		<section id="features" class="py-24 bg-muted/30">
			<div class="container mx-auto px-4 sm:px-6 lg:px-8 space-y-32">
				<!-- Feature 1: Chores -->
				<div
					class="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 max-w-5xl mx-auto"
				>
					<div class="flex-1 max-w-xl space-y-6 text-center lg:text-left">
						<div
							class="inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold bg-primary/10 text-primary border-primary/20"
						>
							<Home class="w-4 h-4 mr-2" /> Fair & Transparent
						</div>
						<h2 class="text-4xl font-bold tracking-tight">Never argue about chores again.</h2>
						<p class="text-lg text-muted-foreground">
							Assign tasks, set schedules, and keep track of who did what. Our fair scheduling
							algorithm ensures everyone contributes their fair share to the household.
						</p>
						<ul class="space-y-4 pt-4 text-left inline-block lg:block">
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-primary shrink-0" />
								<span class="font-medium text-foreground">Recurring & Continuous Chores</span>
							</li>
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-primary shrink-0" />
								<span class="font-medium text-foreground">Fair Rotation Algorithm</span>
							</li>
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-primary shrink-0" />
								<span class="font-medium text-foreground">Points & Leaderboard System</span>
							</li>
						</ul>
					</div>
					<div class="relative w-full max-w-70 shrink-0">
						<div class="absolute -inset-4 bg-primary/10 rounded-[3rem] blur-2xl -z-10"></div>
						<img
							src="/images/showcase/chores-showcase-light.png"
							alt="Chores Management"
							class="rounded-[2.5rem] border-10 border-zinc-900 shadow-xl w-full h-auto dark:hidden block"
						/>
						<img
							src="/images/showcase/chores-showcase-dark.png"
							alt="Chores Management"
							class="rounded-[2.5rem] border-10 border-zinc-900 shadow-xl w-full h-auto hidden dark:block"
						/>
					</div>
				</div>

				<!-- Feature 2: Finances -->
				<div
					class="flex flex-col lg:flex-row-reverse items-center justify-center gap-12 lg:gap-24 max-w-5xl mx-auto"
				>
					<div class="flex-1 max-w-xl space-y-6 text-center lg:text-left">
						<div
							class="inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold bg-purple-500/10 text-purple-500 border-purple-500/20"
						>
							<CreditCard class="w-4 h-4 mr-2" /> Shared Finances
						</div>
						<h2 class="text-4xl font-bold tracking-tight">Keep track of your shared expenses.</h2>
						<p class="text-lg text-muted-foreground">
							Log expenses, manage a shared shopping list, and settle up easily. Wealldo calculates
							exactly who owes whom, so you don't have to.
						</p>
						<ul class="space-y-4 pt-4 text-left inline-block lg:block">
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-purple-500 shrink-0" />
								<span class="font-medium text-foreground">Track who paid what</span>
							</li>
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-purple-500 shrink-0" />
								<span class="font-medium text-foreground">Collaborative Shopping List</span>
							</li>
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-purple-500 shrink-0" />
								<span class="font-medium text-foreground">1-Click Settlements</span>
							</li>
						</ul>
					</div>
					<div class="relative w-full max-w-70 shrink-0">
						<div class="absolute -inset-4 bg-purple-500/10 rounded-[3rem] blur-2xl -z-10"></div>
						<img
							src="/images/showcase/expenses-showcase-light.png"
							alt="Shared Finances"
							class="rounded-[2.5rem] border-10 border-zinc-900 shadow-xl w-full h-auto dark:hidden block"
						/>
						<img
							src="/images/showcase/expenses-showcase-dark.png"
							alt="Shared Finances"
							class="rounded-[2.5rem] border-10 border-zinc-900 shadow-xl w-full h-auto hidden dark:block"
						/>
					</div>
				</div>

				<!-- Feature 3: Corkboard -->
				<div
					class="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 max-w-5xl mx-auto"
				>
					<div class="flex-1 max-w-xl space-y-6 text-center lg:text-left">
						<div
							class="inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold bg-amber-500/10 text-amber-500 border-amber-500/20"
						>
							<NotebookPen class="w-4 h-4 mr-2" /> Stay Connected
						</div>
						<h2 class="text-4xl font-bold tracking-tight">Your digital household corkboard.</h2>
						<p class="text-lg text-muted-foreground">
							Share important links, pin notes, and keep all your household information in one
							easily accessible place for everyone.
						</p>
						<ul class="space-y-4 pt-4 text-left inline-block lg:block">
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-amber-500 shrink-0" />
								<span class="font-medium text-foreground">Pinned Notes</span>
							</li>
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-amber-500 shrink-0" />
								<span class="font-medium text-foreground">Important Links</span>
							</li>
							<li class="flex items-center gap-3 text-muted-foreground">
								<CheckCircle2 class="w-6 h-6 text-amber-500 shrink-0" />
								<span class="font-medium text-foreground">Household Announcements</span>
							</li>
						</ul>
					</div>
					<div class="relative w-full max-w-70 shrink-0">
						<div class="absolute -inset-4 bg-amber-500/10 rounded-[3rem] blur-2xl -z-10"></div>
						<img
							src="/images/showcase/corkboard-showcase-light.png"
							alt="Digital Corkboard"
							class="rounded-[2.5rem] border-10 border-zinc-900 shadow-xl w-full h-auto dark:hidden block"
						/>
						<img
							src="/images/showcase/corkboard-showcase-dark.png"
							alt="Digital Corkboard"
							class="rounded-[2.5rem] border-10 border-zinc-900 shadow-xl w-full h-auto hidden dark:block"
						/>
					</div>
				</div>
			</div>
		</section>

		<!-- CTA Section -->
		<section class="py-24 relative overflow-hidden">
			<div
				class="absolute inset-0 bg-linear-to-br from-primary/10 via-background to-purple-600/10"
			></div>
			<div class="container mx-auto px-4 relative z-10 text-center max-w-3xl space-y-8">
				<h2 class="text-4xl md:text-5xl font-bold tracking-tight">
					Ready to start living in harmony?
				</h2>
				<p class="text-xl text-muted-foreground">
					Join Wealldo today and simplify your shared living experience.
				</p>
				<a
					class={cn(
						buttonVariants({ variant: 'default', size: 'lg' }),
						'rounded-full px-10 h-14 text-lg shadow-xl shadow-primary/20 mt-4'
					)}
					href={resolve('/register')}
				>
					Create your household now
				</a>
			</div>
		</section>
	</main>

	<!-- Footer -->
	<footer class="border-t bg-muted/20 py-12">
		<div class="container mx-auto px-4 sm:px-6 lg:px-8">
			<div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
				<div class="col-span-1 md:col-span-2 space-y-4">
					<div class="flex items-center gap-2">
						<img src="/icon-512.png" alt="Wealldo Icon" class="w-8 h-8 rounded-md" />
						<span
							class="text-2xl font-bold bg-clip-text text-transparent bg-linear-to-r from-primary to-purple-600"
							>Wealldo</span
						>
					</div>
					<p class="text-muted-foreground max-w-sm">
						Your ultimate chore and expense management app. Organize, track, and simplify your
						household tasks with ease.
					</p>
				</div>
				<div>
					<h3 class="font-semibold mb-4">Legal</h3>
					<ul class="space-y-3 text-sm text-muted-foreground">
						<!-- svelte-ignore a11y_invalid_attribute -->
						<li><a href="#" class="hover:text-primary transition-colors">Imprint</a></li>
						<!-- svelte-ignore a11y_invalid_attribute -->
						<li><a href="#" class="hover:text-primary transition-colors">Privacy Policy</a></li>
						<!-- svelte-ignore a11y_invalid_attribute -->
						<li><a href="#" class="hover:text-primary transition-colors">Terms of Service</a></li>
					</ul>
				</div>
				<div>
					<h3 class="font-semibold mb-4">Social</h3>
					<ul class="space-y-3 text-sm text-muted-foreground">
						<!-- svelte-ignore a11y_invalid_attribute -->
						<li><a href="#" class="hover:text-primary transition-colors">Twitter</a></li>
						<!-- svelte-ignore a11y_invalid_attribute -->
						<li><a href="#" class="hover:text-primary transition-colors">Instagram</a></li>
						<!-- svelte-ignore a11y_invalid_attribute -->
						<li><a href="#" class="hover:text-primary transition-colors">Facebook</a></li>
					</ul>
				</div>
			</div>

			<div
				class="border-t pt-8 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground"
			>
				<p>Copyright &copy; Nydelic KlG. All rights reserved.</p>
				<p class="mt-4 md:mt-0 font-medium">Made with ❤️ in Switzerland</p>
			</div>
		</div>
	</footer>
</div>
