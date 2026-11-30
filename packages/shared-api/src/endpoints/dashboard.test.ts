import { afterEach, describe, expect, it } from "vitest";
import { FetchClient } from "../fetchClient";
import { DashboardApi, type DashboardMetrics } from "./dashboard";
import { makeSuccess, stubFetch, unstubFetch } from "../test-helpers";

function makeMetrics(overrides: Partial<DashboardMetrics> = {}): DashboardMetrics {
	return {
		threatsBySeverity: { critical: 3, high: 12, medium: 28, low: 15, info: 8 },
		threatsByStatus: { active: 15, patched: 12, mitigated: 8, "under-investigation": 3 },
		trackedCves: 27,
		activeFeeds: 4,
		totalFeeds: 6,
		...overrides,
	};
}

function buildApi(): DashboardApi {
	const client = new FetchClient({ baseUrl: "https://api.example.com" });
	return new DashboardApi(client);
}

describe("DashboardApi", () => {
	afterEach(unstubFetch);

	it("GETs /dashboard/metrics and returns the metrics", async () => {
		const metrics = makeMetrics();
		const { calls } = stubFetch(makeSuccess(metrics));
		const api = buildApi();

		const result = await api.getMetrics();

		expect(result).toEqual(metrics);
		expect(calls[0].url).toBe("https://api.example.com/dashboard/metrics");
		expect(calls[0].init?.method).toBe("GET");
	});
});
