import { createMutator } from '@nufs/server';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import type { CorkboardUpdateEvent } from '$shared/store/wealldo-project/types/history';
import { v4 as uuid } from 'uuid';

function pushCorkboardHistory(
	stateDraft: any,
	playerId: string,
	action: 'add-note' | 'update-note' | 'delete-note' | 'add-link' | 'update-link' | 'delete-link'
) {
	if (!stateDraft.history) stateDraft.history = [];
	stateDraft.history.push({
		id: uuid(),
		kind: 'corkboard-update',
		action,
		playerId,
		timestamp: Date.now()
	} as CorkboardUpdateEvent);
}

export const mutAddCorkboardNote = createMutator<WealldoStores, 'wealldo-project', { noteId: string; content: string; playerId: string }>(
	({ stateDraft }, { noteId, content, playerId }) => {
		if (!stateDraft.corkboardNotes) stateDraft.corkboardNotes = {};
		stateDraft.corkboardNotes[noteId] = {
			noteId,
			content
		};
		pushCorkboardHistory(stateDraft, playerId, 'add-note');
	}
);

export const mutUpdateCorkboardNote = createMutator<WealldoStores, 'wealldo-project', { noteId: string; patch: { content?: string }; playerId: string }>(
	({ stateDraft }, { noteId, patch, playerId }) => {
		if (!stateDraft.corkboardNotes || !stateDraft.corkboardNotes[noteId]) return;
		const note = stateDraft.corkboardNotes[noteId];
		if (patch.content !== undefined) note.content = patch.content;
		pushCorkboardHistory(stateDraft, playerId, 'update-note');
	}
);

export const mutDeleteCorkboardNote = createMutator<WealldoStores, 'wealldo-project', { noteId: string; playerId: string }>(
	({ stateDraft }, { noteId, playerId }) => {
		if (stateDraft.corkboardNotes && stateDraft.corkboardNotes[noteId]) {
			delete stateDraft.corkboardNotes[noteId];
			pushCorkboardHistory(stateDraft, playerId, 'delete-note');
		}
	}
);

export const mutAddCorkboardLink = createMutator<WealldoStores, 'wealldo-project', { linkId: string; title: string; url: string; color: string; playerId: string }>(
	({ stateDraft }, { linkId, title, url, color, playerId }) => {
		if (!stateDraft.corkboardLinks) stateDraft.corkboardLinks = {};
		stateDraft.corkboardLinks[linkId] = {
			linkId,
			title,
			url,
			color
		};
		pushCorkboardHistory(stateDraft, playerId, 'add-link');
	}
);

export const mutUpdateCorkboardLink = createMutator<WealldoStores, 'wealldo-project', { linkId: string; patch: { title?: string; url?: string; color?: string }; playerId: string }>(
	({ stateDraft }, { linkId, patch, playerId }) => {
		if (!stateDraft.corkboardLinks || !stateDraft.corkboardLinks[linkId]) return;
		const link = stateDraft.corkboardLinks[linkId];
		if (patch.title !== undefined) link.title = patch.title;
		if (patch.url !== undefined) link.url = patch.url;
		if (patch.color !== undefined) link.color = patch.color;
		pushCorkboardHistory(stateDraft, playerId, 'update-link');
	}
);

export const mutDeleteCorkboardLink = createMutator<WealldoStores, 'wealldo-project', { linkId: string; playerId: string }>(
	({ stateDraft }, { linkId, playerId }) => {
		if (stateDraft.corkboardLinks && stateDraft.corkboardLinks[linkId]) {
			delete stateDraft.corkboardLinks[linkId];
			pushCorkboardHistory(stateDraft, playerId, 'delete-link');
		}
	}
);
