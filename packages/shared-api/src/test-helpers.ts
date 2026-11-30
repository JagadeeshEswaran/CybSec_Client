import { vi } from "vitest";
import type { ApiError } from "./fetchClient";

type FetchCall = {
	url: string;
	init?: RequestInit;
};

export function makeSuccess(payload: unknown, status = 200, statusText = "OK"): Response {
	return new Response(JSON.stringify(payload), {
		status,
		statusText,
		headers: { "Content-Type": "application/json" },
	});
}

export function makeError(
	status: number,
	statusText: string,
	body?: ApiError,
): Response {
	if (body) {
		return new Response(JSON.stringify(body), {
			status,
			statusText,
			headers: { "Content-Type": "application/json" },
		});
	}
	return new Response("boom", { status, statusText });
}

/**
 * Stubs the global fetch with a mock that records every call and always
 * returns the same canned Response. Returns the captured call log so
 * assertions can inspect the exact URL, method, headers, and body that
 * the client produced.
 */
export function stubFetch(response: Response) {
	const calls: FetchCall[] = [];
	const fetchMock = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
		calls.push({ url: String(url), init });
		return response;
	});
	vi.stubGlobal("fetch", fetchMock as unknown as typeof fetch);
	return { calls, fetchMock };
}

export function unstubFetch(): void {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
}
