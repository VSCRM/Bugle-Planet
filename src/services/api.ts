/**
 * Shared Axios instance.
 *
 * Request side (applied once for every call)
 * ──────────────────────────────────────────
 * 1. `Authorization: Bearer <jwt>` on the routes that need it.
 *    The token is NOT sent to public routes (news, login, register, …): the backend
 *    validates any token it receives, so a stale one would break even public pages.
 * 2. `Accept-Language` from the chosen UI language, so the backend answers in it.
 * 3. A request timeout — prevents hanging connections.
 *
 * There is no CSRF header and no cookie: authentication is a Bearer token in a
 * header, which a foreign site cannot make the browser attach by itself.
 *
 * Response side
 * ─────────────
 * Every failure becomes an `ApiError` carrying the backend's machine-readable `code`.
 * A 401 on a request that carried a token means the session expired: the stored
 * credentials are dropped and `UNAUTHORIZED_EVENT` is fired so AuthProvider logs out.
 */
import axios, {type AxiosError, type InternalAxiosRequestConfig} from "axios";
import config from "../config";
import {LOCALE_STORAGE_KEY} from "../i18n/translations";
import {logger} from "../utils/logger";
import {ApiError} from "./apiError";
import {storage} from "./storage";

/** Fired on `window` when the backend rejects the stored token. */
export const UNAUTHORIZED_EVENT = "bp:unauthorized";

/**
 * Routes that require the JWT. Everything else is public (see the backend SecurityConfig).
 * The one exception is `POST /articles/:id/view`: public, but the token is sent when there is one,
 * so the backend can leave the author's and administrators' openings out of the counter.
 */
function needsToken(url: string | undefined): boolean {
	return (
		!!url &&
		(url.startsWith("/users/") ||
			url === "/auth/me" ||
			url.startsWith("/journalist/") ||
			url === "/images" ||
			url.startsWith("/admin/") ||
			/^\/articles\/\d+\/view$/.test(url))
	);
}

function currentLocale(): string {
	try {
		return localStorage.getItem(LOCALE_STORAGE_KEY) === "en" ? "en" : "uk";
	} catch {
		return "uk";
	}
}

export const api = axios.create({
	baseURL: config.API_BASE_URL,
	timeout: config.API_TIMEOUT_MS,
	headers: {
		"Content-Type": "application/json",
		Accept: "application/json",
	},
});

api.interceptors.request.use((request: InternalAxiosRequestConfig) => {
	const token = storage.getToken();
	if (
		token &&
		needsToken(request.url) &&
		!request.headers.has("Authorization")
	) {
		request.headers.set("Authorization", `Bearer ${token}`);
	}
	if (!request.headers.has("Accept-Language")) {
		request.headers.set("Accept-Language", currentLocale());
	}
	return request;
});

api.interceptors.response.use(
	(response) => response,
	(error: AxiosError<{detail?: string; code?: string}>) => {
		const apiError = ApiError.from(error);

		const hadToken = !!error.config?.headers?.has("Authorization");
		if (apiError.status === 401 && hadToken) {
			storage.clearAuth();
			window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
		}

		logger.error(
			"API request failed",
			{
				url: error.config?.url,
				status: apiError.status,
				code: apiError.code,
			},
			"api",
		);

		return Promise.reject(apiError);
	},
);
