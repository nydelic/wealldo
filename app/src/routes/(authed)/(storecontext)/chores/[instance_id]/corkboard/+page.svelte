<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { getStoreCtx } from '$lib/context/nydelic-chores/storeContext';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Textarea } from '$lib/components/ui/textarea';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import Separator from '$lib/components/ui/separator/separator.svelte';
	import { Plus, Trash2, Edit2, Check } from '@lucide/svelte';

	import { emitChoreMove } from '$lib/components/nydelic-chores/chores';

	const storeCtx = getStoreCtx();
	const storeState = $derived(storeCtx.obfuscatedState());

	let notes = $derived(Object.values(storeState.corkboardNotes || {}));
	let links = $derived(Object.values(storeState.corkboardLinks || {}));

	let editMode = $state(false);

	let newNoteContent = $state('');

	// Link form
	let editingLinkId = $state<string | null>(null);
	let newLinkTitle = $state('');
	let newLinkUrl = $state('');
	let newLinkColor = $state('#3b82f6');

	function addNote() {
		if (!newNoteContent.trim()) return;
		emitChoreMove(storeCtx, {
			id: 'add-corkboard-note',
			data: { content: newNoteContent.trim() }
		});
		newNoteContent = '';
	}

	function updateNote(noteId: string, event: Event) {
		const target = event.target as HTMLTextAreaElement;
		emitChoreMove(storeCtx, {
			id: 'update-corkboard-note',
			data: { noteId, patch: { content: target.value } }
		});
	}

	function deleteNote(noteId: string) {
		emitChoreMove(storeCtx, {
			id: 'delete-corkboard-note',
			data: { noteId }
		});
	}

	function startEditLink(link: { linkId: string; title: string; url: string; color?: string }) {
		editingLinkId = link.linkId;
		newLinkTitle = link.title;
		newLinkUrl = link.url;
		newLinkColor = link.color || '#3b82f6';
	}

	function saveLink() {
		if (!newLinkTitle.trim() || !newLinkUrl.trim()) return;
		let url = newLinkUrl.trim();
		if (!url.startsWith('http')) {
			url = 'https://' + url;
		}

		if (editingLinkId) {
			emitChoreMove(storeCtx, {
				id: 'update-corkboard-link',
				data: {
					linkId: editingLinkId,
					patch: {
						title: newLinkTitle.trim(),
						url,
						color: newLinkColor
					}
				}
			});
		} else {
			emitChoreMove(storeCtx, {
				id: 'add-corkboard-link',
				data: {
					title: newLinkTitle.trim(),
					url,
					color: newLinkColor
				}
			});
		}

		editingLinkId = null;
		newLinkTitle = '';
		newLinkUrl = '';
		newLinkColor = '#3b82f6';
	}

	function cancelEditLink() {
		editingLinkId = null;
		newLinkTitle = '';
		newLinkUrl = '';
		newLinkColor = '#3b82f6';
	}

	function deleteLink(linkId: string) {
		emitChoreMove(storeCtx, {
			id: 'delete-corkboard-link',
			data: { linkId }
		});
	}
</script>

