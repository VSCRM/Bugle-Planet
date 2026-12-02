/**
 * Central application configuration — everything comes from Vite environment variables
 * (`.env`, `.env.production`, or the hosting platform). Nothing here is a hidden default:
 * a missing required value stops the app at start-up with a message that says what to set.
 *
 * NOTE: every `VITE_*` value is copied into the public JavaScript bundle. Never put a real
 * secret or a real password into one. (The real backend keeps its secrets in ITS own environment.)
 */
import type {Role} from "./schemas";

const env = import.meta.env;

/** A demo user of the MOCK backend (see mock/mockUsers.ts). */
export interface MockAccount {
	email: string;
	password: string;
	role: Role;
	nickname: string;
	fullName?: string;
}

/** Reads one demo account; both the email and the password must be present. */
function mockAccount(
	email: string | undefined,
	password: string | undefined,
	role: Role,
	nickname: string,
	fullName?: string,
): MockAccount[] {
	const cleanEmail = email?.trim().toLowerCase();
	if (!cleanEmail || !password) return [];
	return [
		{
			email: cleanEmail,
			password,
			role,
			nickname,
			...(fullName?.trim() ? {fullName: fullName.trim()} : {}),
		},
	];
}

/** "true" → mock data in localStorage, "false" → the real REST API. Anything else counts as mock. */
const USE_MOCK = env.VITE_USE_MOCK !== "false";

const API_BASE_URL = (env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");

if (!USE_MOCK && !API_BASE_URL) {
	throw new Error(
		"VITE_API_URL is not set. The real backend is selected (VITE_USE_MOCK=false), so set " +
			"VITE_API_URL to its address, e.g. https://your-service.onrender.com/api",
	);
}

const config = {
	USE_MOCK,
	/** Backend address including `/api`. Empty in mock mode. */
	API_BASE_URL,
	/** Render free instances sleep: the first request after a pause can take ~30 s. */
	API_TIMEOUT_MS: Number(env.VITE_API_TIMEOUT_MS ?? 30_000),
	MOCK_DELAY_MS: Number(env.VITE_MOCK_DELAY_MS ?? 600),
	/**
	 * Where the "Sign in with Google" button sends the browser. The OAuth2 handshake
	 * lives on the backend root (not under /api), so the trailing /api is cut off.
	 */
	GOOGLE_LOGIN_URL: API_BASE_URL
		? `${API_BASE_URL.replace(/\/api$/, "")}/oauth2/authorization/google`
		: "",
	/**
	 * Demo accounts of the MOCK backend, created on the first login. Empty unless set in the
	 * environment, and always empty with the real backend (users and the first admin live in its database;
	 * the first admin comes from the BACKEND's BOOTSTRAP_ADMIN_* variables, never from here).
	 */
	MOCK_ACCOUNTS: (USE_MOCK
		? [
				...mockAccount(
					env.VITE_MOCK_ADMIN_EMAIL,
					env.VITE_MOCK_ADMIN_PASSWORD,
					"ADMIN",
					"admin",
				),
				...mockAccount(
					env.VITE_MOCK_JOURNALIST_EMAIL,
					env.VITE_MOCK_JOURNALIST_PASSWORD,
					"JOURNALIST",
					"journalist1",
					env.VITE_MOCK_JOURNALIST_NAME,
				),
				...mockAccount(
					env.VITE_MOCK_JOURNALIST2_EMAIL,
					env.VITE_MOCK_JOURNALIST2_PASSWORD,
					"JOURNALIST",
					"journalist2",
					env.VITE_MOCK_JOURNALIST2_NAME,
				),
			]
		: []) as readonly MockAccount[],
} as const;

export default config;
