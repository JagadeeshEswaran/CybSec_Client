// Main entry point for @cybsec/shared-api
export { FetchClient, ApiRequestError, type FetchClientConfig, type ApiError } from "./fetchClient";
export { ProfileApi } from "./endpoints/profile";
export { ThreatsApi, type ListThreatsParams, type ThreatsResponse } from "./endpoints/threats";
export { FeedsApi, type CreateFeedData, type ListFeedsParams } from "./endpoints/feeds";
export {
	VulnerabilitiesApi,
	type ListVulnerabilitiesParams,
} from "./endpoints/vulnerabilities";
export { DashboardApi, type ThreatMetricsBySeverity, type ThreatMetricsByStatus, type DashboardMetrics } from "./endpoints/dashboard";