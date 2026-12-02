/**
 * Joins the built-in demo news with the news written by (mock) journalists.
 * Mock mode only — on the real backend this is one SQL query.
 */
import type {Article} from "../schemas";
import type {Locale} from "../i18n/translations";
import {CATEGORIES_BY_LOCALE, MOCK_NEWS_BY_LOCALE} from "./newsData";
import {displayNameOf, readMockUser} from "./mockUsers";
import {
	getViews,
	hiddenArticleIds,
	listCustomArticles,
	type CustomArticle,
} from "./mockStore";

/** A journalist writes the Ukrainian category name; English readers get the matching English one. */
export function localizeCategory(category: string, locale: Locale): string {
	const index = CATEGORIES_BY_LOCALE.uk.indexOf(category);
	return index >= 0
		? (CATEGORIES_BY_LOCALE[locale][index] ?? category)
		: category;
}

function localDate(iso: string): string {
	const d = new Date(iso);
	const pad = (n: number): string => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The author's CURRENT name and photo are read at display time, as the backend does with a join. */
export function customToArticle(
	custom: CustomArticle,
	locale: Locale,
): Article {
	const author = readMockUser(custom.authorUsername);
	return {
		id: custom.id,
		title: custom.title,
		category: localizeCategory(custom.category, locale),
		excerpt: custom.excerpt,
		content: custom.content,
		author: author ? displayNameOf(author) : undefined,
		authorAvatar: author?.avatar,
		image: custom.image,
		imageCredit: custom.imageCredit,
		publishedAt: custom.publishedAt,
		date: localDate(custom.publishedAt),
		views: getViews(custom.id),
		featured: false,
	};
}

/** Every visible news item in the language of the reader. */
export function allMockArticles(locale: Locale): Article[] {
	const hidden = new Set(hiddenArticleIds());
	const builtIn = MOCK_NEWS_BY_LOCALE[locale]
		.filter((a) => !hidden.has(a.id))
		.map((a) => ({...a, views: getViews(a.id)}));
	const custom = listCustomArticles().map((c) => customToArticle(c, locale));
	return [...custom, ...builtIn];
}
