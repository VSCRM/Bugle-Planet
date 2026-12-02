/**
 * Locale-aware date formatter.
 *
 * Formatters are cached per locale to avoid creating a new Intl instance on
 * every render. The cache is keyed by locale string ('en', 'uk', …).
 *
 * @example
 *   formatDate('2026-06-10', 'uk') → 'Середа, 10 червня 2026'
 *   formatDate('2026-06-10', 'en') → 'Wednesday, June 10, 2026'
 */

import type {Locale} from "../i18n/translations";

/** BCP-47 tags for each app locale. */
const BCP47: Record<Locale, string> = {
	uk: "uk-UA",
	en: "en-US",
};

const FORMATTER_CACHE = new Map<string, Intl.DateTimeFormat>();

function getFormatter(locale: Locale): Intl.DateTimeFormat {
	const tag = BCP47[locale];
	if (!FORMATTER_CACHE.has(tag)) {
		FORMATTER_CACHE.set(
			tag,
			new Intl.DateTimeFormat(tag, {
				weekday: "long",
				day: "numeric",
				month: "long",
				year: "numeric",
			}),
		);
	}
	return FORMATTER_CACHE.get(tag)!;
}

export function formatDate(iso: string, locale: Locale = "uk"): string {
	try {
		const date = new Date(`${iso}T00:00:00`);
		if (isNaN(date.getTime())) return iso;
		const formatted = getFormatter(locale).format(date);
		// uk-UA weekday starts lowercase — capitalise for consistency.
		return formatted.charAt(0).toUpperCase() + formatted.slice(1);
	} catch {
		return iso;
	}
}

const DATETIME_CACHE = new Map<string, Intl.DateTimeFormat>();

/**
 * Short date with time for tables: "30.11.2026, 14:05" (uk) / "11/30/2026, 2:05 PM" (en).
 * An invalid value is returned unchanged instead of throwing.
 */
export function formatDateTime(iso: string, locale: Locale = "uk"): string {
	const tag = BCP47[locale];
	let formatter = DATETIME_CACHE.get(tag);
	if (!formatter) {
		formatter = new Intl.DateTimeFormat(tag, {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
		DATETIME_CACHE.set(tag, formatter);
	}
	const date = new Date(iso);
	return isNaN(date.getTime()) ? iso : formatter.format(date);
}
