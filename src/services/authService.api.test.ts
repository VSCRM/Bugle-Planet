/**
 * The REAL-API half of authService (VITE_USE_MOCK=false), run against a fake network.
 * The module reads the flag at import time, so it is stubbed and the modules reloaded.
 */
import {describe, it, expect, beforeEach, afterEach, vi} from "vitest";
import {AxiosError, type InternalAxiosRequestConfig} from "axios";

type Handler = (config: InternalAxiosRequestConfig) => {
	status: number;
	data?: unknown;
};

const USER = {
	id: 7,
	username: "reader@gmail.com",
	email: "reader@gmail.com",
	nickname: "Reader",
	role: "USER",
	hasPassword: true,
};
const SESSION = {
	success: true,
	token: "jwt-abc",
	tokenType: "Bearer",
	expiresIn: 86400,
	user: USER,
};

let authService: typeof import("./authService").authService;
let storage: typeof import("./storage").storage;
let sent:
	{method?: string; url?: string; body: Record<string, unknown>} | undefined;

async function setup(handler: Handler): Promise<void> {
	const {api} = await import("./api");
	api.defaults.adapter = async (config) => {
		sent = {
			method: config.method,
			url: config.url,
			body: config.data
				? (JSON.parse(config.data as string) as Record<string, unknown>)
				: {},
		};
		const {status, data = {}} = handler(config);
		const response = {data, status, statusText: "", headers: {}, config};
		if (status >= 400)
			throw new AxiosError("fail", "ERR_BAD_REQUEST", config, null, response);
		return response;
	};
}

beforeEach(async () => {
	localStorage.clear();
	sent = undefined;
	vi.stubEnv("VITE_USE_MOCK", "false");
	vi.stubEnv("VITE_API_URL", "https://api.test/api");
	vi.resetModules();
	({authService} = await import("./authService"));
	({storage} = await import("./storage"));
});

afterEach(() => {
	vi.unstubAllEnvs();
});

describe("authService (real API) — login", () => {
	it("sends the PLAIN password (the server hashes it), never a passwordHash", async () => {
		await setup(() => ({status: 200, data: SESSION}));
		await authService.login("Reader@Gmail.com", "SecureP4ss");

		expect(sent?.url).toBe("/auth/login");
		expect(sent?.body).toEqual({
			email: "reader@gmail.com",
			password: "SecureP4ss",
		});
		expect(sent?.body).not.toHaveProperty("passwordHash");
	});

	it("stores the JWT and returns only what the UI uses (no id or email)", async () => {
		await setup(() => ({status: 200, data: SESSION}));
		const result = await authService.login("reader@gmail.com", "SecureP4ss");

		expect(result).toEqual({
			success: true,
			user: {
				username: "reader@gmail.com",
				nickname: "Reader",
				hasPassword: true,
				role: "USER",
			},
		});
		expect(storage.getToken()).toBe("jwt-abc");
	});

	it("turns a 401 into the code invalid_credentials (no exception)", async () => {
		await setup(() => ({status: 401, data: {code: "invalid_credentials"}}));
		expect(await authService.login("a@b.com", "x")).toEqual({
			success: false,
			message: "invalid_credentials",
		});
		expect(storage.getToken()).toBeNull();
	});

	it("turns a 429 into the structured rate_limit:N code", async () => {
		await setup(() => ({
			status: 429,
			data: {code: "rate_limit", retryAfterMinutes: 15},
		}));
		expect(await authService.login("a@b.com", "x")).toEqual({
			success: false,
			message: "rate_limit:15",
		});
	});

	it("reports network_error when the server cannot be reached", async () => {
		const {api} = await import("./api");
		api.defaults.adapter = async (config) => {
			throw new AxiosError("Network Error", "ERR_NETWORK", config);
		};
		expect(await authService.login("a@b.com", "x")).toEqual({
			success: false,
			message: "network_error",
		});
	});

	it("does not accept a response without a token", async () => {
		await setup(() => ({status: 200, data: {success: true, user: USER}}));
		const result = await authService.login("a@b.com", "x");
		expect(result.success).toBe(false);
		expect(storage.getToken()).toBeNull();
	});

	it("does not send an email that looks like an injection probe", async () => {
		await setup(() => ({status: 200, data: SESSION}));
		const result = await authService.login("a' or 1=1 --@x.com", "x");
		expect(result).toEqual({success: false, message: "invalid_input"});
		expect(sent).toBeUndefined();
	});

	it("does NOT reject a password only because it contains odd characters", async () => {
		await setup(() => ({status: 200, data: SESSION}));
		const result = await authService.login("a@b.com", "Onion=1' or 'Zz9");
		expect(result.success).toBe(true);
		expect(sent?.body["password"]).toBe("Onion=1' or 'Zz9");
	});
});

