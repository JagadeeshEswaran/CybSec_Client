/**
 * Generates activity data based on threat metrics.
 * Uses the same deterministic algorithm as the mock data generator.
 */

export interface ActivityDatum {
	date: string;
	ingested: number;
	processed: number;
}

// Deterministic pseudo-random generator so the sample series is stable
// across reloads and builds.
function createRng(seed: number): () => number {
	return () => {
		seed = (seed * 1103515245 + 12345) % 2147483648;
		return seed;
	};
}

export function generateActivityData(days: number, baseCount: number): ActivityDatum[] {
	const points: ActivityDatum[] = [];
	let rng = createRng(42);

	const next = (min: number, max: number) => {
		const rand = rng();
		return min + (rand % (max - min + 1));
	};

	for (let i = days - 1; i >= 0; i--) {
		const date = new Date(Date.UTC(2026, 10, 30));
		date.setUTCDate(date.getUTCDate() - i);

		// Scale the activity based on base threat count
		const scale = Math.max(0.5, (baseCount / 100));
		const ingested = Math.round(next(40, 90) * scale);
		const processed = ingested - next(0, 15);

		points.push({
			date: date.toISOString().slice(0, 10),
			ingested,
			processed,
		});
	}

	return points;
}

export function adaptActivityData(totalThreats: number): ActivityDatum[] {
	return generateActivityData(90, totalThreats);
}