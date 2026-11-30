/**
 * Shared API envelope types for client/server communication.
 */

export interface Paginated<T> {
	items: T[];
	total: number;
	page: number;
	pageSize: number;
}

export interface ApiErrorBody {
	error: {
		code: string;
		message: string;
		details?: Record<string, unknown>;
	};
}

export interface ListQueryParams {
	search?: string;
	sort?: string;
	page?: number;
	pageSize?: number;
}
