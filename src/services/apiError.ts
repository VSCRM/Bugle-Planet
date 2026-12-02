/**
 * Error type for every failed backend request.
 *
 * The backend answers errors as RFC 9457 problems with an extra machine-readable `code`
 * (`email_taken`, `invalid_credentials`, `rate_limit`, …). The code — not the English
 * `detail` text — is what the UI translates (see resolveAuthError.ts).
 */
import type {AxiosError} from "axios";

/** The part of the backend problem body the frontend uses. */
interface ProblemBody {
	detail?: string;
	code?: string;
	retryAfterMinutes?: number;
	fieldErrors?: Record<string, string>;
}

/** Fallback codes when the server sent no `code` (proxy error page, old backend, …). */
const CODE_BY_STATUS: Readonly<Record<number, string>> = {
	400: "invalid_input",
	401: "unauthorized",
	403: "forbidden",
	404: "not_found",
	429: "rate_limit",
};

export class ApiError extends Error {
	/** HTTP status, or 0 when no response arrived (network down, CORS, timeout). */
	readonly status: number;
	readonly code: string;
	readonly retryAfterMinutes: number | undefined;
	readonly fieldErrors: Record<string, string> | undefined;

	constructor(
		message: string,
		status: number,
		code: string,
		retryAfterMinutes?: number,
		fieldErrors?: Record<string, string>,
	) {
		super(message);
		this.name = "ApiError";
		this.status = status;
		this.code = code;
		this.retryAfterMinutes = retryAfterMinutes;
		this.fieldErrors = fieldErrors;
	}

	static from(error: AxiosError<ProblemBody>): ApiError {
		const response = error.response;
		if (!response) {
			return new ApiError(error.message, 0, "network_error");
		}
		const body = response.data;
		const code =
			body?.code ??
			CODE_BY_STATUS[response.status] ??
			(response.status >= 500 ? "internal_error" : "invalid_input");
		return new ApiError(
			body?.detail ?? error.message,
			response.status,
			code,
			body?.retryAfterMinutes,
			body?.fieldErrors,
		);
	}
}

/**
 * Converts anything thrown by a request into the error code string that
 * `resolveAuthError` understands. A rate limit becomes the structured `rate_limit:N`.
 */
export function toAuthCode(error: unknown): string {
	if (error instanceof ApiError) {
		return error.code === "rate_limit"
			? `rate_limit:${error.retryAfterMinutes ?? 1}`
			: error.code;
	}
	return "internal_error";
}
