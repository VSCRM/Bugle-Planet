import {hash, compare, genSalt} from "bcrypt-ts";
import config from "../config";
import {api} from "./api";
import {storage} from "./storage";
import {hashPassword} from "../utils/hashPassword";
import {guardFormPayload} from "../security/inputGuard";
import {mockDelay} from "../mock/mockDelay";
import {
	StoredMockUserSchema,
	ensureMockSeed,
	toPublicUser,
	writeMockUser,
	type StoredMockUser,
} from "../mock/mockUsers";
import {imageService} from "./imageService";
import {
	sanitizeEmail,
	sanitizeFullName,
	sanitizeNickname,
} from "../utils/sanitize";
import {sendResetCode} from "./emailService";
import {toAuthCode} from "./apiError";
import {z} from "zod";
import {
	ApiAuthResponseSchema,
	ApiUserSchema,
	ForgotPasswordResultSchema,
	ResetRecordSchema,
} from "../schemas";
import type {AuthResult, ForgotPasswordResponse, User} from "../schemas";
import {logger} from "../utils/logger";

const BCRYPT_ROUNDS = 10;

/** Generates a random 6-digit numeric code string. */
function generateCode(): string {
	return Math.floor(100_000 + Math.random() * 900_000).toString();
}

/** Interface all auth service implementations must satisfy. */
export interface AuthService {
	login(email: string, password: string): Promise<AuthResult>;
	register(
		email: string,
		password: string,
		nickname: string,
	): Promise<AuthResult>;
	updateUser(username: string, updates: UpdateUserPayload): Promise<AuthResult>;
	forgotPassword(email: string): Promise<ForgotPasswordResponse>;
	resetPassword(
		email: string,
		code: string,
		newPassword: string,
	): Promise<AuthResult>;
	/** Completes a Google sign-in: the backend redirected back with this JWT. */
	loginWithToken(token: string): Promise<AuthResult>;
}

/** Allowed fields for a profile-update operation. */
export interface UpdateUserPayload {
	nickname?: string;
	password?: string;
	/** Required by the backend when the account already has a password and a new one is set. */
	currentPassword?: string;
	/** Journalist's full name (ПІБ), shown as the author of their news. */
	fullName?: string;
	/** A new profile photo chosen by the journalist. */
	avatarFile?: File;
}

// ─── Mock implementation (localStorage + bcrypt) ─────────────────────────────

