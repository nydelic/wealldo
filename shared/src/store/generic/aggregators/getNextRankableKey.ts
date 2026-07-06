/**
 * Find the `rankable` key of the next rankable in turn order.
 *
 * @param rankableKeys array of rankable ids ordered by rank
 * @param current currently active rankable id
 * @returns the next rankable's id (wraps to the first rankable when at end)
 */
export function getNextRankableKey(rankableKeys: string[], current: string) {
	const currentIndex = rankableKeys.findIndex((rankedPlayer) => rankedPlayer === current);

	const nextIndex = currentIndex + 1;

	return rankableKeys[nextIndex] === undefined ? rankableKeys[0] : rankableKeys[nextIndex];
}
