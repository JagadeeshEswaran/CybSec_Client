import { afterEach, describe, expect, it } from "vitest";
import type { Feed } from "@cybsec/contracts";
import { FetchClient } from "../fetchClient";
import { FeedsApi } from "./feeds";
import { makeSuccess, stubFetch, unstubFetch } from "../test-helpers";

function makeFeed(overrides: Partial<Feed> = {}): Feed {
	return {
		id: "nvd",
		name: "National Vulnerability Database",
		source: "NIST",
		isActive: true,
		lastUpdated: "2026-11-29T00:00:00Z",
		...overrides,
	};
}

function buildApi(): FeedsApi {
	const client = new FetchClient({ baseUrl: "https://api.example.com" });
	return new FeedsApi(client);
}

describe("FeedsApi", () => {
	afterEach(unstubFetch);

	it("GETs /feeds with no query string when no params are passed", async () => {
		const feeds = [makeFeed()];
		const { calls } = stubFetch(makeSuccess(feeds));
		const api = buildApi();

		const result = await api.list();

		expect(result).toEqual(feeds);
		expect(calls[0].url).toBe("https://api.example.com/feeds");
	});

	it("serialises the active flag as a query param when supplied", async () => {
		const feeds = [makeFeed()];
		const { calls } = stubFetch(makeSuccess(feeds));
		const api = buildApi();

		await api.list({ active: true });

		const url = new URL(calls[0].url);
		expect(url.searchParams.get("active")).toBe("true");
	});

	it("POSTs /feeds with the create payload and returns the created feed", async () => {
		const created = makeFeed({ id: "new" });
		const { calls } = stubFetch(makeSuccess(created));
		const api = buildApi();

		const result = await api.create({ name: "NVD", source: "NIST" });

		expect(result).toEqual(created);
		expect(calls[0].init?.method).toBe("POST");
		expect(calls[0].init?.body).toBe(JSON.stringify({ name: "NVD", source: "NIST" }));
	});
});
