import config from "../config";
import {api} from "./api";
import {
	SavedArticlesStorageSchema,
	ArticlesArraySchema,
	type Article,
} from "../schemas";

/** Contract for saved-articles CRUD operations. */
export interface SavedArticlesService {
	getAll(username: string): Promise<Article[]>;
	save(username: string, article: Article): Promise<void>;
	remove(username: string, articleId: number): Promise<void>;
}

// ─── Mock implementation (localStorage) ──────────────────────────────────────

const mockService: SavedArticlesService = {
	async getAll(username: string): Promise<Article[]> {
		try {
			const raw = localStorage.getItem(`bp_saved_${username}`);
			if (!raw) return [];
			const parsed: unknown = JSON.parse(raw);
			const result = SavedArticlesStorageSchema.safeParse(parsed);
			return result.success ? result.data : [];
		} catch {
			return [];
		}
	},

	// In mock mode persistence is driven by useAuthSync writing to localStorage.
	async save(): Promise<void> {
		/* no-op */
	},
	async remove(): Promise<void> {
		/* no-op */
	},
};

// ─── Real API implementation (Axios) ─────────────────────────────────────────

/**
 * The backend identifies the user by the JWT, so `username` is not part of the URLs:
 * one user can never read or change another user's list, whatever is sent.
 */
const apiService: SavedArticlesService = {
	/**
	 * GET /users/me/saved
	 * Validated with ArticlesArraySchema before returning, so callers always receive a
	 * well-typed `Article[]` rather than a blindly-cast payload.
	 */
	async getAll(): Promise<Article[]> {
		const {data} = await api.get<unknown>("/users/me/saved");
		// Runtime-validate: throws ZodError if the server sends unexpected data.
		return ArticlesArraySchema.parse(data);
	},

	/** PUT /users/me/saved/:id — idempotent, saving twice is not an error. */
	async save(_username: string, article: Article): Promise<void> {
		await api.put(`/users/me/saved/${article.id}`);
	},

	/** DELETE /users/me/saved/:id — idempotent as well. */
	async remove(_username: string, articleId: number): Promise<void> {
		await api.delete(`/users/me/saved/${articleId}`);
	},
};

export const savedArticlesService: SavedArticlesService = config.USE_MOCK
	? mockService
	: apiService;
