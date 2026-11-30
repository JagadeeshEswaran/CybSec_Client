import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import type { JSX } from "react";
import type {
	UserProfile,
	ProfileUpdate,
	ProfileState,
	ProfileLoadStatus,
} from "@cybsec/contracts";
import { LocalStorageProfileRepository } from "../persistence/impl/local-storage.repository";
import { ApiProfileRepository } from "../persistence/impl/api.repository";
import type { ProfileRepository } from "../persistence/profile.repository";

export interface ProfileContextValue {
	state: ProfileState;
	updateProfile: (update: ProfileUpdate) => Promise<void>;
	clearProfile: () => Promise<void>;
	refreshProfile: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export interface ProfileProviderProps {
	children: React.ReactNode;
	baseUrl?: string;
	userId?: string;
}

export function ProfileProvider({
	children,
	baseUrl,
	userId,
}: ProfileProviderProps): JSX.Element {
	const [state, setState] = useState<ProfileState>({
		profile: null,
		status: "idle",
		isSaving: false,
		error: null,
	});

	const repository = useMemo((): ProfileRepository => {
		if (baseUrl && userId) {
			return new ApiProfileRepository(baseUrl, userId);
		}
		return new LocalStorageProfileRepository();
	}, [baseUrl, userId]);

	const loadProfile = useCallback(async () => {
		setState((prev) => ({ ...prev, status: "loading", error: null }));
		try {
			const profile = await repository.getProfile();
			setState({
				profile,
				status: profile ? "loaded" : "idle",
				isSaving: false,
				error: null,
			});
		} catch (error) {
			setState({
				profile: null,
				status: "error",
				isSaving: false,
				error: error instanceof Error ? error.message : "Failed to load profile",
			});
		}
	}, [repository]);

	useEffect(() => {
		loadProfile();
	}, [loadProfile]);

	const updateProfile = useCallback(async (update: ProfileUpdate) => {
		if (!state.profile) {
			throw new Error("No profile to update");
		}

		setState((prev) => ({ ...prev, isSaving: true, error: null }));
		try {
			const newProfile = {
				...state.profile,
				...update,
				updatedAt: new Date().toISOString(),
			};
			await repository.saveProfile(newProfile);
			setState((prev) => ({
				...prev,
				profile: newProfile,
				isSaving: false,
			}));
		} catch (error) {
			setState((prev) => ({
				...prev,
				isSaving: false,
				error: error instanceof Error ? error.message : "Failed to update profile",
			}));
			throw error;
		}
	}, [repository, state.profile]);

	const clearProfile = useCallback(async () => {
		setState((prev) => ({ ...prev, isSaving: true, error: null }));
		try {
			await repository.clearProfile();
			setState({
				profile: null,
				status: "idle",
				isSaving: false,
				error: null,
			});
		} catch (error) {
			setState((prev) => ({
				...prev,
				isSaving: false,
				error: error instanceof Error ? error.message : "Failed to clear profile",
			}));
			throw error;
		}
	}, [repository]);

	const refreshProfile = useCallback(() => {
		return loadProfile();
	}, [loadProfile]);

	const value = useMemo(() => ({
		state,
		updateProfile,
		clearProfile,
		refreshProfile,
	}), [state, updateProfile, clearProfile, loadProfile]);

	return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
	const context = useContext(ProfileContext);
	if (!context) {
		throw new Error("useProfile must be used within a ProfileProvider");
	}
	return context;
}