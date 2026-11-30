import { ProfileRepository } from "../profile.repository";
import type { UserProfile } from "@cybsec/contracts";

export class ApiProfileRepository implements ProfileRepository {
	constructor(private readonly baseUrl: string, private readonly userId: string) {}

	private getHeaders(): HeadersInit {
		return {
			"Content-Type": "application/json",
			"X-User-ID": this.userId,
		};
	}

	async getProfile(): Promise<UserProfile | null> {
		const response = await fetch(`${this.baseUrl}/profile`, {
			headers: this.getHeaders(),
		});

		if (response.status === 404) return null;
		if (!response.ok) throw new Error("Failed to fetch profile");

		const data = await response.json();
		return data as UserProfile;
	}

	async saveProfile(profile: UserProfile): Promise<void> {
		const response = await fetch(`${this.baseUrl}/profile`, {
			method: "PUT",
			headers: this.getHeaders(),
			body: JSON.stringify(profile),
		});

		if (!response.ok) throw new Error("Failed to save profile");
	}

	async clearProfile(): Promise<void> {
		const response = await fetch(`${this.baseUrl}/profile`, {
			method: "DELETE",
			headers: this.getHeaders(),
		});

		if (!response.ok) throw new Error("Failed to clear profile");
	}
}