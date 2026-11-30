import { afterEach, describe, expect, it, vi } from "vitest";
import { FetchClient, ApiRequestError, type ApiError } from "./fetchClient";
import { makeError, makeSuccess, stubFetch, unstubFetch } from "./test-helpers";

describe("FetchClient", () => {
	afterEach(unstubFetch);

	describe("URL and header construction", () => {
		it("strips a trailing slash from baseUrl when building the URL", async () => {
			const { calls } = stubFetch(makeSuccess({ ok: true }));
			const client = new FetchClient({ baseUrl: "https://api.example.com/" });

			await client.get("/threats");

			expect(calls[0].url).toBe("https://api.example.com/threats");
		});

		it("omits the query string when no params are supplied", async () => {
			const { calls } = stubFetch(makeSuccess({ ok: true }));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			await client.get("/feeds");

			expect(calls[0].url).toBe("https://api.example.com/feeds");
		});

		it("appends query params when supplied", async () => {
			const { calls } = stubFetch(makeSuccess({ ok: true }));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			await client.get("/threats", { search: "rce", severity: "high", page: "2" });

			expect(calls[0].url).toBe(
				"https://api.example.com/threats?search=rce&severity=high&page=2",
			);
		});

		it("sends the default Content-Type header on every request", async () => {
			const { calls } = stubFetch(makeSuccess({ ok: true }));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			await client.get("/threats");

			const headers = calls[0].init?.headers as Record<string, string>;
			expect(headers["Content-Type"]).toBe("application/json");
		});

		it("merges custom headers into the request", async () => {
			const { calls } = stubFetch(makeSuccess({ ok: true }));
			const client = new FetchClient({
				baseUrl: "https://api.example.com",
				headers: { "X-Tenant": "acme" },
			});

			await client.get("/threats");

			const headers = calls[0].init?.headers as Record<string, string>;
			expect(headers["X-Tenant"]).toBe("acme");
			expect(headers["Content-Type"]).toBe("application/json");
		});

		it("sets the X-User-ID header when a userId is configured", async () => {
			const { calls } = stubFetch(makeSuccess({ ok: true }));
			const client = new FetchClient({
				baseUrl: "https://api.example.com",
				userId: "user-42",
			});

			await client.get("/profile");

			const headers = calls[0].init?.headers as Record<string, string>;
			expect(headers["X-User-ID"]).toBe("user-42");
		});
	});

	describe("success responses", () => {
		it("returns the parsed JSON body for GET", async () => {
			stubFetch(makeSuccess({ hello: "world" }));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			const result = await client.get<{ hello: string }>("/things");

			expect(result).toEqual({ hello: "world" });
		});

		it("sends a JSON-serialised body for POST", async () => {
			const { calls } = stubFetch(makeSuccess({ created: true }));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			await client.post("/things", { name: "a" });

			expect(calls[0].init?.method).toBe("POST");
			expect(calls[0].init?.body).toBe(JSON.stringify({ name: "a" }));
		});

		it("sends a JSON-serialised body for PUT", async () => {
			const { calls } = stubFetch(makeSuccess({ updated: true }));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			await client.put("/things/1", { name: "b" });

			expect(calls[0].init?.method).toBe("PUT");
			expect(calls[0].init?.body).toBe(JSON.stringify({ name: "b" }));
		});

		it("omits the body when POST/PUT are called without one", async () => {
			const { calls } = stubFetch(makeSuccess({ ok: true }));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			await client.post("/things");

			expect(calls[0].init?.body).toBeUndefined();
		});

		it("sends a DELETE request with no body", async () => {
			const { calls } = stubFetch(makeSuccess(null));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			await client.delete("/things/1");

			expect(calls[0].init?.method).toBe("DELETE");
			expect(calls[0].init?.body).toBeUndefined();
		});
	});

	describe("error responses", () => {
		it("throws an ApiRequestError with the status when the body is a JSON error", async () => {
			const body: ApiError = {
				error: { code: "NOT_FOUND", message: "Not found" },
			};
			stubFetch(makeError(404, "Not Found", body));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			const promise = client.get("/missing");

			await expect(promise).rejects.toMatchObject({
				status: 404,
				body,
			});
			await expect(promise).rejects.toBeInstanceOf(ApiRequestError);
		});

		it("throws an ApiRequestError with no body when the error body is not JSON", async () => {
			stubFetch(makeError(500, "Internal Server Error"));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			const promise = client.get("/broken");

			const err = await promise.catch((e) => e);
			expect(err).toBeInstanceOf(ApiRequestError);
			expect((err as ApiRequestError).status).toBe(500);
			expect((err as ApiRequestError).body).toBeUndefined();
		});

		it("includes the error code in the ApiRequestError message when a body is present", async () => {
			const body: ApiError = {
				error: { code: "BAD_REQUEST", message: "Invalid input" },
			};
			stubFetch(makeError(400, "Bad Request", body));
			const client = new FetchClient({ baseUrl: "https://api.example.com" });

			const err = await client.get("/x").catch((e) => e);
			expect(err).toBeInstanceOf(ApiRequestError);
			expect((err as ApiRequestError).message).toContain("BAD_REQUEST");
		});
	});
});
