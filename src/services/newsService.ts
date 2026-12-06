/**
 * News data service — locale-aware.
 *
 * Mock implementation serves the bilingual demo dataset (newsData.ts) plus the news that
 * (mock) journalists have written, and counts article views.
 * The real API implementation passes the locale as an Accept-Language header
 * so the server can respond in the requested language.
 *
 * Reading an article never changes its view counter: the page reports a view separately with
 * `countView`, so the backend (given the token) can skip the author and administrators.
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
	/**
	 * A reader opened the article. Counted once per article per browser session, so a refresh
	 * does not inflate the number. Never throws: a missed view must not break the page.
	 */
	countView(id: number): Promise<void>;
}

/** True the first time this browser session opens the article (a refresh is not a new view). */
function firstOpeningInSession(id: number): boolean {
	const key = `bp_viewed_${id}`;
	try {
		if (sessionStorage.getItem(key)) return false;
		sessionStorage.setItem(key, "1");
	} catch {
		// sessionStorage may be blocked: count rather than lose the view.
	}
	return true;
}

// ─── Mock implementation ──────────────────────────────────────────────────────

/**
 * The author looking at their own news and an administrator checking it are not readers,
 * so they are not counted (the real backend decides the same from the token).
 */
function isAReader(id: number): boolean {
	const username = storage.getUser()?.username;
	if (!username) return true;
	const viewer = readMockUser(username);
	if (viewer?.role === "ADMIN") return false;
	return getCustomArticle(id)?.authorUsername !== username;
}

const mockNewsService: NewsService = {
	async getAll(_signal, locale = "uk"): Promise<Article[]> {
		return ArticlesArraySchema.parse(allMockArticles(locale));
	},
	async getById(id, _signal, locale = "uk"): Promise<Article | null> {
		const found = allMockArticles(locale).find((a) => a.id === Number(id));
		if (!found) return null;
		return ArticleSchema.parse({...found, views: getViews(found.id)});
	},
	async countView(id): Promise<void> {
		if (!isAReader(id)) return;
		if (!firstOpeningInSession(id)) return;
		addView(id);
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
	async countView(id): Promise<void> {
		if (!firstOpeningInSession(id)) return;
		try {
			// The interceptor adds the token when the reader is signed in, so the author and admins are skipped.
			await api.post(`/articles/${id}/view`);
		} catch {
			// A missed view must never break the article page.
		}
	},
};

export const newsService: NewsService = config.USE_MOCK
	? mockNewsService
	: apiNewsService;
