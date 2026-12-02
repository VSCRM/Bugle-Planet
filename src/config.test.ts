import {describe, it, expect, beforeEach, afterEach, vi} from "vitest";

async function loadConfig() {
	vi.resetModules();
	return (await import("./config")).default;
}

/** Vitest reads the developer's local .env, so every variable under test is set or removed explicitly. */
const VARIABLES = [
	"VITE_USE_MOCK",
	"VITE_API_URL",
	"VITE_API_TIMEOUT_MS",
	"VITE_MOCK_ADMIN_EMAIL",
	"VITE_MOCK_ADMIN_PASSWORD",
	"VITE_MOCK_JOURNALIST_EMAIL",
	"VITE_MOCK_JOURNALIST_PASSWORD",
	"VITE_MOCK_JOURNALIST_NAME",
	"VITE_MOCK_JOURNALIST2_EMAIL",
	"VITE_MOCK_JOURNALIST2_PASSWORD",
	"VITE_MOCK_JOURNALIST2_NAME",
] as const;

function clearEnv(): void {
	for (const name of VARIABLES) vi.stubEnv(name, undefined);
}

describe("config — backend selection", () => {
	beforeEach(clearEnv);
	afterEach(() => vi.unstubAllEnvs());

	it("uses the mock layer unless VITE_USE_MOCK is exactly 'false'", async () => {
		expect((await loadConfig()).USE_MOCK).toBe(true);
		vi.stubEnv("VITE_USE_MOCK", "true");
		expect((await loadConfig()).USE_MOCK).toBe(true);
		vi.stubEnv("VITE_USE_MOCK", "false");
		vi.stubEnv("VITE_API_URL", "https://api.test/api");
		expect((await loadConfig()).USE_MOCK).toBe(false);
	});

	it("has no hidden backend address: in mock mode the address stays empty", async () => {
		const cfg = await loadConfig();
		expect(cfg.API_BASE_URL).toBe("");
		expect(cfg.GOOGLE_LOGIN_URL).toBe("");
	});

	it("refuses to start with the real backend and no VITE_API_URL, and says what to set", async () => {
		vi.stubEnv("VITE_USE_MOCK", "false");
		await expect(loadConfig()).rejects.toThrow(/VITE_API_URL/);
	});

	it("also refuses a blank VITE_API_URL", async () => {
		vi.stubEnv("VITE_USE_MOCK", "false");
		vi.stubEnv("VITE_API_URL", "   ");
		await expect(loadConfig()).rejects.toThrow(/VITE_API_URL/);
	});

	it("takes the backend address from VITE_API_URL and drops a trailing slash", async () => {
		vi.stubEnv("VITE_USE_MOCK", "false");
		vi.stubEnv("VITE_API_URL", "https://bugle.onrender.com/api/");
		expect((await loadConfig()).API_BASE_URL).toBe(
			"https://bugle.onrender.com/api",
		);
	});

	it("derives the Google login URL from the API address (the /api suffix is cut off)", async () => {
		vi.stubEnv("VITE_USE_MOCK", "false");
		vi.stubEnv("VITE_API_URL", "https://bugle.onrender.com/api");
		expect((await loadConfig()).GOOGLE_LOGIN_URL).toBe(
			"https://bugle.onrender.com/oauth2/authorization/google",
		);
	});

	it("allows a long timeout for sleeping free-tier servers", async () => {
		expect((await loadConfig()).API_TIMEOUT_MS).toBe(30_000);
		vi.stubEnv("VITE_API_TIMEOUT_MS", "5000");
		expect((await loadConfig()).API_TIMEOUT_MS).toBe(5000);
	});
});

describe("config — demo accounts of the mock backend", () => {
	beforeEach(clearEnv);
	afterEach(() => vi.unstubAllEnvs());

	it("are empty unless the environment defines them (no password in the source code)", async () => {
		expect((await loadConfig()).MOCK_ACCOUNTS).toEqual([]);
	});

	it("are read from the environment, with the role of each", async () => {
		vi.stubEnv("VITE_MOCK_ADMIN_EMAIL", " Admin@Example.test ");
		vi.stubEnv("VITE_MOCK_ADMIN_PASSWORD", "pw-admin");
		vi.stubEnv("VITE_MOCK_JOURNALIST_EMAIL", "j1@example.test");
		vi.stubEnv("VITE_MOCK_JOURNALIST_PASSWORD", "pw-j1");
		vi.stubEnv("VITE_MOCK_JOURNALIST_NAME", "Олена Петренко");
		vi.stubEnv("VITE_MOCK_JOURNALIST2_EMAIL", "j2@example.test");
		vi.stubEnv("VITE_MOCK_JOURNALIST2_PASSWORD", "pw-j2");

		const accounts = (await loadConfig()).MOCK_ACCOUNTS;
		expect(accounts.map((a) => [a.email, a.role])).toEqual([
			["admin@example.test", "ADMIN"],
			["j1@example.test", "JOURNALIST"],
			["j2@example.test", "JOURNALIST"],
		]);
		expect(accounts[1]?.fullName).toBe("Олена Петренко");
		expect(accounts[2]?.fullName).toBeUndefined();
	});

	it("skip an account that has only an email or only a password", async () => {
		vi.stubEnv("VITE_MOCK_ADMIN_EMAIL", "admin@example.test");
		vi.stubEnv("VITE_MOCK_JOURNALIST_PASSWORD", "pw-only");
		expect((await loadConfig()).MOCK_ACCOUNTS).toEqual([]);
	});

	it("are never created with the real backend", async () => {
		vi.stubEnv("VITE_USE_MOCK", "false");
		vi.stubEnv("VITE_API_URL", "https://api.test/api");
		vi.stubEnv("VITE_MOCK_ADMIN_EMAIL", "admin@example.test");
		vi.stubEnv("VITE_MOCK_ADMIN_PASSWORD", "pw-admin");
		expect((await loadConfig()).MOCK_ACCOUNTS).toEqual([]);
	});
});
