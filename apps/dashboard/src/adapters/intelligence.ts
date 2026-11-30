/**
 * Transforms API threat data to the local intelligence item format.
 */

import type { Threat as ApiThreat } from "@cybsec/contracts";

export type ThreatSeverity = "Critical" | "High" | "Medium" | "Low";

export interface IntelligenceItem {
	id: string;
	title: string;
	description: string;
	severity: ThreatSeverity;
	source: string;
	time: string;
	publishedAt: string;
	category: string;
	potentialImpact: string;
	recommendedActions: string[];
	affectedProducts: string[];
	sourceUrl?: string;
}

const severityMap: Record<string, ThreatSeverity> = {
	critical: "Critical",
	high: "High",
	medium: "Medium",
	low: "Low",
	info: "Low",
};

function mapSeverity(severity: string): ThreatSeverity {
	return severityMap[severity.toLowerCase()] ?? "Low";
}

function formatPublished(isoString: string): string {
	if (!isoString) return "";
	return new Intl.DateTimeFormat("en", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${isoString}T00:00:00Z`));
}

function formatTimeAgo(isoString: string): string {
	if (!isoString) return "";
	const now = new Date();
	const published = new Date(isoString);
	const diffMs = now.getTime() - published.getTime();
	const diffMins = Math.floor(diffMs / 60000);
	const diffHours = Math.floor(diffMins / 60);
	const diffDays = Math.floor(diffHours / 24);

	if (diffMins < 1) return "just now";
	if (diffMins < 60) return `${diffMins} min ago`;
	if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
	return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
}

export function adaptThreatToIntelligence(apiThreat: ApiThreat): IntelligenceItem {
	return {
		id: apiThreat.id,
		title: apiThreat.title,
		description: apiThreat.description ?? "No description available",
		severity: mapSeverity(apiThreat.severity),
		source: apiThreat.source ?? "Unknown",
		time: formatTimeAgo(apiThreat.publishedAt),
		publishedAt: formatPublished(apiThreat.publishedAt),
		category: apiThreat.category ?? "Other",
		potentialImpact: `Based on ${apiThreat.category?.toLowerCase() ?? "threat"} intelligence. Review the original advisory for detailed analysis.`,
		recommendedActions: [
			"Review the original security advisory.",
			"Identify potentially affected products and versions.",
			"Prioritize remediation based on exposure and exploitability.",
		],
		affectedProducts: apiThreat.technologies ?? [],
		sourceUrl: undefined,
	};
}

export function adaptThreatsToIntelligence(apiThreats: ApiThreat[]): IntelligenceItem[] {
	return apiThreats.map(adaptThreatToIntelligence);
}