/**
 * Generates a list of shuffeled numbers with the provided length
 * @example
 * // returns shuffeled array w/ length 4
 * generateShuffledRanks(4);
 * [3,1,4,2] // example return
 * */
export function generateShuffledRanks(length: number) {
	const availableRanks = [...Array(length)].map((v, i) => i);

	let currentIndex = availableRanks.length,
		randomIndex;

	// While there remain elements to shuffle.
	while (currentIndex != 0) {
		// Pick a remaining element.
		randomIndex = Math.floor(Math.random() * currentIndex);
		currentIndex--;

		// And swap it with the current element.
		[availableRanks[currentIndex], availableRanks[randomIndex]] = [
			availableRanks[randomIndex],
			availableRanks[currentIndex]
		];
	}

	return availableRanks;
}
