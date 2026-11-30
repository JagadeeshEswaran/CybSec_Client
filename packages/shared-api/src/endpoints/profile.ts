import { ApiRequestError, FetchClient } from "../fetchClient";
import type { UserProfile, ProfileUpdate } from "@cybsec/contracts";

export class ProfileApi {
	private readonly client: FetchClient;

	constructor(client: FetchClient) {
		this.client = client;
	}

	async get(): Promise<UserProfile | null> {
		try {
			return await this.client.get<UserProfile>("/profile");
		} catch (error: unknown) {
			if (error instanceof ApiRequestError && error.status === 404) {
				return null;
			}
			throw error;
		}
	}

	async update(update: ProfileUpdate): Promise<UserProfile> {
		return this.client.put<UserProfile>("/profile", update);
	}

	async delete(): Promise<void> {
		await this.client.delete<void>("/profile");
	}
}