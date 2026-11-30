// Mock dashboard data - will be replaced by API data in Phase 2

export interface SeverityDatum {
	name: string;
	value: number;
	color: string;
}

export interface ActivityDatum {
	date: string;
	ingested: number;
	processed: number;
}

export const severityData: SeverityDatum[] = [
	{ name: "Critical", value: 8, color: "#d64550" },
	{ name: "High", value: 21, color: "#e8833a" },
	{ name: "Medium", value: 34, color: "#e5b13a" },
	{ name: "Low", value: 17, color: "#5277ea" },
];

export const sourceHealthData: SeverityDatum[] = [
	{ name: "Healthy", value: 12, color: "#299b75" },
	{ name: "Degraded", value: 3, color: "#e8833a" },
	{ name: "Offline", value: 1, color: "#d64550" },
];

// Deterministic pseudo-random generator so the sample series is stable
// across reloads and builds.
const generateActivityData = (days: number): ActivityDatum[] => {
	const points: ActivityDatum[] = [];
	let seed = 42;

	const next = (min: number, max: number) => {
		seed = (seed * 1103515245 + 12345) % 2147483648;
		return min + (seed % (max - min + 1));
	};

	for (let i = days - 1; i >= 0; i--) {
		const date = new Date(Date.UTC(2026, 10, 30));
		date.setUTCDate(date.getUTCDate() - i);

		const ingested = next(40, 90);
		const processed = ingested - next(0, 15);

		points.push({
			date: date.toISOString().slice(0, 10),
			ingested,
			processed,
		});
	}

	return points;
};

export const activityData: ActivityDatum[] = generateActivityData(90);
