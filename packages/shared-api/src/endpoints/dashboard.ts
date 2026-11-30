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
}

export class DashboardApi {
	constructor(private readonly client: FetchClient) {}

	async getMetrics(): Promise<DashboardMetrics> {
		return this.client.get<DashboardMetrics>("/dashboard/metrics");
	}
}