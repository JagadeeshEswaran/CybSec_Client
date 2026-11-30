import { afterEach, describe, expect, it } from "vitest";
import type { UserProfile } from "@cybsec/contracts";
import { FetchClient } from "../fetchClient";
import { ProfileApi } from "./profile";
import { makeError, makeSuccess, stubFetch, unstubFetch } from "../test-helpers";

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
	return {
		id: "user-1",
		schemaVersion: 1,
		roles: ["developer"],
		technologies: ["React"],
		environments: ["cloud"],
		interests: ["threat-intelligence"],
		priorities: ["application-security"],
		createdAt: "2026-01-01T00:00:00Z",
		updatedAt: "2026-01-01T00:00:00Z",
		...overrides,
	};
}

function buildApi(): ProfileApi {
	const client = new FetchClient({ baseUrl: "https://api.example.com", userId: "user-1" });
	return new ProfileApi(client);
}

describe("ProfileApi", () => {
	afterEach(unstubFetch);

	it("returns the profile when GET /profile succeeds", async () => {
		const profile = makeProfile();
		stubFetch(makeSuccess(profile));
		const api = buildApi();

		const result = await api.get();

		expect(result).toEqual(profile);
	});

	it("returns null when GET /profile responds 404", async () => {
		stubFetch(
			makeError(404, "Not Found", {
				error: { code: "PROFILE_NOT_FOUND", message: "No profile for this user" },
			}),
		);
		const api = buildApi();

		const result = await api.get();

		expect(result).toBeNull();
	});

	it("re-throws non-404 errors as ApiRequestError", async () => {
		stubFetch(
			makeError(500, "Internal Server Error", {
				error: { code: "SERVER_ERROR", message: "Something failed" },
			}),
		);
		const api = buildApi();

		await expect(api.get()).rejects.toMatchObject({ status: 500 });
	});

	it("sends the update via PUT /profile and returns the updated profile", async () => {
		const updated = makeProfile({ roles: ["ciso"] });
		const { calls } = stubFetch(makeSuccess(updated));
		const api = buildApi();

		const result = await api.update({ roles: ["ciso"] });

		expect(result).toEqual(updated);
		expect(calls[0].init?.method).toBe("PUT");
		expect(calls[0].init?.body).toBe(JSON.stringify({ roles: ["ciso"] }));
	});

	it("sends a DELETE /profile on delete()", async () => {
		const { calls } = stubFetch(makeSuccess(null));
		const api = buildApi();

		await api.delete();

		expect(calls[0].url).toBe("https://api.example.com/profile");
		expect(calls[0].init?.method).toBe("DELETE");
	});
});
