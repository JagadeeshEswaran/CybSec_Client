import { beforeEach, describe, expect, it } from "vitest";
import { LocalStorageProfileRepository } from "./local-storage.repository";
import type { UserProfile } from "@cybsec/contracts";

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
	const now = new Date("2026-11-30T00:00:00Z").toISOString();
	return {
		id: "user-1",
		schemaVersion: 1,
		roles: ["developer"],
		technologies: ["React", "TypeScript"],
		environments: ["cloud"],
		interests: ["threat-intelligence"],
		priorities: ["application-security"],
		createdAt: now,
		updatedAt: now,
		...overrides,
	};
}

describe("LocalStorageProfileRepository", () => {
	let repository: LocalStorageProfileRepository;

	beforeEach(() => {
		localStorage.clear();
		repository = new LocalStorageProfileRepository();
	});

	it("returns null when no profile is stored", async () => {
		await expect(repository.getProfile()).resolves.toBeNull();
	});

	it("round-trips a saved profile", async () => {
		const profile = makeProfile();

		await repository.saveProfile(profile);

		await expect(repository.getProfile()).resolves.toEqual(profile);
	});

	it("overwrites a previously saved profile", async () => {
		await repository.saveProfile(makeProfile());
		const updated = makeProfile({ roles: ["ciso"], technologies: ["Kubernetes"] });

		await repository.saveProfile(updated);

		await expect(repository.getProfile()).resolves.toEqual(updated);
	});

	it("removes the stored profile on clear", async () => {
		await repository.saveProfile(makeProfile());

		await repository.clearProfile();

		await expect(repository.getProfile()).resolves.toBeNull();
	});

	it("returns null when the stored value is corrupt JSON", async () => {
		localStorage.setItem("cybsec_user_profile", "{not valid json");

		await expect(repository.getProfile()).resolves.toBeNull();
	});
});
