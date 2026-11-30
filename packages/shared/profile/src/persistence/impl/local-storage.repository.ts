import { ProfileRepository } from "../profile.repository";
import type { UserProfile } from "@cybsec/contracts";

const STORAGE_KEY = "cybsec_user_profile";

export class LocalStorageProfileRepository implements ProfileRepository {
	async getProfile(): Promise<UserProfile | null> {
		try {
			const stored = localStorage.getItem(STORAGE_KEY);
			if (!stored) return null;
			return JSON.parse(stored) as UserProfile;
		} catch {
			return null;
		}
	}

	async saveProfile(profile: UserProfile): Promise<void> {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
	}

	async clearProfile(): Promise<void> {
		localStorage.removeItem(STORAGE_KEY);
	}
}
