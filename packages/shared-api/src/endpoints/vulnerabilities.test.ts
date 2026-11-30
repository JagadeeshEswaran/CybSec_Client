import { afterEach, describe, expect, it } from "vitest";
import type { Vulnerability } from "@cybsec/contracts";
import { FetchClient } from "../fetchClient";
import { VulnerabilitiesApi } from "./vulnerabilities";
import { makeSuccess, stubFetch, unstubFetch } from "../test-helpers";

function makeVulnerability(overrides: Partial<Vulnerability> = {}): Vulnerability {
	return {
		id: "VULN-2026-001",
		threatId: "CVE-2026-10421",
		component: "web-framework-auth",
		affectedVersions: ["<2.4.0"],
		patchAvailable: true,
		status: "open",
		...overrides,
	};
}

function buildApi(): VulnerabilitiesApi {
	const client = new FetchClient({ baseUrl: "https://api.example.com" });
	return new VulnerabilitiesApi(client);
}

describe("VulnerabilitiesApi", () => {
	afterEach(unstubFetch);

	it("GETs /vulnerabilities with no query string when no params are passed", async () => {
		const vulns = [makeVulnerability()];
		const { calls } = stubFetch(makeSuccess(vulns));
		const api = buildApi();

		const result = await api.list();

		expect(result).toEqual(vulns);
		expect(calls[0].url).toBe("https://api.example.com/vulnerabilities");
	});

	it("passes threatId and status through as query params", async () => {
		const vulns = [makeVulnerability()];
		const { calls } = stubFetch(makeSuccess(vulns));
		const api = buildApi();

		await api.list({ threatId: "CVE-2026-10421", status: "open" });

		const url = new URL(calls[0].url);
		expect(url.searchParams.get("threatId")).toBe("CVE-2026-10421");
		expect(url.searchParams.get("status")).toBe("open");
	});

	it("omits undefined params from the query string", async () => {
		const vulns = [makeVulnerability()];
		const { calls } = stubFetch(makeSuccess(vulns));
		const api = buildApi();

		await api.list({ status: "resolved" });

		const url = new URL(calls[0].url);
		expect(url.searchParams.get("status")).toBe("resolved");
		expect(url.searchParams.get("threatId")).toBeNull();
	});
});
