/**
 * Transforms API metrics data to the local dashboard metric format.
 */

import type { DashboardMetrics } from "@cybsec/shared-api";

export interface Metric {
	label: string;
	value: number | string;
	description: string;
	trend: string;
}

export interface SeverityDatum {
	name: string;
	value: number;
	color: string;
}

export interface SourceHealthDatum {
	name: string;
	value: number;
	color: string;
}

export interface ActivityDatum {
	date: string;
	ingested: number;
	processed: number;
}

const severityColors: Record<string, string> = {
	Critical: "#d64550",
	High: "#e8833a",
	Medium: "#e5b13a",
	Low: "#5277ea",
	Info: "#74c0fc",
};

const sourceHealthColors: Record<string, string> = {
	Healthy: "#299b75",
	Degraded: "#e8833a",
	Offline: "#d64550",
};

export function adaptMetrics(apiMetrics: DashboardMetrics): Metric[] {
	const { threatsBySeverity, trackedCves, activeFeeds, totalFeeds } = apiMetrics;

	const criticalThreats = threatsBySeverity.critical ?? 0;
	const highThreats = threatsBySeverity.high ?? 0;

	return [
		{
			label: "Critical Threats",
			value: criticalThreats,
			description: "Requires immediate attention",
			trend: highThreats ? `+${highThreats} high` : "",
		},
		{
			label: "Tracked CVEs",
			value: trackedCves ?? 0,
			description: "Across all severity levels",
			trend: "",
		},
		{
			label: "Active Feeds",
			value: activeFeeds ?? 0,
			description: "Configured intelligence feeds",
			trend: "",
		},
		{
			label: "Intelligence Sources",
			value: totalFeeds ?? 0,
			description: "Total configured sources",
			trend: "",
		},
	];
}

export function adaptSeverityData(apiMetrics: DashboardMetrics): SeverityDatum[] {
	const { threatsBySeverity } = apiMetrics;

	return [
		{ name: "Critical", value: threatsBySeverity.critical ?? 0, color: severityColors.Critical },
		{ name: "High", value: threatsBySeverity.high ?? 0, color: severityColors.High },
		{ name: "Medium", value: threatsBySeverity.medium ?? 0, color: severityColors.Medium },
		{ name: "Low", value: threatsBySeverity.low ?? 0, color: severityColors.Low },
	];
}

export function adaptSourceHealthData(feeds: {
	isActive: boolean;
}[], feedNames: string[]): SourceHealthDatum[] {
	const activeCount = feeds.filter((f) => f.isActive).length;
	const totalCount = feedNames.length;
	const degradedCount = totalCount - activeCount;

	return [
		{ name: "Healthy", value: activeCount, color: sourceHealthColors.Healthy },
		{ name: "Degraded", value: degradedCount, color: sourceHealthColors.Degraded },
	];
}