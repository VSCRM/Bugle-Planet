import {describe, it, expect, beforeEach, vi} from "vitest";
import {AxiosError, type InternalAxiosRequestConfig} from "axios";
import {api, UNAUTHORIZED_EVENT} from "./api";
import {ApiError} from "./apiError";
import {storage} from "./storage";

let sent: InternalAxiosRequestConfig | undefined;

/** Replaces the network: records the request and answers with the given status/body. */
function respondWith(status: number, data: unknown = {}): void {
	api.defaults.adapter = async (config) => {
		sent = config;
		const response = {data, status, statusText: "", headers: {}, config};
		if (status >= 400) {
			throw new AxiosError("fail", "ERR_BAD_REQUEST", config, null, response);
		}
		return response;
	};
}

beforeEach(() => {
	localStorage.clear();
	sent = undefined;
	respondWith(200);
});

describe("api request interceptor", () => {
	it("sends the Bearer token to the routes that need it", async () => {
		storage.setToken("jwt-1");
		await api.get("/users/me/saved");
		expect(sent?.headers.get("Authorization")).toBe("Bearer jwt-1");
		await api.get("/auth/me");
		expect(sent?.headers.get("Authorization")).toBe("Bearer jwt-1");
	});

	it("sends the Bearer token to the journalist, image and admin routes", async () => {
		storage.setToken("jwt-1");
		for (const url of [
			"/journalist/articles",
			"/journalist/articles/7",
			"/images",
			"/admin/users",
			"/admin/stats/journalists",
		]) {
			await api.get(url);
			expect(sent?.headers.get("Authorization"), url).toBe("Bearer jwt-1");
		}
	});

	it("does NOT send the token to public routes (a stale one would break them)", async () => {
		storage.setToken("jwt-1");
		await api.get("/articles");
		expect(sent?.headers.has("Authorization")).toBe(false);
		await api.post("/auth/login", {});
		expect(sent?.headers.has("Authorization")).toBe(false);
	});

	it("sends the token to the view-counting route, but not to reading the article", async () => {
		storage.setToken("jwt-1");
		await api.post("/articles/7/view");
		expect(sent?.headers.get("Authorization")).toBe("Bearer jwt-1");
		await api.get("/articles/7");
		expect(sent?.headers.has("Authorization")).toBe(false);
	});

	it("sends no Authorization header when there is no token", async () => {
		await api.get("/users/me/saved");
		expect(sent?.headers.has("Authorization")).toBe(false);
	});

	it("sends the UI language in Accept-Language", async () => {
		await api.get("/articles");
		expect(sent?.headers.get("Accept-Language")).toBe("uk");

		localStorage.setItem("bp_locale", "en");
		await api.get("/articles");
		expect(sent?.headers.get("Accept-Language")).toBe("en");
	});

	it("keeps an Accept-Language that the caller set itself", async () => {
		await api.get("/articles", {headers: {"Accept-Language": "en"}});
		expect(sent?.headers.get("Accept-Language")).toBe("en");
	});

	it("sends no CSRF header and no cookies", async () => {
		await api.post("/auth/login", {});
		expect(sent?.headers.has("X-CSRF-Token")).toBe(false);
		expect(sent?.withCredentials).toBeFalsy();
	});
});

describe("api response interceptor", () => {
	it("rejects with an ApiError that carries the backend code", async () => {
		respondWith(409, {code: "email_taken", detail: "exists"});
		await expect(api.post("/auth/register", {})).rejects.toMatchObject({
			name: "ApiError",
			status: 409,
			code: "email_taken",
		});
	});

	it("rejects with network_error when the server cannot be reached", async () => {
		api.defaults.adapter = async (config) => {
			throw new AxiosError("Network Error", "ERR_NETWORK", config);
		};
		const error = (await api
			.get("/articles")
			.catch((e: unknown) => e)) as ApiError;
		expect(error).toBeInstanceOf(ApiError);
		expect(error.code).toBe("network_error");
	});

	it("on 401 for a request that carried a token: clears the session and fires the event", async () => {
		storage.setToken("expired");
		localStorage.setItem("bp_user", JSON.stringify({username: "a@b.com"}));
		const listener = vi.fn();
		window.addEventListener(UNAUTHORIZED_EVENT, listener);
		respondWith(401, {code: "unauthorized"});

		await expect(api.get("/users/me/saved")).rejects.toBeInstanceOf(ApiError);

		expect(storage.getToken()).toBeNull();
		expect(localStorage.getItem("bp_user")).toBeNull();
		expect(listener).toHaveBeenCalledTimes(1);
		window.removeEventListener(UNAUTHORIZED_EVENT, listener);
	});

	it("on 401 without a token (e.g. wrong password at login) it does not log anyone out", async () => {
		const listener = vi.fn();
		window.addEventListener(UNAUTHORIZED_EVENT, listener);
		respondWith(401, {code: "invalid_credentials"});

		await expect(api.post("/auth/login", {})).rejects.toMatchObject({
			code: "invalid_credentials",
		});
		expect(listener).not.toHaveBeenCalled();
		window.removeEventListener(UNAUTHORIZED_EVENT, listener);
	});
});
