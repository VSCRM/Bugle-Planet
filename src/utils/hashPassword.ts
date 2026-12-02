import CryptoJS from "crypto-js";

/**
 * SHA-256 hex digest of a password. MOCK MODE ONLY: the demo backend stores
 * `bcrypt(sha256(password))` in localStorage. With the real backend the plain password is sent over
 * HTTPS and the server hashes it with BCrypt, so this function is not used.
 */
export function hashPassword(password: string): string {
	return CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
}
