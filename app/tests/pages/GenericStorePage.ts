import { expect, type Page } from '@playwright/test';
import type { Stores, StoreId, ObfuscatedState, Command, CommandId } from '@nufs/common';
import z from 'zod';

const MoveResultSchema = z.union([
	z.object({ success: z.literal(true) }),
	z.object({ success: z.literal(false), message: z.string() })
]);

type MoveResult = z.infer<typeof MoveResultSchema>;

type GenericMoveResultState<TStores extends Stores<TStores>, TStoreId extends StoreId<TStores>> = {
	storeState: ObfuscatedState<TStores, TStoreId>;
	result: MoveResult;
};

type DerriveMoveResultState<
	TStores extends Stores<TStores>,
	TStoreId extends StoreId<TStores>,
	TOutput extends object
> = GenericMoveResultState<TStores, TStoreId> & TOutput;

type DerriveMoveResultStateFn<
	TStores extends Stores<TStores>,
	TStoreId extends StoreId<TStores>,
	TOutput extends object
> = (
	self: GenericStorePage<TStores, TStoreId, TOutput>,
	state: GenericMoveResultState<TStores, TStoreId>
) => DerriveMoveResultState<TStores, TStoreId, TOutput>;

function isFilledPlayerState<TStores extends Stores<TStores>, TStoreId extends StoreId<TStores>>(
	partial: Partial<GenericMoveResultState<TStores, TStoreId>>
): partial is GenericMoveResultState<TStores, TStoreId> {
	return partial.storeState !== undefined && partial.result !== undefined;
}

export class GenericStorePage<
	TStores extends Stores<TStores>,
	TStoreId extends StoreId<TStores>,
	TMoveResultState extends object
> {
	constructor(
		page: Page,
		storeTypeId: TStoreId,
		derrivePlayerId: (storeState: ObfuscatedState<TStores, TStoreId>) => string,
		derriveMoveResultState: DerriveMoveResultStateFn<TStores, TStoreId, TMoveResultState>
	) {
		this.page = page;
		this.storeTypeId = storeTypeId;
		this.derrivePlayerId = derrivePlayerId;
		this.derriveMoveResultState = derriveMoveResultState;
	}

	public readonly page: Page;
	private readonly storeTypeId: TStoreId;
	private readonly derrivePlayerId: (storeState: ObfuscatedState<TStores, TStoreId>) => string;
	private readonly derriveMoveResultState: DerriveMoveResultStateFn<
		TStores,
		TStoreId,
		TMoveResultState
	>;

	private queueDescription = '';
	private queuedMoves: Command<TStores, TStoreId>[] = [];
	private queueIndex = -1;

	private partialPrevious: Partial<GenericMoveResultState<TStores, TStoreId>> = {};
	public get previous(): DerriveMoveResultState<TStores, TStoreId, TMoveResultState> {
		if (!isFilledPlayerState(this.partialPrevious)) {
			throw new Error(
				'No previous state, previous state is only available after two moves have been made'
			);
		}
		return this.derriveMoveResultState(this, this.partialPrevious);
	}

	private partialLatest: Partial<GenericMoveResultState<TStores, TStoreId>> = {};
	public get latest(): DerriveMoveResultState<TStores, TStoreId, TMoveResultState> {
		if (!isFilledPlayerState(this.partialLatest)) {
			throw new Error('No latest state, did you make a move?');
		}
		return this.derriveMoveResultState(this, this.partialLatest);
	}

	public get playerId(): string {
		if (!this.partialLatest.storeState) {
			throw new Error('No latest store state, did you join a store?');
		}
		return this.derrivePlayerId(this.partialLatest.storeState);
	}

	async subscribe(storeId: string) {
		await this.page.goto('/');
		await expect(
			this.page.getByRole('link', { name: `${String(this.storeTypeId)}:${storeId}` })
		).toBeVisible();
		await this.page.getByRole('link', { name: `${String(this.storeTypeId)}:${storeId}` }).click();
		await this.page.waitForURL(`/${String(this.storeTypeId)}/${storeId}`);

		// init latest store state, so playerId is already available
		const storeState = await this.getStoreState();
		this.partialLatest = {
			storeState
		};
	}

	public async command<TStoreCommandId extends CommandId<TStores, TStoreId>>(
		description: string,
		move: Command<TStores, TStoreId, TStoreCommandId>
	) {
		console.log('\x1b[34m%s\x1b[0m', 'Making move:', description);

		this.partialPrevious = this.partialLatest;
		await this.page.getByLabel('Run Store Command').click();
		await this.page.getByLabel('Run Store Command').fill(JSON.stringify(move, null, 2));
		await this.page.getByRole('button', { name: 'Run' }).click();

		const storeCommandResult = await this.getMoveResult();
		const storeState = await this.getStoreState();

		this.partialLatest = {
			storeState,
			result: storeCommandResult
		};
	}

	public queueMoves(description: string, moves: Command<TStores, TStoreId>[]) {
		if (this.queueIndex !== this.queuedMoves.length - 1 && this.queueIndex !== -1) {
			throw new Error('Before queueing new moves, please finish running the previous queue');
		}
		if (moves.length === 0) {
			throw new Error('No moves provided');
		}

		this.queueDescription = description;
		this.queuedMoves = moves;
		this.queueIndex = 0;
	}

	public async nextMove() {
		if (this.queueIndex === -1) {
			throw new Error('No moves queued, please queue moves first');
		}

		const move = this.queuedMoves[this.queueIndex++];

		if (!move) {
			throw new Error(`No moves left to make`);
		}

		await this.command(
			`${this.queueDescription} (${this.queueIndex}/${this.queuedMoves.length})`,
			move
		);

		if (this.queueIndex === this.queuedMoves.length) {
			this.queueIndex = -1;
			this.queueDescription = '';
			this.queuedMoves = [];
		}
	}

	private async getMoveResult(): Promise<MoveResult> {
		const content = await this.page.getByLabel('Run Results').inputValue();
		if (!content) {
			throw new Error('Store Command Result not found');
		}

		return MoveResultSchema.parse(JSON.parse(content));
	}

	private async getStoreState(): Promise<ObfuscatedState<TStores, TStoreId>> {
		const content = await this.page.getByLabel('Store State').inputValue();
		if (!content) {
			throw new Error('Store State not found');
		}

		return JSON.parse(content);
	}
}
