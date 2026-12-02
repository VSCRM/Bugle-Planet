import {z} from "zod";
import {FIELD_LIMITS} from "../utils/sanitize";

/**
 * USER reads and saves news, JOURNALIST also writes them, ADMIN manages users and moderates.
 * The frontend only uses the role to decide what to SHOW; the backend enforces it.
 */
export const ROLES = ["USER", "JOURNALIST", "ADMIN"] as const;
export const RoleSchema = z.enum(ROLES);
export type Role = z.infer<typeof RoleSchema>;

/** A profile picture is a small image: an http(s) address or an inline data: URL. */
const AvatarSchema = z.string().max(200_000);

/**
 * The safe, public-facing user object stored in React context and localStorage.
 * This MUST NOT contain bcryptHash or any sensitive credential.
 */
export const UserSchema = z.object({
	/** The user's email address, used as their primary identifier. */
	username: z.string().min(1).max(FIELD_LIMITS.email),
	/** Optional display name chosen at registration or via profile edit. */
	nickname: z.string().max(FIELD_LIMITS.nickname).optional(),
	/**
	 * `false` for an account created through Google that has no password yet — the profile then
	 * offers to create one. Missing means "has a password" (mock mode, older stored sessions).
	 */
	hasPassword: z.boolean().optional(),
	role: RoleSchema.optional(),
	/** Journalist's full name (ПІБ), shown as the author of their news. */
	fullName: z.string().max(120).optional(),
	/** Journalist's photo, shown next to their name. */
	avatar: AvatarSchema.optional(),
});

/** TypeScript type derived from UserSchema. */
export type User = z.infer<typeof UserSchema>;

/**
 * Strict schema applied when reading `bp_user` from localStorage.
 * Uses `z.strictObject` (Zod 4) to reject objects that carry extra keys
 * (e.g. bcryptHash) to prevent sensitive data from leaking into the
 * public user object.
 */
export const StoredUserSchema = z.strictObject({
	username: z.string().min(1).max(FIELD_LIMITS.email),
	nickname: z.string().max(FIELD_LIMITS.nickname).optional(),
	hasPassword: z.boolean().optional(),
	role: RoleSchema.optional(),
	fullName: z.string().max(120).optional(),
	avatar: AvatarSchema.optional(),
});

/** Sort-order union used by useSort and related UI. */
export const SortOrderSchema = z.enum(["asc", "desc"]);
export type SortOrder = z.infer<typeof SortOrderSchema>;
