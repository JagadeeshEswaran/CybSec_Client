/**
 * Dependency-free HTTP client wrapper for API communication.
 * No React dependencies - can be used in any TypeScript context.
 */

export interface FetchClientConfig {
	baseUrl: string;
	userId?: string;
	headers?: Record<string, string>;
}

export interface ApiError {
	error: {
		code: string;
		message: string;
		details?: Record<string, unknown>;
	};
}

/**
 * Runtime exception thrown by {@link FetchClient} for any non-2xx response.
 *
 * Carries the HTTP `status` and, when the server responded with a JSON error
 * body, the parsed {@link ApiError} payload. Callers can detect specific
 * conditions (e.g. a 404) by checking `instanceof ApiRequestError` and the
 * `status` property rather than string-matching a message.
 */
export class ApiRequestError extends Error {
	readonly status: number;
	readonly statusText: string;
	readonly body?: ApiError;

	constructor(status: number, statusText: string, body?: ApiError) {
		const message = body
			? `HTTP ${status} (${body.error.code}): ${body.error.message}`
			: `HTTP ${status} ${statusText || "error"}`;
		super(message);
		this.name = "ApiRequestError";
		this.status = status;
		this.statusText = statusText;
		this.body = body;
	}
}

export class FetchClient {
	private readonly baseUrl: string;
	private readonly defaultHeaders: Record<string, string>;

	constructor(config: FetchClientConfig) {
		this.baseUrl = config.baseUrl.replace(/\/+$/, ""); // Remove trailing slash
		this.defaultHeaders = {
			"Content-Type": "application/json",
			...config.headers,
		};

		if (config.userId) {
			this.defaultHeaders["X-User-ID"] = config.userId;
		}
	}

	private getHeaders(): HeadersInit {
		return this.defaultHeaders;
	}

	private buildUrl(path: string): string {
		// Remove leading slash from path
		const normalizedPath = path.startsWith("/") ? path.slice(1) : path;
		return `${this.baseUrl}/${normalizedPath}`;
	}

	async get<T>(path: string, params?: Record<string, string>): Promise<T> {
		const url = this.buildUrl(path);
		const searchParams = params ? new URLSearchParams(params).toString() : "";
		const fullUrl = searchParams ? `${url}?${searchParams}` : url;

		const response = await fetch(fullUrl, {
			method: "GET",
			headers: this.getHeaders(),
		});

		if (!response.ok) {
			throw await this.parseError(response);
		}

		return response.json() as Promise<T>;
	}

	async post<T>(path: string, body?: unknown): Promise<T> {
		const response = await fetch(this.buildUrl(path), {
			method: "POST",
			headers: this.getHeaders(),
			body: body ? JSON.stringify(body) : undefined,
		});

		if (!response.ok) {
			throw await this.parseError(response);
		}

		return response.json() as Promise<T>;
	}

	async put<T>(path: string, body?: unknown): Promise<T> {
		const response = await fetch(this.buildUrl(path), {
			method: "PUT",
			headers: this.getHeaders(),
			body: body ? JSON.stringify(body) : undefined,
		});

		if (!response.ok) {
			throw await this.parseError(response);
		}

		return response.json() as Promise<T>;
	}

	async delete<T>(path: string): Promise<T> {
		const response = await fetch(this.buildUrl(path), {
			method: "DELETE",
			headers: this.getHeaders(),
		});

		if (!response.ok) {
			throw await this.parseError(response);
		}

		return response.json() as Promise<T>;
	}

	private async parseError(response: Response): Promise<never> {
		let body: ApiError | undefined;
		try {
			body = (await response.json()) as ApiError;
		} catch {
			body = undefined;
		}
		throw new ApiRequestError(response.status, response.statusText, body);
	}
}