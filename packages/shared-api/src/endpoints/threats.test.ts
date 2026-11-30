import { afterEach, describe, expect, it } from "vitest";
import type { Threat } from "@cybsec/contracts";
import { FetchClient } from "../fetchClient";
import { ThreatsApi, type ThreatsResponse } from "./threats";
import { makeSuccess, stubFetch, unstubFetch } from "../test-helpers";

function makeThreat(overrides: Partial<Threat> = {}): Threat {
	return {
		id: "CVE-2026-10421",
		title: "RCE in Web Framework",
		severity: "critical",
		status: "active",
		technologies: ["Node.js"],
		environments: ["cloud"],
		publishedAt: "2026-03-15T00:00:00Z",
		...overrides,
	};
}

function makeResponse(items: Threat[], page = 1, pageSize = 20): ThreatsResponse {
	return { items, total: items.length, page, pageSize };
}

function buildApi(): ThreatsApi {
	const client = new FetchClient({ baseUrl: "https://api.example.com" });
	return new ThreatsApi(client);
}

describe("ThreatsApi", () => {
	afterEach(unstubFetch);

	it("GETs /threats with no query string when no params are passed", async () => {
		const response = makeResponse([makeThreat()]);
		const { calls } = stubFetch(makeSuccess(response));
		const api = buildApi();

		const result = await api.list();

		expect(result).toEqual(response);
		expect(calls[0].url).toBe("https://api.example.com/threats");
	});

	it("passes every supplied param through as a query string", async () => {
		const response = makeResponse([makeThreat()], 2, 10);
		const { calls } = stubFetch(makeSuccess(response));
		const api = buildApi();

		await api.list({
			search: "rce",
			severity: "critical",
			status: "active",
			technology: "Node.js",
			page: 2,
			pageSize: 10,
		});

		const url = new URL(calls[0].url);
		expect(url.searchParams.get("search")).toBe("rce");
		expect(url.searchParams.get("severity")).toBe("critical");
		expect(url.searchParams.get("status")).toBe("active");
		expect(url.searchParams.get("technology")).toBe("Node.js");
		expect(url.searchParams.get("page")).toBe("2");
		expect(url.searchParams.get("pageSize")).toBe("10");
	});

	it("omits undefined params from the query string", async () => {
		const response = makeResponse([makeThreat()]);
		const { calls } = stubFetch(makeSuccess(response));
		const api = buildApi();

		await api.list({ severity: "high" });

		const url = new URL(calls[0].url);
		expect(url.searchParams.get("severity")).toBe("high");
		expect(url.searchParams.get("search")).toBeNull();
		expect(url.searchParams.get("page")).toBeNull();
	});
});
