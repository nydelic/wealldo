/**
 * Return an array of rankable ids sorted by their `rank` property.
 *
 * @param rankables Mapping of rankableId -> rankable object
 * @returns Array of rankable ids ordered by rank (ascending)
 */
export function getRankedMapKeys<TRankable extends { rank: number }>(
	rankables: Record<string, TRankable>
) {
	const sortedPlayersArr = Object.entries(rankables).sort(([, rankableA], [, rankableB]) => {
		if (rankableA.rank < rankableB.rank) {
			return -1;
		}
		if (rankableA.rank > rankableB.rank) {
			return 1;
		}
		// a must be equal to b
		return 0;
	});

	return sortedPlayersArr.map(([rankableIdKey]) => rankableIdKey);
}
