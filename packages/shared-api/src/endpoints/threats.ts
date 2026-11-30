import { FetchClient } from "../fetchClient";
import type { Threat, Severity, ThreatStatus } from "@cybsec/contracts";

export interface ListThreatsParams {
	search?: string;
	severity?: Severity;
	status?: ThreatStatus;
	technology?: string;
	page?: number;
	pageSize?: number;
}

export interface ThreatsResponse {
	items: Threat[];
	total: number;
	page: number;
	pageSize: number;
}

export class ThreatsApi {
	private readonly client: FetchClient;

	constructor(client: FetchClient) {
		this.client = client;
	}

	async list(params: ListThreatsParams = {}): Promise<ThreatsResponse> {
		const cleanParams: Record<string, string> = {};
		if (params.search) cleanParams.search = params.search;
		if (params.severity) cleanParams.severity = params.severity;
		if (params.status) cleanParams.status = params.status;
		if (params.technology) cleanParams.technology = params.technology;
		if (params.page) cleanParams.page = params.page.toString();
		if (params.pageSize) cleanParams.pageSize = params.pageSize.toString();
		return this.client.get<ThreatsResponse>("/threats", cleanParams);
	}
}