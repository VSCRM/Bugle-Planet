/**
 * News data service — locale-aware.
 *
 * Mock implementation serves the bilingual demo dataset (newsData.ts) plus the news that
 * (mock) journalists have written, and counts article views.
 * The real API implementation passes the locale as an Accept-Language header
 * so the server can respond in the requested language.
 */
import config from "../config";
import {api} from "./api";
import {ArticlesArraySchema, ArticleSchema} from "../schemas";
import type {Article} from "../schemas";
import type {Locale} from "../i18n/translations";
import {allMockArticles} from "../mock/mockArticles";
import {addView, getCustomArticle, getViews} from "../mock/mockStore";
import {readMockUser} from "../mock/mockUsers";
import {storage} from "./storage";

export interface NewsService {
	getAll(signal?: AbortSignal, locale?: Locale): Promise<Article[]>;
	getById(
		id: string | number,
		signal?: AbortSignal,
		locale?: Locale,
	): Promise<Article | null>;
}

// ─── Mock implementation ──────────────────────────────────────────────────────

/**
 * A view is a reader opening the page: once per article per browser session (a refresh does not
 * inflate the counter). The author looking at their own news and an administrator checking it are
 * not readers, so they are not counted.
 */
function countViewOnce(id: number): void {
	const username = storage.getUser()?.username;
	if (username) {
		const viewer = readMockUser(username);
		if (viewer?.role === "ADMIN") return;
		if (getCustomArticle(id)?.authorUsername === username) return;
	}
	const key = `bp_viewed_${id}`;
	if (sessionStorage.getItem(key)) return;
	sessionStorage.setItem(key, "1");
	addView(id);
}

const mockNewsService: NewsService = {
	async getAll(_signal, locale = "uk"): Promise<Article[]> {
		return ArticlesArraySchema.parse(allMockArticles(locale));
	},
	async getById(id, _signal, locale = "uk"): Promise<Article | null> {
		const found = allMockArticles(locale).find((a) => a.id === Number(id));
		if (!found) return null;
		countViewOnce(found.id);
		return ArticleSchema.parse({...found, views: getViews(found.id)});
	},
};

// ─── Real API implementation ──────────────────────────────────────────────────

const apiNewsService: NewsService = {
	async getAll(signal, locale = "uk"): Promise<Article[]> {
		const {data} = await api.get<unknown>("/articles", {
			signal,
			headers: {"Accept-Language": locale},
		});
		return ArticlesArraySchema.parse(data);
	},
	async getById(id, signal, locale = "uk"): Promise<Article | null> {
		try {
			const {data} = await api.get<unknown>(`/articles/${id}`, {
				signal,
				headers: {"Accept-Language": locale},
			});
			return ArticleSchema.parse(data);
		} catch {
			return null;
		}
	},
};

export const newsService: NewsService = config.USE_MOCK
	? mockNewsService
	: apiNewsService;