<div class="flex justify-between items-center mb-6">
	<div>
		<h2 class="text-2xl font-bold tracking-tight">Corkboard</h2>
		<p class="text-muted-foreground">
			A shared space for pinned notes and important household links.
		</p>
	</div>
	<Button variant={editMode ? 'default' : 'outline'} onclick={() => (editMode = !editMode)}>
		{#if editMode}
			<Check class="w-4 h-4 mr-2" /> Done Editing
		{:else}
			<Edit2 class="w-4 h-4 mr-2" /> Edit Corkboard
		{/if}
	</Button>
</div>

<div class="space-y-6">
	<Card.Root>
		<Card.Header>
			<Card.SectionTitle>Links</Card.SectionTitle>
			<Card.Description>Quick access to useful tools and documents.</Card.Description>
		</Card.Header>
		<Card.Content class="space-y-4">
			<div class="flex flex-wrap gap-8 items-start">
				<div class="group relative flex flex-col items-center">
					<a
						href={resolve('/(authed)/(storecontext)/finances/[instance_id]', {
							instance_id: page.params.instance_id as string
						})}
						class="flex flex-col items-center gap-2"
					>
						<div
							class="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold uppercase border-2 shadow-sm transition-transform group-hover:scale-105"
							style="background-color: #10b98120; color: #10b981; border-color: #10b98150;"
						>
							FI
						</div>
						<span
							class="font-medium text-sm text-center line-clamp-2 max-w-20 leading-tight text-foreground"
							>Finances</span
						>
					</a>
				</div>
				{#each links as link (link.linkId)}
					<div class="group relative flex flex-col items-center">
						<a
							rel="external"
							href={link.url}
							target="_blank"
							class="flex flex-col items-center gap-2"
						>
							<div
								class="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold uppercase border-2 shadow-sm transition-transform group-hover:scale-105"
								style="background-color: {link.color}20; color: {link.color}; border-color: {link.color}50;"
							>
								{link.title.substring(0, 2)}
							</div>
							<span
								class="font-medium text-sm text-center line-clamp-2 max-w-20 leading-tight text-foreground"
								>{link.title}</span
							>
						</a>
						{#if editMode}
							<div
								class="absolute -top-3 -right-3 flex gap-1 transition-opacity bg-background rounded-full shadow-sm"
							>
								<Button
									variant="secondary"
									size="icon"
									class="w-8 h-8 rounded-full"
									onclick={(e) => {
										e.preventDefault();
										startEditLink(link);
									}}
								>
									<Edit2 class="w-4 h-4" />
								</Button>
								<Button
									variant="destructive"
									size="icon"
									class="w-8 h-8 rounded-full"
									onclick={(e) => {
										e.preventDefault();
										deleteLink(link.linkId);
									}}
								>
									<Trash2 class="w-4 h-4" />
								</Button>
							</div>
						{/if}
					</div>
				{/each}
			</div>
			{#if links.length === 0 && !editMode}
				<p class="text-muted-foreground text-sm mt-4">
					No custom links added yet. Click "Edit Corkboard" to add some useful links, such as a
					shared Google Drive, a Splid group, or the local recycling center schedule.
				</p>
			{/if}

			{#if editMode}
				{#if links.length > 0}
					<Separator class="my-6" />
				{/if}
				<div class="flex flex-col md:flex-row gap-4 items-end">
					<div class="grid w-full items-center gap-1.5">
						<Label for="linkTitle">Title</Label>
						<Input id="linkTitle" bind:value={newLinkTitle} placeholder="e.g. Splid" />
					</div>
					<div class="grid w-full items-center gap-1.5">
						<Label for="linkUrl">URL</Label>
						<Input id="linkUrl" bind:value={newLinkUrl} placeholder="e.g. Splid.net" />
					</div>
					<div class="grid items-center gap-1.5">
						<Label for="linkColor">Color</Label>
						<Input
							id="linkColor"
							type="color"
							bind:value={newLinkColor}
							class="h-10 w-10 p-0 overflow-hidden cursor-pointer [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:border-none"
						/>
					</div>
					<div class="flex gap-2 w-full md:w-auto">
						{#if editingLinkId}
							<Button variant="ghost" onclick={cancelEditLink}>Cancel</Button>
						{/if}
						<Button
							onclick={saveLink}
							disabled={!newLinkTitle || !newLinkUrl}
							class="flex-1 md:flex-none md:w-auto"
						>
							{#if editingLinkId}
								<Check class="w-4 h-4 mr-2" /> Save
							{:else}
								<Plus class="w-4 h-4 mr-2" /> Add
							{/if}
						</Button>
					</div>
				</div>
			{/if}
		</Card.Content>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Card.SectionTitle>Pinned Notes</Card.SectionTitle>
			<Card.Description>Share information with the household.</Card.Description>
		</Card.Header>
		<Card.Content class="space-y-4">
			<div class="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
				{#each notes as note (note.noteId)}
					<Card.Root size="sm" class="relative group h-fit">
						<Card.Content>
							{#if editMode}
								<Textarea
									class="min-h-37.5 resize-none"
									value={note.content}
									onchange={(e) => updateNote(note.noteId, e)}
									placeholder="Empty note..."
								/>
							{:else}
								<div class="whitespace-pre-wrap leading-relaxed text-sm">{note.content}</div>
							{/if}
						</Card.Content>
						{#if editMode}
							<Button
								variant="destructive"
								size="icon"
								class="absolute top-2 right-2 transition-opacity shadow-sm"
								onclick={() => deleteNote(note.noteId)}
							>
								<Trash2 class="w-4 h-4" />
							</Button>
						{/if}
					</Card.Root>
				{/each}

				{#if editMode}
					<Card.Root size="sm" class="h-fit">
						<Card.Content>
							<Textarea
								class="w-full min-h-25 mb-3 resize-none"
								placeholder="Write a new note here..."
								bind:value={newNoteContent}
							/>
							<Button onclick={addNote} disabled={!newNoteContent.trim()} class="w-full">
								<Plus class="w-4 h-4 mr-2" /> Add Note
							</Button>
						</Card.Content>
					</Card.Root>
				{/if}
			</div>
			{#if notes.length === 0 && !editMode}
				<p class="text-muted-foreground text-sm">
					No notes added yet. Click "Edit Corkboard" to pin important information like your Wi-Fi
					password, the landlord's phone number, or instructions for taking care of the plants.
				</p>
			{/if}
		</Card.Content>
	</Card.Root>
</div>