describe("authService (real API) — register", () => {
	it("posts email, plain password and nickname; keeps the token", async () => {
		await setup(() => ({status: 201, data: SESSION}));
		const result = await authService.register(
			"reader@gmail.com",
			"SecureP4ss",
			"Reader",
		);

		expect(sent?.url).toBe("/auth/register");
		expect(sent?.body).toEqual({
			email: "reader@gmail.com",
			password: "SecureP4ss",
			nickname: "Reader",
		});
		expect(result.success).toBe(true);
		expect(storage.getToken()).toBe("jwt-abc");
	});

	it("maps a 409 to email_taken", async () => {
		await setup(() => ({status: 409, data: {code: "email_taken"}}));
		expect(await authService.register("a@b.com", "SecureP4ss", "")).toEqual({
			success: false,
			message: "email_taken",
		});
	});

	it("maps the server's weak-password verdict to weak_password", async () => {
		await setup(() => ({status: 400, data: {code: "weak_password"}}));
		expect(await authService.register("a@b.com", "Password1", "")).toEqual({
			success: false,
			message: "weak_password",
		});
	});
});

describe("authService (real API) — updateUser", () => {
	it("PUTs /users/me (no username in the URL) with the current password", async () => {
		await setup(() => ({status: 200, data: USER}));
		const result = await authService.updateUser("reader@gmail.com", {
			nickname: "New Nick",
			password: "NewSecure4",
			currentPassword: "OldSecure4",
		});

		expect(sent?.method).toBe("put");
		expect(sent?.url).toBe("/users/me");
		expect(sent?.body).toEqual({
			nickname: "New Nick",
			password: "NewSecure4",
			currentPassword: "OldSecure4",
		});
		expect(result.success).toBe(true);
	});

	it("does not send currentPassword when no new password is set", async () => {
		await setup(() => ({status: 200, data: USER}));
		await authService.updateUser("x", {
			nickname: "Only Nick",
			currentPassword: "ignored",
		});
		expect(sent?.body).toEqual({nickname: "Only Nick"});
	});

	it("returns hasPassword=true after a Google account creates its first password", async () => {
		await setup(() => ({status: 200, data: {...USER, hasPassword: true}}));
		const result = await authService.updateUser("reader@gmail.com", {
			password: "FirstPass4",
		});

		expect(sent?.body).toEqual({password: "FirstPass4"});
		expect(result).toMatchObject({success: true, user: {hasPassword: true}});
	});

	it("maps a wrong current password to wrong_password", async () => {
		await setup(() => ({status: 400, data: {code: "wrong_password"}}));
		expect(await authService.updateUser("x", {password: "NewSecure4"})).toEqual(
			{
				success: false,
				message: "wrong_password",
			},
		);
	});
});

describe("authService (real API) — password recovery", () => {
	it("forgotPassword returns the parsed response", async () => {
		await setup(() => ({
			status: 200,
			data: {success: true, email: "reader@gmail.com", sent: true},
		}));
		expect(await authService.forgotPassword("Reader@gmail.com")).toEqual({
			success: true,
			email: "reader@gmail.com",
			sent: true,
		});
		expect(sent?.url).toBe("/auth/forgot-password");
	});

	it("forgotPassword passes the development code through", async () => {
		await setup(() => ({
			status: 200,
			data: {
				success: true,
				email: "reader@gmail.com",
				sent: false,
				devCode: "123456",
			},
		}));
		const result = await authService.forgotPassword("reader@gmail.com");
		expect(result).toMatchObject({success: true, devCode: "123456"});
	});

	it("resetPassword posts the plain new password and does NOT keep the returned token", async () => {
		await setup(() => ({status: 200, data: SESSION}));
		const result = await authService.resetPassword(
			"reader@gmail.com",
			" 123456 ",
			"NewSecure4",
		);

		expect(sent?.url).toBe("/auth/reset-password");
		expect(sent?.body).toEqual({
			email: "reader@gmail.com",
			code: "123456",
			password: "NewSecure4",
		});
		expect(result.success).toBe(true);
		expect(storage.getToken()).toBeNull();
	});

	it("resetPassword maps a bad or expired code to invalid_code", async () => {
		await setup(() => ({status: 401, data: {code: "invalid_code"}}));
		expect(
			await authService.resetPassword("a@b.com", "000000", "NewSecure4"),
		).toEqual({
			success: false,
			message: "invalid_code",
		});
	});
});

describe("authService (real API) — loginWithToken (Google)", () => {
	it("stores the token, loads /auth/me and returns the user", async () => {
		await setup(() => ({status: 200, data: USER}));
		const result = await authService.loginWithToken("google-jwt");

		expect(sent?.url).toBe("/auth/me");
		expect(storage.getToken()).toBe("google-jwt");
		expect(result).toEqual({
			success: true,
			user: {
				username: "reader@gmail.com",
				nickname: "Reader",
				hasPassword: true,
				role: "USER",
			},
		});
	});

	it("reports hasPassword=false for a Google account that has no password yet", async () => {
		await setup(() => ({status: 200, data: {...USER, hasPassword: false}}));
		const result = await authService.loginWithToken("google-jwt");

		expect(result).toMatchObject({success: true, user: {hasPassword: false}});
	});

	it("drops the token again when /auth/me rejects it", async () => {
		await setup(() => ({status: 401, data: {code: "unauthorized"}}));
		const result = await authService.loginWithToken("bad-jwt");

		expect(result.success).toBe(false);
		expect(storage.getToken()).toBeNull();
	});
});