const mockAuth: AuthService = {
	async login(rawEmail: string, password: string): Promise<AuthResult> {
		const email = sanitizeEmail(rawEmail);
		if (!email || !password) {
			return {success: false, message: "fill_all_fields"};
		}

		try {
			const networkHash = hashPassword(password);
			await ensureMockSeed();
			await mockDelay();

			const stored = localStorage.getItem(`user_db_${email}`);
			if (!stored) return {success: false, message: "user_not_found"};

			// Zod-validate the raw localStorage value instead of a blind cast.
			const userResult = StoredMockUserSchema.safeParse(JSON.parse(stored));
			if (!userResult.success) {
				return {success: false, message: "user_data_error"};
			}
			const user: StoredMockUser = userResult.data;

			const ok = await compare(networkHash, user.bcryptHash);
			if (!ok) return {success: false, message: "wrong_password"};
			if (!user.enabled) return {success: false, message: "account_disabled"};

			return {success: true, user: toPublicUser(user)};
		} catch (err) {
			logger.error("mockAuth.login failed", err, "authService");
			return {success: false, message: "internal_error"};
		}
	},

	async register(
		rawEmail: string,
		password: string,
		rawNickname: string,
	): Promise<AuthResult> {
		const email = sanitizeEmail(rawEmail);
		const nickname = rawNickname
			? sanitizeNickname(rawNickname)
			: (email.split("@")[0] ?? email);

		if (!email || !password) {
			return {success: false, message: "email_password_required"};
		}

		await mockDelay();

		if (localStorage.getItem(`user_db_${email}`)) {
			return {success: false, message: "email_taken"};
		}

		const networkHash = hashPassword(password);
		const salt = await genSalt(BCRYPT_ROUNDS);
		const bcryptHash = await hash(networkHash, salt);

		const record: StoredMockUser = {
			username: email,
			nickname,
			bcryptHash,
			role: "USER",
			enabled: true,
			createdAt: new Date().toISOString(),
		};
		writeMockUser(record);
		return {success: true, user: toPublicUser(record)};
	},

	async updateUser(
		username: string,
		updates: UpdateUserPayload,
	): Promise<AuthResult> {
		await mockDelay();

		const raw = localStorage.getItem(`user_db_${username}`);
		if (!raw) return {success: false, message: "user_not_found_update"};

		// Zod-validate the raw localStorage value instead of a blind cast.
		const storedResult = StoredMockUserSchema.safeParse(JSON.parse(raw));
		if (!storedResult.success) {
			return {success: false, message: "update_data_error"};
		}
		const stored: StoredMockUser = storedResult.data;

		const patch: Partial<StoredMockUser> = {};
		if (updates.nickname !== undefined) {
			patch.nickname = sanitizeNickname(updates.nickname);
		}
		if (updates.fullName !== undefined) {
			patch.fullName = sanitizeFullName(updates.fullName);
		}
		if (updates.avatarFile) {
			// The mock "upload" returns the shrunken picture itself as a data: address
			patch.avatar = (
				await imageService.upload(updates.avatarFile, "avatar")
			).url;
		}
		if (updates.password) {
			const salt = await genSalt(BCRYPT_ROUNDS);
			patch.bcryptHash = await hash(hashPassword(updates.password), salt);
		}

		const updated: StoredMockUser = {...stored, ...patch};
		writeMockUser(updated);
		return {success: true, user: toPublicUser(updated)};
	},

	async forgotPassword(rawEmail: string): Promise<ForgotPasswordResponse> {
		const email = sanitizeEmail(rawEmail);
		if (!email) return {success: false, message: "invalid_email_auth"};

		await mockDelay();

		if (!localStorage.getItem(`user_db_${email}`)) {
			return {success: false, message: "account_not_found"};
		}

		const code = generateCode();
		const expiry = Date.now() + 15 * 60 * 1000;
		localStorage.setItem(`reset_${email}`, JSON.stringify({code, expiry}));

		const {sent, devCode} = await sendResetCode(email, code);
		return {success: true, email, sent, devCode};
	},

	async resetPassword(
		rawEmail: string,
		code: string,
		newPassword: string,
	): Promise<AuthResult> {
		const email = sanitizeEmail(rawEmail);
		await mockDelay();

		const raw = localStorage.getItem(`reset_${email}`);
		if (!raw) return {success: false, message: "code_not_found"};

		const parsed = ResetRecordSchema.safeParse(JSON.parse(raw));
		if (!parsed.success) return {success: false, message: "update_data_error"};

		const record = parsed.data;
		if (record.code !== code.trim())
			return {success: false, message: "invalid_code"};
		if (Date.now() > record.expiry) {
			localStorage.removeItem(`reset_${email}`);
			return {success: false, message: "code_expired"};
		}

		const result = await mockAuth.updateUser(email, {password: newPassword});
		if (result.success) localStorage.removeItem(`reset_${email}`);
		return result;
	},

	/** Google sign-in needs the real backend; the mock layer has no OAuth. */
	async loginWithToken(): Promise<AuthResult> {
		return {success: false, message: "google_unavailable"};
	},
};

// ─── Real API implementation (Axios) ─────────────────────────────────────────

/**
 * Runs a request and turns any failure into `{success: false, message: <code>}`,
 * the shape the rest of the app (forms, hooks, resolveAuthError) already expects.
 */
