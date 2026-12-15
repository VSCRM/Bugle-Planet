import type {Article} from "../../schemas";
import {CATEGORIES_BY_LOCALE} from "../../mock/newsData";
import type {Locale} from "../../i18n/translations";

/**
 * Filters articles by category.
 *
 * Returns the full list when `category` equals the locale-specific "All"
 * sentinel (e.g. "Всі" for Ukrainian, "All" for English).
 *
 * @param articles - Full article list to filter.
 * @param category - Currently selected category label.
 * @param locale   - Active app locale (used to identify the "All" sentinel).
 */
export function filterByCategory(
	articles: Article[],
	category: string,
	locale: Locale = "uk",
): Article[] {
	const allLabel = CATEGORIES_BY_LOCALE[locale][0];
	if (category === allLabel) return articles;
	return articles.filter((a) => a.category === category);
}

/**
 * Picks the articles for the top-stories slider: the `limit` newest ones
 * (7 by default), newest first. Neither the original list nor its order is
 * touched.
 */
export function pickTopStories(articles: Article[], limit = 7): Article[] {
	const time = (a: Article): number =>
		Date.parse(a.publishedAt ?? `${a.date}T00:00:00Z`) || 0;

	return [...articles].sort((a, b) => time(b) - time(a)).slice(0, limit);
}
