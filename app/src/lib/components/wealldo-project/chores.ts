import type { Command } from '@nufs/common';
import type { WealldoStores } from '$shared/store/wealldo-store-map';
import type { StoreContextContainer } from '@nufs/client-svelte';
import { normalizeTimeZone } from '$shared/utils/timezone';

/**
 * Emit a chores store command and surface any failure to the user.
 */
export function emitChoreMove(
	storeCtx: StoreContextContainer<WealldoStores, 'wealldo-project', { userId: string }>,
	command: Command<WealldoStores, 'wealldo-project'>
) {
	storeCtx.socket().send('command', command, (ackResult) => {
		if (!ackResult.success) {
			alert('Action failed: ' + ackResult.message);
		}
	});
}

/** Format an epoch-ms timestamp for display in `timeZone`, or a dash when absent. */
export function formatDate(epochMs: number | null, timeZone?: string): string {
	if (epochMs === null) {
		return '—';
	}
	return new Date(epochMs).toLocaleDateString(undefined, {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		...(timeZone ? { timeZone: normalizeTimeZone(timeZone) } : {})
	});
}
