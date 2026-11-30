import { FetchClient } from "../fetchClient";
import type { Feed } from "@cybsec/contracts";

export interface CreateFeedData {
	name: string;
	source: string;
	url?: string;
}

export interface ListFeedsParams {
	active?: boolean;
}

export class FeedsApi {
	private readonly client: FetchClient;

	constructor(client: FetchClient) {
		this.client = client;
	}

	async list(params: ListFeedsParams = {}): Promise<Feed[]> {
		const cleanParams: Record<string, string> = {};
		if (params.active !== undefined) cleanParams.active = params.active.toString();
		return this.client.get<Feed[]>("/feeds", cleanParams);
	}

	async create(data: CreateFeedData): Promise<Feed> {
		return this.client.post<Feed>("/feeds", data);
	}
}