/**
 * Transforms API threat data to the local UI format expected by the catalog app.
 * The API uses lowercase severities and kebab-case statuses; the UI uses
 * capitalized display values and human-readable status labels.
 */

import type { Threat as ApiThreat } from "@cybsec/contracts";

export type LocalSeverity = "Critical" | "High" | "Medium" | "Low";
export type LocalStatus = "New" | "Under Investigation" | "Mitigated";

export interface LocalThreat {
	id: string;
	title: string;
	description: string;
	category: string;
	severity: LocalSeverity;
	source: string;
	updatedAt: string;
	updatedAtRaw: string;
	status: LocalStatus;
	affectedAssets: string[];
	recommendedActions: string[];
}

const severityMap: Record<string, LocalSeverity> = {
	critical: "Critical",
	high: "High",
	medium: "Medium",
	low: "Low",
	info: "Low",
};

const statusMap: Record<string, LocalStatus> = {
	active: "New",
	"under-investigation": "Under Investigation",
	patched: "Mitigated",
	mitigated: "Mitigated",
};

function formatUpdatedDate(isoString: string): string {
	if (!isoString) return "";
	const date = new Date(isoString);
	if (isNaN(date.getTime())) return isoString;
	return date.toLocaleDateString("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}

function mapSeverity(severity: string): LocalSeverity {
	return severityMap[severity] ?? "Low";
}

function mapStatus(status: string): LocalStatus {
	return statusMap[status] ?? "New";
}

export function adaptThreat(apiThreat: ApiThreat): LocalThreat {
	return {
		id: apiThreat.id,
		title: apiThreat.title,
		description: apiThreat.description ?? "",
		category: apiThreat.category ?? "Other",
		severity: mapSeverity(apiThreat.severity),
		source: apiThreat.source ?? "Unknown",
		updatedAt: formatUpdatedDate(apiThreat.publishedAt),
		updatedAtRaw: apiThreat.publishedAt,
		status: mapStatus(apiThreat.status),
		affectedAssets: apiThreat.technologies ?? [],
		recommendedActions: [],
	};
}

export function adaptThreats(apiThreats: ApiThreat[]): LocalThreat[] {
	return apiThreats.map(adaptThreat);
}