async function guarded(
	operation: () => Promise<AuthResult>,
): Promise<AuthResult> {
	try {
		return await operation();
	} catch (err) {
		return {success: false, message: toAuthCode(err)};
	}
}

/** Backend user → the safe user object of the app (never id/role/email twice, only what the UI uses). */
function toUser(user: z.infer<typeof ApiUserSchema>): User {
	return {
		username: user.username,
		nickname: user.nickname,
		hasPassword: user.hasPassword,
		role: user.role,
		fullName: user.fullName,
		avatar: user.avatar,
	};
}

/** Validates a register/login/reset response and keeps its JWT when `keepToken` is set. */
function acceptSession(data: unknown, keepToken: boolean): AuthResult {
	const session = ApiAuthResponseSchema.parse(data);
	if (keepToken) storage.setToken(session.token);
	return {success: true, user: toUser(session.user)};
}

/**
 * The real backend takes the PLAIN password over HTTPS and hashes it itself (BCrypt, cost 12),
 * after checking the password rules. The old client-side SHA-256 "network hash" is gone: the
 * server could not enforce any rule on a hash, and the hash was a password equivalent anyway.
 */
const apiAuth: AuthService = {
	login: (email, password) =>
		guarded(async () => {
			// Only the email is pattern-checked: a password may legitimately contain any character.
			if (guardFormPayload({email})) {
				return {success: false, message: "invalid_input"};
			}
			const {data} = await api.post<unknown>("/auth/login", {
				email: sanitizeEmail(email),
				password,
			});
			return acceptSession(data, true);
		}),

	register: (email, password, nickname) =>
		guarded(async () => {
			const {data} = await api.post<unknown>("/auth/register", {
				email: sanitizeEmail(email),
				password,
				nickname: nickname ? sanitizeNickname(nickname) : undefined,
			});
			return acceptSession(data, true);
		}),

	// The user comes from the token, so the username argument is not part of the URL
	updateUser: (_username, updates) =>
		guarded(async () => {
			const payload: Record<string, string> = {};
			if (updates.nickname !== undefined) {
				payload["nickname"] = sanitizeNickname(updates.nickname);
			}
			if (updates.fullName !== undefined) {
				payload["fullName"] = sanitizeFullName(updates.fullName);
			}
			if (updates.avatarFile) {
				// The picture is uploaded first; the profile then just points at it
				payload["avatarImageId"] = (
					await imageService.upload(updates.avatarFile, "avatar")
				).id;
			}
			if (updates.password) {
				payload["password"] = updates.password;
				if (updates.currentPassword) {
					payload["currentPassword"] = updates.currentPassword;
				}
			}
			const {data} = await api.put<unknown>("/users/me", payload);
			return {success: true, user: toUser(ApiUserSchema.parse(data))};
		}),

	async forgotPassword(email): Promise<ForgotPasswordResponse> {
		try {
			const {data} = await api.post<unknown>("/auth/forgot-password", {
				email: sanitizeEmail(email),
			});
			return ForgotPasswordResultSchema.parse(data);
		} catch (err) {
			return {success: false, message: toAuthCode(err)};
		}
	},

	// The backend also returns a token here; it is ignored, the user signs in on the login page
	resetPassword: (email, code, newPassword) =>
		guarded(async () => {
			const {data} = await api.post<unknown>("/auth/reset-password", {
				email: sanitizeEmail(email),
				code: code.trim(),
				password: newPassword,
			});
			return acceptSession(data, false);
		}),

	loginWithToken: (token) =>
		guarded(async () => {
			storage.setToken(token);
			try {
				const {data} = await api.get<unknown>("/auth/me");
				return {success: true, user: toUser(ApiUserSchema.parse(data))};
			} catch (err) {
				storage.clearAuth();
				throw err;
			}
		}),
};

export const authService: AuthService = config.USE_MOCK ? mockAuth : apiAuth;
