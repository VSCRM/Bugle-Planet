/**
 * Mock user database (localStorage) shared by the auth, journalist and admin mock services.
 * Mock mode only — the real backend keeps users in PostgreSQL.
 *
 * Demo accounts (an admin and up to two journalists) are NOT written here: they come from
 * the environment (VITE_MOCK_* in `.env`, see config.ts) and are created on the first login.
 * Without those variables there are no demo accounts, so no password is hidden in the source code.
 */
import {genSalt, hash} from "bcrypt-ts";
import {z} from "zod";
import config from "../config";
import {RoleSchema} from "../schemas";
import type {User} from "../schemas";
import {hashPassword} from "../utils/hashPassword";
import {seedDemoArticles} from "./mockStore";

export const StoredMockUserSchema = z.object({
	username: z.string().min(1),
	nickname: z.string(),
	bcryptHash: z.string().min(1),
	role: RoleSchema.default("USER"),
	enabled: z.boolean().default(true),
	fullName: z.string().optional(),
	avatar: z.string().optional(),
	createdAt: z.string().optional(),
});
export type StoredMockUser = z.infer<typeof StoredMockUserSchema>;

const PREFIX = "user_db_";
const BCRYPT_ROUNDS = 10;

export function readMockUser(email: string): StoredMockUser | null {
	const raw = localStorage.getItem(`${PREFIX}${email}`);
	if (!raw) return null;
	try {
		const parsed = StoredMockUserSchema.safeParse(JSON.parse(raw));
		return parsed.success ? parsed.data : null;
	} catch {
		return null;
	}
}

export function writeMockUser(user: StoredMockUser): void {
	localStorage.setItem(`${PREFIX}${user.username}`, JSON.stringify(user));
}

export function listMockUsers(): StoredMockUser[] {
	const users: StoredMockUser[] = [];
	for (let i = 0; i < localStorage.length; i++) {
		const key = localStorage.key(i);
		if (!key?.startsWith(PREFIX)) continue;
		const user = readMockUser(key.slice(PREFIX.length));
		if (user) users.push(user);
	}
	return users.sort((a, b) => a.username.localeCompare(b.username));
}

/** A stable positive number for an email (the real backend uses database ids). */
export function userIdOf(email: string): number {
	let h = 0;
	for (let i = 0; i < email.length; i++) h = (h * 31 + email.charCodeAt(i)) | 0;
	return (Math.abs(h) % 2_000_000_000) + 1;
}

/** The public user object: never contains the password hash. */
export function toPublicUser(user: StoredMockUser): User {
	return {
		username: user.username,
		nickname: user.nickname,
		role: user.role,
		fullName: user.fullName,
		avatar: user.avatar,
	};
}

/** The name shown as an author: the full name when set, otherwise the nickname. */
export function displayNameOf(user: StoredMockUser): string {
	return user.fullName?.trim() || user.nickname;
}

/**
 * Creates the demo accounts from the environment (and the demo news of the journalists among them).
 * Safe to call before every login: an account that already exists is left untouched.
 */
export async function ensureMockSeed(): Promise<void> {
	for (const account of config.MOCK_ACCOUNTS) {
		if (readMockUser(account.email)) continue;
		const salt = await genSalt(BCRYPT_ROUNDS);
		writeMockUser({
			username: account.email,
			nickname: account.nickname,
			bcryptHash: await hash(hashPassword(account.password), salt),
			role: account.role,
			enabled: true,
			fullName: account.fullName,
			createdAt: new Date().toISOString(),
		});
	}
	seedDemoArticles(
		config.MOCK_ACCOUNTS.filter((a) => a.role === "JOURNALIST").map(
			(a) => a.email,
		),
	);
}
