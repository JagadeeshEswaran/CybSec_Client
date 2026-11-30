import { FetchClient } from "../fetchClient";
import type { Vulnerability, VulnerabilityStatus } from "@cybsec/contracts";

export interface ListVulnerabilitiesParams {
	threatId?: string;
	status?: VulnerabilityStatus;
}

export class VulnerabilitiesApi {
	constructor(private readonly client: FetchClient) {}

	async list(params: ListVulnerabilitiesParams = {}): Promise<Vulnerability[]> {
		const cleanParams: Record<string, string> = {};
		if (params.threatId) cleanParams.threatId = params.threatId;
		if (params.status) cleanParams.status = params.status;
		return this.client.get<Vulnerability[]>("/vulnerabilities", cleanParams);
	}
}