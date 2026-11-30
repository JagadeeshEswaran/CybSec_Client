import { FetchClient } from "../fetchClient";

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

export class DashboardApi {
	private readonly client: FetchClient;

	constructor(client: FetchClient) {
		this.client = client;
	}

	async getMetrics(): Promise<DashboardMetrics> {
		return this.client.get<DashboardMetrics>("/dashboard/metrics");
	}
}