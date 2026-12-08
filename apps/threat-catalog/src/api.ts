/**
 * API client factory for the threat-catalog app.
 * Creates pre-configured instances of the shared-api endpoint classes.
 */

import {
	FetchClient,
	ThreatsApi,
	FeedsApi,
	VulnerabilitiesApi,
	DashboardApi,
} from "@cybsec/shared-api";

/**
 * Default API base URL. Override via VITE_API_BASE_URL env var.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

/**
 * Default user ID for the X-User-ID header. Override via VITE_USER_ID env var.
 */
const USER_ID = import.meta.env.VITE_USER_ID ?? "dev-user";

export function createApiClient() {
	const client = new FetchClient({
		baseUrl: API_BASE_URL,
		userId: USER_ID,
	});

	return {
		threats: new ThreatsApi(client),
		feeds: new FeedsApi(client),
		vulnerabilities: new VulnerabilitiesApi(client),
		dashboard: new DashboardApi(client),
	};
}

export type ApiClient = ReturnType<typeof createApiClient>;
