/**
 * Transforms API feed data to the local UI format expected by the feeds app.
 * The API uses isActive boolean and status strings; the UI uses
 * "Healthy" | "Degraded" | "Paused" status.
 */

import type { Feed as ApiFeed } from "@cybsec/contracts";

export type FeedStatus = "Healthy" | "Degraded" | "Paused";
export type FeedType = "TAXII" | "RSS" | "API" | "STIX";

export interface ThreatFeed {
	id: string;
	name: string;
	description: string;
	provider: string;
	type: FeedType;
	status: FeedStatus;
	endpoint: string;
	lastSync: string;
	nextSync: string;
	recordsToday: number;
	totalRecords: number;
	syncFrequency: string;
	coverage: string[];
	healthMessage: string;
}

const feedTypeEnumMap: Record<string, FeedType> = {
	TAXII: "TAXII",
	RSS: "RSS",
	API: "API",
	STIX: "STIX",
};

function mapStatus(isActive: boolean, healthMessage?: string): FeedStatus {
	if (!isActive) return "Paused";
	if (healthMessage && /error|retry|latency|failed|fail/i.test(healthMessage)) {
		return "Degraded";
	}
	return "Healthy";
}

function formatDate(dateString?: string): string {
	if (!dateString) return "";
	const date = new Date(dateString);
	if (isNaN(date.getTime())) return "";
	return date.toLocaleDateString("en-GB", {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
}

function formatSyncStatus(feed: ApiFeed): string {
	if (!feed.isActive) return "Paused";
	if (feed.nextSync) return formatDate(feed.nextSync);
	return "Pending";
}

export function adaptFeed(apiFeed: ApiFeed): ThreatFeed {
	const feedType = feedTypeEnumMap[apiFeed.feedType ?? ""] ?? "API";

	return {
		id: apiFeed.id,
		name: apiFeed.name,
		description: apiFeed.description ?? "",
		provider: apiFeed.source ?? "Unknown",
		type: feedType,
		status: mapStatus(apiFeed.isActive, apiFeed.healthMessage),
		endpoint: apiFeed.endpoint ?? "",
		lastSync: formatDate(apiFeed.lastSync),
		nextSync: formatSyncStatus(apiFeed),
		recordsToday: apiFeed.recordsToday ?? 0,
		totalRecords: apiFeed.totalRecords ?? 0,
		syncFrequency: apiFeed.syncFrequency ?? "Unknown",
		coverage: apiFeed.coverage ?? [],
		healthMessage: apiFeed.healthMessage ?? "Status unknown",
	};
}

export function adaptFeeds(apiFeeds: ApiFeed[]): ThreatFeed[] {
	return apiFeeds.map(adaptFeed);
}