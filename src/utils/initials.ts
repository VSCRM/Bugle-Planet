/**
 * Initials of a full name, for the round "avatar" shown when a journalist has no photo.
 *
 * @example
 *   getInitials("Олена Петренко")        → "ОП"
 *   getInitials("Іван Петрович Мельник") → "ІМ"  (first and last word)
 *   getInitials("  ")                    → "?"
 */
export function getInitials(fullName: string | undefined): string {
	const words = (fullName ?? "")
		.trim()
		.split(/\s+/)
		.filter((word) => word.length > 0);
	if (words.length === 0) return "?";
	const first = words[0] ?? "";
	const last = words.length > 1 ? (words[words.length - 1] ?? "") : "";
	return (first.charAt(0) + last.charAt(0)).toUpperCase();
}
