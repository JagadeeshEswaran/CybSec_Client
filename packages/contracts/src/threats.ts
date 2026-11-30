export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type ThreatStatus = "active" | "patched" | "mitigated" | "under-investigation";

export interface Threat {
	id: string;
	title: string;
	description?: string;
	cwe?: string;
	cvss?: number;
	severity: Severity;
	status: ThreatStatus;
	technologies: string[];
	environments: string[];
	publishedAt: string;
	lastSeenAt?: string;
	// UI fields
	category?: string;
	source?: string;
}

export interface Feed {
	id: string;
	name: string;
	source: string;
	url?: string;
	isActive: boolean;
	lastUpdated: string;
	// UI fields
	description?: string;
	feedType?: string;
	endpoint?: string;
	lastSync?: string;
	nextSync?: string;
	recordsToday?: number;
	totalRecords?: number;
	syncFrequency?: string;
	coverage?: string[];
	healthMessage?: string;
}

export type VulnerabilityStatus = "open" | "in-progress" | "resolved" | "wont-fix" | "mitigated" | "under-investigation";

export interface Vulnerability {
	id: string;
	threatId: string;
	component: string;
	affectedVersions: string[];
	patchAvailable: boolean;
	status: VulnerabilityStatus;
	// UI fields
	vendor?: string;
	exploitStatus?: string;
	impact?: string;
	mitigation?: string[];
	references?: string[];
	// Related threat data for UI
	threat?: {
		title: string;
		severity: Severity;
		cvss?: number;
		publishedAt: string;
		description?: string;
	};
}

export interface ThreatMetricsBySeverity {
	critical: number;
	high: number;
	medium: number;
	low: number;
	info: number;
}

export interface ThreatMetricsByStatus {
	active: number;
	patched: number;
	mitigated: number;
	"under-investigation": number;
}

export interface DashboardMetrics {
	threatsBySeverity: ThreatMetricsBySeverity;
	threatsByStatus: ThreatMetricsByStatus;
	/** Count of tracked CVE-style vulnerabilities */
	trackedCves: number;
	/** Count of active intelligence feeds */
	activeFeeds: number;
	/** Total count of configured feeds */
	totalFeeds: number;
}